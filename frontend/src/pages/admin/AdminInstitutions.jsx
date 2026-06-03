import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, Space, App } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { institutionApi, adminApi } from '../../api'

export default function AdminInstitutions() {
  const { message, modal } = App.useApp()
  const [institutions, setInstitutions] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    institutionApi.list()
      .then(setInstitutions)
      .catch((e) => {
        message.error(e.message || '加载机构列表失败')
        setInstitutions([])
      })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); form.resetFields(); setOpen(true) }
  const openEdit = (i) => { setEditing(i); form.setFieldsValue(i); setOpen(true) }

  const submit = async (values) => {
    try {
      if (editing) { await adminApi.updateInstitution(editing.id, values); message.success('机构已更新') }
      else { await adminApi.createInstitution(values); message.success('机构已创建') }
      setOpen(false); load()
    } catch (e) { message.error(e.message) }
  }

  const del = (i) => modal.confirm({
    title: `确认删除机构「${i.name}」？`,
    onOk: async () => { await adminApi.deleteInstitution(i.id); message.success('已删除'); load() },
  })

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '机构名称', dataIndex: 'name' },
    { title: '国家', dataIndex: 'country' },
    { title: '官网', dataIndex: 'website', render: (v) => v ? <a href={v} target="_blank" rel="noreferrer">{v}</a> : '-' },
    {
      title: '操作', width: 150, render: (_, i) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(i)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => del(i)} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ marginBottom: 16 }}>新增机构</Button>
      <Table rowKey="id" loading={loading} columns={columns} dataSource={institutions} />

      <Modal title={editing ? '编辑机构' : '新增机构'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()} okText="保存">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="name" label="机构名称" rules={[{ required: true, message: '请输入名称' }]}><Input /></Form.Item>
          <Form.Item name="country" label="国家"><Input /></Form.Item>
          <Form.Item name="website" label="官网"><Input placeholder="https://..." /></Form.Item>
          <Form.Item name="description" label="简介"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
