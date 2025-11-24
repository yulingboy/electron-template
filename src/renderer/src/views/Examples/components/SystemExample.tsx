import { useState } from 'react'
import { Card, Button, Space, Typography, message, Badge, Descriptions } from 'antd'
import { SettingOutlined, ReloadOutlined } from '@ant-design/icons'
import { systemApi } from '@renderer/api'

const { Paragraph } = Typography

export default function SystemExample() {
  const [systemInfo, setSystemInfo] = useState<any>(null)
  const [appInfo, setAppInfo] = useState<any>(null)

  const handleGetSystemInfo = async () => {
    try {
      const result = await systemApi.getInfo()
      // API 返回 { info: {...} } 格式
      setSystemInfo(result.info)
      message.success('系统信息获取成功')
    } catch (error) {
      message.error('获取系统信息失败')
    }
  }

  const handleGetAppInfo = async () => {
    try {
      const result = await systemApi.getAppInfo()
      // API 返回 { info: {...} } 格式
      setAppInfo(result.info)
      message.success('应用信息获取成功')
    } catch (error) {
      message.error('获取应用信息失败')
    }
  }

  const handleOpenExternal = async () => {
    try {
      await systemApi.openExternal('https://github.com')
      message.success('已在浏览器中打开')
    } catch (error) {
      message.error('打开链接失败')
    }
  }

  const handleBeep = async () => {
    try {
      await systemApi.beep()
      message.info('已播放系统提示音')
    } catch (error) {
      message.error('播放提示音失败')
    }
  }

  const handleGetTheme = async () => {
    try {
      const theme = await systemApi.getTheme()
      message.info(`当前系统主题: ${theme}`)
    } catch (error) {
      message.error('获取主题失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <SettingOutlined />
          <span>系统信息</span>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>获取操作系统、硬件和应用信息</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Space wrap>
            <Button type="primary" icon={<ReloadOutlined />} onClick={handleGetSystemInfo}>
              获取系统信息
            </Button>
            <Button onClick={handleGetAppInfo}>
              获取应用信息
            </Button>
            <Button onClick={handleOpenExternal}>
              打开外部链接
            </Button>
            <Button onClick={handleBeep}>
              播放提示音
            </Button>
            <Button onClick={handleGetTheme}>
              获取系统主题
            </Button>
          </Space>
        </div>

        {systemInfo && (
          <Card size="small" className="bg-gray-50" title="系统信息">
            <Descriptions column={2} size="small">
              <Descriptions.Item label="操作系统">
                <Badge status="processing" />
                {systemInfo.platform}
              </Descriptions.Item>
              <Descriptions.Item label="系统版本">
                {systemInfo.platformVersion}
              </Descriptions.Item>
              <Descriptions.Item label="架构">
                {systemInfo.arch}
              </Descriptions.Item>
              <Descriptions.Item label="主机名">
                {systemInfo.hostname}
              </Descriptions.Item>
              <Descriptions.Item label="总内存">
                {(systemInfo.totalMemory / 1024 / 1024 / 1024).toFixed(2)} GB
              </Descriptions.Item>
              <Descriptions.Item label="可用内存">
                {(systemInfo.freeMemory / 1024 / 1024 / 1024).toFixed(2)} GB
              </Descriptions.Item>
              <Descriptions.Item label="CPU" span={2}>
                {systemInfo.cpuModel} ({systemInfo.cpuCores} 核心)
              </Descriptions.Item>
              <Descriptions.Item label="运行时间">
                {Math.floor(systemInfo.uptime / 3600)} 小时
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {appInfo && (
          <Card size="small" className="bg-gray-50" title="应用信息">
            <Descriptions column={2} size="small">
              <Descriptions.Item label="应用名称">
                {appInfo.name}
              </Descriptions.Item>
              <Descriptions.Item label="应用版本">
                {appInfo.version}
              </Descriptions.Item>
              <Descriptions.Item label="Electron版本">
                {systemInfo?.electron || 'Unknown'}
              </Descriptions.Item>
              <Descriptions.Item label="Chrome版本">
                {systemInfo?.chrome || 'Unknown'}
              </Descriptions.Item>
              <Descriptions.Item label="Node版本">
                {systemInfo?.node || 'Unknown'}
              </Descriptions.Item>
              <Descriptions.Item label="V8版本">
                {systemInfo?.v8 || 'Unknown'}
              </Descriptions.Item>
              <Descriptions.Item label="是否打包">
                {appInfo.isPackaged ? '是' : '否'}
              </Descriptions.Item>
              <Descriptions.Item label="区域设置">
                {appInfo.locale}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Space>
    </Card>
  )
}
