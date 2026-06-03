import { Tabs, Typography, Card } from 'antd'
import { ReadOutlined, TeamOutlined, BankOutlined, UserOutlined } from '@ant-design/icons'
import AdminCourses from './AdminCourses'
import AdminTeachers from './AdminTeachers'
import AdminInstitutions from './AdminInstitutions'
import AdminUsers from './AdminUsers'

const { Title } = Typography

export default function Admin() {
  const items = [
    { key: 'courses', label: <span><ReadOutlined /> 课程管理</span>, children: <AdminCourses /> },
    { key: 'teachers', label: <span><TeamOutlined /> 教师管理</span>, children: <AdminTeachers /> },
    { key: 'institutions', label: <span><BankOutlined /> 机构管理</span>, children: <AdminInstitutions /> },
    { key: 'users', label: <span><UserOutlined /> 用户管理</span>, children: <AdminUsers /> },
  ]
  return (
    <div>
      <Title level={3}>管理后台</Title>
      <Card>
        <Tabs items={items} />
      </Card>
    </div>
  )
}
