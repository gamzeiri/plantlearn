import { useState, useCallback, useRef } from 'react'
import { Platform } from 'react-native'
import Constants, { ExecutionEnvironment } from 'expo-constants'

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient || 
                 !!Constants.expoConfig || 
                 (Constants as any).appOwnership === 'expo'

function getSttModule() {
  if (isExpoGo && Platform.OS === 'android') return null
  try {
    return require('expo-speech-recognition')
  } catch {
    return null
  }
}

export function useStt() {
  const [transcript, setTranscript] = useState('')
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resolveRef = useRef<((text: string) => void) | null>(null)

  const Stt = getSttModule()
  const useSpeechRecognitionEventLocal = Stt?.useSpeechRecognitionEvent ?? (() => {})

  useSpeechRecognitionEventLocal('result', (event: any) => {
    const text = event.results[0]?.transcript ?? ''
    setTranscript(text)
    if (event.isFinal && resolveRef.current) {
      resolveRef.current(text)
      resolveRef.current = null
      setListening(false)
    }
  })

  useSpeechRecognitionEventLocal('error', (event: any) => {
    setError(event.message)
    setListening(false)
    if (resolveRef.current) {
      resolveRef.current(transcript)
      resolveRef.current = null
    }
  })

  useSpeechRecognitionEventLocal('end', () => {
    setListening(false)
    if (resolveRef.current) {
      resolveRef.current(transcript)
      resolveRef.current = null
    }
  })

  const listen = useCallback(async (lang: string): Promise<string> => {
    setTranscript('')
    setError(null)

    const Stt = getSttModule()
    if (!Stt) {
      setError('Speech recognition not available')
      return ''
    }
    const ExpoSpeechRecognitionModule = Stt.ExpoSpeechRecognitionModule

    try {
      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync()
      if (!granted) {
        setError('Microphone permission denied')
        return ''
      }
    } catch {
      setError('Permission check failed')
      return ''
    }

    return new Promise<string>((resolve) => {
      resolveRef.current = resolve
      setListening(true)
      ExpoSpeechRecognitionModule.start({
        lang,
        interimResults: true,
        maxAlternatives: 1,
      })
    })
  }, [transcript])

  const stop = useCallback(() => {
    const Stt = getSttModule()
    if (Stt) {
      try {
        Stt.ExpoSpeechRecognitionModule.stop()
      } catch {
        // ignore
      }
    }
  }, [])

  return { transcript, listening, error, listen, stop }
}
