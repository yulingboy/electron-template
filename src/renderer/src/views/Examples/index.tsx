import { Space, Typography } from 'antd'
import { ThunderboltOutlined } from '@ant-design/icons'
import WindowExample from './components/WindowExample'
import ClipboardExample from './components/ClipboardExample'
import DialogExample from './components/DialogExample'
import NotificationExample from './components/NotificationExample'
import LoggerExample from './components/LoggerExample'
import SystemExample from './components/SystemExample'
import HttpExample from './components/HttpExample'
import ShortcutExample from './components/ShortcutExample'

const { Title, Paragraph } = Typography

export default function Examples() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <Title level={2}>
          <ThunderboltOutlined className="mr-2" />
          核心功能示例
        </Title>
        <Paragraph type="secondary">
          演示 Electron 模板的主要功能和 API 使用方法
        </Paragraph>
      </div>

      <Space direction="vertical" size="large" className="w-full">
        <WindowExample />
        <ClipboardExample />
        <DialogExample />
        <NotificationExample />
        <LoggerExample />
        <SystemExample />
        <HttpExample />
        <ShortcutExample />
      </Space>
    </div>
  )
}
