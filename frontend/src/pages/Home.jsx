import { useEffect, useState } from 'react'
import { Carousel, Row, Col, Typography, Spin, Empty, Button, Space, Tag, message } from 'antd'
import { FireOutlined, ReadOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { courseApi } from '../api'
import CourseCard from '../components/CourseCard'

const { Title, Paragraph } = Typography

const categories = [
  { name: '编程', color: '#2f54eb' },
  { name: '设计', color: '#eb2f96' },
  { name: '语言', color: '#52c41a' },
  { name: '管理', color: '#fa8c16' },
]

export default function Home() {
  const navigate = useNavigate()
  const [hot, setHot] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    courseApi.hot()
      .then(setHot)
      .catch((e) => {
        message.error(e.message || '加载热门课程失败')
        setHot([])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <Carousel autoplay style={{ marginBottom: 24, borderRadius: 12, overflow: 'hidden' }}>
        {[
          { t: '发现优质在线课程', d: '汇聚 Coursera、edX、学堂在线等平台的精品课程', bg: 'linear-gradient(120deg,#2f54eb,#722ed1)' },
          { t: '真实评价 · 智能推荐', d: '基于评分与收藏热度，为你推荐最值得学习的课程', bg: 'linear-gradient(120deg,#13c2c2,#1677ff)' },
          { t: '记录你的学习之旅', d: '收藏课程、撰写笔记、跟踪学习进度', bg: 'linear-gradient(120deg,#fa541c,#fa8c16)' },
        ].map((s, i) => (
          <div key={i}>
            <div style={{ height: 240, background: s.bg, color: '#fff', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Title level={2} style={{ color: '#fff', margin: 0 }}>{s.t}</Title>
              <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16, marginTop: 12 }}>{s.d}</Paragraph>
              <div><Button onClick={() => navigate('/courses')} size="large">浏览全部课程</Button></div>
            </div>
          </div>
        ))}
      </Carousel>

      <div style={{ marginBottom: 32 }}>
        <Title level={4}><ReadOutlined /> 课程分类</Title>
        <Space size={12} wrap>
          {categories.map((c) => (
            <Tag.CheckableTag
              key={c.name}
              checked={false}
              onChange={() => navigate(`/courses?category=${encodeURIComponent(c.name)}`)}
              style={{ background: c.color, color: '#fff', padding: '6px 18px', fontSize: 15, borderRadius: 20 }}
            >
              {c.name}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      <Title level={4} style={{ color: '#fa541c' }}><FireOutlined /> 热门课程</Title>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
      ) : hot.length === 0 ? (
        <Empty description="暂无热门课程" />
      ) : (
        <Row gutter={[16, 16]}>
          {hot.map((c) => (
            <Col key={c.CourseID ?? c.courseId ?? c.id} xs={24} sm={12} md={8} lg={6}>
              <CourseCard course={c} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}
