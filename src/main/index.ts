import { app, ipcMain, dialog } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { windowManager, WindowManager, trayManager, registerIpcHandlers, cacheManager, databaseManager } from './libs'
import { settingsManager } from './modules'
import { windowStateManager } from './libs/window'
import { logger } from './libs/logger/logger'

/**
 * 全局异常处理
 */
process.on('uncaughtException', (error) => {
  logger.error('未捕获的异常:', error)
  console.error('未捕获的异常:', error)
  
  // 显示错误对话框
  dialog.showErrorBox('应用错误', `发生未捕获的异常:\n${error.message}\n\n应用将退出。`)
  
  process.exit(1)
})

/**
 * 未处理的 Promise 拒绝
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('未处理的 Promise 拒绝:', reason)
  console.error('未处理的 Promise 拒绝 at:', promise, 'reason:', reason)
  
  // 显示错误对话框
  const message = reason instanceof Error ? reason.message : String(reason)
  dialog.showErrorBox('应用错误', `发生未处理的 Promise 拒绝:\n${message}\n\n应用将退出。`)
  
  process.exit(1)
})

/**
 * 单例锁 - 确保应用只能运行一个实例
 */
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  // 如果获取单例锁失败，说明已有实例在运行，直接退出
  console.log('应用已在运行，退出当前实例')
  app.quit()
} else {
  // 当第二个实例尝试启动时，聚焦到第一个实例的主窗口
  app.on('second-instance', () => {
    const mainWindow = windowManager.getMainWindow()
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

/**
 * 初始化应用
 */
async function initializeApp(): Promise<void> {
  // 为Windows设置应用用户模型ID
  electronApp.setAppUserModelId('com.electron')

  // 初始化设置
  await settingsManager.initialize()

  // 初始化数据库管理器
  await databaseManager.initialize()

  // 初始化缓存管理器
  await cacheManager.initialize()

  // 初始化窗口状态管理器
  await windowStateManager.initialize()

  // 应用硬件加速设置（需要在创建窗口之前）
  settingsManager.applyHardwareAcceleration()

  // 应用主题设置
  settingsManager.applyTheme()

  // 应用开机自启设置
  settingsManager.applyAutoLaunch()

  // 在开发环境中按F12默认打开或关闭开发者工具
  // 在生产环境中忽略CommandOrControl + R快捷键
  // 详见 https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 设置窗口管理器的退出状态检查函数
  WindowManager.setIsAppQuittingChecker(() => trayManager.isAppQuitting())

  // 注册 IPC 处理器
  registerIpcHandlers()

  // 注册悬浮球点击穿透控制
  ipcMain.on('set-ignore-mouse-events', (_event, ignore, options) => {
    const window = windowManager.getFloatingBall()
    if (window && !window.isDestroyed()) {
      window.setIgnoreMouseEvents(ignore, options)
    }
  })

  // 创建托盘
  trayManager.createTray()

  // 创建主窗口
  windowManager.createMainWindow()

  // 根据设置决定是否创建悬浮球
  const shouldOpenFloatingBall = settingsManager.getSetting('openFloatingBall')
  if (shouldOpenFloatingBall) {
    windowManager.createFloatingBall()
  }

  console.log('应用已启动')
}

/**
 * 设置应用生命周期事件
 */
function setupAppLifecycle(): void {
  // 在macOS上，当点击 dock 图标且没有其他窗口打开时，重新创建一个窗口是常见行为
  app.on('activate', () => {
    if (windowManager.getAllWindows().length === 0) {
      windowManager.createMainWindow()
    }
  })

  // 当所有窗口都关闭时，不退出应用，保持托盘运行
  app.on('window-all-closed', () => {
    // 所有平台都不退出，保持托盘运行
    // 用户可以通过托盘菜单退出应用
  })
}

/**
 * 应用退出前的清理工作
 */
app.on('before-quit', async () => {
  trayManager.setQuitting(true)
})

// 此方法将在Electron初始化完成并准备好创建浏览器窗口时调用
// 某些API只能在此事件发生后使用
app.whenReady().then(() => {
  initializeApp()
  setupAppLifecycle()
})
