import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons'

/**
 * 500 错误页面
 */
const ServerError = () => {
  const navigate = useNavigate()

  const handleReload = () => {
    window.location.reload()
  }

  const handleGoHome = () => {
    navigate('/message')
  }

  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <Result
        status="500"
        title="500"
        subTitle="抱歉，服务器出错了"
        extra={
          <div className="space-x-2">
            <Button type="primary" icon={<ReloadOutlined />} onClick={handleReload}>
              刷新页面
            </Button>
            <Button icon={<HomeOutlined />} onClick={handleGoHome}>
              返回首页
            </Button>
          </div>
        }
      />
    </div>
  )
}

export default ServerError
