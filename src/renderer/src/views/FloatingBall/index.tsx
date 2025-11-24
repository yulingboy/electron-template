import { useState, useRef, useEffect } from 'react'
import { RocketOutlined, AppstoreOutlined, SettingOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { windowApi } from '@renderer/api'
import { useTheme } from '@renderer/hooks/useTheme'
import './style.css'

/**
 * 悬浮球组件
 */
export default function FloatingBall() {
  // 应用主题
  useTheme()
  
  const [showMenu, setShowMenu] = useState(false)
  const [isDraggingState, setIsDraggingState] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })
  const isDragging = useRef(false)
  const ballRef = useRef<HTMLDivElement>(null)

  // 打开主窗口
  async function handleOpenMain() {
    const mainId = await windowApi.getMainId()
    if (mainId) {
      await windowApi.focusWindow(mainId)
    }
    setShowMenu(false)
  }

  // 打开设置
  function handleOpenSettings() {
    const settingsUrl = '/#/settings'
    window.open(settingsUrl, '_blank')
    setShowMenu(false)
  }

  // 隐藏悬浮球
  async function handleHide() {
    setShowMenu(false)
    await windowApi.closeWindow()
  }

  // 菜单按钮配置
  const menuItems = [
    { id: 1, icon: <AppstoreOutlined />, title: '主窗口', onClick: handleOpenMain },
    { id: 2, icon: <SettingOutlined />, title: '设置', onClick: handleOpenSettings },
    { id: 3, icon: <EyeInvisibleOutlined />, title: '隐藏', onClick: handleHide }
  ]

  // 动态计算按钮位置
  const calculatePosition = (index: number, total: number) => {
    const radius = 110 // 环形半径
    const startAngle = -90 // 从上方开始（-90度）
    const angleStep = 360 / total // 平均分布角度
    const angle = startAngle + angleStep * index
    const radian = (angle * Math.PI) / 180

    const x = Math.cos(radian) * radius
    const y = Math.sin(radian) * radius

    return {
      top: `calc(50% + ${y}px)`,
      left: `calc(50% + ${x}px)`,
      transform: 'translate(-50%, -50%)'
    }
  }

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showMenu && ballRef.current && !ballRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showMenu])

  // 拖拽和交互处理
  useEffect(() => {
    let isMouseDown = false
    let mouseButton = 0 // 0: 左键, 2: 右键

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.floating-ball-main')) {
        mouseButton = e.button
        
        // 右键点击显示菜单
        if (e.button === 2) {
          e.preventDefault()
          setShowMenu(prev => !prev)
          return
        }
        
        // 左键拖拽
        if (e.button === 0) {
          isMouseDown = true
          isDragging.current = false
          setIsDraggingState(false)
          dragStartPos.current = { x: e.screenX, y: e.screenY }
          e.preventDefault()
        }
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.floating-ball-main')) {
        e.preventDefault() // 阻止默认右键菜单
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isMouseDown && mouseButton === 0) {
        const deltaX = e.screenX - dragStartPos.current.x
        const deltaY = e.screenY - dragStartPos.current.y
        
        // 移动距离超过阈值才认为是拖动
        if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
          if (!isDragging.current) {
            isDragging.current = true
            setIsDraggingState(true)
            setShowMenu(false) // 拖动时关闭菜单
          }
          windowApi.moveWindow(deltaX, deltaY)
          dragStartPos.current = { x: e.screenX, y: e.screenY }
        }
      }
    }

    const handleMouseUp = () => {
      if (isMouseDown && mouseButton === 0) {
        // 左键：如果没有拖动，则不做任何操作（避免与右键菜单冲突）
        isMouseDown = false
        isDragging.current = false
        setIsDraggingState(false)
      }
    }

    // 监听鼠标进入/离开，动态控制点击穿透
    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.floating-ball-main') || target.closest('.menu-circle-item')) {
        // 鼠标在悬浮球或按钮上，禁用点击穿透
        window.electron.ipcRenderer.send('set-ignore-mouse-events', false)
      }
    }

    const handleMouseLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const relatedTarget = e.relatedTarget as HTMLElement
      
      // 如果鼠标离开悬浮球/按钮，且不是移动到另一个按钮，则启用点击穿透
      if ((target.closest('.floating-ball-main') || target.closest('.menu-circle-item')) &&
          !relatedTarget?.closest('.floating-ball-main') && 
          !relatedTarget?.closest('.menu-circle-item')) {
        window.electron.ipcRenderer.send('set-ignore-mouse-events', true, { forward: true })
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    
    // 添加鼠标进入/离开监听
    const ballElement = document.querySelector('.floating-ball-main')
    const menuItems = document.querySelectorAll('.menu-circle-item')
    
    if (ballElement) {
      ballElement.addEventListener('mouseenter', handleMouseEnter as EventListener)
      ballElement.addEventListener('mouseleave', handleMouseLeave as EventListener)
    }
    
    menuItems.forEach(item => {
      item.addEventListener('mouseenter', handleMouseEnter as EventListener)
      item.addEventListener('mouseleave', handleMouseLeave as EventListener)
    })

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      
      if (ballElement) {
        ballElement.removeEventListener('mouseenter', handleMouseEnter as EventListener)
        ballElement.removeEventListener('mouseleave', handleMouseLeave as EventListener)
      }
      
      menuItems.forEach(item => {
        item.removeEventListener('mouseenter', handleMouseEnter as EventListener)
        item.removeEventListener('mouseleave', handleMouseLeave as EventListener)
      })
    }
  }, [])

  return (
    <div className="floating-ball-container" ref={ballRef}>
      <div 
        className={`floating-ball-main bg-primary-gradient shadow-primary ${isDraggingState ? 'dragging' : ''}`}
      >
        <RocketOutlined className="floating-ball-icon" />
      </div>

      {showMenu && (
        <div className="floating-ball-menu-circle">
          {menuItems.map((item, index) => {
            const position = calculatePosition(index, menuItems.length)
            return (
              <div
                key={item.id}
                className="menu-circle-item text-primary"
                style={{
                  ...position,
                  animationDelay: `${index * 0.05}s`
                }}
                onClick={item.onClick}
                title={item.title}
              >
                {item.icon}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
