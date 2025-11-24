import { useNavigate, useLocation } from 'react-router-dom'
import { HomeOutlined, SettingOutlined, ThunderboltOutlined } from '@ant-design/icons'

interface MenuItem {
  path: string
  icon: React.ReactNode
  label: string
  position?: 'top' | 'bottom'
}

const Sidebar = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems: MenuItem[] = [
    {
      path: '/home',
      icon: <HomeOutlined />,
      label: '首页',
      position: 'top'
    },
    {
      path: '/examples',
      icon: <ThunderboltOutlined />,
      label: '示例',
      position: 'top'
    }
  ]

  const bottomMenuItems: MenuItem[] = [
    {
      path: '/settings',
      icon: <SettingOutlined />,
      label: '设置',
      position: 'bottom'
    }
  ]

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const handleNavigate = (path: string) => {
    navigate(path)
  }

  return (
    <div className="h-full w-20 flex flex-col items-center py-3 bg-white">
      {/* 顶部菜单项 */}
      <div className="flex-1 flex flex-col gap-1 w-full px-1.5">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => handleNavigate(item.path)}
            className={`w-full h-16 flex flex-col items-center justify-center gap-0.5 rounded-lg transition-all duration-200 ease-in-out ${
              isActive(item.path)
                ? 'bg-primary-100 text-primary'
                : 'text-gray-500 hover:bg-primary-50 hover:text-primary'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-[10px] font-medium leading-tight">{item.label}</span>
          </button>
        ))}
      </div>

      {/* 底部菜单项 */}
      <div className="flex flex-col gap-1 w-full px-1.5">
        {bottomMenuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => handleNavigate(item.path)}
            className={`w-full h-16 flex flex-col items-center justify-center gap-0.5 rounded-lg transition-all duration-200 ease-in-out ${
              isActive(item.path)
                ? 'bg-primary-100 text-primary'
                : 'text-gray-500 hover:bg-primary-50 hover:text-primary'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-[10px] font-medium leading-tight">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Sidebar
