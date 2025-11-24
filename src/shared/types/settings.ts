/**
 * 应用设置类型定义
 */
export interface AppSettings {
  // 外观设置
  theme: 'system' | 'light' | 'dark'
  themeColor: string
  fontSize: number

  // 文件设置
  defaultSavePath: string
  autoSave: boolean
  autoSaveInterval: number

  // 启动设置
  autoLaunch: boolean
  launchMinimized: boolean
  openFloatingBall: boolean

  // 窗口设置
  rememberWindowSize: boolean
  rememberWindowPosition: boolean
  alwaysOnTop: boolean

  // 通知设置
  enableNotifications: boolean
  notificationSound: boolean

  // 高级设置
  hardwareAcceleration: boolean
  enableDevTools: boolean

  // 缓存设置
  enableCache: boolean
  cacheSize: number // MB
  autoCleanCache: boolean
  cacheExpiration: number // 天数
}
