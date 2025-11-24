import { lazy } from 'react'
import { Navigate, type RouteObject } from 'react-router-dom'
import Layout from '@renderer/layouts'

// 懒加载页面
const Dashboard = lazy(() => import('@renderer/views/Home/index'))
const SettingsPage = lazy(() => import('@renderer/views/Settings/index'))
const ExamplesPage = lazy(() => import('@renderer/views/Examples/index'))
const AboutPage = lazy(() => import('@renderer/views/About/index'))
const FloatingBall = lazy(() => import('@renderer/views/FloatingBall/index'))
const NotFound = lazy(() => import('@renderer/views/Error/NotFound'))
const ServerError = lazy(() => import('@renderer/views/Error/ServerError'))

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="home" replace /> },
      {
        path: 'home',
        element: <Dashboard />,
        handle: { title: '首页' }
      },
      {
        path: 'examples',
        element: <ExamplesPage />,
        handle: { title: '示例' }
      },
      {
        path: 'settings',
        element: <SettingsPage />,
        handle: { title: '设置', hidden: true }
      },
      {
        path: '500',
        element: <ServerError />,
        handle: { title: '500', hidden: true }
      },
      {
        path: '*',
        element: <NotFound />,
        handle: { title: '404', hidden: true }
      }
    ]
  },
  {
    path: '/about',
    element: <AboutPage />,
    handle: { title: '关于' }
  },
  {
    path: '/floating-ball',
    element: <FloatingBall />,
    handle: { title: '悬浮球' }
  }
]
