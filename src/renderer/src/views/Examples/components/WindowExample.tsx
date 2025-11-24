import { Card, Button, Space, Typography, message, Divider, Input } from 'antd'
import { WindowsOutlined, PlusOutlined } from '@ant-design/icons'
import { windowApi } from '@renderer/api'
import { useState } from 'react'

const { Paragraph } = Typography

export default function WindowExample() {
  const [windowWidth, setWindowWidth] = useState(600)
  const [windowHeight, setWindowHeight] = useState(400)

  const handleCreateWindow = async () => {
    try {
      const result = await windowApi.createWindow({
        width: windowWidth,
        height: windowHeight,
        route: '/about'
      })
      message.success(`创建窗口成功，ID: ${result.id}`)
    } catch (error) {
      message.error('创建窗口失败')
    }
  }

  const handleOpenFloatingBall = async () => {
    try {
      await windowApi.openFloatingBall()
      message.success('悬浮球已打开')
    } catch (error) {
      message.error('打开悬浮球失败')
    }
  }

  const handleGetCurrentWindow = async () => {
    try {
      const info = await windowApi.getCurrentWindow()
      message.info(`当前窗口 ID: ${info?.id}`)
    } catch (error) {
      message.error('获取窗口信息失败')
    }
  }

  const handleMinimizeWindow = async () => {
    try {
      await windowApi.minimizeWindow()
      message.success('窗口已最小化')
    } catch (error) {
      message.error('最小化失败')
    }
  }

  const handleMaximizeWindow = async () => {
    try {
      const result = await windowApi.maximizeWindow()
      message.success(result.isMaximized ? '窗口已最大化' : '窗口已还原')
    } catch (error) {
      message.error('操作失败')
    }
  }

  const handleGetAllWindows = async () => {
    try {
      const windows = await windowApi.getAllWindows()
      message.info(`当前共有 ${windows.length} 个窗口`)
    } catch (error) {
      message.error('获取窗口列表失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <WindowsOutlined />
          <span>窗口管理</span>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>创建新窗口、打开悬浮球等窗口操作</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Paragraph strong>创建自定义窗口</Paragraph>
          <Space wrap>
            <Space.Compact>
              <Input
                style={{ width: 100 }}
                placeholder="宽度"
                type="number"
                value={windowWidth}
                onChange={(e) => setWindowWidth(Number(e.target.value))}
                addonBefore="宽"
              />
              <Input
                style={{ width: 100 }}
                placeholder="高度"
                type="number"
                value={windowHeight}
                onChange={(e) => setWindowHeight(Number(e.target.value))}
                addonBefore="高"
              />
            </Space.Compact>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateWindow}>
              创建窗口
            </Button>
          </Space>
        </div>

        <Divider style={{ margin: '12px 0' }} />

        <div>
          <Paragraph strong>窗口操作</Paragraph>
          <Space wrap>
            <Button onClick={handleOpenFloatingBall}>打开悬浮球</Button>
            <Button onClick={handleGetCurrentWindow}>获取当前窗口信息</Button>
            <Button onClick={handleMinimizeWindow}>最小化窗口</Button>
            <Button onClick={handleMaximizeWindow}>最大化/还原窗口</Button>
            <Button onClick={handleGetAllWindows}>获取所有窗口</Button>
          </Space>
        </div>
      </Space>
    </Card>
  )
}
