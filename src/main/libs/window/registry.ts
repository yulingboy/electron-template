import { BrowserWindow } from 'electron'
import { WindowType, WindowInfo } from '@shared/types'

/**
 * 窗口注册表类
 * 负责管理窗口的注册、注销和查询
 */
export class WindowRegistry {
  private windows: Map<number, WindowInfo> = new Map()
  private windowsByType: Map<WindowType, Set<number>> = new Map()

  /**
   * 注册窗口到管理器
   */
  registerWindow(window: BrowserWindow, type: WindowType): void {
    const id = window.id

    // 添加到窗口映射
    this.windows.set(id, {
      id,
      type,
      window,
      createdAt: new Date()
    })

    // 添加到类型映射
    if (!this.windowsByType.has(type)) {
      this.windowsByType.set(type, new Set())
    }
    this.windowsByType.get(type)!.add(id)

    // 监听窗口关闭事件
    window.on('closed', () => {
      this.unregisterWindow(id)
    })
  }

  /**
   * 注销窗口
   */
  unregisterWindow(id: number): void {
    const windowInfo = this.windows.get(id)
    if (windowInfo) {
      // 从类型映射中移除
      const typeSet = this.windowsByType.get(windowInfo.type)
      if (typeSet) {
        typeSet.delete(id)
        if (typeSet.size === 0) {
          this.windowsByType.delete(windowInfo.type)
        }
      }

      // 从窗口映射中移除
      this.windows.delete(id)
    }
  }

  /**
   * 根据 ID 获取窗口
   */
  getWindowById(id: number): BrowserWindow | null {
    return this.windows.get(id)?.window || null
  }

  /**
   * 根据类型获取窗口列表
   */
  getWindowsByType(type: WindowType): BrowserWindow[] {
    const ids = this.windowsByType.get(type)
    if (!ids) return []

    return Array.from(ids)
      .map((id) => this.windows.get(id)?.window)
      .filter((win): win is BrowserWindow => win !== undefined)
  }

  /**
   * 获取所有窗口
   */
  getAllWindows(): BrowserWindow[] {
    return Array.from(this.windows.values()).map((info) => info.window)
  }

  /**
   * 检查是否存在某类型的窗口
   */
  hasWindowOfType(type: WindowType): boolean {
    const ids = this.windowsByType.get(type)
    return ids !== undefined && ids.size > 0
  }

  /**
   * 获取窗口数量
   */
  getWindowCount(): number {
    return this.windows.size
  }

  /**
   * 获取窗口信息
   */
  getWindowInfo(id: number): WindowInfo | null {
    return this.windows.get(id) || null
  }

  /**
   * 获取所有窗口信息
   */
  getAllWindowsInfo(): WindowInfo[] {
    return Array.from(this.windows.values())
  }
}
