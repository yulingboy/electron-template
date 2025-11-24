import type { IpcMainInvokeEvent } from 'electron'
import { Notification, nativeImage } from 'electron'
import { join } from 'path'
import type { NotificationConfig } from '@shared/types'
import { IpcController, IpcHandler } from '../../ipc'

/**
 * 通知模块 IPC 控制器
 */
@IpcController()
export class NotificationController {
  /**
   * 获取默认图标路径
   */
  private getDefaultIconPath(): string {
    if (process.platform === 'win32') {
      const icoPath = join(__dirname, '../../../build/icon.ico')
      const pngPath = join(__dirname, '../../../resources/icon.png')
      return require('fs').existsSync(icoPath) ? icoPath : pngPath
    } else {
      return join(__dirname, '../../../resources/icon.png')
    }
  }

  @IpcHandler({ operation: '显示通知' })
  async show(_event: IpcMainInvokeEvent, config: NotificationConfig) {
    try {
      // 准备图标
      let icon
      if (config.icon) {
        icon = typeof config.icon === 'string' 
          ? nativeImage.createFromPath(config.icon)
          : config.icon
      } else {
        icon = nativeImage.createFromPath(this.getDefaultIconPath())
      }

      // 创建并显示通知
      const notification = new Notification({
        title: config.title,
        body: config.body || '',
        subtitle: config.subtitle,
        icon: icon,
        silent: config.silent || false,
        urgency: config.urgency || 'normal',
        timeoutType: config.timeoutType || 'default'
      })

      notification.show()
      return true
    } catch (error) {
      throw new Error(`显示通知失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '显示简单通知' })
  async showSimple(_event: IpcMainInvokeEvent, title: string, body?: string) {
    return this.show(_event, { title, body })
  }

  @IpcHandler({ operation: '显示成功通知' })
  async showSuccess(_event: IpcMainInvokeEvent, title: string, body?: string) {
    return this.show(_event, { title: '✓ ' + title, body, urgency: 'low' })
  }

  @IpcHandler({ operation: '显示警告通知' })
  async showWarning(_event: IpcMainInvokeEvent, title: string, body?: string) {
    return this.show(_event, { title: '⚠ ' + title, body, urgency: 'normal' })
  }

  @IpcHandler({ operation: '显示错误通知' })
  async showError(_event: IpcMainInvokeEvent, title: string, body?: string) {
    return this.show(_event, { title: '✗ ' + title, body, urgency: 'critical' })
  }

  @IpcHandler({
    operation: '检查通知支持',
    logError: false
  })
  async isSupported(_event: IpcMainInvokeEvent) {
    return { supported: Notification.isSupported() }
  }
}
