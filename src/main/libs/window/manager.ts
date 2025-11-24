import { BrowserWindow, BrowserWindowConstructorOptions, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { WindowType, WindowConfig, WindowPoolConfig } from '@shared/types'
import icon from '../../../../resources/icon.png?asset'
import { WindowRegistry } from './registry'
import { windowStateManager } from './state'
import { settingsManager } from '../../modules/settings'
import { WindowPool } from './pool'

// 退出状态检查函数（由主进程设置）
let isAppQuittingFn: (() => boolean) | null = null

/**
 * 窗口管理器类
 * 负责创建、管理和跟踪所有应用窗口
 */
export class WindowManager {
  private registry: WindowRegistry = new WindowRegistry()
  private windowPool: WindowPool | null = null
  private poolEnabled: boolean = false

  /**
   * 设置退出状态检查函数
   */
  static setIsAppQuittingChecker(checker: () => boolean): void {
    isAppQuittingFn = checker
  }

  /**
   * 获取默认窗口选项
   */
  private getDefaultWindowOptions(parent?: BrowserWindow): BrowserWindowConstructorOptions {
    const baseOptions: BrowserWindowConstructorOptions = {
      show: false,
      frame: false, // 移除原生标题栏
      autoHideMenuBar: true,
      ...(process.platform === 'linux' ? { icon } : {}),
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        sandbox: false
      }
    }

    if (parent) {
      baseOptions.parent = parent
    }

    return baseOptions
  }

  /**
   * 设置窗口事件监听
   */
  private setupWindowEvents(window: BrowserWindow): void {
    window.on('ready-to-show', () => {
      window.show()
    })

    window.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url)
      return { action: 'deny' }
    })
  }

  /**
   * 加载窗口内容
   */
  private loadWindowContent(window: BrowserWindow, route?: string): void {
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      const baseUrl = process.env['ELECTRON_RENDERER_URL']
      const url = route ? `${baseUrl}#${route}` : baseUrl
      console.log('[WindowManager] Loading URL:', url) // 调试日志
      window.loadURL(url)
    } else {
      const htmlPath = join(__dirname, '../renderer/index.html')
      if (route) {
        // hash 参数不需要前导 /
        const hashPath = route.startsWith('/') ? route.slice(1) : route
        console.log('[WindowManager] Loading file with hash:', hashPath) // 调试日志
        window.loadFile(htmlPath, { hash: hashPath })
      } else {
        window.loadFile(htmlPath)
      }
    }
  }

  /**
   * 初始化窗口池
   */
  initializePool(config?: WindowPoolConfig): void {
    if (this.windowPool) {
      this.windowPool.destroy()
    }

    this.windowPool = new WindowPool(
      () => this.createBaseWindow(),
      config
    )
    this.poolEnabled = true
  }

  /**
   * 禁用窗口池
   */
  disablePool(): void {
    if (this.windowPool) {
      this.windowPool.destroy()
      this.windowPool = null
    }
    this.poolEnabled = false
  }

  /**
   * 创建基础窗口（用于池化）
   */
  private createBaseWindow(): BrowserWindow {
    return new BrowserWindow({
      ...this.getDefaultWindowOptions(),
      show: false
    })
  }

  /**
   * 创建窗口
   */
  createWindow(config: WindowConfig): BrowserWindow {
    const { type = WindowType.CUSTOM, route, singleton = false, usePool = false, parent, ...browserWindowOptions } = config

    // 检查单例模式
    if (singleton && this.registry.hasWindowOfType(type)) {
      const existingWindow = this.registry.getWindowsByType(type)[0]
      if (existingWindow) {
        existingWindow.focus()
        return existingWindow
      }
    }

    // 从窗口池获取或创建新窗口
    let window: BrowserWindow
    if (usePool && this.poolEnabled && this.windowPool) {
      window = this.windowPool.acquire()
      // 应用配置
      Object.entries(browserWindowOptions).forEach(([key, value]) => {
        if (value !== undefined && typeof (window as any)[`set${key.charAt(0).toUpperCase() + key.slice(1)}`] === 'function') {
          ;(window as any)[`set${key.charAt(0).toUpperCase() + key.slice(1)}`](value)
        }
      })
    } else {
      // 创建新窗口
      window = new BrowserWindow({
        ...this.getDefaultWindowOptions(parent as BrowserWindow | undefined),
        ...browserWindowOptions
      })
    }

    // 注册窗口
    this.registry.registerWindow(window, type)

    // 设置窗口事件
    this.setupWindowEvents(window)

    // 设置窗口最小化到托盘
    this.setupMinimizeToTray(window)

    // 加载内容
    this.loadWindowContent(window, route)

    return window
  }

  /**
   * 设置窗口最小化到托盘
   */
  private setupMinimizeToTray(window: BrowserWindow): void {
    // 移除最小化时隐藏到托盘的行为，改为标准的最小化到任务栏
    // window.on('minimize', () => {
    //   window.hide()
    // })

    // 关闭时隐藏到托盘而不是真正关闭
    window.on('close', async (event) => {
      // 如果不是正在退出应用，所有窗口（包括主窗口）都隐藏到托盘
      if (isAppQuittingFn && !isAppQuittingFn()) {
        event.preventDefault()

        // 保存窗口状态
        const windowInfo = this.registry.getWindowInfo(window.id)
        if (windowInfo) {
          await windowStateManager.saveState(windowInfo.type, window)
        }

        window.hide()
      }
    })
  }

  /**
   * 创建主窗口
   */
  createMainWindow(): BrowserWindow {
    const settings = settingsManager.getAllSettings()

    const config: WindowConfig = {
      type: WindowType.MAIN,
      width: 900,
      height: 670,
      minWidth: 800,
      minHeight: 600,
      singleton: true,
      alwaysOnTop: settings.alwaysOnTop
    }

    const window = this.createWindow(config)

    // 应用保存的窗口状态
    windowStateManager.applyState(WindowType.MAIN, window)

    return window
  }

  /**
   * 创建关于窗口
   */
  createAboutWindow(): BrowserWindow {
    const mainWindow = this.getMainWindow()
    
    const config: WindowConfig = {
      type: WindowType.ABOUT,
      route: '/about',
      width: 420,
      height: 460,
      minWidth: 420,
      minHeight: 460,
      singleton: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      modal: true,
      parent: mainWindow || undefined,
      title: '关于'
    }

    const window = this.createWindow(config)
    return window
  }

  /**
   * 创建悬浮球窗口
   */
  createFloatingBall(): BrowserWindow {
    const config: WindowConfig = {
      type: WindowType.FLOATING_BALL,
      route: '/floating-ball',
      width: 300,
      height: 300,
      singleton: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true, // 不在任务栏显示
      alwaysOnTop: true, // 始终置顶
      transparent: true, // 透明窗口
      frame: false, // 无边框
      hasShadow: false, // 无阴影
      focusable: true, // 可聚焦以支持拖动
      title: '悬浮球'
    }

    const window = this.createWindow(config)

    // 设置窗口初始位置（屏幕右下角）
    const { screen } = require('electron')
    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize
    const margin = 20
    window.setPosition(screenWidth - config.width! - margin, screenHeight - config.height! - margin)

    // 设置点击穿透，只有非透明区域响应鼠标事件
    window.setIgnoreMouseEvents(true, { forward: true })

    // 取消悬浮球的最小化到托盘行为
    window.removeAllListeners('close')
    window.on('close', (event) => {
      // 悬浮球关闭时直接隐藏，不退出应用
      if (isAppQuittingFn && !isAppQuittingFn()) {
        event.preventDefault()
        window.hide()
      }
    })

    return window
  }

  /**
   * 根据 ID 获取窗口
   */
  getWindow(id: number): BrowserWindow | null {
    return this.registry.getWindowById(id)
  }

  /**
   * 获取主窗口
   */
  getMainWindow(): BrowserWindow | null {
    const mainWindows = this.registry.getWindowsByType(WindowType.MAIN)
    return mainWindows[0] || null
  }

  /**
   * 获取悬浮球窗口
   */
  getFloatingBall(): BrowserWindow | null {
    const floatingBalls = this.registry.getWindowsByType(WindowType.FLOATING_BALL)
    return floatingBalls[0] || null
  }

  /**
   * 获取所有窗口
   */
  getAllWindows(): BrowserWindow[] {
    return this.registry.getAllWindows()
  }

  /**
   * 关闭窗口
   * @param id - 窗口 ID，不传则关闭所有窗口
   * @param returnToPool - 是否归还到窗口池
   */
  closeWindow(id?: number, returnToPool: boolean = false): void {
    if (id !== undefined) {
      const window = this.getWindow(id)
      if (window && !window.isDestroyed()) {
        if (returnToPool && this.poolEnabled && this.windowPool) {
          this.windowPool.release(window)
        } else {
          window.close()
        }
      }
    } else {
      this.getAllWindows().forEach((win) => {
        if (!win.isDestroyed()) {
          win.close()
        }
      })
    }
  }

  /**
   * 聚焦窗口
   */
  focusWindow(id: number): void {
    const window = this.getWindow(id)
    if (window && !window.isDestroyed()) {
      if (window.isMinimized()) {
        window.restore()
      }
      window.focus()
    }
  }

  /**
   * 应用置顶设置到所有窗口
   */
  applyAlwaysOnTopToAll(): void {
    windowStateManager.applyAlwaysOnTopToAll(this.getAllWindows())
  }

  /**
   * 获取窗口信息（内部使用）
   */
  getWindowInfo(id: number) {
    return this.registry.getWindowInfo(id)
  }

  /**
   * 获取窗口池状态
   */
  getPoolState() {
    return this.windowPool?.getState() || null
  }

  /**
   * 获取池化窗口列表
   */
  getPooledWindows() {
    return this.windowPool?.getPooledWindows() || []
  }

  /**
   * 更新窗口池配置
   */
  updatePoolConfig(config: Partial<WindowPoolConfig>): void {
    this.windowPool?.updateConfig(config)
  }

  /**
   * 清理窗口池
   */
  cleanupPool(): void {
    this.windowPool?.cleanup()
  }
}

// 导出单例实例
export const windowManager = new WindowManager()
