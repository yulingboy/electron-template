import { Component, ErrorInfo, ReactNode } from 'react'
import { Button, Result, Card, Space, Alert, Typography } from 'antd'
import { ReloadOutlined, HomeOutlined, BugOutlined, CloseCircleOutlined } from '@ant-design/icons'
import { loggerApi } from '@renderer/api'

const { Paragraph, Text } = Typography

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onReset?: () => void
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorCount: number
}

/**
 * 错误边界组件（增强版）
 * 捕获子组件中的 JavaScript 错误，并显示友好的错误提示
 */
class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // 记录错误到控制台
    console.error('ErrorBoundary 捕获到错误:', error, errorInfo)

    // 记录错误到日志系统
    loggerApi.log({
      level: 'error',
      message: `ErrorBoundary: ${error.message}`,
      args: [
        {
          stack: error.stack,
          componentStack: errorInfo.componentStack
        }
      ]
    }).catch(console.error)

    this.setState((prevState) => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1
    }))
  }

  handleReload = (): void => {
    window.location.reload()
  }

  handleGoHome = (): void => {
    window.location.href = '/#/message'
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    })

    // 调用自定义重置回调
    if (this.props.onReset) {
      this.props.onReset()
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // 如果提供了自定义 fallback，使用它
      if (this.props.fallback) {
        return this.props.fallback
      }

      const { error, errorInfo, errorCount } = this.state

      // 默认错误 UI
      return (
        <div className="h-screen flex items-center justify-center bg-gray-50 p-6">
          <Card style={{ maxWidth: 800, width: '100%' }}>
            <Result
              status="error"
              icon={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
              title="应用出错了"
              subTitle="抱歉，应用遇到了一个错误。您可以尝试刷新页面或返回首页。"
              extra={
                <Space size="middle">
                  <Button type="primary" icon={<ReloadOutlined />} onClick={this.handleReload}>
                    刷新页面
                  </Button>
                  <Button icon={<HomeOutlined />} onClick={this.handleGoHome}>
                    返回首页
                  </Button>
                  <Button onClick={this.handleReset}>重试</Button>
                </Space>
              }
            />

            {/* 错误次数警告 */}
            {errorCount > 1 && (
              <Alert
                message="多次错误"
                description={`此页面已经出现 ${errorCount} 次错误，建议刷新整个应用。`}
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            {/* 错误详情（开发模式） */}
            {process.env.NODE_ENV === 'development' && error && (
              <Card
                size="small"
                title={
                  <Space>
                    <BugOutlined />
                    <span>错误详情（开发模式）</span>
                  </Space>
                }
                style={{ marginTop: 16 }}
              >
                <Paragraph>
                  <Text strong>错误信息：</Text>
                  <br />
                  <Text code copyable style={{ whiteSpace: 'pre-wrap' }}>
                    {error.toString()}
                  </Text>
                </Paragraph>

                {error.stack && (
                  <Paragraph>
                    <Text strong>错误堆栈：</Text>
                    <br />
                    <Text
                      code
                      copyable
                      style={{
                        whiteSpace: 'pre-wrap',
                        fontSize: '12px',
                        display: 'block',
                        maxHeight: '300px',
                        overflow: 'auto',
                        backgroundColor: '#f5f5f5',
                        padding: '8px',
                        borderRadius: '4px'
                      }}
                    >
                      {error.stack}
                    </Text>
                  </Paragraph>
                )}

                {errorInfo && errorInfo.componentStack && (
                  <Paragraph>
                    <Text strong>组件堆栈：</Text>
                    <br />
                    <Text
                      code
                      style={{
                        whiteSpace: 'pre-wrap',
                        fontSize: '12px',
                        display: 'block',
                        maxHeight: '300px',
                        overflow: 'auto',
                        backgroundColor: '#f5f5f5',
                        padding: '8px',
                        borderRadius: '4px'
                      }}
                    >
                      {errorInfo.componentStack}
                    </Text>
                  </Paragraph>
                )}
              </Card>
            )}

            {/* 帮助信息 */}
            <Card size="small" style={{ marginTop: 16, backgroundColor: '#f0f8ff' }}>
              <Text type="secondary">
                <strong>提示：</strong> 如果问题持续出现，请尝试以下方法：
              </Text>
              <ul style={{ marginTop: 8, marginBottom: 0 }}>
                <li>清除浏览器缓存或应用数据</li>
                <li>更新到最新版本</li>
                <li>联系技术支持并提供错误信息</li>
              </ul>
            </Card>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
