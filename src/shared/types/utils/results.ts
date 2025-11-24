/**
 * IPC 调用返回值类型定义
 * 用于定义各个模块的返回值类型
 */

// ========== 剪贴板模块返回值 ==========

/** 读取文本结果 */
export interface ReadTextResult {
  text: string
}

/** 读取图片结果 */
export interface ReadImageResult {
  image: string
}

/** 检查文本结果 */
export interface HasTextResult {
  hasText: boolean
}

/** 检查图片结果 */
export interface HasImageResult {
  hasImage: boolean
}

/** 获取格式结果 */
export interface GetFormatsResult {
  formats: string[]
}

/** 读取 HTML 结果 */
export interface ReadHTMLResult {
  html: string
}

// ========== 对话框模块返回值 ==========

/** 对话框响应结果 */
export interface DialogResponseResult {
  response: number
}

/** 确认对话框结果 */
export interface ConfirmDialogResult {
  confirmed: boolean
}

/** 文件路径列表结果 */
export interface FilePathsResult {
  filePaths: string[]
}

/** 文件路径结果(单个) */
export interface FilePathResult {
  filePath: string | null
}

// ========== 文件系统模块返回值 ==========

/** 文件内容结果 */
export interface FileContentResult {
  content: string
}

/** 二进制数据结果 */
export interface BinaryDataResult {
  data: Uint8Array
}

/** 路径存在性结果 */
export interface ExistsResult {
  exists: boolean
}

/** 文件信息结果 */
export interface FileInfoResultData {
  info: import('./filesystem').FileInfo
}

/** 目录内容结果 */
export interface DirectoryFilesResult {
  files: import('./filesystem').DirectoryItem[]
}

/** 路径结果 */
export interface PathResult {
  path: string
}

// ========== 通知模块返回值 ==========

/** 通知支持结果 */
export interface NotificationSupportResult {
  supported: boolean
}

// ========== 系统模块返回值 ==========

/** 系统信息结果 */
export interface SystemInfoResult {
  info: import('./system').SystemInfo
}

/** 应用信息结果 */
export interface AppInfoResult {
  info: import('./system').AppInfo
}

/** 显示器列表结果 */
export interface DisplaysResult {
  displays: import('./system').DisplayInfo[]
}

/** 显示器结果 */
export interface DisplayResult {
  display: import('./system').DisplayInfo
}

/** 电源信息结果 */
export interface PowerInfoResult {
  info: import('./system').PowerInfo
}

/** 暗色主题结果 */
export interface IsDarkThemeResult {
  isDark: boolean
}

/** 主题结果 */
export interface ThemeResult {
  theme: 'light' | 'dark' | 'system'
}

/** 版本结果 */
export interface VersionResult {
  version: string
}

/** 名称结果 */
export interface NameResult {
  name: string
}

/** 语言结果 */
export interface LocaleResult {
  locale: string
}

/** 语言列表结果 */
export interface LanguagesResult {
  languages: string[]
}

/** 打包状态结果 */
export interface PackagedResult {
  packaged: boolean
}

/** 打开路径结果 */
export interface OpenPathResult {
  error: string
}

/** 移到回收站结果 */
export interface MoveToTrashResult {
  success: boolean
}

// ========== 日志模块返回值 ==========

/** 日志路径结果 */
export interface LogPathResult {
  path: string
}

/** 日志目录结果 */
export interface LogDirResult {
  dir: string
}

/** 日志内容结果 */
export interface LogsResult {
  logs: string
}

/** 日志大小结果 */
export interface LogSizeResult {
  size: number
}

// ========== 窗口模块返回值 ==========

/** 窗口详细信息结果 */
export interface WindowDetailResult {
  id: number
  type: import('../window').WindowType
  createdAt: Date
  title: string
}

/** 窗口列表结果 */
export interface WindowListResult {
  windows: import('../window').WindowInfo[]
}

/** 窗口数量结果 */
export interface WindowCountResult {
  count: number
}
