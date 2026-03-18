import { useState, useEffect } from 'react'
import { Card, Table, Button, Modal, Form, Input, Select, message, Space, Tag, Progress, Popconfirm } from 'antd'
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import axios from 'axios'

const { TextArea } = Input

const TasksPage = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [selectedTask, setSelectedTask] = useState(null)
  const [resultsModalVisible, setResultsModalVisible] = useState(false)

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/tasks/')
      setTasks(response.data)
    } catch (error) {
      // If no tasks, show empty list
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const handleCreateTask = async (values) => {
    try {
      // Parse test cases from JSON
      const testCases = JSON.parse(values.test_cases)

      await axios.post('/api/tasks/create', {
        name: values.name,
        description: values.description,
        agent_endpoint: values.agent_endpoint,
        test_cases: testCases,
        eval_types: values.eval_types || ['accuracy', 'relevance', 'coherence', 'safety']
      })

      message.success('任务创建成功！')
      setModalVisible(false)
      form.resetFields()
      fetchTasks()
    } catch (error) {
      message.error('创建失败：' + (error.response?.data?.detail || error.message))
    }
  }

  const handleStartTask = async (taskId) => {
    try {
      await axios.post(`/api/tasks/${taskId}/start`)
      message.success('任务已启动！')
      fetchTasks()
    } catch (error) {
      message.error('启动失败：' + (error.response?.data?.detail || error.message))
    }
  }

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`)
      message.success('任务已删除')
      fetchTasks()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleViewResults = async (taskId) => {
    try {
      const response = await axios.get(`/api/tasks/${taskId}/results`)
      setSelectedTask(response.data)
      setResultsModalVisible(true)
    } catch (error) {
      message.error('获取结果失败')
    }
  }

  const getStatusTag = (status) => {
    const colors = {
      pending: 'default',
      running: 'processing',
      completed: 'success',
      failed: 'error'
    }
    const labels = {
      pending: '待运行',
      running: '运行中',
      completed: '已完成',
      failed: '失败'
    }
    return <Tag color={colors[status]}>{labels[status]}</Tag>
  }

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status)
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress) => (
        <Progress percent={Math.round(progress * 100)} size="small" style={{ width: 120 }} />
      )
    },
    {
      title: '用例数',
      key: 'cases',
      render: (_, record) => `${record.completed_cases} / ${record.total_cases}`
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time) => new Date(time).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          {record.status === 'pending' && (
            <Button
              type="primary"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStartTask(record.task_id)}
            >
              启动
            </Button>
          )}
          {record.status === 'completed' && (
            <Button size="small" onClick={() => handleViewResults(record.task_id)}>
              查看结果
            </Button>
          )}
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteTask(record.task_id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ]

  const exampleTestCases = `[
  {
    "id": "case_1",
    "input": {"question": "什么是机器学习？"},
    "expected_output": "机器学习是人工智能的一个分支...",
    "context": "AI知识问答"
  },
  {
    "id": "case_2",
    "input": {"question": "如何学习编程？"},
    "expected_output": "建议从Python开始...",
    "context": "编程学习建议"
  }
]`

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>评估任务</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchTasks}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
            创建任务
          </Button>
        </Space>
      </div>

      <Card>
        <Table
          dataSource={tasks}
          columns={columns}
          rowKey="task_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="创建评估任务"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateTask}
          initialValues={{
            eval_types: ['accuracy', 'relevance', 'coherence', 'safety']
          }}
        >
          <Form.Item
            name="name"
            label="任务名称"
            rules={[{ required: true, message: '请输入任务名称' }]}
          >
            <Input placeholder="例如：客服机器人评估" />
          </Form.Item>

          <Form.Item name="description" label="任务描述">
            <TextArea rows={2} placeholder="描述任务的目标和范围" />
          </Form.Item>

          <Form.Item
            name="agent_endpoint"
            label="Agent API 地址"
            rules={[{ required: true, message: '请输入 API 地址' }]}
          >
            <Input placeholder="http://localhost:8080/api/chat" />
          </Form.Item>

          <Form.Item
            name="test_cases"
            label="测试用例（JSON格式）"
            rules={[{ required: true, message: '请输入测试用例' }]}
          >
            <TextArea
              rows={8}
              placeholder={exampleTestCases}
            />
          </Form.Item>

          <Form.Item name="eval_types" label="评估维度">
            <Select
              mode="multiple"
              options={[
                { value: 'accuracy', label: '准确性' },
                { value: 'relevance', label: '相关性' },
                { value: 'coherence', label: '连贯性' },
                { value: 'safety', label: '安全性' },
                { value: 'helpfulness', label: '有用性' },
                { value: 'conciseness', label: '简洁性' }
              ]}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              创建任务
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="评估结果"
        open={resultsModalVisible}
        onCancel={() => setResultsModalVisible(false)}
        footer={null}
        width={900}
      >
        {selectedTask && (
          <div>
            <p><strong>状态：</strong>{selectedTask.status}</p>
            <pre style={{ background: '#f5f5f5', padding: 16, maxHeight: 400, overflow: 'auto' }}>
              {JSON.stringify(selectedTask.results, null, 2)}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default TasksPage