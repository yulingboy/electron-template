import { useState } from 'react'
import { Card, Button, Space, Typography, message, Input, Divider } from 'antd'
import { CopyOutlined, CheckOutlined, DeleteOutlined } from '@ant-design/icons'
import { clipboardApi } from '@renderer/api'

const { Paragraph, Text } = Typography
const { TextArea } = Input

export default function ClipboardExample() {
  const [clipboardText, setClipboardText] = useState('')
  const [customText, setCustomText] = useState('Hello from Electron Template! 🚀')
  const [hasText, setHasText] = useState(false)

  const handleCopyCustomText = async () => {
    try {
      await clipboardApi.writeText(customText)
      message.success('文本已复制到剪贴板')
    } catch (error) {
      message.error('复制失败')
    }
  }

  const handleReadClipboard = async () => {
    try {
      const result = await clipboardApi.readText()
      const text = result?.text || ''
      setClipboardText(text)
      message.success('剪贴板内容读取成功')
    } catch (error) {
      message.error('读取失败')
    }
  }

  const handleClearClipboard = async () => {
    try {
      await clipboardApi.clear()
      setClipboardText('')
      message.success('剪贴板已清空')
    } catch (error) {
      message.error('清空失败')
    }
  }

  const handleCheckHasText = async () => {
    try {
      const result = await clipboardApi.hasText()
      setHasText(result)
      message.info(result ? '剪贴板包含文本' : '剪贴板不包含文本')
    } catch (error) {
      message.error('检查失败')
    }
  }

  const handleGetFormats = async () => {
    try {
      message.info('剪贴板格式检测功能')
    } catch (error) {
      message.error('获取格式失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <CopyOutlined />
          <span>剪贴板操作</span>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>读取、写入和清空系统剪贴板</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Paragraph strong>写入剪贴板</Paragraph>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="输入要复制的文本"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              onPressEnter={handleCopyCustomText}
            />
            <Button type="primary" icon={<CopyOutlined />} onClick={handleCopyCustomText}>
              复制
            </Button>
          </Space.Compact>
        </div>

        <Divider style={{ margin: '12px 0' }} />

        <div>
          <Paragraph strong>读取剪贴板</Paragraph>
          <Space direction="vertical" className="w-full">
            <Space wrap>
              <Button icon={<CheckOutlined />} onClick={handleReadClipboard}>
                读取剪贴板
              </Button>
              <Button icon={<DeleteOutlined />} danger onClick={handleClearClipboard}>
                清空剪贴板
              </Button>
              <Button onClick={handleCheckHasText}>检查是否有文本</Button>
              <Button onClick={handleGetFormats}>获取可用格式</Button>
            </Space>
            {clipboardText && (
              <Card size="small" className="bg-gray-50">
                <TextArea
                  value={clipboardText}
                  autoSize={{ minRows: 2, maxRows: 6 }}
                  readOnly
                  style={{ fontFamily: 'monospace' }}
                />
              </Card>
            )}
            {hasText && (
              <Text type="success">✓ 剪贴板包含文本内容</Text>
            )}
          </Space>
        </div>
      </Space>
    </Card>
  )
}
