import { useEffect, useState } from 'react'
import { Select, Button, Card, Table, Space, Typography, App, Tag, Rate } from 'antd'
import { SwapOutlined } from '@ant-design/icons'
import { courseApi } from '../api'

const { Title } = Typography

export default function Compare() {
  const { message } = App.useApp()
  const [options, setOptions] = useState([])
  const [selected, setSelected] = useState([])
  const [result, setResult] = useState([])

  useEffect(() => {
    courseApi.search({ size: 100, sortBy: 'rating', order: 'desc' })
      .then((d) => setOptions(d.content.map((c) => ({ value: c.id, label: c.title }))))
      .catch((e) => message.error(e.message || '加载课程选项失败'))
  }, [])

  const doCompare = async () => {
    if (selected.length < 2) {
      message.warning('请至少选择两门课程')
      return
    }
    try {
      const data = await courseApi.compare(selected)
      setResult(data)
    } catch (e) {
      message.error(e.message)
    }
  }

  const rows = [
    { key: 'cover', label: '封面', render: (c) => <img src={c.coverUrl} alt="" style={{ width: 120, borderRadius: 6 }} /> },
    { key: 'category', label: '类别', render: (c) => <Tag color="geekblue">{c.category}</Tag> },
    { key: 'difficulty', label: '难度', render: (c) => <Tag>{c.difficulty}</Tag> },
    { key: 'platform', label: '平台', render: (c) => c.platform || '-' },
    { key: 'institution', label: '机构', render: (c) => c.institution?.name || '-' },
    { key: 'rating', label: '评分', render: (c) => <Space><Rate disabled allowHalf value={Number(c.rating)} style={{ fontSize: 13 }} />{Number(c.rating).toFixed(2)}</Space> },
    { key: 'duration', label: '时长(小时)', render: (c) => c.durationHours ?? '-' },
    { key: 'enrollment', label: '学习人数', render: (c) => c.enrollmentCount },
    { key: 'reviews', label: '评论数', render: (c) => c.reviewCount },
  ]

  const columns = [
    { title: '对比项', dataIndex: 'label', fixed: 'left', width: 120 },
    ...result.map((c) => ({
      title: c.title,
      key: c.id,
      render: (_, row) => row.render(c),
    })),
  ]

  return (
    <div>
      <Title level={3}>课程对比</Title>
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            mode="multiple"
            allowClear
            style={{ minWidth: 360 }}
            placeholder="选择 2-4 门课程进行对比"
            maxCount={4}
            value={selected}
            onChange={setSelected}
            options={options}
            filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())}
          />
          <Button type="primary" icon={<SwapOutlined />} onClick={doCompare}>开始对比</Button>
        </Space>
      </Card>

      {result.length > 0 && (
        <Card>
          <Table
            columns={columns}
            dataSource={rows}
            pagination={false}
            scroll={{ x: 'max-content' }}
            bordered
          />
        </Card>
      )}
    </div>
  )
}
