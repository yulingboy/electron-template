import AutoLaunch from 'auto-launch'
import { app } from 'electron'

/**
 * AutoLaunch 实例
 */
let autoLauncher: AutoLaunch | null = null

/**
 * 初始化 AutoLaunch
 */
export function initAutoLaunch(): void {
  if (!autoLauncher) {
    autoLauncher = new AutoLaunch({
      name: app.getName(),
      path: process.execPath,
      isHidden: false // 默认不隐藏启动，会根据设置动态调整
    })
  }
}

/**
 * 启用开机自启
 * @param launchMinimized - 是否最小化启动
 */
export async function enableAutoLaunch(launchMinimized: boolean = false): Promise<void> {
  initAutoLaunch()
  
  if (!autoLauncher) {
    throw new Error('AutoLaunch 未初始化')
  }

  try {
    const isEnabled = await autoLauncher.isEnabled()
    
    if (!isEnabled) {
      // 如果需要最小化启动，重新创建实例
      if (launchMinimized) {
        autoLauncher = new AutoLaunch({
          name: app.getName(),
          path: process.execPath,
          isHidden: true
        })
      }
      
      await autoLauncher.enable()
    } else {
      // 已启用，检查是否需要更新隐藏状态
      const currentHidden = await isAutoLaunchHidden()
      if (currentHidden !== launchMinimized) {
        // 需要更新，先禁用再启用
        await autoLauncher.disable()
        
        autoLauncher = new AutoLaunch({
          name: app.getName(),
          path: process.execPath,
          isHidden: launchMinimized
        })
        
        await autoLauncher.enable()
      }
    }
  } catch (error) {
    throw new Error(`启用开机自启失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

/**
 * 禁用开机自启
 */
export async function disableAutoLaunch(): Promise<void> {
  initAutoLaunch()
  
  if (!autoLauncher) {
    throw new Error('AutoLaunch 未初始化')
  }

  try {
    const isEnabled = await autoLauncher.isEnabled()
    if (isEnabled) {
      await autoLauncher.disable()
    }
  } catch (error) {
    throw new Error(`禁用开机自启失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

/**
 * 检查开机自启是否启用
 */
export async function isAutoLaunchEnabled(): Promise<boolean> {
  initAutoLaunch()
  
  if (!autoLauncher) {
    return false
  }

  try {
    return await autoLauncher.isEnabled()
  } catch (error) {
    console.error('检查开机自启状态失败:', error)
    return false
  }
}

/**
 * 检查是否隐藏启动（私有辅助函数）
 */
async function isAutoLaunchHidden(): Promise<boolean> {
  if (!autoLauncher) {
    return false
  }

  // auto-launch 没有直接的方法获取 isHidden 状态
  // 这里通过检查实例的配置来判断
  return (autoLauncher as any).opts?.isHidden || false
}

/**
 * 应用开机自启设置
 * @param enabled - 是否启用
 * @param launchMinimized - 是否最小化启动
 */
export async function applyAutoLaunchSettings(
  enabled: boolean,
  launchMinimized: boolean = false
): Promise<void> {
  try {
    if (enabled) {
      await enableAutoLaunch(launchMinimized)
    } else {
      await disableAutoLaunch()
    }
  } catch (error) {
    console.error('应用开机自启设置失败:', error)
    throw error
  }
}
