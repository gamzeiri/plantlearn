import { getSetting } from '@/db'
import { useCallback } from 'react'

type SoundName = 'correct' | 'wrong' | 'levelUp' | 'complete' | 'tap'

let muted = false

export async function loadAudioSetting() {
  const val = await getSetting('soundMuted')
  muted = val === '1'
}

export function setSoundMuted(value: boolean) {
  muted = value
}

export function useAudio() {
  const play = useCallback(async (_name: SoundName) => {
    if (muted) return
  }, [])

  return { play }
}
