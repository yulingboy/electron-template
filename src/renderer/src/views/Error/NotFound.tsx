import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'
import { HomeOutlined } from '@ant-design/icons'

/**
 * 404 页面
 */
const NotFound = () => {
  const navigate = useNavigate()

  const handleGoHome = () => {
    navigate('/message')
  }

  const handleGoBack = () => {
    navigate(-1)
  }

  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <Result
        status="404"
        title="404"
        subTitle="抱歉，您访问的页面不存在"
        extra={
          <div className="space-x-2">
            <Button type="primary" icon={<HomeOutlined />} onClick={handleGoHome}>
              返回首页
            </Button>
            <Button onClick={handleGoBack}>返回上一页</Button>
          </div>
        }
      />
    </div>
  )
}

export default NotFound
