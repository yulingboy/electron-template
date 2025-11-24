import { useState } from 'react'
import { Card, Button, Space, Input, Select, message, Typography, Divider } from 'antd'
import { httpApi } from '@renderer/api'

const { TextArea } = Input
const { Text } = Typography

export default function HttpExample() {
  const [url, setUrl] = useState('https://api.github.com/repos/electron/electron')
  const [method, setMethod] = useState<'GET' | 'POST'>('GET')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<string>('')
  const [requestBody, setRequestBody] = useState('')

  const handleRequest = async () => {
    try {
      setLoading(true)
      setResponse('')

      let result
      if (method === 'GET') {
        result = await httpApi.get(url)
      } else {
        const body = requestBody ? JSON.parse(requestBody) : undefined
        result = await httpApi.post(url, body)
      }

      setResponse(JSON.stringify(result, null, 2))
      message.success(`请求成功: ${result.status} ${result.statusText}`)
    } catch (error: any) {
      message.error(`请求失败: ${error.message}`)
      setResponse(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleTestGet = async () => {
    try {
      setLoading(true)
      setResponse('')
      const result = await httpApi.get('https://api.github.com/users/github')
      setResponse(JSON.stringify(result.data, null, 2))
      message.success('GitHub API 测试成功')
    } catch (error: any) {
      message.error(`请求失败: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="HTTP 请求测试" bordered={false}>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Text strong>请求 URL：</Text>
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="输入请求 URL"
            style={{ marginTop: 8 }}
          />
        </div>

        <div>
          <Text strong>请求方法：</Text>
          <Select value={method} onChange={setMethod} style={{ width: 120, marginTop: 8 }}>
            <Select.Option value="GET">GET</Select.Option>
            <Select.Option value="POST">POST</Select.Option>
          </Select>
        </div>

        {method === 'POST' && (
          <div>
            <Text strong>请求体 (JSON)：</Text>
            <TextArea
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              placeholder='{"key": "value"}'
              rows={4}
              style={{ marginTop: 8 }}
            />
          </div>
        )}

        <Space>
          <Button type="primary" onClick={handleRequest} loading={loading}>
            发送请求
          </Button>
          <Button onClick={handleTestGet} loading={loading}>
            测试 GitHub API
          </Button>
        </Space>

        <Divider />

        <div>
          <Text strong>响应数据：</Text>
          <TextArea
            value={response}
            readOnly
            rows={12}
            style={{ marginTop: 8, fontFamily: 'monospace' }}
            placeholder="响应数据将显示在这里..."
          />
        </div>
      </Space>
    </Card>
  )
}
