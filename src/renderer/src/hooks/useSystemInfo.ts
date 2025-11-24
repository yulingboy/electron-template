import { useState, useEffect } from 'react'
import { systemApi } from '@renderer/api'

interface SystemInfo {
  platform: string
  platformVersion: string
  arch: string
  hostname: string
  type: string
  cpuModel: string
  cpuCores: number
  totalMemory: number
  freeMemory: number
  uptime: number
  ipv4: string
  electron: string
  chrome: string
  node: string
  v8: string
}

interface AppInfo {
  name: string
  version: string
  appPath: string
  userDataPath: string
  locale: string
  isPackaged: boolean
}

interface UseSystemInfoReturn {
  systemInfo: SystemInfo | null
  appInfo: AppInfo | null
  loading: boolean
  error: Error | null
  refresh: () => Promise<void>
}

/**
 * 获取系统信息的 Hook
 * @param refreshInterval 自动刷新间隔（毫秒），不传则不自动刷新
 */
export const useSystemInfo = (refreshInterval?: number): UseSystemInfoReturn => {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchSystemInfo = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true)
      setError(null)

      // 并行获取系统信息和应用信息
      const [sysResult, appResult] = await Promise.all([
        systemApi.getInfo(),
        systemApi.getAppInfo()
      ])

      if (sysResult.info) {
        setSystemInfo(sysResult.info)
      }

      if (appResult.info) {
        setAppInfo(appResult.info)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('获取系统信息失败'))
      console.error('Failed to fetch system info:', err)
    } finally {
      if (isInitial) setLoading(false)
    }
  }

  useEffect(() => {
    fetchSystemInfo(true)

    // 如果设置了刷新间隔，则定时刷新
    if (refreshInterval && refreshInterval > 0) {
      const timer = setInterval(() => fetchSystemInfo(false), refreshInterval)
      return () => clearInterval(timer)
    }
    
    return undefined
  }, [refreshInterval])

  return {
    systemInfo,
    appInfo,
    loading,
    error,
    refresh: fetchSystemInfo
  }
}
