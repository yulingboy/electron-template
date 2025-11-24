import type { IpcMainInvokeEvent } from 'electron'
import { shell } from 'electron'
import type { LogData } from '@shared/types'
import { IpcController, IpcHandler } from '../../libs'
import { logger } from './logger'

/**
 * 日志模块 IPC 控制器
 */
@IpcController()
export class LoggerController {
  @IpcHandler({ operation: '记录日志', logError: false })
  async log(_event: IpcMainInvokeEvent, data: LogData) {
    const prefix = '[Renderer]'

    switch (data.level) {
      case 'error':
        logger.error(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'warn':
        logger.warn(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'info':
        logger.info(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'verbose':
        logger.verbose(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'debug':
        logger.debug(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'silly':
        logger.silly(`${prefix} ${data.message}`, ...(data.args || []))
        break
      case 'perf':
        if (data.startTime !== undefined) {
          logger.perf(`${prefix} ${data.message}`, data.startTime)
        }
        break
      case 'exception':
        if (data.error) {
          const error = new Error(data.error.message)
          error.stack = data.error.stack
          error.name = data.error.name || 'Error'
          logger.exception(error, data.context ? `${prefix} ${data.context}` : prefix)
        }
        break
      default:
        logger.info(`${prefix} ${data.message}`, ...(data.args || []))
    }

    return true
  }

  @IpcHandler({
    operation: '获取日志文件路径',
    logError: false
  })
  async getPath(_event: IpcMainInvokeEvent) {
    return { path: logger.getFilePath() }
  }

  @IpcHandler({ operation: '获取日志目录', logError: false })
  async getDir(_event: IpcMainInvokeEvent) {
    return { dir: logger.getLogDir() }
  }

  @IpcHandler({ operation: '获取所有日志文件' })
  async getLogFiles(_event: IpcMainInvokeEvent) {
    const files = await logger.getLogFiles()
    return { files }
  }

  @IpcHandler({ operation: '获取最近日志' })
  async getRecent(_event: IpcMainInvokeEvent, lines: number = 100) {
    const logs = await logger.getRecentLogs(lines)
    return { logs }
  }

  @IpcHandler({ operation: '获取日志文件大小' })
  async getSize(_event: IpcMainInvokeEvent) {
    return { size: await logger.getLogSize() }
  }

  @IpcHandler({ operation: '清空日志', logSuccess: true })
  async clear(_event: IpcMainInvokeEvent) {
    await logger.clearLogs()
    return true
  }

  @IpcHandler({ operation: '清理旧日志', logSuccess: true })
  async cleanOld(_event: IpcMainInvokeEvent, daysToKeep: number = 30) {
    const deletedCount = await logger.cleanOldLogs(daysToKeep)
    return { deletedCount }
  }

  @IpcHandler({ operation: '导出日志', logSuccess: true })
  async export(_event: IpcMainInvokeEvent, targetPath: string) {
    await logger.exportLogs(targetPath)
    return true
  }

  @IpcHandler({ operation: '打开日志目录' })
  async openDir(_event: IpcMainInvokeEvent) {
    const dir = logger.getLogDir()
    await shell.openPath(dir)
    return true
  }
}
