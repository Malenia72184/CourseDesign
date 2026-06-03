import { useEffect, useState } from 'react'
import { Card, Avatar, Typography, Row, Col, Spin, Empty, Tag, Space, Rate, message } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { teacherApi } from '../api'

const { Title, Paragraph, Text } = Typography
const difficultyColor = { 初级: 'green', 中级: 'blue', 高级: 'volcano' }

export default function TeacherDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [teacher, setTeacher] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([teacherApi.detail(id), teacherApi.courses(id)])
      .then(([t, cs]) => { setTeacher(t); setCourses(cs) })
      .catch((e) => {
        message.error(e.message || '加载教师信息失败')
        setTeacher(null)
        setCourses([])
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>
  if (!teacher) return <Empty description="教师不存在" />

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Space align="start" size={24}>
          <Avatar size={96} src={teacher.avatarUrl} icon={<UserOutlined />} />
          <div>
            <Title level={3} style={{ marginTop: 0 }}>{teacher.name}</Title>
            <Space wrap style={{ marginBottom: 8 }}>
              {teacher.gender && <Tag>{teacher.gender}</Tag>}
              {teacher.institution && <Tag color="purple">{teacher.institution.name}</Tag>}
              {teacher.researchArea && <Tag color="geekblue">{teacher.researchArea}</Tag>}
            </Space>
            <Paragraph type="secondary">{teacher.bio}</Paragraph>
          </div>
        </Space>
      </Card>

      <Title level={4}>讲授课程（{courses.length}）</Title>
      {courses.length === 0 ? (
        <Empty description="暂无课程" />
      ) : (
        <Row gutter={[16, 16]}>
          {courses.map((c) => (
            <Col key={c.CourseID ?? c.courseId} xs={24} sm={12} md={8} lg={6}>
              <Card hoverable onClick={() => navigate(`/courses/${c.CourseID ?? c.courseId}`)}
                cover={<img alt={c.CourseTitle ?? c.title} src={c.CoverUrl ?? c.coverUrl} className="course-cover" />}>
                <div style={{ fontWeight: 600, marginBottom: 8 }} className="clamp-2">{c.CourseTitle ?? c.title}</div>
                <Space wrap style={{ marginBottom: 8 }}>
                  <Tag color="geekblue">{c.Category}</Tag>
                  <Tag color={difficultyColor[c.Difficulty]}>{c.Difficulty}</Tag>
                </Space>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Space size={4}>
                    <Rate disabled allowHalf value={Number(c.Rating)} style={{ fontSize: 13 }} />
                    <Text style={{ color: '#fa8c16' }}>{Number(c.Rating).toFixed(1)}</Text>
                  </Space>
                  <Text type="secondary">{c.EnrollmentCount} 人</Text>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}
