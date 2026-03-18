import { Layout, Menu } from 'antd'
import { CheckCircleOutlined, UnorderedListOutlined, FileTextOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'

const { Header, Content, Sider } = Layout

const MainLayout = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      key: '/',
      icon: <CheckCircleOutlined />,
      label: '快速评估'
    },
    {
      key: '/tasks',
      icon: <UnorderedListOutlined />,
      label: '评估任务'
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: '报告中心'
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', background: '#1890ff' }}>
        <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
          Agent Eval
        </div>
        <div style={{ color: 'rgba(255,255,255,0.8)', marginLeft: '16px', fontSize: '14px' }}>
          AI Agent 评估工具
        </div>
      </Header>
      <Layout>
        <Sider width={200} theme="light">
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>
        <Content style={{ padding: '24px', background: '#f0f2f5', minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout