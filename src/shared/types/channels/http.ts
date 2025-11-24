/**
 * HTTP 请求相关类型定义
 */

/**
 * HTTP 请求选项
 */
export interface HttpRequestOptions {
  /** 请求 URL */
  url: string
  /** 请求方法 */
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'
  /** 请求头 */
  headers?: Record<string, string>
  /** 请求体 */
  body?: any
  /** 超时时间（毫秒） */
  timeout?: number
}

/**
 * HTTP 响应
 */
export interface HttpResponse<T = any> {
  /** 状态码 */
  status: number
  /** 状态文本 */
  statusText: string
  /** 响应头 */
  headers: Record<string, string>
  /** 响应数据 */
  data: T
}

/**
 * 快捷键配置
 */
export interface ShortcutConfig {
  /** 快捷键标识符 */
  id: string
  /** 快捷键组合 */
  accelerator: string
  /** 快捷键描述 */
  description?: string
  /** 是否全局快捷键 */
  global?: boolean
}

/**
 * 快捷键信息
 */
export interface ShortcutInfo extends ShortcutConfig {
  /** 是否已注册 */
  registered: boolean
}
