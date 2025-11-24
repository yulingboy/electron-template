import { Card, Button, Space, Typography, message } from 'antd'
import { FileTextOutlined, FolderOpenOutlined, SaveOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { dialogApi } from '@renderer/api'
import { useState } from 'react'

const { Paragraph, Text } = Typography

export default function DialogExample() {
  const [selectedPath, setSelectedPath] = useState('')

  const handleSelectFile = async () => {
    try {
      const result = await dialogApi.showOpenFile({
        title: '选择文件',
        filters: [
          { name: '文本文件', extensions: ['txt', 'md', 'json'] },
          { name: '图片文件', extensions: ['jpg', 'png', 'gif'] },
          { name: '所有文件', extensions: ['*'] }
        ]
      })
      if (result && result.length > 0) {
        setSelectedPath(result[0])
        message.success(`已选择: ${result[0]}`)
      } else {
        message.info('未选择文件')
      }
    } catch (error) {
      message.error('选择文件失败')
    }
  }

  const handleSelectMultipleFiles = async () => {
    try {
      const result = await dialogApi.showOpenFile({
        title: '选择多个文件',
        multiSelections: true,
        filters: [{ name: '所有文件', extensions: ['*'] }]
      })
      if (result && result.length > 0) {
        message.success(`已选择 ${result.length} 个文件`)
        setSelectedPath(result.join('\n'))
      } else {
        message.info('未选择文件')
      }
    } catch (error) {
      message.error('选择文件失败')
    }
  }

  const handleSelectFolder = async () => {
    try {
      const result = await dialogApi.showOpenFolder({
        title: '选择文件夹'
      })
      if (result && result.length > 0) {
        setSelectedPath(result[0])
        message.success(`已选择: ${result[0]}`)
      } else {
        message.info('未选择文件夹')
      }
    } catch (error) {
      message.error('选择文件夹失败')
    }
  }

  const handleSaveFile = async () => {
    try {
      const result = await dialogApi.showSaveFile({
        title: '保存文件',
        defaultPath: 'untitled.txt',
        filters: [
          { name: '文本文件', extensions: ['txt'] },
          { name: '所有文件', extensions: ['*'] }
        ]
      })
      if (result) {
        setSelectedPath(result)
        message.success(`保存路径: ${result}`)
      } else {
        message.info('未选择保存位置')
      }
    } catch (error) {
      message.error('保存文件失败')
    }
  }

  const handleShowInfo = async () => {
    try {
      await dialogApi.showInfo({
        title: '信息提示',
        message: '这是一个信息对话框示例',
        detail: '可以显示详细的信息内容'
      })
    } catch (error) {
      message.error('显示对话框失败')
    }
  }

  const handleShowWarning = async () => {
    try {
      await dialogApi.showWarning({
        title: '警告',
        message: '这是一个警告对话框',
        detail: '请注意重要信息'
      })
    } catch (error) {
      message.error('显示对话框失败')
    }
  }

  const handleShowError = async () => {
    try {
      await dialogApi.showError({
        title: '错误',
        message: '这是一个错误对话框',
        detail: '发生了一些错误'
      })
    } catch (error) {
      message.error('显示对话框失败')
    }
  }

  const handleShowConfirm = async () => {
    try {
      const result = await dialogApi.showConfirm({
        title: '确认操作',
        message: '确定要执行此操作吗？',
        detail: '此操作不可撤销'
      })
      message.info(result.response === 0 ? '用户点击了确定' : '用户点击了取消')
    } catch (error) {
      message.error('显示对话框失败')
    }
  }

  return (
    <Card
      title={
        <Space>
          <FileTextOutlined />
          <span>对话框与文件选择</span>
        </Space>
      }
      bordered={false}
    >
      <Paragraph>文件选择对话框和系统消息框</Paragraph>

      <Space direction="vertical" className="w-full" size="middle">
        <div>
          <Paragraph strong>文件选择</Paragraph>
          <Space wrap>
            <Button type="primary" icon={<FileTextOutlined />} onClick={handleSelectFile}>
              选择单个文件
            </Button>
            <Button icon={<FileTextOutlined />} onClick={handleSelectMultipleFiles}>
              选择多个文件
            </Button>
            <Button icon={<FolderOpenOutlined />} onClick={handleSelectFolder}>
              选择文件夹
            </Button>
            <Button icon={<SaveOutlined />} onClick={handleSaveFile}>
              保存文件
            </Button>
          </Space>
        </div>

        {selectedPath && (
          <Card size="small" className="bg-gray-50">
            <Text code style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {selectedPath}
            </Text>
          </Card>
        )}

        <div>
          <Paragraph strong>系统对话框</Paragraph>
          <Space wrap>
            <Button icon={<InfoCircleOutlined />} onClick={handleShowInfo}>
              信息对话框
            </Button>
            <Button type="default" onClick={handleShowWarning}>
              警告对话框
            </Button>
            <Button danger onClick={handleShowError}>
              错误对话框
            </Button>
            <Button type="primary" onClick={handleShowConfirm}>
              确认对话框
            </Button>
          </Space>
        </div>
      </Space>
    </Card>
  )
}
