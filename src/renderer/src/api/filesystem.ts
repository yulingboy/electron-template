/**
 * Filesystem API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { FileInfo } from '@shared/types'

export const filesystemApi = {
  /**
   * readText
   */
  readText: (filePath: string, encoding: BufferEncoding = 'utf-8'): Promise<any> => {
    return invoke('filesystem:readText', filePath, encoding)
  },

  /**
   * 读取文本文件
   */
  writeText: (filePath: string, content: string, encoding: BufferEncoding = 'utf-8'): Promise<any> => {
    return invoke('filesystem:writeText', filePath, content, encoding)
  },

  /**
   * 写入文本文件
   */
  readBinary: (filePath: string): Promise<any> => {
    return invoke('filesystem:readBinary', filePath)
  },

  /**
   * 读取二进制文件
   */
  writeBinary: (filePath: string, data: Uint8Array): Promise<any> => {
    return invoke('filesystem:writeBinary', filePath, data)
  },

  /**
   * 写入二进制文件
   */
  copyFile: (sourcePath: string, targetPath: string): Promise<any> => {
    return invoke('filesystem:copyFile', sourcePath, targetPath)
  },

  /**
   * 复制文件
   */
  moveFile: (oldPath: string, newPath: string): Promise<any> => {
    return invoke('filesystem:moveFile', oldPath, newPath)
  },

  /**
   * 移动文件
   */
  deleteFile: (filePath: string): Promise<any> => {
    return invoke('filesystem:deleteFile', filePath)
  },

  /**
   * 删除文件
   */
  deleteDirectory: (dirPath: string, recursive: boolean = true): Promise<any> => {
    return invoke('filesystem:deleteDirectory', dirPath, recursive)
  },

  /**
   * 删除目录
   */
  exists: (path: string): Promise<any> => {
    return invoke('filesystem:exists', path)
  },

  /**
   * 检查路径是否存在
   */
  getFileInfo: (path: string): Promise<any> => {
    return invoke('filesystem:getFileInfo', path)
  },

  /**
   * listDirectory
   */
  listDirectory: (dirPath: string): Promise<any> => {
    return invoke('filesystem:listDirectory', dirPath)
  },

  /**
   * createDirectory
   */
  createDirectory: (dirPath: string, recursive: boolean = true): Promise<any> => {
    return invoke('filesystem:createDirectory', dirPath, recursive)
  },

  /**
   * 创建目录
   */
  getAppDataPath: (): Promise<any> => {
    return invoke('filesystem:getAppDataPath')
  },

  /**
   * 创建目录
   */
  getDocumentsPath: (): Promise<any> => {
    return invoke('filesystem:getDocumentsPath')
  },

  /**
   * 获取应用数据路径
   */
  getDownloadsPath: (): Promise<any> => {
    return invoke('filesystem:getDownloadsPath')
  },

  /**
   * 获取文档路径
   */
  getDesktopPath: (): Promise<any> => {
    return invoke('filesystem:getDesktopPath')
  },

  /**
   * 获取下载路径
   */
  getTempPath: (): Promise<any> => {
    return invoke('filesystem:getTempPath')
  },

  /**
   * 获取桌面路径
   */
  getHomePath: (): Promise<any> => {
    return invoke('filesystem:getHomePath')
  },

}
