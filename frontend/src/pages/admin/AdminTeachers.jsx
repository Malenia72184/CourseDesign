import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, Space, Avatar, App } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons'
import { teacherApi, adminApi, institutionApi } from '../../api'

export default function AdminTeachers() {
  const { message, modal } = App.useApp()
  const [teachers, setTeachers] = useState([])
  const [institutions, setInstitutions] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    teacherApi.list()
      .then(setTeachers)
      .catch((e) => {
        message.error(e.message || '加载教师列表失败')
        setTeachers([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    institutionApi.list().then((d) => setInstitutions(d.map((i) => ({ value: i.id, label: i.name }))))
  }, [])

  const openCreate = () => { setEditing(null); form.resetFields(); setOpen(true) }
  const openEdit = (t) => {
    setEditing(t)
    form.setFieldsValue({ name: t.name, gender: t.gender, instId: t.institution?.id,
      researchArea: t.researchArea, bio: t.bio, avatarUrl: t.avatarUrl })
    setOpen(true)
  }

  const submit = async (values) => {
    try {
      if (editing) { await adminApi.updateTeacher(editing.id, values); message.success('教师已更新') }
      else { await adminApi.createTeacher(values); message.success('教师已创建') }
      setOpen(false); load()
    } catch (e) { message.error(e.message) }
  }

  const del = (t) => modal.confirm({
    title: `确认删除教师「${t.name}」？`,
    onOk: async () => { await adminApi.deleteTeacher(t.id); message.success('已删除'); load() },
  })

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '头像', dataIndex: 'avatarUrl', width: 70, render: (v) => <Avatar src={v} icon={<UserOutlined />} /> },
    { title: '姓名', dataIndex: 'name' },
    { title: '性别', dataIndex: 'gender' },
    { title: '机构', dataIndex: ['institution', 'name'], render: (v) => v || '-' },
    { title: '研究领域', dataIndex: 'researchArea' },
    {
      title: '操作', width: 150, render: (_, t) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(t)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => del(t)} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ marginBottom: 16 }}>新增教师</Button>
      <Table rowKey="id" loading={loading} columns={columns} dataSource={teachers} scroll={{ x: 'max-content' }} />

      <Modal title={editing ? '编辑教师' : '新增教师'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()} okText="保存">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}><Input /></Form.Item>
          <Form.Item name="gender" label="性别">
            <Select allowClear options={['男', '女', '其他'].map((v) => ({ value: v, label: v }))} />
          </Form.Item>
          <Form.Item name="instId" label="所属机构"><Select allowClear options={institutions} /></Form.Item>
          <Form.Item name="researchArea" label="研究领域"><Input /></Form.Item>
          <Form.Item name="bio" label="个人简介"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="avatarUrl" label="头像 URL"><Input placeholder="https://..." /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
