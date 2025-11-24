import { Card, Row, Col } from 'antd'
import {
  ThunderboltOutlined,
  SafetyOutlined,
  ApiOutlined,
  SettingOutlined,
  DatabaseOutlined,
  BellOutlined
} from '@ant-design/icons'

interface Feature {
  icon: React.ReactNode
  title: string
  description: string
  color: string
  bgColor: string
}

/**
 * 功能特性卡片组件
 */
const FeatureCards = () => {
  const features: Feature[] = [
    {
      icon: <ThunderboltOutlined />,
      title: '开箱即用',
      description: '完整的项目架构和配置，快速开始开发',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      icon: <SafetyOutlined />,
      title: 'TypeScript',
      description: '全栈 TypeScript 支持，类型安全有保障',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: <ApiOutlined />,
      title: '现代技术栈',
      description: 'React 19 + Electron + Vite + Ant Design',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: <DatabaseOutlined />,
      title: '完整功能',
      description: '窗口管理、数据库、缓存、托盘等功能齐全',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: <SettingOutlined />,
      title: '模块化设计',
      description: '清晰的代码结构，易于维护和扩展',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      icon: <BellOutlined />,
      title: '最佳实践',
      description: '遵循 Electron 和 React 开发最佳实践',
      color: 'text-pink-600',
      bgColor: 'bg-pink-50'
    }
  ]

  return (
    <Row gutter={[16, 16]}>
      {features.map((feature, index) => (
        <Col xs={24} sm={12} lg={8} key={index}>
          <Card
            className="h-full hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 group cursor-pointer"
            bordered={false}
          >
            <div className="flex flex-col gap-4">
              <div className={`${feature.bgColor} ${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2 text-gray-800 group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  )
}

export default FeatureCards
