import { InfoCircleOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { windowApi } from '@renderer/api'

/**
 * 标题栏内容组件
 * 显示应用名称和副标题
 */
const TitleBarContent = () => {
  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'about') {
      windowApi.openAbout()
    }
  }

  const menuItems: MenuProps['items'] = [
    {
      key: 'about',
      icon: <InfoCircleOutlined />,
      label: '关于'
    }
  ]

  return (
    <div className="flex items-center gap-3 w-full justify-between">
      <div className="flex items-center gap-3">
        <div className="text-lg font-bold">Electron App</div>
        <div className="text-sm opacity-75">现代化桌面应用模板</div>
      </div>

      <div className="no-drag">
        <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} placement="bottomRight">
          <Button
            type="text"
            icon={<InfoCircleOutlined />}
            className="text-white hover:bg-white/10"
          />
        </Dropdown>
      </div>
    </div>
  )
}

export default TitleBarContent
