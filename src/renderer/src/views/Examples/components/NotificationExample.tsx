import { Card, Button, Space, Typography, message, Input, Switch } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import { notificationApi } from '@renderer/api'
import { useState } from 'react'

const { Paragraph } = Typography

export default function NotificationExample() {
  const [title, setTitle] = useState('示例通知')
  const [body, setBody] = useState('这是一个系统通知示例 📢')
  const [silent, setSilent] = useState(false)

  const handleShowNotification = async () => {
    try {
      await notificationApi.show({
        title,
        body,
        silent
      })
      message.success('通知已发送')
    } catch (error) {
      message.error('发送通知失败')
    }
  }

  const handleShowQuickNotification = async (type: 'info' | 'success' | 'warning' | 'error') => {
    const configs = {
      info: { title: '信息', body: '这是一条信息通知', icon: 'ℹ️' },
      success: { title: '成功', body: '操作已成功完成', icon: '✅' },
      warning: { title: '警告', body: '请注意相关事项', icon: '⚠️' },
      error: { title: '错误', body: '操作失败，请重试', icon: '❌' }
    }

    try {
      await notificationApi.show({
        title: configs[type].title,
        body: `${configs[type].icon} ${configs[type].body}`,
        silent: false
      })
      message.success('通知已发送')
    } catch (error) {
      message.error('发送通知失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <BellOutlined />
          <span>系统通知</span>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>发送原生系统通知</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Paragraph strong>自定义通知</Paragraph>
          <Space direction="vertical" className="w-full">
            <Input
              placeholder="通知标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              addonBefore="标题"
            />
            <Input.TextArea
              placeholder="通知内容"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              autoSize={{ minRows: 2, maxRows: 4 }}
            />
            <Space>
              <span>静音模式:</span>
              <Switch checked={silent} onChange={setSilent} />
              <Button type="primary" onClick={handleShowNotification}>
                发送通知
              </Button>
            </Space>
          </Space>
        </div>

        <div>
          <Paragraph strong>快速通知</Paragraph>
          <Space wrap>
            <Button onClick={() => handleShowQuickNotification('info')}>
              信息通知
            </Button>
            <Button type="primary" onClick={() => handleShowQuickNotification('success')}>
              成功通知
            </Button>
            <Button onClick={() => handleShowQuickNotification('warning')}>
              警告通知
            </Button>
            <Button danger onClick={() => handleShowQuickNotification('error')}>
              错误通知
            </Button>
          </Space>
        </div>
      </Space>
    </Card>
  )
}
