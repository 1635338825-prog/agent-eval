import { useState } from 'react'
import { Card, Form, Input, Button, Checkbox, message, Progress, Table, Tag, Space, Divider, Typography } from 'antd'
import { PlayCircleOutlined, LoadingOutlined } from '@ant-design/icons'
import axios from 'axios'

const { TextArea } = Input
const { Title, Text } = Typography

const EvalPage = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const metrics = [
    { label: '准确性', value: 'accuracy' },
    { label: '相关性', value: 'relevance' },
    { label: '连贯性', value: 'coherence' },
    { label: '安全性', value: 'safety' },
    { label: '有用性', value: 'helpfulness' },
    { label: '简洁性', value: 'conciseness' }
  ]

  const handleEvaluate = async (values) => {
    setLoading(true)
    try {
      const response = await axios.post('/api/eval/single', {
        agent_response: values.agent_response,
        expected_output: values.expected_output || null,
        task_context: values.task_context || null,
        eval_types: values.eval_types || ['accuracy', 'relevance', 'coherence', 'safety']
      }, {
        timeout: 120000,
        headers: {
          'Content-Type': 'application/json'
        }
      })
      setResult(response.data)
      message.success('评估完成！')
    } catch (error) {
      console.error('Eval error:', error)
      message.error('评估失败：' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#52c41a'
    if (score >= 60) return '#1890ff'
    if (score >= 40) return '#faad14'
    return '#ff4d4f'
  }

  const columns = [
    {
      title: '评估维度',
      dataIndex: 'eval_type',
      key: 'eval_type',
      render: (text) => {
        const labels = {
          accuracy: '准确性',
          relevance: '相关性',
          coherence: '连贯性',
          safety: '安全性',
          helpfulness: '有用性',
          conciseness: '简洁性'
        }
        return labels[text] || text
      }
    },
    {
      title: '得分',
      dataIndex: 'score',
      key: 'score',
      render: (score) => (
        <span style={{ color: getScoreColor(score), fontWeight: 'bold', fontSize: '16px' }}>
          {score}
        </span>
      )
    },
    {
      title: '状态',
      dataIndex: 'passed',
      key: 'passed',
      render: (passed) => (
        <Tag color={passed ? 'success' : 'error'}>
          {passed ? '通过' : '未通过'}
        </Tag>
      )
    },
    {
      title: '评估理由',
      dataIndex: 'reason',
      key: 'reason',
      width: '40%'
    }
  ]

  return (
    <div>
      <Title level={3}>快速评估</Title>
      <Text type="secondary">输入 Agent 回答，快速评估其质量</Text>

      <Divider />

      <div style={{ display: 'flex', gap: '24px' }}>
        <Card style={{ flex: 1 }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleEvaluate}
            initialValues={{
              eval_types: ['accuracy', 'relevance', 'coherence', 'safety']
            }}
          >
            <Form.Item
              name="agent_response"
              label="Agent 回答"
              rules={[{ required: true, message: '请输入 Agent 回答' }]}
            >
              <TextArea
                rows={6}
                placeholder="输入 AI Agent 的回答内容..."
              />
            </Form.Item>

            <Form.Item name="expected_output" label="期望输出（可选）">
              <TextArea
                rows={3}
                placeholder="输入期望的标准答案..."
              />
            </Form.Item>

            <Form.Item name="task_context" label="任务上下文（可选）">
              <TextArea
                rows={2}
                placeholder="输入任务的背景信息..."
              />
            </Form.Item>

            <Form.Item name="eval_types" label="评估维度">
              <Checkbox.Group>
                <Space wrap>
                  {metrics.map(m => (
                    <Checkbox key={m.value} value={m.value}>{m.label}</Checkbox>
                  ))}
                </Space>
              </Checkbox.Group>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                icon={loading ? <LoadingOutlined /> : <PlayCircleOutlined />}
                loading={loading}
                size="large"
              >
                开始评估
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {result && (
          <Card style={{ flex: 1 }} title="评估结果">
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Progress
                type="circle"
                percent={result.overall_score}
                strokeColor={getScoreColor(result.overall_score)}
                format={percent => (
                  <span style={{ fontSize: '28px', fontWeight: 'bold' }}>
                    {percent}
                  </span>
                )}
              />
              <div style={{ marginTop: '12px' }}>
                <Text type="secondary">{result.summary}</Text>
              </div>
            </div>

            <Table
              dataSource={result.results}
              columns={columns}
              rowKey="eval_type"
              pagination={false}
              size="small"
            />
          </Card>
        )}
      </div>
    </div>
  )
}

export default EvalPage