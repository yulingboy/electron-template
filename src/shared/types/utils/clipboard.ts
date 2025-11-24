/**
 * 剪贴板相关的类型定义
 */

/**
 * 剪贴板内容类型
 */
export type ClipboardType = 'text' | 'html' | 'image' | 'rtf' | 'bookmark'

/**
 * 剪贴板数据
 */
export interface ClipboardData {
  type: ClipboardType
  content: string | Buffer
  timestamp?: Date
}

/**
 * 剪贴板历史项
 */
export interface ClipboardHistoryItem {
  id: string
  type: ClipboardType
  content: string
  preview?: string
  timestamp: Date
  source?: string
}

/**
 * 剪贴板操作选项
 */
export interface ClipboardOptions {
  format?: 'text' | 'html' | 'rtf'
  clear?: boolean
}

/**
 * 剪贴板操作结果
 */
export interface ClipboardResult {
  success: boolean
  type?: ClipboardType
  content?: string
  error?: string
}

