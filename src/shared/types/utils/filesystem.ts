/**
 * 文件系统相关的类型定义
 */

/**
 * 文件信息接口
 */
export interface FileInfo {
  name: string
  path: string
  size: number
  isFile: boolean
  isDirectory: boolean
  createdAt: Date
  modifiedAt: Date
  extension: string
}

/**
 * 目录项信息
 */
export interface DirectoryItem {
  name: string
  path: string
  type: 'file' | 'directory' | 'symlink'
  size?: number
  modifiedAt?: Date
}

/**
 * 文件读取选项
 */
export interface ReadFileOptions {
  encoding?: BufferEncoding
  flag?: string
}

/**
 * 文件写入选项
 */
export interface WriteFileOptions {
  encoding?: BufferEncoding
  mode?: number
  flag?: string
}

/**
 * 目录扫描选项
 */
export interface ScanDirectoryOptions {
  recursive?: boolean
  includeHidden?: boolean
  maxDepth?: number
  filter?: (item: DirectoryItem) => boolean
}

/**
 * 文件操作结果
 */
export interface FileOperationResult {
  success: boolean
  path?: string
  error?: string
  data?: any
}

/**
 * 文件复制选项
 */
export interface CopyOptions {
  overwrite?: boolean
  errorOnExist?: boolean
  preserveTimestamps?: boolean
  recursive?: boolean
}

/**
 * 文件统计信息
 */
export interface FileStats {
  size: number
  birthtime: Date
  mtime: Date
  atime: Date
  ctime: Date
  isFile: boolean
  isDirectory: boolean
  isSymbolicLink: boolean
}

