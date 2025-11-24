import { Space } from 'antd'
import { useSystemInfo } from '@renderer/hooks/useSystemInfo'
import WelcomeBanner from './components/WelcomeBanner'
import SystemStats from './components/SystemStats'

/**
 * 首页组件
 * 展示应用概览和系统信息
 */
const HomePage = () => {
  // 每5秒刷新一次系统资源信息
  const { systemInfo, appInfo, loading } = useSystemInfo(5000)

  return (
    <div className="h-full overflow-auto bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Space direction="vertical" size={24} className="w-full">
          {/* 欢迎横幅 */}
          <WelcomeBanner />

          {/* 系统统计信息 */}
          <SystemStats 
            systemInfo={systemInfo} 
            appInfo={appInfo}
          />
        </Space>
      </div>
    </div>
  )
}

export default HomePage
