import { useState, useEffect } from 'react'
import { Card, Button, Space, Input, message, Table, Tag, Typography } from 'antd'
import { shortcutApi } from '@renderer/api'
import { on } from '@renderer/api/interceptor'
import type { ShortcutInfo } from '@shared/types'

const { Text } = Typography

export default function ShortcutExample() {
  const [shortcuts, setShortcuts] = useState<ShortcutInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [newId, setNewId] = useState('')
  const [newAccelerator, setNewAccelerator] = useState('')
  const [newDescription, setNewDescription] = useState('')

  const loadShortcuts = async () => {
    try {
      const result = await shortcutApi.getAll()
      setShortcuts(result.shortcuts)
    } catch (error: any) {
      message.error(`加载快捷键失败: ${error.message}`)
    }
  }

  useEffect(() => {
    loadShortcuts()

    // 监听快捷键触发事件
    const unsubscribe = on('shortcut-triggered', (data: { id: string; accelerator: string; description?: string }) => {
      message.success(`快捷键触发: ${data.id} (${data.accelerator})`)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const handleRegister = async () => {
    if (!newId || !newAccelerator) {
      message.warning('请输入快捷键 ID 和组合键')
      return
    }

    try {
      setLoading(true)
      await shortcutApi.register({
        id: newId,
        accelerator: newAccelerator,
        description: newDescription,
        global: true
      })

      message.success('快捷键注册成功')
      setNewId('')
      setNewAccelerator('')
      setNewDescription('')
      await loadShortcuts()
    } catch (error: any) {
      message.error(`注册失败: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleUnregister = async (id: string) => {
    try {
      setLoading(true)
      await shortcutApi.unregister(id)
      message.success('快捷键已注销')
      await loadShortcuts()
    } catch (error: any) {
      message.error(`注销失败: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleUnregisterAll = async () => {
    try {
      setLoading(true)
      await shortcutApi.unregisterAll()
      message.success('已注销所有快捷键')
      await loadShortcuts()
    } catch (error: any) {
      message.error(`注销失败: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterDemo = async () => {
    try {
      setLoading(true)
      const result = await shortcutApi.registerMultiple([
        { id: 'demo-1', accelerator: 'CommandOrControl+Shift+1', description: '演示快捷键 1', global: true },
        { id: 'demo-2', accelerator: 'CommandOrControl+Shift+2', description: '演示快捷键 2', global: true },
        { id: 'demo-3', accelerator: 'CommandOrControl+Shift+3', description: '演示快捷键 3', global: true }
      ])

      const failed = result.results.filter((r) => !r.success)
      if (failed.length === 0) {
        message.success('演示快捷键注册成功')
      } else {
        message.warning(`部分快捷键注册失败: ${failed.map((r) => r.id).join(', ')}`)
      }
      await loadShortcuts()
    } catch (error: any) {
      message.error(`注册失败: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: '快捷键',
      dataIndex: 'accelerator',
      key: 'accelerator',
      render: (text: string) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description'
    },
    {
      title: '状态',
      dataIndex: 'registered',
      key: 'registered',
      render: (registered: boolean) => (
        <Tag color={registered ? 'green' : 'red'}>{registered ? '已注册' : '未注册'}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: ShortcutInfo) => (
        <Button size="small" danger onClick={() => handleUnregister(record.id)}>
          注销
        </Button>
      )
    }
  ]

  return (
    <Card title="全局快捷键测试" bordered={false}>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Text strong>注册新快捷键：</Text>
          <Space style={{ marginTop: 8, width: '100%' }} direction="vertical">
            <Input
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="快捷键 ID (例如: my-shortcut)"
            />
            <Input
              value={newAccelerator}
              onChange={(e) => setNewAccelerator(e.target.value)}
              placeholder="快捷键组合 (例如: CommandOrControl+Shift+A)"
            />
            <Input
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="描述 (可选)"
            />
          </Space>
        </div>

        <Space>
          <Button type="primary" onClick={handleRegister} loading={loading}>
            注册快捷键
          </Button>
          <Button onClick={handleRegisterDemo} loading={loading}>
            注册演示快捷键
          </Button>
          <Button danger onClick={handleUnregisterAll} loading={loading}>
            注销所有
          </Button>
        </Space>

        <div>
          <Text strong>已注册的快捷键：</Text>
          <Table
            columns={columns}
            dataSource={shortcuts}
            rowKey="id"
            pagination={false}
            style={{ marginTop: 8 }}
            size="small"
          />
        </div>

        <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
          <Text type="secondary">
            <strong>提示：</strong>
            <br />
            • 快捷键格式: CommandOrControl+Shift+Key
            <br />
            • CommandOrControl 在 Mac 上为 Command，在 Windows/Linux 上为 Control
            <br />
            • 注册成功后，按下快捷键会显示通知消息
            <br />• 示例: CommandOrControl+Shift+1/2/3
          </Text>
        </div>
      </Space>
    </Card>
  )
}
