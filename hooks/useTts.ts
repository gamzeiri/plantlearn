import { useRef, useCallback, useState, useEffect } from 'react'
import { Platform } from 'react-native'
import Constants, { ExecutionEnvironment } from 'expo-constants'

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient || 
                 !!Constants.expoConfig || 
                 (Constants as any).appOwnership === 'expo'

function getSpeechModule() {
  if (isExpoGo && Platform.OS === 'android') return null
  try {
    return require('expo-speech')
  } catch {
    return null
  }
}

export function useTts() {
  const [speaking, setSpeaking] = useState(false)
  const lastTextRef = useRef('')

  const speak = useCallback((text: string, lang: string) => {
    const Speech = getSpeechModule()
    if (!Speech) return
    try {
      Speech.stop()
      lastTextRef.current = text
      setSpeaking(true)
      Speech.speak(text, {
        language: lang,
        rate: 0.85,
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      })
    } catch {
      setSpeaking(false)
    }
  }, [])

  const replay = useCallback((lang: string) => {
    if (lastTextRef.current) {
      speak(lastTextRef.current, lang)
    }
  }, [speak])

  const stop = useCallback(() => {
    const Speech = getSpeechModule()
    if (Speech) {
      try {
        Speech.stop()
      } catch {
        // ignore
      }
    }
    setSpeaking(false)
  }, [])

  useEffect(() => {
    return () => { 
      const Speech = getSpeechModule()
      if (Speech) Speech.stop() 
    }
  }, [])

  return { speak, replay, stop, speaking }
}
