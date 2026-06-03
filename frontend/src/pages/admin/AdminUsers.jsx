import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, Space, Tag, App } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { adminApi } from '../../api'

export default function AdminUsers() {
  const { message, modal } = App.useApp()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    adminApi.listUsers()
      .then(setUsers)
      .catch((e) => {
        message.error(e.message || '加载用户列表失败')
        setUsers([])
      })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ role: 'USER' }); setOpen(true) }
  const openEdit = (u) => {
    setEditing(u)
    form.setFieldsValue({ username: u.username, email: u.email, occupation: u.occupation, role: u.role })
    setOpen(true)
  }

  const submit = async (values) => {
    try {
      if (editing) { await adminApi.updateUser(editing.id, values); message.success('用户已更新') }
      else { await adminApi.createUser(values); message.success('用户已创建') }
      setOpen(false); load()
    } catch (e) { message.error(e.message) }
  }

  const del = (u) => modal.confirm({
    title: `确认删除用户「${u.username}」？`,
    onOk: async () => { await adminApi.deleteUser(u.id); message.success('已删除'); load() },
  })

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username' },
    { title: '邮箱', dataIndex: 'email', render: (v) => v || '-' },
    { title: '职业', dataIndex: 'occupation', render: (v) => v || '-' },
    { title: '角色', dataIndex: 'role', render: (v) => <Tag color={v === 'ADMIN' ? 'red' : 'blue'}>{v}</Tag> },
    { title: '注册时间', dataIndex: 'registerDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-' },
    {
      title: '操作', width: 150, render: (_, u) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(u)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => del(u)} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ marginBottom: 16 }}>新增用户</Button>
      <Table rowKey="id" loading={loading} columns={columns} dataSource={users} scroll={{ x: 'max-content' }} />

      <Modal title={editing ? '编辑用户' : '新增用户'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()} okText="保存">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input disabled={!!editing} />
          </Form.Item>
          <Form.Item name="password" label={editing ? '密码（留空则不修改）' : '密码'}
            rules={editing ? [] : [{ required: true, message: '请输入密码' }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}><Input /></Form.Item>
          <Form.Item name="occupation" label="职业"><Input /></Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Select options={[{ value: 'USER', label: '普通用户' }, { value: 'ADMIN', label: '管理员' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
