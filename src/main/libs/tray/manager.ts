import { app, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { windowManager } from '../window'

/**
 * 托盘管理器类
 * 管理系统托盘图标和菜单
 */
export class TrayManager {
  private tray: Tray | null = null
  private isQuitting = false

  /**
   * 创建托盘
   */
  createTray(): void {
    if (this.tray) {
      return // 已经存在托盘
    }

    try {
      // 加载托盘图标
      const iconPath = this.getTrayIconPath()
      const icon = nativeImage.createFromPath(iconPath)

      // 检查图标是否加载成功
      if (icon.isEmpty()) {
        console.error('托盘图标加载失败:', iconPath)
        // 尝试使用空图标创建托盘
        this.tray = new Tray(nativeImage.createEmpty())
      } else {
        // 创建托盘
        this.tray = new Tray(icon)
      }

      // 设置提示文本
      this.tray.setToolTip('Electron App')

      // 设置托盘菜单
      this.updateTrayMenu()

      // 托盘图标点击事件
      this.setupTrayEvents()

      console.log('托盘创建成功')
    } catch (error) {
      console.error('创建托盘失败:', error)
      this.tray = null
    }
  }

  /**
   * 获取托盘图标路径
   */
  private getTrayIconPath(): string {
    // 根据平台选择合适的图标格式
    if (process.platform === 'win32') {
      // Windows 优先使用 .ico 格式，提供更好的显示效果
      const icoPath = join(__dirname, '../../build/icon.ico')
      const pngPath = join(__dirname, '../../resources/icon.png')
      // 优先使用 ico，如果不存在则使用 png
      return require('fs').existsSync(icoPath) ? icoPath : pngPath
    } else if (process.platform === 'darwin') {
      // macOS 使用 png 格式（系统会自动处理为模板图标）
      return join(__dirname, '../../resources/icon.png')
    } else {
      // Linux 使用 png 格式
      return join(__dirname, '../../resources/icon.png')
    }
  }

  /**
   * 设置托盘事件
   */
  private setupTrayEvents(): void {
    if (!this.tray) return

    // 单击托盘图标显示主窗口
    this.tray.on('click', () => {
      this.showMainWindow()
    })

    // 双击托盘图标显示主窗口
    this.tray.on('double-click', () => {
      this.showMainWindow()
    })
  }

  /**
   * 更新托盘菜单
   */
  updateTrayMenu(): void {
    if (!this.tray) return

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示主窗口',
        click: () => this.showMainWindow()
      },
      {
        label: '显示悬浮球',
        click: () => this.showFloatingBall()
      },
      { type: 'separator' },
      {
        label: '重新加载',
        click: () => {
          const mainWindow = windowManager.getMainWindow()
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.reload()
          }
        }
      },
      {
        label: '开发者工具',
        click: () => {
          const mainWindow = windowManager.getMainWindow()
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.webContents.isDevToolsOpened()) {
              mainWindow.webContents.closeDevTools()
            } else {
              mainWindow.webContents.openDevTools()
            }
          }
        }
      },
      { type: 'separator' },
      {
        label: '关于',
        click: () => {
          windowManager.createAboutWindow()
        }
      },
      {
        label: '退出',
        click: () => this.quit()
      }
    ])

    this.tray.setContextMenu(contextMenu)
  }

  /**
   * 显示主窗口
   */
  showMainWindow(): void {
    const mainWindow = windowManager.getMainWindow()
    if (!mainWindow || mainWindow.isDestroyed()) {
      console.warn('主窗口不存在或已销毁')
      return
    }

    if (mainWindow.isMinimized()) {
      mainWindow.restore()
    }

    mainWindow.show()
    mainWindow.focus()
  }

  /**
   * 显示悬浮球
   */
  showFloatingBall(): void {
    const floatingBall = windowManager.getFloatingBall()
    if (floatingBall && !floatingBall.isDestroyed()) {
      floatingBall.show()
      floatingBall.focus()
    } else {
      // 如果悬浮球不存在，重新创建
      windowManager.createFloatingBall()
    }
  }

  /**
   * 设置托盘提示文本
   */
  setTooltip(text: string): void {
    if (this.tray && !this.tray.isDestroyed()) {
      try {
        this.tray.setToolTip(text)
      } catch (error) {
        console.error('设置托盘提示失败:', error)
      }
    }
  }

  /**
   * 设置正在退出标志
   */
  setQuitting(value: boolean): void {
    this.isQuitting = value
  }

  /**
   * 是否正在退出
   */
  isAppQuitting(): boolean {
    return this.isQuitting
  }

  /**
   * 退出应用
   */
  quit(): void {
    this.isQuitting = true
    app.quit()
  }

  /**
   * 销毁托盘
   */
  destroyTray(): void {
    if (this.tray) {
      try {
        if (!this.tray.isDestroyed()) {
          this.tray.destroy()
        }
      } catch (error) {
        console.error('销毁托盘失败:', error)
      } finally {
        this.tray = null
      }
    }
  }

  /**
   * 获取托盘实例（用于调试）
   */
  getTray(): Tray | null {
    return this.tray
  }

  /**
   * 托盘是否已创建
   */
  hasTray(): boolean {
    return this.tray !== null && !this.tray.isDestroyed()
  }
}

// 导出单例实例
export const trayManager = new TrayManager()
