import type { IpcMainInvokeEvent } from 'electron'
import { IpcController, IpcHandler } from '../ipc'
import { trayManager } from './manager'

/**
 * 托盘模块 IPC 控制器
 * 使用装饰器自动注册 IPC 处理器
 */
@IpcController()
export class TrayController {
  /**
   * 显示托盘
   */
  @IpcHandler({ operation: '显示托盘', logSuccess: true })
  async show(_event: IpcMainInvokeEvent) {
    trayManager.createTray()
    return true
  }

  /**
   * 隐藏托盘
   */
  @IpcHandler({ operation: '隐藏托盘', logSuccess: true })
  async hide(_event: IpcMainInvokeEvent) {
    trayManager.destroyTray()
    return true
  }

  /**
   * 设置托盘提示
   */
  @IpcHandler({ operation: '设置托盘提示' })
  async setTooltip(_event: IpcMainInvokeEvent, tooltip: string) {
    trayManager.setTooltip(tooltip)
    return true
  }
}
