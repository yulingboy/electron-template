/**
 * 系统相关的类型定义
 */

/**
 * 系统信息接口
 */
export interface SystemInfo {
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

/**
 * 应用信息接口
 */
export interface AppInfo {
  name: string
  version: string
  appPath: string
  userDataPath: string
  locale: string
  isPackaged: boolean
}

/**
 * 显示器信息接口
 */
export interface DisplayInfo {
  id: number
  bounds: { x: number; y: number; width: number; height: number }
  workArea: { x: number; y: number; width: number; height: number }
  scaleFactor: number
  rotation: number
  isPrimary: boolean
}

/**
 * 电源信息接口
 */
export interface PowerInfo {
  isOnBattery: boolean
  isCharging: boolean
  batteryLevel: number | null
}

/**
 * 主题信息接口
 */
export interface ThemeInfo {
  shouldUseDarkColors: boolean
  shouldUseHighContrastColors: boolean
  shouldUseInvertedColorScheme: boolean
}

