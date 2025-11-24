import { Card, Button, Space } from 'antd'
import {
  SettingOutlined,
  InfoCircleOutlined,
  GithubOutlined,
  FileTextOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { windowApi } from '@renderer/api'

/**
 * 快捷操作组件
 */
const QuickActions = () => {
  const navigate = useNavigate()

  const actions = [
    {
      icon: <SettingOutlined />,
      label: '打开设置',
      type: 'primary' as const,
      onClick: () => navigate('/settings')
    },
    {
      icon: <InfoCircleOutlined />,
      label: '关于应用',
      type: 'default' as const,
      onClick: () => windowApi.openAbout()
    },
    {
      icon: <GithubOutlined />,
      label: 'Electron 文档',
      type: 'default' as const,
      onClick: () => window.open('https://www.electronjs.org/', '_blank')
    },
    {
      icon: <FileTextOutlined />,
      label: 'Vite 文档',
      type: 'default' as const,
      onClick: () => window.open('https://vitejs.dev/', '_blank')
    }
  ]

  return (
    <Card
      title={
        <div className="flex items-center gap-3">
          <div className="h-6 w-1 bg-gradient-to-b from-primary to-primary-dark rounded-full"></div>
          <span className="text-xl font-bold text-gray-800">快捷操作</span>
        </div>
      }
      className="shadow-lg border border-gray-100"
      bordered={false}
    >
      <Space size="middle" wrap>
        {actions.map((action, index) => (
          <Button
            key={index}
            type={action.type}
            icon={action.icon}
            size="large"
            onClick={action.onClick}
            className="min-w-[140px] h-12 font-medium shadow-sm hover:shadow-md transition-all"
          >
            {action.label}
          </Button>
        ))}
      </Space>
    </Card>
  )
}

export default QuickActions
