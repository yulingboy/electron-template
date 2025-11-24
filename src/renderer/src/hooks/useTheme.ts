import { useEffect } from 'react'
import { useSettingsStore } from '@renderer/stores/settingsStore'

/**
 * 主题配置接口
 */
export interface ThemeConfig {
  primaryColor: string
  fontSize: number
}

/**
 * 主题应用 Hook
 */
export const useTheme = () => {
  const settings = useSettingsStore((state) => state.settings)

  const themeConfig: ThemeConfig = {
    primaryColor: settings?.themeColor || '#1890ff',
    fontSize: settings?.fontSize || 14
  }

  // 应用字体大小到全局
  useEffect(() => {
    document.documentElement.style.fontSize = `${themeConfig.fontSize}px`
  }, [themeConfig.fontSize])

  // 应用主题色到 CSS 变量
  useEffect(() => {
    applyThemeColor(themeConfig.primaryColor)
  }, [themeConfig.primaryColor])

  /**
   * 应用主题颜色到 CSS 变量
   */
  const applyThemeColor = (color: string) => {
    const root = document.documentElement
    const rgb = hexToRgb(color)
    
    // 设置主要颜色
    root.style.setProperty('--primary-color', color)
    root.style.setProperty('--primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`)
    
    // 生成不同透明度
    root.style.setProperty('--primary-50', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.05)`)
    root.style.setProperty('--primary-100', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`)
    root.style.setProperty('--primary-200', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`)
    root.style.setProperty('--primary-400', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`)
    root.style.setProperty('--primary-600', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.6)`)
    root.style.setProperty('--primary-800', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`)
    
    // 生成 hover 和 active 色
    const hoverColor = adjustColor(color, 20)
    const activeColor = adjustColor(color, -20)
    const darkColor = adjustColor(color, -30)
    
    root.style.setProperty('--primary-hover', hoverColor)
    root.style.setProperty('--primary-active', activeColor)
    root.style.setProperty('--primary-dark', darkColor)
    
    // 生成渐变色
    const gradientEnd = adjustColor(color, -30)
    root.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${color} 0%, ${gradientEnd} 100%)`)
  }

  /**
   * 将十六进制颜色转换为 RGB
   */
  const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
    const result = /^#?([a-f\\d]{2})([a-f\\d]{2})([a-f\\d]{2})$/i.exec(hex)
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : { r: 24, g: 144, b: 255 }
  }

  /**
   * 调整颜色亮度
   */
  const adjustColor = (color: string, amount: number): string => {
    const hex = color.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)

    const newR = Math.min(255, Math.max(0, r + amount))
    const newG = Math.min(255, Math.max(0, g + amount))
    const newB = Math.min(255, Math.max(0, b + amount))

    return `#${((1 << 24) | (newR << 16) | (newG << 8) | newB).toString(16).slice(1)}`
  }

  return themeConfig
}
