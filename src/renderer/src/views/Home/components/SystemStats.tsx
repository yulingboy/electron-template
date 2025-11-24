import { Card, Progress, Divider, theme, message } from 'antd'
import { ThunderboltOutlined, CopyOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { clipboardApi } from '@renderer/api'

interface SystemStatsProps {
  systemInfo: {
    platform: string
    platformVersion: string
    arch: string
    hostname: string
    cpuModel: string
    cpuCores: number
    totalMemory: number
    freeMemory: number
    uptime: number
    ipv4: string
    electron: string
    chrome: string
    node: string
    v8: string
  } | null
  appInfo: {
    name: string
    version: string
    locale: string
    isPackaged: boolean
  } | null
}

/**
 * 系统统计信息组件
 */
const SystemStats = ({ systemInfo, appInfo }: SystemStatsProps) => {
  const { token } = theme.useToken()
  const [isIpv4Hovered, setIsIpv4Hovered] = useState(false)
  
  // 复制IPv4地址
  const handleCopyIpv4 = async () => {
    if (!systemInfo?.ipv4 || systemInfo.ipv4 === '-') return
    
    try {
      const result = await clipboardApi.writeText(systemInfo.ipv4)
      if (result === true) {
        message.success('IPv4地址已复制')
      } else {
        message.error('复制失败')
      }
    } catch (error) {
      console.error('复制失败:', error)
      message.error('复制失败')
    }
  }
  
  // 计算内存使用百分比
  const memoryUsagePercent = systemInfo 
    ? Math.round(((systemInfo.totalMemory - systemInfo.freeMemory) / systemInfo.totalMemory) * 100)
    : 0

  // 计算运行时长
  const getUptime = () => {
    if (!systemInfo?.uptime) return '0小时'
    const hours = Math.floor(systemInfo.uptime / 3600)
    const days = Math.floor(hours / 24)
    if (days > 0) {
      return `${days}天 ${hours % 24}小时`
    }
    return `${hours}小时`
  }

  return (
    <div className="space-y-4">
      {/* 基础信息卡片 */}
      <Card 
        className="shadow-sm border border-gray-100"
        bordered={false}
        title={<span className="text-gray-700 font-semibold">基础信息</span>}
      >
        <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <span className="text-gray-500">应用版本:</span>
              <span className="text-gray-800 font-medium">{appInfo?.version || '-'}</span>
            </div>
            <Divider type="vertical" className="h-4" />
            <div className="flex items-center gap-1">
              <span className="text-gray-500">Electron:</span>
              <span className="text-gray-800 font-medium">{systemInfo?.electron || '-'}</span>
            </div>
            <Divider type="vertical" className="h-4" />
            <div className="flex items-center gap-1">
              <span className="text-gray-500">Node.js:</span>
              <span className="text-gray-800 font-medium">{systemInfo?.node || '-'}</span>
            </div>
            <Divider type="vertical" className="h-4" />
            <div className="flex items-center gap-1">
              <span className="text-gray-500">系统平台:</span>
              <span className="text-gray-800 font-medium">
                {systemInfo ? `${systemInfo.platform} ${systemInfo.arch}` : '-'}
              </span>
            </div>
          </div>
      </Card>

      {/* 系统资源和运行信息 */}
      <Card 
        className="shadow-sm border border-gray-100 mt-4!"
        bordered={false}
        title={<span className="text-gray-700 font-semibold">系统资源</span>}
      >
        <div className="space-y-6">
            {/* 内存使用 */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ThunderboltOutlined className="text-primary" />
                  <span className="text-gray-600 font-medium">内存使用</span>
                </div>
                <span className="text-gray-800 font-semibold text-sm">
                  {systemInfo ? 
                    `${((systemInfo.totalMemory - systemInfo.freeMemory) / 1024 / 1024 / 1024).toFixed(1)}GB / ${(systemInfo.totalMemory / 1024 / 1024 / 1024).toFixed(1)}GB`
                    : '-'
                  }
                </span>
              </div>
              <Progress 
                percent={memoryUsagePercent} 
                strokeColor={token.colorPrimary}
                trailColor="#f3f4f6"
                strokeWidth={8}
                showInfo={false}
              />
            </div>

            <Divider className="my-4" />

            {/* 运行信息 */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1">
                <span className="text-gray-500">运行时长:</span>
                <span className="text-gray-800 font-medium">{getUptime()}</span>
              </div>
              <Divider type="vertical" className="h-4" />
              <div className="flex items-center gap-1">
                <span className="text-gray-500">CPU核心:</span>
                <span className="text-gray-800 font-medium">{systemInfo?.cpuCores || '-'} 核</span>
              </div>
              <Divider type="vertical" className="h-4" />
              <div className="flex items-center gap-1">
                <span className="text-gray-500">主机名:</span>
                <span className="text-gray-800 font-medium" title={systemInfo?.hostname}>
                  {systemInfo?.hostname || '-'}
                </span>
              </div>
              <Divider type="vertical" className="h-4" />
              <div 
                className="flex items-center gap-1 relative group"
                onMouseEnter={() => setIsIpv4Hovered(true)}
                onMouseLeave={() => setIsIpv4Hovered(false)}
              >
                <span className="text-gray-500">IPv4:</span>
                <span className="text-gray-800 font-medium">{systemInfo?.ipv4 || '-'}</span>
                <CopyOutlined 
                  className={`text-primary cursor-pointer hover:text-primary-dark transition-all ml-1 ${
                    isIpv4Hovered && systemInfo?.ipv4 && systemInfo.ipv4 !== '-' 
                      ? 'opacity-100' 
                      : 'opacity-0'
                  }`}
                  onClick={handleCopyIpv4}
                />
              </div>
            </div>
          </div>
      </Card>
    </div>
  )
}

export default SystemStats
