import { HashRouter, useRoutes } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import { routes } from './router'
import { useTheme } from './hooks/useTheme'
import ErrorBoundary from './components/ErrorBoundary'

const AppRoutes = () => {
  return useRoutes(routes)
}

function App() {
  const themeConfig = useTheme()

  return (
    <ErrorBoundary>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: themeConfig.primaryColor,
            fontSize: themeConfig.fontSize
          }
        }}
      >
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </ConfigProvider>
    </ErrorBoundary>
  )
}

export default App
