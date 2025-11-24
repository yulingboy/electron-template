import type { IpcMainInvokeEvent } from 'electron'
import type { AppSettings } from '@shared/types'
import { IpcController, IpcHandler } from '../../libs'
import { settingsManager } from './manager'
import { windowManager } from '../../libs'

/**
 * 设置模块 IPC 控制器
 * 使用装饰器自动注册 IPC 处理器
 */
@IpcController()
export class SettingsController {
  /**
   * 获取所有设置
   */
  @IpcHandler({ operation: '获取所有设置', logError: false })
  async getAllSettings(_event: IpcMainInvokeEvent) {
    const settings = settingsManager.getAllSettings()
    return { settings }
  }

  /**
   * 获取单个设置
   */
  @IpcHandler({ operation: '获取设置', logError: false })
  async getSetting(_event: IpcMainInvokeEvent, key: keyof AppSettings) {
    const value = settingsManager.getSetting(key)
    return { value }
  }

  /**
   * 设置单个值
   */
  @IpcHandler({ operation: '设置配置' })
  async setSetting(_event: IpcMainInvokeEvent, key: keyof AppSettings, value: any) {
    await settingsManager.setSetting(key, value)

    // 如果设置了开机自启相关，应用设置
    if (key === 'autoLaunch' || key === 'launchMinimized') {
      await settingsManager.applyAutoLaunch()
    }

    // 如果设置了窗口置顶，应用到所有窗口
    if (key === 'alwaysOnTop') {
      windowManager.applyAlwaysOnTopToAll()
    }

    // 广播设置变更到所有窗口
    this.broadcastSettingsChange()

    return true
  }

  /**
   * 批量设置
   */
  @IpcHandler({ operation: '批量设置配置' })
  async setMultiple(_event: IpcMainInvokeEvent, settings: Partial<AppSettings>) {
    await settingsManager.setSettings(settings)

    // 如果包含开机自启相关设置，应用设置
    if (settings.autoLaunch !== undefined || settings.launchMinimized !== undefined) {
      await settingsManager.applyAutoLaunch()
    }

    // 如果包含窗口置顶设置，应用到所有窗口
    if (settings.alwaysOnTop !== undefined) {
      windowManager.applyAlwaysOnTopToAll()
    }

    // 广播设置变更到所有窗口
    this.broadcastSettingsChange()

    return true
  }

  /**
   * 重置所有设置
   */
  @IpcHandler({ operation: '重置所有设置', logSuccess: true })
  async resetAll(_event: IpcMainInvokeEvent) {
    await settingsManager.resetSettings()
    settingsManager.applyTheme()
    await settingsManager.applyAutoLaunch()
    return true
  }

  /**
   * 重置单个设置
   */
  @IpcHandler({ operation: '重置设置' })
  async resetSetting(_event: IpcMainInvokeEvent, key: keyof AppSettings) {
    await settingsManager.resetSetting(key)

    // 如果重置了开机自启相关，应用设置
    if (key === 'autoLaunch' || key === 'launchMinimized') {
      await settingsManager.applyAutoLaunch()
    }

    return true
  }

  /**
   * 获取默认设置
   */
  @IpcHandler({ operation: '获取默认设置', logError: false })
  async getDefault(_event: IpcMainInvokeEvent) {
    const settings = settingsManager.getDefaultSettings()
    return { settings }
  }

  /**
   * 获取设置文件路径
   */
  @IpcHandler({ operation: '获取设置路径', logError: false })
  async getPath(_event: IpcMainInvokeEvent) {
    const path = settingsManager.getSettingsPath()
    return { path }
  }

  /**
   * 导出设置
   */
  @IpcHandler({ operation: '导出设置', logSuccess: true })
  async exportSettings(_event: IpcMainInvokeEvent, filePath: string) {
    await settingsManager.exportSettings(filePath)
    return true
  }

  /**
   * 导入设置
   */
  @IpcHandler({ operation: '导入设置', logSuccess: true })
  async importSettings(_event: IpcMainInvokeEvent, filePath: string) {
    await settingsManager.importSettings(filePath)
    settingsManager.applyTheme()
    await settingsManager.applyAutoLaunch()
    return true
  }

  /**
   * 应用主题
   */
  @IpcHandler({ operation: '应用主题' })
  async applyTheme(_event: IpcMainInvokeEvent) {
    settingsManager.applyTheme()
    return true
  }

  /**
   * 应用开机自启
   */
  @IpcHandler({ operation: '应用开机自启' })
  async applyAutoLaunch(_event: IpcMainInvokeEvent) {
    await settingsManager.applyAutoLaunch()
    return true
  }

  /**
   * 广播设置变更到所有窗口
   */
  private broadcastSettingsChange() {
    const allWindows = windowManager.getAllWindows()
    const settings = settingsManager.getAllSettings()
    
    allWindows.forEach(window => {
      if (!window.isDestroyed()) {
        window.webContents.send('settings:changed', settings)
      }
    })
  }
}
