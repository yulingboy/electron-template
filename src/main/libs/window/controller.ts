import type { IpcMainInvokeEvent } from 'electron'
import { BrowserWindow as ElectronBrowserWindow } from 'electron'
import type { WindowConfig, WindowPoolConfig } from '@shared/types'
import { IpcController, IpcHandler } from '../ipc'
import { windowManager } from './manager'

/**
 * 窗口模块 IPC 控制器
 * 使用装饰器自动注册 IPC 处理器
 */
@IpcController()
export class WindowController {
  /**
   * 创建窗口
   */
  @IpcHandler({ operation: '创建窗口', logSuccess: true })
  async createWindow(event: IpcMainInvokeEvent, config: Partial<WindowConfig>) {
    const parentWindow = ElectronBrowserWindow.fromWebContents(event.sender)

    const windowConfig: WindowConfig = {
      width: 800,
      height: 600,
      ...config,
      parent: config.parent !== undefined ? config.parent : parentWindow || undefined
    }

    const newWindow = windowManager.createWindow(windowConfig)

    return {
      id: newWindow.id,
      success: true
    }
  }

  /**
   * 关闭窗口
   */
  @IpcHandler({ operation: '关闭窗口' })
  async closeWindow(event: IpcMainInvokeEvent, windowId?: number) {
    if (windowId !== undefined) {
      windowManager.closeWindow(windowId)
    } else {
      const currentWindow = ElectronBrowserWindow.fromWebContents(event.sender)
      if (currentWindow) {
        currentWindow.close()
      }
    }
    return true
  }

  /**
   * 聚焦窗口
   */
  @IpcHandler({ operation: '聚焦窗口' })
  async focusWindow(_event: IpcMainInvokeEvent, windowId: number) {
    windowManager.focusWindow(windowId)
    return true
  }

  /**
   * 最小化窗口
   */
  @IpcHandler({ operation: '最小化窗口' })
  async minimizeWindow(event: IpcMainInvokeEvent) {
    const window = ElectronBrowserWindow.fromWebContents(event.sender)
    if (!window) {
      throw new Error('找不到窗口')
    }
    window.minimize()
    return true
  }

  /**
   * 最大化/还原窗口
   */
  @IpcHandler({ operation: '最大化/还原窗口' })
  async maximizeWindow(event: IpcMainInvokeEvent) {
    const window = ElectronBrowserWindow.fromWebContents(event.sender)
    if (!window) {
      throw new Error('找不到窗口')
    }
    if (window.isMaximized()) {
      window.unmaximize()
    } else {
      window.maximize()
    }
    return { isMaximized: window.isMaximized() }
  }

  /**
   * 获取当前窗口信息
   */
  @IpcHandler({ operation: '获取当前窗口信息', logError: false })
  async getCurrentWindow(event: IpcMainInvokeEvent) {
    const window = ElectronBrowserWindow.fromWebContents(event.sender)
    if (window) {
      return {
        id: window.id,
        title: window.getTitle(),
        isMaximized: window.isMaximized(),
        isMinimized: window.isMinimized(),
        isFocused: window.isFocused(),
        isMaximizable: window.isMaximizable(),
        isMinimizable: window.isMinimizable()
      }
    }
    return null
  }

  /**
   * 获取主窗口 ID
   */
  @IpcHandler({ operation: '获取主窗口ID', logError: false })
  async getMainId(_event: IpcMainInvokeEvent) {
    const mainWindow = windowManager.getMainWindow()
    return mainWindow ? mainWindow.id : null
  }

  /**
   * 打开关于窗口
   */
  @IpcHandler({ operation: '打开关于窗口', logSuccess: true })
  async openAbout(_event: IpcMainInvokeEvent) {
    const aboutWindow = windowManager.createAboutWindow()
    return {
      id: aboutWindow.id,
      success: true
    }
  }

  /**
   * 打开悬浮球窗口
   */
  @IpcHandler({ operation: '打开悬浮球窗口', logSuccess: true })
  async openFloatingBall(_event: IpcMainInvokeEvent) {
    const floatingBall = windowManager.createFloatingBall()
    return {
      id: floatingBall.id,
      success: true
    }
  }

  /**
   * 移动窗口
   */
  @IpcHandler({ operation: '移动窗口' })
  async moveWindow(event: IpcMainInvokeEvent, deltaX: number, deltaY: number) {
    const window = ElectronBrowserWindow.fromWebContents(event.sender)
    if (!window) {
      throw new Error('找不到窗口')
    }
    
    // 获取屏幕工作区域大小
    const { screen } = require('electron')
    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize
    
    // 获取窗口当前位置和大小
    const [x, y] = window.getPosition()
    const [width] = window.getSize()
    
    // 计算新位置
    let newX = x + deltaX
    let newY = y + deltaY
    
    // 悬浮球主体在窗口中心，半径约35px，计算实际拖拽区域
    const ballRadius = 35
    const centerOffset = width / 2
    
    // 限制悬浮球主体（而非整个窗口）不超出屏幕边界
    const minX = ballRadius - centerOffset
    const maxX = screenWidth - ballRadius - centerOffset
    const minY = ballRadius - centerOffset
    const maxY = screenHeight - ballRadius - centerOffset
    
    newX = Math.max(minX, Math.min(newX, maxX))
    newY = Math.max(minY, Math.min(newY, maxY))
    
    window.setPosition(newX, newY)
    return true
  }

  /**
   * 获取所有窗口信息
   */
  @IpcHandler({ operation: '获取所有窗口', logError: false })
  async getAllWindows(_event: IpcMainInvokeEvent) {
    const windows = windowManager.getAllWindows()
    return windows.map((win) => ({
      id: win.id,
      title: win.getTitle()
    }))
  }

  /**
   * 获取窗口数量
   */
  @IpcHandler({ operation: '获取窗口数量', logError: false })
  async getCount(_event: IpcMainInvokeEvent) {
    return windowManager.getAllWindows().length
  }

  /**
   * 获取窗口详细信息
   */
  @IpcHandler({ operation: '获取窗口信息', logError: false })
  async getInfo(_event: IpcMainInvokeEvent, windowId: number) {
    const windowInfo = windowManager.getWindowInfo(windowId)
    if (windowInfo) {
      return {
        id: windowInfo.id,
        type: windowInfo.type,
        createdAt: windowInfo.createdAt,
        title: windowInfo.window.getTitle()
      }
    }
    return null
  }

  /**
   * 检查窗口是否存在
   */
  @IpcHandler({ operation: '检查窗口是否存在', logError: false })
  async exists(_event: IpcMainInvokeEvent, windowId: number) {
    const window = windowManager.getWindow(windowId)
    return window !== null && !window.isDestroyed()
  }

  /**
   * 初始化窗口池
   */
  @IpcHandler({ operation: '初始化窗口池', logSuccess: true })
  async initPool(_event: IpcMainInvokeEvent, config?: WindowPoolConfig) {
    windowManager.initializePool(config)
    return true
  }

  /**
   * 禁用窗口池
   */
  @IpcHandler({ operation: '禁用窗口池', logSuccess: true })
  async disablePool(_event: IpcMainInvokeEvent) {
    windowManager.disablePool()
    return true
  }

  /**
   * 获取窗口池状态
   */
  @IpcHandler({ operation: '获取窗口池状态', logError: false })
  async getPoolState(_event: IpcMainInvokeEvent) {
    return windowManager.getPoolState()
  }

  /**
   * 获取池化窗口列表
   */
  @IpcHandler({ operation: '获取池化窗口列表', logError: false })
  async getPooledWindows(_event: IpcMainInvokeEvent) {
    return windowManager.getPooledWindows()
  }

  /**
   * 更新窗口池配置
   */
  @IpcHandler({ operation: '更新窗口池配置' })
  async updatePoolConfig(_event: IpcMainInvokeEvent, config: Partial<WindowPoolConfig>) {
    windowManager.updatePoolConfig(config)
    return true
  }

  /**
   * 清理窗口池
   */
  @IpcHandler({ operation: '清理穗口池', logSuccess: true })
  async cleanupPool(_event: IpcMainInvokeEvent) {
    windowManager.cleanupPool()
    return true
  }
}
