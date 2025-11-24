import { useState, useEffect } from 'react'
import { Button, Modal, message, Statistic, Space } from 'antd'
import { DeleteOutlined, ReloadOutlined, FolderOutlined, FileOutlined, FolderOpenOutlined, ClockCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import type { AppSettings, CacheStats } from '@shared/types'
import { cacheApi, systemApi } from '@renderer/api'

interface SettingsComponentProps {
  settings: AppSettings
  onUpdate: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<boolean>
}

/**
 * 缓存设置组件
 */
export const CacheSettings: React.FC<SettingsComponentProps> = () => {
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [clearing, setClearing] = useState(false)

  // 格式化字节大小
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
  }

  // 获取缓存统计信息
  const loadCacheStats = async () => {
    setLoading(true)
    try {
      const stats = await cacheApi.getStats()
      setCacheStats(stats)
    } catch (error) {
      message.error('获取缓存信息失败')
      console.error('Failed to load cache stats:', error)
    } finally {
      setLoading(false)
    }
  }

  // 初始加载
  useEffect(() => {
    loadCacheStats()
  }, [])

  // 清除所有缓存
  const handleClearCache = () => {
    Modal.confirm({
      title: '清除所有缓存',
      content: '确定要清除所有应用缓存吗？这将删除临时文件和数据。',
      okText: '确定',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        setClearing(true)
        try {
          const result = await cacheApi.clearAll()
          if (result.success) {
            message.success(result.message)
            await loadCacheStats()
          } else {
            message.error(result.message)
          }
        } catch (error) {
          message.error('清除缓存失败')
          console.error('Failed to clear cache:', error)
        } finally {
          setClearing(false)
        }
      }
    })
  }

  const handleClearExpired = async () => {
    setClearing(true)
    try {
      const result = await cacheApi.clearExpired()
      if (result.success) {
        if (result.deletedCount > 0) {
          message.success(`已清理 ${result.deletedCount} 个过期文件`)
        } else {
          message.info('没有找到过期缓存')
        }
        await loadCacheStats()
      }
    } catch (error) {
      message.error('清理过期缓存失败')
      console.error('Failed to clear expired cache:', error)
    } finally {
      setClearing(false)
    }
  }

  // 打开缓存目录
  const handleOpenCacheDir = async () => {
    if (!cacheStats?.cachePath) {
      message.error('缓存路径不可用')
      return
    }
    try {
      await systemApi.openPath(cacheStats.cachePath)
    } catch (error) {
      message.error('打开缓存目录失败')
      console.error('Failed to open cache directory:', error)
    }
  }

  return (
    <div className="space-y-5">
      {/* 缓存统计信息 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">缓存使用情况</h3>
          <Space size="small">
            <Button
              icon={<FolderOpenOutlined />}
              onClick={handleOpenCacheDir}
              size="small"
              disabled={!cacheStats?.cachePath}
            >
              打开目录
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadCacheStats}
              loading={loading}
              size="small"
              type="primary"
            >
              刷新
            </Button>
          </Space>
        </div>

        {cacheStats ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
                <Statistic
                  title={<span className="text-blue-900 font-medium">缓存大小</span>}
                  value={formatBytes(cacheStats.totalSize)}
                  prefix={<FolderOutlined className="text-blue-600" />}
                  valueStyle={{ color: '#1890ff', fontSize: '24px', fontWeight: 'bold' }}
                />
              </div>
              <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
                <Statistic
                  title={<span className="text-green-900 font-medium">文件数量</span>}
                  value={cacheStats.fileCount}
                  prefix={<FileOutlined className="text-green-600" />}
                  valueStyle={{ color: '#52c41a', fontSize: '24px', fontWeight: 'bold' }}
                />
              </div>
            </div>

            {cacheStats.lastCleanTime && (
              <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded">
                <ClockCircleOutlined />
                <span>上次清理时间: {new Date(cacheStats.lastCleanTime).toLocaleString('zh-CN')}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            暂无缓存数据
          </div>
        )}
      </div>

      {/* 缓存操作 */}
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-gray-900 mb-1">缓存管理</h3>
          <p className="text-sm text-gray-600">清理缓存可以释放磁盘空间并提升应用性能</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            icon={<DeleteOutlined />}
            onClick={handleClearExpired}
            loading={clearing}
            block
            size="large"
            className="h-14"
          >
            <div className="flex flex-col items-center">
              <span className="font-medium">清理过期缓存</span>
              <span className="text-xs text-gray-500">删除超过保存期限的文件</span>
            </div>
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleClearCache}
            loading={clearing}
            block
            size="large"
            className="h-14"
          >
            <div className="flex flex-col items-center">
              <span className="font-medium">清除所有缓存</span>
              <span className="text-xs opacity-75">删除全部临时文件</span>
            </div>
          </Button>
        </div>
      </div>

      {/* 缓存说明 */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <InfoCircleOutlined className="text-blue-600 text-lg mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">关于缓存</h4>
            <ul className="text-xs text-blue-700 space-y-1.5 leading-relaxed">
              <li>• 缓存可以提高应用响应速度和用户体验</li>
              <li>• 建议定期清理过期缓存以释放磁盘空间</li>
              <li>• 清除缓存不会影响您的数据安全和应用功能</li>
              {cacheStats?.cachePath && (
                <li className="flex items-center gap-1">
                  • 缓存位置: 
                  <code className="px-1.5 py-0.5 bg-blue-100 rounded text-blue-800 font-mono">
                    {cacheStats.cachePath}
                  </code>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
