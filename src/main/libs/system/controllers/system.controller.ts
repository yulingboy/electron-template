import type { IpcMainInvokeEvent } from 'electron'
import { app, nativeTheme, shell } from 'electron'
import { platform, release, arch, hostname, type, cpus, totalmem, freemem, uptime, networkInterfaces } from 'os'
import type { SystemInfo, AppInfo } from '@shared/types'
import { IpcController, IpcHandler } from '../../ipc'

/**
 * 系统模块 IPC 控制器
 */
@IpcController()
export class SystemController {
  @IpcHandler({ operation: '获取系统信息', logError: false })
  async getInfo(_event: IpcMainInvokeEvent) {
    const cpu = cpus()[0]
    
    // 获取IPv4地址
    const getIPv4Address = (): string => {
      const nets = networkInterfaces()
      for (const name of Object.keys(nets)) {
        const netInfo = nets[name]
        if (!netInfo) continue
        
        for (const net of netInfo) {
          if (net.family === 'IPv4' && !net.internal) {
            return net.address
          }
        }
      }
      return '-'
    }

    const info: SystemInfo = {
      platform: platform(),
      platformVersion: release(),
      arch: arch(),
      hostname: hostname(),
      type: type(),
      cpuModel: cpu ? cpu.model : 'Unknown',
      cpuCores: cpus().length,
      totalMemory: totalmem(),
      freeMemory: freemem(),
      uptime: uptime(),
      ipv4: getIPv4Address(),
      electron: process.versions.electron || 'Unknown',
      chrome: process.versions.chrome || 'Unknown',
      node: process.versions.node || 'Unknown',
      v8: process.versions.v8 || 'Unknown'
    }
    
    return { info }
  }

  @IpcHandler({ operation: '获取应用信息', logError: false })
  async getAppInfo(_event: IpcMainInvokeEvent) {
    const info: AppInfo = {
      name: app.getName(),
      version: app.getVersion(),
      appPath: app.getAppPath(),
      userDataPath: app.getPath('userData'),
      locale: app.getLocale(),
      isPackaged: app.isPackaged
    }
    
    return { info }
  }

  @IpcHandler({ operation: '获取系统主题', logError: false })
  async getTheme(_event: IpcMainInvokeEvent) {
    const theme = nativeTheme.shouldUseDarkColors ? 'dark' : 'light'
    return { theme }
  }

  @IpcHandler({ operation: '设置主题源' })
  async setTheme(_event: IpcMainInvokeEvent, theme: 'light' | 'dark' | 'system') {
    nativeTheme.themeSource = theme
    return true
  }

  @IpcHandler({ operation: '在文件夹中显示' })
  async showItemInFolder(_event: IpcMainInvokeEvent, fullPath: string) {
    shell.showItemInFolder(fullPath)
    return true
  }

  @IpcHandler({ operation: '打开路径' })
  async openPath(_event: IpcMainInvokeEvent, path: string) {
    const error = await shell.openPath(path)
    return { error }
  }

  @IpcHandler({ operation: '打开外部链接' })
  async openExternal(_event: IpcMainInvokeEvent, url: string) {
    await shell.openExternal(url)
    return true
  }

  @IpcHandler({ operation: '系统提示音' })
  async beep(_event: IpcMainInvokeEvent) {
    shell.beep()
    return true
  }

  @IpcHandler({ operation: '以管理员重启' })
  async relaunchAsAdmin(_event: IpcMainInvokeEvent) {
    app.relaunch({ args: process.argv.slice(1).concat(['--relaunch']), execPath: process.execPath })
    app.exit(0)
    return true
  }
}
