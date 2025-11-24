import { Typography } from 'antd'
import { useState, useEffect } from 'react'

const { Title, Text } = Typography

/**
 * 欢迎横幅组件
 */
const WelcomeBanner = () => {
  const [currentTime, setCurrentTime] = useState(new Date())
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const currentHour = currentTime.getHours()
  
  // 根据时间显示不同的问候语
  const getGreeting = () => {
    if (currentHour < 6) return '夜深了'
    if (currentHour < 9) return '早上好'
    if (currentHour < 12) return '上午好'
    if (currentHour < 14) return '中午好'
    if (currentHour < 18) return '下午好'
    if (currentHour < 22) return '晚上好'
    return '夜深了'
  }

  // 获取鼓励语
  const getEncouragement = () => {
    const encouragements = [
      '保持专注，成就非凡',
      '每一次努力都值得',
      '今天也要加油哦',
      '相信自己，你可以的',
      '新的一天，新的开始',
      '用心做好每一件事',
      '坚持就是胜利',
      '保持热爱，奔赴山海'
    ]
    const index = currentTime.getDate() % encouragements.length
    return encouragements[index]
  }

  // 获取当前日期时间
  const getFormattedDateTime = () => {
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    const year = currentTime.getFullYear()
    const month = String(currentTime.getMonth() + 1).padStart(2, '0')
    const date = String(currentTime.getDate()).padStart(2, '0')
    const hours = String(currentTime.getHours()).padStart(2, '0')
    const minutes = String(currentTime.getMinutes()).padStart(2, '0')
    const seconds = String(currentTime.getSeconds()).padStart(2, '0')
    const weekDay = weekDays[currentTime.getDay()]
    
    return `${year}年${month}月${date}日 ${weekDay} ${hours}:${minutes}:${seconds}`
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-baseline gap-3 mb-1">
            <Title level={3} className="!mb-0 !font-semibold text-gray-800">
              {getGreeting()}
            </Title>
            <Text className="text-gray-400 text-sm">{getEncouragement()}</Text>
          </div>
          <Text className="text-gray-500 text-sm">{getFormattedDateTime()}</Text>
        </div>
      </div>
    </div>
  )
}

export default WelcomeBanner
