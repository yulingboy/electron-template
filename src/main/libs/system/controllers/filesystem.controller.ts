import type { IpcMainInvokeEvent } from 'electron'
import { promises as fs } from 'fs'
import { join, dirname, basename, extname } from 'path'
import { app } from 'electron'
import type { FileInfo } from '@shared/types'
import { IpcController, IpcHandler } from '../../ipc'

/**
 * 文件系统模块 IPC 控制器
 */
@IpcController()
export class FilesystemController {
  @IpcHandler({ operation: '读取文本文件' })
  async readText(
    _event: IpcMainInvokeEvent,
    filePath: string,
    encoding: BufferEncoding = 'utf-8'
  ) {
    try {
      const content = await fs.readFile(filePath, encoding)
      return { content }
    } catch (error) {
      throw new Error(`读取文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '写入文本文件' })
  async writeText(
    _event: IpcMainInvokeEvent,
    filePath: string,
    content: string,
    encoding: BufferEncoding = 'utf-8'
  ) {
    try {
      const dir = dirname(filePath)
      await fs.mkdir(dir, { recursive: true })
      await fs.writeFile(filePath, content, encoding)
      return true
    } catch (error) {
      throw new Error(`写入文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '读取二进制文件' })
  async readBinary(_event: IpcMainInvokeEvent, filePath: string) {
    try {
      const buffer = await fs.readFile(filePath)
      return { data: new Uint8Array(buffer) }
    } catch (error) {
      throw new Error(`读取文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '写入二进制文件' })
  async writeBinary(_event: IpcMainInvokeEvent, filePath: string, data: Uint8Array) {
    try {
      const dir = dirname(filePath)
      await fs.mkdir(dir, { recursive: true })
      await fs.writeFile(filePath, Buffer.from(data))
      return true
    } catch (error) {
      throw new Error(`写入文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '复制文件' })
  async copyFile(_event: IpcMainInvokeEvent, sourcePath: string, targetPath: string) {
    try {
      const dir = dirname(targetPath)
      await fs.mkdir(dir, { recursive: true })
      await fs.copyFile(sourcePath, targetPath)
      return true
    } catch (error) {
      throw new Error(`复制文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '移动文件' })
  async moveFile(_event: IpcMainInvokeEvent, oldPath: string, newPath: string) {
    try {
      const dir = dirname(newPath)
      await fs.mkdir(dir, { recursive: true })
      await fs.rename(oldPath, newPath)
      return true
    } catch (error) {
      throw new Error(`移动文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '删除文件' })
  async deleteFile(_event: IpcMainInvokeEvent, filePath: string) {
    try {
      await fs.unlink(filePath)
      return true
    } catch (error) {
      throw new Error(`删除文件失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '删除目录' })
  async deleteDirectory(_event: IpcMainInvokeEvent, dirPath: string, recursive: boolean = true) {
    try {
      await fs.rm(dirPath, { recursive, force: true })
      return true
    } catch (error) {
      throw new Error(`删除目录失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '检查路径是否存在', logError: false })
  async exists(_event: IpcMainInvokeEvent, path: string) {
    try {
      await fs.access(path)
      return { exists: true }
    } catch {
      return { exists: false }
    }
  }

  @IpcHandler({ operation: '获取文件信息' })
  async getFileInfo(_event: IpcMainInvokeEvent, path: string) {
    try {
      const stats = await fs.stat(path)
      const name = basename(path)
      const extension = extname(path)

      const info: FileInfo = {
        name,
        path,
        size: stats.size,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        extension: extension.slice(1)
      }
      return { info }
    } catch (error) {
      throw new Error(`获取文件信息失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '列出目录内容' })
  async listDirectory(_event: IpcMainInvokeEvent, dirPath: string) {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })
      const fileInfos: FileInfo[] = []

      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name)
        const stats = await fs.stat(fullPath)
        const extension = extname(entry.name)

        fileInfos.push({
          name: entry.name,
          path: fullPath,
          size: stats.size,
          isFile: stats.isFile(),
          isDirectory: stats.isDirectory(),
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
          extension: extension.slice(1)
        })
      }

      return { files: fileInfos }
    } catch (error) {
      throw new Error(`列出目录失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({ operation: '创建目录' })
  async createDirectory(_event: IpcMainInvokeEvent, dirPath: string, recursive: boolean = true) {
    try {
      await fs.mkdir(dirPath, { recursive })
      return true
    } catch (error) {
      throw new Error(`创建目录失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  @IpcHandler({
    operation: '获取应用数据路径',
    logError: false
  })
  async getAppDataPath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('userData') }
  }

  @IpcHandler({
    operation: '获取文档路径',
    logError: false
  })
  async getDocumentsPath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('documents') }
  }

  @IpcHandler({
    operation: '获取下载路径',
    logError: false
  })
  async getDownloadsPath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('downloads') }
  }

  @IpcHandler({
    operation: '获取桌面路径',
    logError: false
  })
  async getDesktopPath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('desktop') }
  }

  @IpcHandler({
    operation: '获取临时路径',
    logError: false
  })
  async getTempPath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('temp') }
  }

  @IpcHandler({
    operation: '获取用户主目录路径',
    logError: false
  })
  async getHomePath(_event: IpcMainInvokeEvent) {
    return { path: app.getPath('home') }
  }
}
