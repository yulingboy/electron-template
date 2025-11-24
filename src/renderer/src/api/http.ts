/**
 * Http API
 * 自动生成 - 请勿手动修改
 */

import { invoke } from './interceptor'
import type { HttpRequestOptions, HttpResponse } from '@shared/types'

export const httpApi = {
  /**
   * 发送 HTTP 请求
   */
  request: (options: HttpRequestOptions): Promise<any> => {
    return invoke('http:request', options)
  },

  /**
   * 发送 GET 请求
   */
  get: (url: string, headers?: Record<string, string>): Promise<any> => {
    return invoke('http:get', url, headers)
  },

  /**
   * 发送 GET 请求
   */
  post: (url: string, body?: any, headers?: Record<string, string>): Promise<any> => {
    return invoke('http:post', url, body, headers)
  },

  /**
   * 发送 GET 请求
   */
  download: (url: string, savePath: string): Promise<any> => {
    return invoke('http:download', url, savePath)
  },

}
