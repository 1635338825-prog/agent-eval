import { useState } from 'react'
import { Card, Select, Button, Space, Typography, Divider, message } from 'antd'
import { DownloadOutlined, FileTextOutlined } from '@ant-design/icons'
import axios from 'axios'

const { Title, Text, Paragraph } = Typography

const ReportsPage = () => {
  const [format, setFormat] = useState('json')
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    setLoading(true)
    try {
      const response = await axios.post('/api/reports/generate', {
        task_id: 'demo',
        format: format
      }, {
        responseType: format === 'json' ? 'json' : 'blob'
      })

      if (format === 'json') {
        // Download as JSON file
        const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `report_demo.json`
        link.click()
        window.URL.revokeObjectURL(url)
      } else {
        // Download blob
        const url = window.URL.createObjectURL(response.data)
        const link = document.createElement('a')
        link.href = url
        const ext = format === 'html' ? 'html' : format === 'markdown' ? 'md' : 'csv'
        link.download = `report_demo.${ext}`
        link.click()
        window.URL.revokeObjectURL(url)
      }

      message.success('报告下载成功！')
    } catch (error) {
      message.error('下载失败：' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const formatOptions = [
    { value: 'json', label: 'JSON' },
    { value: 'csv', label: 'CSV' },
    { value: 'html', label: 'HTML' },
    { value: 'markdown', label: 'Markdown' }
  ]

  return (
    <div>
      <Title level={3}>报告中心</Title>
      <Text type="secondary">生成和下载评估报告</Text>

      <Divider />

      <Card style={{ maxWidth: 800 }}>
        <Title level={4}><FileTextOutlined /> 报告格式</Title>
        <Paragraph>
          选择报告输出格式，支持多种格式导出：
        </Paragraph>

        <Space style={{ marginBottom: 24 }}>
          <Select
            value={format}
            onChange={setFormat}
            options={formatOptions}
            style={{ width: 150 }}
          />
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            loading={loading}
            onClick={handleDownload}
          >
            下载报告
          </Button>
        </Space>

        <Divider />

        <Title level={5}>格式说明</Title>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '8px 0', fontWeight: 'bold' }}>JSON</td>
              <td style={{ padding: '8px 0' }}>结构化数据格式，适合程序处理和数据分析</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '8px 0', fontWeight: 'bold' }}>CSV</td>
              <td style={{ padding: '8px 0' }}>表格格式，可用 Excel 打开编辑</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '8px 0', fontWeight: 'bold' }}>HTML</td>
              <td style={{ padding: '8px 0' }}>网页格式，可直接在浏览器查看，带图表</td>
            </tr>
            <tr>
              <td style={{ padding: '8px 0', fontWeight: 'bold' }}>Markdown</td>
              <td style={{ padding: '8px 0' }}>文档格式，适合技术文档和 GitHub 展示</td>
            </tr>
          </tbody>
        </table>

        <Divider />

        <Title level={5}>报告内容</Title>
        <ul>
          <li>评估摘要 - 整体得分和通过率</li>
          <li>指标分析 - 各维度得分详情和分布</li>
          <li>用例详情 - 每个测试用例的具体评估结果</li>
          <li>优化建议 - 基于评估结果的改进建议</li>
        </ul>
      </Card>
    </div>
  )
}

export default ReportsPage