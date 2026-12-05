import { getSetting } from '@/db'
import { useCallback } from 'react'
import { Platform } from 'react-native'
import Constants, { ExecutionEnvironment } from 'expo-constants'

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient || 
                 !!Constants.expoConfig || 
                 (Constants as any).appOwnership === 'expo'

function getHapticsModule() {
  if (isExpoGo && Platform.OS === 'android') return null
  try {
    return require('expo-haptics')
  } catch {
    return null
  }
}

let muted = false

export async function loadHapticSetting() {
  const val = await getSetting('hapticsMuted')
  muted = val === '1'
}

export function setHapticsMuted(value: boolean) {
  muted = value
}

export function useHaptics() {
  const light = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
  }, [])

  const medium = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
  }, [])

  const heavy = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {})
  }, [])

  const success = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  }, [])

  const warning = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})
  }, [])

  const error = useCallback(() => {
    const Haptics = getHapticsModule()
    if (muted || Platform.OS === 'web' || !Haptics) return
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {})
  }, [])

  return { light, medium, heavy, success, warning, error }
}
