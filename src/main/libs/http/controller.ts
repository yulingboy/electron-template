import type { IpcMainInvokeEvent } from 'electron'
import axios, { type AxiosRequestConfig } from 'axios'
import type { HttpRequestOptions, HttpResponse } from '@shared/types'
import { IpcController, IpcHandler } from '../ipc'

/**
 * HTTP 控制器
 * 处理 HTTP 请求相关的 IPC 操作
 */
@IpcController()
export class HttpController {
  /**
   * 发送 HTTP 请求
   */
  @IpcHandler({ operation: '发送 HTTP 请求' })
  async request(_event: IpcMainInvokeEvent, options: HttpRequestOptions) {
    const { url, method = 'GET', headers = {}, body, timeout = 30000 } = options

    try {
      const config: AxiosRequestConfig = {
        url,
        method,
        headers,
        timeout,
        data: body
      }

      const response = await axios(config)

      const result: HttpResponse = {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers as Record<string, string>,
        data: response.data
      }

      return result
    } catch (error: any) {
      if (error.response) {
        // 服务器响应了错误状态码
        return {
          status: error.response.status,
          statusText: error.response.statusText,
          headers: error.response.headers as Record<string, string>,
          data: error.response.data
        }
      }
      throw error
    }
  }

  /**
   * 发送 GET 请求
   */
  @IpcHandler({ operation: '发送 GET 请求' })
  async get(_event: IpcMainInvokeEvent, url: string, headers?: Record<string, string>) {
    return this.request(_event, { url, method: 'GET', headers })
  }

  /**
   * 发送 POST 请求
   */
  @IpcHandler({ operation: '发送 POST 请求' })
  async post(_event: IpcMainInvokeEvent, url: string, body?: any, headers?: Record<string, string>) {
    return this.request(_event, { url, method: 'POST', body, headers })
  }

  /**
   * 下载文件
   */
  @IpcHandler({ operation: '下载文件' })
  async download(_event: IpcMainInvokeEvent, url: string, savePath: string) {
    const fs = await import('fs/promises')
    const response = await this.get(_event, url)

    if (response.status !== 200) {
      throw new Error(`Download failed with status ${response.status}`)
    }

    // 如果响应数据是字符串，写入文件
    if (typeof response.data === 'string') {
      await fs.writeFile(savePath, response.data, 'utf-8')
    } else {
      await fs.writeFile(savePath, JSON.stringify(response.data), 'utf-8')
    }

    return { success: true, path: savePath }
  }
}
