import { Card, Button, Space, Typography, message, Tag, Input } from 'antd'
import { SaveOutlined, FolderOpenOutlined, DeleteOutlined } from '@ant-design/icons'
import { loggerApi } from '@renderer/api'
import { useState } from 'react'

const { Paragraph } = Typography

export default function LoggerExample() {
  const [logMessage, setLogMessage] = useState('自定义日志消息')

  const handleLog = (level: 'info' | 'warn' | 'error' | 'debug' | 'verbose') => {
    loggerApi.log({
      level,
      message: logMessage || `这是一条${level}日志`,
      args: ['用户触发', new Date().toISOString()]
    })
    message.success(`${level} 日志已记录`)
  }

  const handleOpenLogDir = async () => {
    try {
      await loggerApi.openDir()
      message.success('日志目录已打开')
    } catch (error) {
      message.error('打开日志目录失败')
    }
  }

  const handleGetLogInfo = async () => {
    try {
      const [sizeResult, filesResult] = await Promise.all([
        loggerApi.getSize(),
        loggerApi.getLogFiles()
      ])

      const sizeInMB = (sizeResult.size / 1024 / 1024).toFixed(2)
      const fileCount = filesResult.files?.length || 0

      message.info(`日志文件: ${fileCount} 个，总大小: ${sizeInMB} MB`)
    } catch (error) {
      message.error('获取日志信息失败')
    }
  }

  const handleClearLogs = async () => {
    try {
      await loggerApi.clear()
      message.success('日志已清空')
    } catch (error) {
      message.error('清空日志失败')
    }
  }

  const handleCleanOldLogs = async () => {
    try {
      const result = await loggerApi.cleanOld(7) // 保留7天
      message.success(`已清理 ${result.deletedCount} 个旧日志文件`)
    } catch (error) {
      message.error('清理日志失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <SaveOutlined />
          <span>日志记录</span>
          <Tag color="blue">调试工具</Tag>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>记录应用运行日志，方便问题排查</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Paragraph strong>记录日志</Paragraph>
          <Space direction="vertical" className="w-full">
            <Input
              placeholder="输入日志消息"
              value={logMessage}
              onChange={(e) => setLogMessage(e.target.value)}
            />
            <Space wrap>
              <Button type="primary" onClick={() => handleLog('info')}>
                Info
              </Button>
              <Button onClick={() => handleLog('debug')}>
                Debug
              </Button>
              <Button onClick={() => handleLog('verbose')}>
                Verbose
              </Button>
              <Button onClick={() => handleLog('warn')}>
                Warn
              </Button>
              <Button danger onClick={() => handleLog('error')}>
                Error
              </Button>
            </Space>
          </Space>
        </div>

        <div>
          <Paragraph strong>日志管理</Paragraph>
          <Space wrap>
            <Button icon={<FolderOpenOutlined />} onClick={handleOpenLogDir}>
              打开日志目录
            </Button>
            <Button onClick={handleGetLogInfo}>
              获取日志信息
            </Button>
            <Button onClick={handleCleanOldLogs}>
              清理旧日志
            </Button>
            <Button icon={<DeleteOutlined />} danger onClick={handleClearLogs}>
              清空所有日志
            </Button>
          </Space>
        </div>
      </Space>
    </Card>
  )
}
