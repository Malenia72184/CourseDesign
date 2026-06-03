import { Layout, Menu, Avatar, Dropdown, Button, Space } from 'antd'
import {
  HomeOutlined,
  ReadOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  SwapOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const { Header, Content, Footer } = Layout

export default function AppLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">首页</Link> },
    { key: '/courses', icon: <ReadOutlined />, label: <Link to="/courses">课程</Link> },
    { key: '/compare', icon: <SwapOutlined />, label: <Link to="/compare">课程对比</Link> },
    { key: '/reports', icon: <BarChartOutlined />, label: <Link to="/reports">教师报表</Link> },
  ]
  if (isAdmin) {
    menuItems.push({
      key: '/admin',
      icon: <SettingOutlined />,
      label: <Link to="/admin">管理后台</Link>,
    })
  }

  const selectedKey =
    menuItems
      .map((i) => i.key)
      .filter((k) => k === '/' ? location.pathname === '/' : location.pathname.startsWith(k))
      .sort((a, b) => b.length - a.length)[0] || '/'

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
    ],
    onClick: ({ key }) => {
      if (key === 'profile') navigate('/profile')
      if (key === 'logout') {
        logout()
        navigate('/login')
      }
    },
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, marginRight: 32, whiteSpace: 'nowrap' }}>
          课程评价与推荐
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ flex: 1, minWidth: 0 }}
        />
        {isAuthenticated ? (
          <Dropdown menu={userMenu}>
            <Space style={{ cursor: 'pointer', color: '#fff' }}>
              <Avatar src={user.avatarUrl} icon={<UserOutlined />} />
              <span>{user.username}</span>
            </Space>
          </Dropdown>
        ) : (
          <Space>
            <Button type="primary" onClick={() => navigate('/login')}>登录</Button>
            <Button onClick={() => navigate('/register')}>注册</Button>
          </Space>
        )}
      </Header>
      <Content>
        <div className="page-container">
          <Outlet />
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>
        在线课程评价与推荐系统 ©2026 · Spring Boot + React + SQL Server
      </Footer>
    </Layout>
  )
}
