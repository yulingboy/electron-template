import type { IpcMainInvokeEvent } from 'electron'
import { globalShortcut, app } from 'electron'
import type { ShortcutConfig, ShortcutInfo } from '@shared/types'
import { IpcController, IpcHandler } from '../ipc'
import { logger } from '../logger/logger'

/**
 * 快捷键控制器
 * 处理全局和本地快捷键的注册、注销等操作
 */
@IpcController()
export class ShortcutController {
  /** 已注册的快捷键映射 */
  private registeredShortcuts: Map<string, ShortcutConfig> = new Map()

  constructor() {
    // 应用退出时清理所有快捷键
    app.on('will-quit', () => {
      this.unregisterAll()
    })
  }

  /**
   * 注册全局快捷键
   */
  @IpcHandler({ operation: '注册全局快捷键' })
  async register(_event: IpcMainInvokeEvent, config: ShortcutConfig) {
    const { id, accelerator, description } = config

    // 检查是否已注册
    if (this.registeredShortcuts.has(id)) {
      throw new Error(`快捷键 ${id} 已存在`)
    }

    // 检查快捷键是否已被占用
    if (globalShortcut.isRegistered(accelerator)) {
      throw new Error(`快捷键 ${accelerator} 已被占用`)
    }

    // 注册快捷键
    const ret = globalShortcut.register(accelerator, () => {
      logger.info(`全局快捷键触发: ${id} (${accelerator})`)
      // 发送事件到渲染进程
      const windows = require('electron').BrowserWindow.getAllWindows()
      windows.forEach((win) => {
        win.webContents.send('shortcut-triggered', { id, accelerator, description })
      })
    })

    if (!ret) {
      throw new Error(`快捷键 ${accelerator} 注册失败`)
    }

    this.registeredShortcuts.set(id, config)
    logger.info(`注册全局快捷键: ${id} (${accelerator})${description ? ` - ${description}` : ''}`)

    return true
  }

  /**
   * 注销全局快捷键
   */
  @IpcHandler({ operation: '注销全局快捷键' })
  async unregister(_event: IpcMainInvokeEvent, id: string) {
    const config = this.registeredShortcuts.get(id)
    if (!config) {
      throw new Error(`快捷键 ${id} 不存在`)
    }

    globalShortcut.unregister(config.accelerator)
    this.registeredShortcuts.delete(id)
    logger.info(`注销全局快捷键: ${id} (${config.accelerator})`)

    return true
  }

  /**
   * 注销所有全局快捷键
   */
  @IpcHandler({ operation: '注销所有全局快捷键' })
  async unregisterAll(_event?: IpcMainInvokeEvent) {
    globalShortcut.unregisterAll()
    this.registeredShortcuts.clear()
    logger.info('已注销所有全局快捷键')

    return true
  }

  /**
   * 检查快捷键是否已注册
   */
  @IpcHandler({ operation: '检查快捷键是否已注册' })
  async isRegistered(_event: IpcMainInvokeEvent, accelerator: string) {
    return { registered: globalShortcut.isRegistered(accelerator) }
  }

  /**
   * 获取所有已注册的快捷键
   */
  @IpcHandler({ operation: '获取所有已注册的快捷键' })
  async getAll(_event: IpcMainInvokeEvent) {
    const shortcuts: ShortcutInfo[] = Array.from(this.registeredShortcuts.values()).map((config) => ({
      ...config,
      registered: globalShortcut.isRegistered(config.accelerator)
    }))

    return { shortcuts }
  }

  /**
   * 批量注册快捷键
   */
  @IpcHandler({ operation: '批量注册快捷键' })
  async registerMultiple(_event: IpcMainInvokeEvent, configs: ShortcutConfig[]) {
    const results: Array<{ id: string; success: boolean; error?: string }> = []

    for (const config of configs) {
      try {
        await this.register(_event, config)
        results.push({ id: config.id, success: true })
      } catch (error) {
        results.push({
          id: config.id,
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        })
      }
    }

    return { results }
  }
}
