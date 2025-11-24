import { useState, useEffect } from 'react'
import { Button, message, Space } from 'antd'
import {
  FileTextOutlined,
  ReloadOutlined,
  DeleteOutlined,
  ExportOutlined,
  FolderOpenOutlined
} from '@ant-design/icons'
import type { AppSettings } from '@shared/types'
import { loggerApi, dialogApi } from '@renderer/api'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 日志设置组件
 */
export const LogSettings: React.FC<SettingsComponentProps> = () => {
  const [loading, setLoading] = useState(false)
  const [logSize, setLogSize] = useState<number>(0)
  const [logPath, setLogPath] = useState<string>('')
  const [logFiles, setLogFiles] = useState<any[]>([])

  // 格式化字节大小
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
  }

  // 加载日志信息
  const loadLogInfo = async () => {
    setLoading(true)
    try {
      const [sizeResult, dirResult, filesResult] = await Promise.all([
        loggerApi.getSize(),
        loggerApi.getDir(),
        loggerApi.getLogFiles()
      ])
      
      // 解析返回的对象
      const size = typeof sizeResult === 'object' ? sizeResult.size : sizeResult
      const dir = typeof dirResult === 'object' ? dirResult.dir : dirResult
      const files = typeof filesResult === 'object' ? filesResult.files : []
      
      setLogSize(size || 0)
      setLogPath(dir || '')
      setLogFiles(Array.isArray(files) ? files : [])
    } catch (error) {
      console.error('加载日志信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 初始加载
  useEffect(() => {
    loadLogInfo()
  }, [])

  // 清空日志
  const handleClearLogs = () => {
    message.loading({ content: '正在清空日志...', key: 'clearLogs' })
    loggerApi
      .clear()
      .then(() => {
        message.success({ content: '日志已清空', key: 'clearLogs' })
        loadLogInfo()
      })
      .catch((error) => {
        message.error({ content: '清空日志失败', key: 'clearLogs' })
        console.error('清空日志失败:', error)
      })
  }

  // 清理旧日志
  const handleCleanOldLogs = async () => {
    try {
      message.loading({ content: '正在清理旧日志...', key: 'cleanOld' })
      const result = await loggerApi.cleanOld(30)
      const deletedCount = typeof result === 'object' ? result.deletedCount : 0
      
      if (deletedCount > 0) {
        message.success({ content: `已清理 ${deletedCount} 个旧日志文件`, key: 'cleanOld' })
      } else {
        message.info({ content: '没有需要清理的旧日志', key: 'cleanOld' })
      }
      
      await loadLogInfo()
    } catch (error) {
      message.error({ content: '清理旧日志失败', key: 'cleanOld' })
      console.error('清理旧日志失败:', error)
    }
  }

  // 导出日志
  const handleExportLogs = async () => {
    try {
      const result = await dialogApi.showSaveFile({
        title: '导出日志',
        defaultPath: `app-logs-${new Date().toISOString().slice(0, 10)}.log`,
        filters: [{ name: '日志文件', extensions: ['log', 'txt'] }]
      })

      if (result?.filePath) {
        await loggerApi.export(result.filePath)
        message.success('日志导出成功')
      }
    } catch (error) {
      message.error('导出日志失败')
      console.error('导出日志失败:', error)
    }
  }

  // 打开日志目录
  const handleOpenLogDir = async () => {
    try {
      await loggerApi.openDir()
    } catch (error) {
      message.error('打开日志目录失败')
      console.error('打开日志目录失败:', error)
    }
  }

  return (
    <div className="space-y-5">
      {/* 日志信息 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">日志信息</h3>
          <Space size="small">
            <Button
              icon={<FolderOpenOutlined />}
              onClick={handleOpenLogDir}
              size="small"
              disabled={!logPath}
            >
              打开目录
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadLogInfo}
              loading={loading}
              size="small"
              type="primary"
            >
              刷新
            </Button>
          </Space>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <FileTextOutlined className="text-blue-600" />
                <span className="text-sm text-blue-900 font-medium">日志大小</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">{formatBytes(logSize)}</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <FileTextOutlined className="text-green-600" />
                <span className="text-sm text-green-900 font-medium">日志文件数</span>
              </div>
              <div className="text-2xl font-bold text-green-600">{logFiles.length}</div>
            </div>
          </div>

          {logPath && (
            <div className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded">
              <span className="text-gray-600">日志位置: </span>
              <code className="text-xs bg-gray-200 px-2 py-1 rounded">{logPath}</code>
            </div>
          )}
        </div>
      </div>

      {/* 日志操作 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-gray-900 mb-1">日志管理</h3>
          <p className="text-sm text-gray-600">导出、清理或清空日志文件</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Button
            icon={<ExportOutlined />}
            onClick={handleExportLogs}
            block
            size="large"
            className="h-12"
          >
            导出日志
          </Button>
          <Button
            icon={<DeleteOutlined />}
            onClick={handleCleanOldLogs}
            block
            size="large"
            className="h-12"
          >
            清理旧日志
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleClearLogs}
            block
            size="large"
            className="h-12"
          >
            清空所有日志
          </Button>
        </div>
      </div>
    </div>
  )
}
