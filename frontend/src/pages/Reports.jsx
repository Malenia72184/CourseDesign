import { useEffect, useState } from 'react'
import { Card, Table, Typography, Spin, Tag, Rate, Space, message } from 'antd'
import ReactECharts from 'echarts-for-react'
import { reportApi, teacherApi } from '../api'

const { Title } = Typography

export default function Reports() {
  const [stats, setStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reportApi.teacherStats()
      .then(setStats)
      .catch((e) => {
        message.error(e.message || '加载报表失败')
        setStats([])
      })
      .finally(() => setLoading(false))
  }, [])

  const chartOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['课程数', '总学习人数'] },
    grid: { left: 50, right: 50, top: 40, bottom: 60 },
    xAxis: { type: 'category', data: stats.map((s) => s.TeacherName), axisLabel: { interval: 0, rotate: 30 } },
    yAxis: [
      { type: 'value', name: '课程数' },
      { type: 'value', name: '学习人数' },
    ],
    series: [
      { name: '课程数', type: 'bar', data: stats.map((s) => s.CourseCount), itemStyle: { color: '#2f54eb' } },
      { name: '总学习人数', type: 'bar', yAxisIndex: 1, data: stats.map((s) => s.TotalEnrollment), itemStyle: { color: '#fa8c16' } },
    ],
  }

  const columns = [
    { title: '教师', dataIndex: 'TeacherName', key: 'name' },
    { title: '机构', dataIndex: 'Institution', key: 'inst', render: (v) => v || '-' },
    { title: '课程数', dataIndex: 'CourseCount', key: 'count', sorter: (a, b) => a.CourseCount - b.CourseCount },
    {
      title: '平均评分', dataIndex: 'AvgRating', key: 'avg',
      sorter: (a, b) => a.AvgRating - b.AvgRating,
      render: (v) => <Space><Rate disabled allowHalf value={Number(v)} style={{ fontSize: 12 }} /><span>{Number(v).toFixed(2)}</span></Space>,
    },
    { title: '总学习人数', dataIndex: 'TotalEnrollment', key: 'total', sorter: (a, b) => a.TotalEnrollment - b.TotalEnrollment },
  ]

  return (
    <div>
      <Title level={3}>教师教学统计报表</Title>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
      ) : (
        <>
          <Card style={{ marginBottom: 24 }} title="教师课程数与学习人数对比">
            <ReactECharts option={chartOption} style={{ height: 360 }} />
          </Card>
          <Card title="明细（点击展开教师课程）">
            <Table
              rowKey="TeacherID"
              columns={columns}
              dataSource={stats}
              expandable={{ expandedRowRender: (record) => <TeacherCourses id={record.TeacherID} /> }}
            />
          </Card>
        </>
      )}
    </div>
  )
}

function TeacherCourses({ id }) {
  const [courses, setCourses] = useState(null)
  useEffect(() => {
    teacherApi.courses(id)
      .then(setCourses)
      .catch((e) => {
        message.error(e.message || '加载教师课程失败')
        setCourses([])
      })
  }, [id])
  if (courses === null) return <Spin />
  return (
    <Table
      rowKey="CourseID"
      size="small"
      pagination={false}
      dataSource={courses}
      columns={[
        { title: '课程', dataIndex: 'CourseTitle' },
        { title: '类别', dataIndex: 'Category', render: (v) => <Tag>{v}</Tag> },
        { title: '难度', dataIndex: 'Difficulty' },
        { title: '评分', dataIndex: 'Rating', render: (v) => Number(v).toFixed(2) },
        { title: '学习人数', dataIndex: 'EnrollmentCount' },
      ]}
    />
  )
}
