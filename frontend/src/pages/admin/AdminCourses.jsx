import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, App, Image } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { courseApi, adminApi, institutionApi, teacherApi } from '../../api'

export default function AdminCourses() {
  const { message, modal } = App.useApp()
  const [courses, setCourses] = useState([])
  const [institutions, setInstitutions] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    courseApi.search({ size: 200, sortBy: 'rating', order: 'desc' })
      .then((d) => setCourses(d.content))
      .catch((e) => {
        message.error(e.message || '加载课程列表失败')
        setCourses([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    institutionApi.list().then((d) => setInstitutions(d.map((i) => ({ value: i.id, label: i.name }))))
    teacherApi.list().then((d) => setTeachers(d.map((t) => ({ value: t.id, label: t.name }))))
  }, [])

  const openCreate = () => {
    setEditing(null)
    form.resetFields()
    setOpen(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    form.setFieldsValue({
      title: c.title, description: c.description, instId: c.institution?.id,
      category: c.category, difficulty: c.difficulty, durationHours: c.durationHours ? Number(c.durationHours) : undefined,
      coverUrl: c.coverUrl, platform: c.platform, teacherIds: (c.teachers || []).map((t) => t.id),
    })
    setOpen(true)
  }

  const submit = async (values) => {
    try {
      if (editing) {
        await adminApi.updateCourse(editing.id, values)
        message.success('课程已更新')
      } else {
        await adminApi.createCourse(values)
        message.success('课程已创建')
      }
      setOpen(false)
      load()
    } catch (e) {
      message.error(e.message)
    }
  }

  const del = (c) => modal.confirm({
    title: `确认删除课程「${c.title}」？`,
    onOk: async () => { await adminApi.deleteCourse(c.id); message.success('已删除'); load() },
  })

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '封面', dataIndex: 'coverUrl', width: 90, render: (v) => <Image src={v} width={64} height={36} style={{ objectFit: 'cover' }} /> },
    { title: '课程名称', dataIndex: 'title' },
    { title: '类别', dataIndex: 'category', render: (v) => <Tag color="geekblue">{v}</Tag> },
    { title: '难度', dataIndex: 'difficulty' },
    { title: '机构', dataIndex: ['institution', 'name'], render: (v) => v || '-' },
    { title: '教师', dataIndex: 'teachers', render: (v) => (v || []).map((t) => t.name).join('、') },
    { title: '评分', dataIndex: 'rating', render: (v) => Number(v).toFixed(2) },
    {
      title: '操作', width: 150, render: (_, c) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(c)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => del(c)} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ marginBottom: 16 }}>新增课程</Button>
      <Table rowKey="id" loading={loading} columns={columns} dataSource={courses} scroll={{ x: 'max-content' }} />

      <Modal title={editing ? '编辑课程' : '新增课程'} open={open} onCancel={() => setOpen(false)}
        onOk={() => form.submit()} width={640} okText="保存">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="title" label="课程名称" rules={[{ required: true, message: '请输入课程名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="简介"><Input.TextArea rows={2} /></Form.Item>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item name="category" label="类别" rules={[{ required: true, message: '请选择类别' }]} style={{ flex: 1 }}>
              <Select options={['编程', '设计', '语言', '管理'].map((v) => ({ value: v, label: v }))} />
            </Form.Item>
            <Form.Item name="difficulty" label="难度" rules={[{ required: true, message: '请选择难度' }]} style={{ flex: 1 }}>
              <Select options={['初级', '中级', '高级'].map((v) => ({ value: v, label: v }))} />
            </Form.Item>
          </Space>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item name="platform" label="平台" style={{ flex: 1 }}>
              <Select allowClear options={['Coursera', 'edX', '学堂在线'].map((v) => ({ value: v, label: v }))} />
            </Form.Item>
            <Form.Item name="durationHours" label="时长(小时)" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Space>
          <Form.Item name="instId" label="所属机构">
            <Select allowClear options={institutions} />
          </Form.Item>
          <Form.Item name="teacherIds" label="授课教师" rules={[{ required: true, message: '请至少选择一位教师' }]}>
            <Select mode="multiple" options={teachers} placeholder="至少一位教师" />
          </Form.Item>
          <Form.Item name="coverUrl" label="封面图片 URL"><Input placeholder="https://..." /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
