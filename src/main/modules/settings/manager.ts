import { app } from 'electron'
import { promises as fs } from 'fs'
import { join } from 'path'
import type { AppSettings } from '@shared/types'
import { applyAutoLaunchSettings } from './auto-launch'

/**
 * 默认设置
 */
const DEFAULT_SETTINGS: AppSettings = {
  // 外观设置
  theme: 'system',
  themeColor: '#1890ff',
  fontSize: 14,

  // 文件设置
  defaultSavePath: app.getPath('documents'),
  autoSave: false,
  autoSaveInterval: 300,

  // 启动设置
  autoLaunch: false,
  launchMinimized: false,
  openFloatingBall: true,

  // 窗口设置
  rememberWindowSize: true,
  rememberWindowPosition: true,
  alwaysOnTop: false,

  // 通知设置
  enableNotifications: true,
  notificationSound: true,

  // 高级设置
  hardwareAcceleration: true,
  enableDevTools: false,

  // 缓存设置
  enableCache: true,
  cacheSize: 500,
  autoCleanCache: true,
  cacheExpiration: 7
}

/**
 * 设置管理器类
 */
class SettingsManager {
  private settings: AppSettings = { ...DEFAULT_SETTINGS }
  private settingsPath: string

  constructor() {
    this.settingsPath = join(app.getPath('userData'), 'settings.json')
  }

  /**
   * 初始化设置（从文件加载）
   */
  async initialize(): Promise<void> {
    try {
      await this.loadSettings()
    } catch (error) {
      console.error('加载设置失败，使用默认设置:', error)
      this.settings = { ...DEFAULT_SETTINGS }
      await this.saveSettings()
    }
  }

  /**
   * 加载设置
   */
  private async loadSettings(): Promise<void> {
    try {
      const data = await fs.readFile(this.settingsPath, 'utf-8')
      const loaded = JSON.parse(data) as Partial<AppSettings>

      // 合并默认设置和加载的设置
      this.settings = {
        ...DEFAULT_SETTINGS,
        ...loaded
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // 文件不存在，使用默认设置
        this.settings = { ...DEFAULT_SETTINGS }
        await this.saveSettings()
      } else {
        throw error
      }
    }
  }

  /**
   * 保存设置
   */
  private async saveSettings(): Promise<void> {
    try {
      const data = JSON.stringify(this.settings, null, 2)
      await fs.writeFile(this.settingsPath, data, 'utf-8')
    } catch (error) {
      throw new Error(`保存设置失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 获取所有设置
   */
  getAllSettings(): AppSettings {
    return { ...this.settings }
  }

  /**
   * 获取单个设置
   */
  getSetting<K extends keyof AppSettings>(key: K): AppSettings[K] {
    return this.settings[key]
  }

  /**
   * 设置单个值
   */
  async setSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]): Promise<void> {
    this.settings[key] = value
    await this.saveSettings()
  }

  /**
   * 批量设置
   */
  async setSettings(settings: Partial<AppSettings>): Promise<void> {
    this.settings = {
      ...this.settings,
      ...settings
    }
    await this.saveSettings()
  }

  /**
   * 重置所有设置
   */
  async resetSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS }
    await this.saveSettings()
  }

  /**
   * 重置单个设置
   */
  async resetSetting<K extends keyof AppSettings>(key: K): Promise<void> {
    this.settings[key] = DEFAULT_SETTINGS[key]
    await this.saveSettings()
  }

  /**
   * 获取默认设置
   */
  getDefaultSettings(): AppSettings {
    return { ...DEFAULT_SETTINGS }
  }

  /**
   * 获取设置文件路径
   */
  getSettingsPath(): string {
    return this.settingsPath
  }

  /**
   * 导出设置
   */
  async exportSettings(filePath: string): Promise<void> {
    try {
      const data = JSON.stringify(this.settings, null, 2)
      await fs.writeFile(filePath, data, 'utf-8')
    } catch (error) {
      throw new Error(`导出设置失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 导入设置
   */
  async importSettings(filePath: string): Promise<void> {
    try {
      const data = await fs.readFile(filePath, 'utf-8')
      const imported = JSON.parse(data) as Partial<AppSettings>

      // 合并默认设置和导入的设置
      this.settings = {
        ...DEFAULT_SETTINGS,
        ...imported
      }

      await this.saveSettings()
    } catch (error) {
      throw new Error(`导入设置失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 应用主题设置
   */
  applyTheme(): void {
    // 主题功能已移除
  }

  /**
   * 应用开机自启设置
   */
  async applyAutoLaunch(): Promise<void> {
    try {
      await applyAutoLaunchSettings(
        this.settings.autoLaunch,
        this.settings.launchMinimized
      )
    } catch (error) {
      console.error('应用开机自启设置失败:', error)
    }
  }

  /**
   * 应用硬件加速设置
   */
  applyHardwareAcceleration(): void {
    if (!this.settings.hardwareAcceleration) {
      app.disableHardwareAcceleration()
    }
  }
}

// 导出单例实例
export const settingsManager = new SettingsManager()
