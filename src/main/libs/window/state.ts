import { BrowserWindow } from 'electron'
import { promises as fs } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { settingsManager } from '../../modules/settings'

/**
 * 窗口状态接口
 */
interface WindowState {
  x?: number
  y?: number
  width: number
  height: number
  isMaximized: boolean
}

/**
 * 窗口状态管理类
 */
class WindowStateManager {
  private statePath: string
  private states: Map<string, WindowState> = new Map()

  constructor() {
    this.statePath = join(app.getPath('userData'), 'window-states.json')
  }

  /**
   * 初始化（加载保存的状态）
   */
  async initialize(): Promise<void> {
    try {
      const data = await fs.readFile(this.statePath, 'utf-8')
      const loaded = JSON.parse(data) as Record<string, WindowState>
      this.states = new Map(Object.entries(loaded))
    } catch (error) {
      // 文件不存在或解析失败，使用空 Map
      this.states = new Map()
    }
  }

  /**
   * 保存所有窗口状态
   */
  private async save(): Promise<void> {
    try {
      const obj = Object.fromEntries(this.states)
      const data = JSON.stringify(obj, null, 2)
      await fs.writeFile(this.statePath, data, 'utf-8')
    } catch (error) {
      console.error('保存窗口状态失败:', error)
    }
  }

  /**
   * 获取窗口状态
   */
  getState(windowKey: string): WindowState | null {
    return this.states.get(windowKey) || null
  }

  /**
   * 保存窗口状态
   */
  async saveState(windowKey: string, window: BrowserWindow): Promise<void> {
    if (window.isDestroyed()) return

    const settings = settingsManager.getAllSettings()

    const state: WindowState = {
      width: 900,
      height: 670,
      isMaximized: window.isMaximized()
    }

    // 只在配置启用时保存大小
    if (settings.rememberWindowSize) {
      const bounds = window.getBounds()
      state.width = bounds.width
      state.height = bounds.height
    }

    // 只在配置启用时保存位置
    if (settings.rememberWindowPosition && !window.isMaximized()) {
      const bounds = window.getBounds()
      state.x = bounds.x
      state.y = bounds.y
    }

    this.states.set(windowKey, state)
    await this.save()
  }

  /**
   * 应用窗口状态
   */
  applyState(windowKey: string, window: BrowserWindow): void {
    const state = this.getState(windowKey)
    if (!state) return

    const settings = settingsManager.getAllSettings()

    // 应用大小
    if (settings.rememberWindowSize) {
      window.setBounds({
        width: state.width,
        height: state.height
      })
    }

    // 应用位置
    if (settings.rememberWindowPosition && state.x !== undefined && state.y !== undefined) {
      window.setBounds({
        x: state.x,
        y: state.y
      })
    }

    // 应用最大化状态
    if (state.isMaximized) {
      window.maximize()
    }
  }

  /**
   * 设置窗口置顶
   */
  setAlwaysOnTop(window: BrowserWindow, alwaysOnTop: boolean): void {
    if (!window.isDestroyed()) {
      window.setAlwaysOnTop(alwaysOnTop)
    }
  }

  /**
   * 应用置顶设置到所有窗口
   */
  applyAlwaysOnTopToAll(windows: BrowserWindow[]): void {
    const settings = settingsManager.getAllSettings()
    windows.forEach((window) => {
      if (!window.isDestroyed()) {
        window.setAlwaysOnTop(settings.alwaysOnTop)
      }
    })
  }
}

// 导出单例实例
export const windowStateManager = new WindowStateManager()
