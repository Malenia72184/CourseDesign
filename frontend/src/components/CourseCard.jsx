import { Card, Rate, Tag, Space } from 'antd'
import { UserOutlined, FireOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const difficultyColor = { 初级: 'green', 中级: 'blue', 高级: 'volcano' }

export default function CourseCard({ course }) {
  const navigate = useNavigate()
  const rating = Number(course.rating ?? course.Rating ?? 0)
  const enrollment = course.enrollmentCount ?? course.EnrollmentCount ?? 0
  const title = course.title ?? course.Title
  const cover = course.coverUrl ?? course.CoverUrl
  const category = course.category ?? course.Category
  const difficulty = course.difficulty ?? course.Difficulty
  const platform = course.platform ?? course.Platform
  const id = course.id ?? course.CourseID

  return (
    <Card
      hoverable
      onClick={() => navigate(`/courses/${id}`)}
      cover={<img alt={title} src={cover} className="course-cover" />}
      styles={{ body: { padding: 16 } }}
    >
      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }} className="clamp-2">{title}</div>
      <Space size={4} wrap style={{ marginBottom: 8 }}>
        <Tag color="geekblue">{category}</Tag>
        <Tag color={difficultyColor[difficulty]}>{difficulty}</Tag>
        {platform && <Tag>{platform}</Tag>}
      </Space>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Space size={4}>
          <Rate disabled allowHalf value={rating} style={{ fontSize: 14 }} />
          <span style={{ color: '#fa8c16', fontWeight: 600 }}>{rating.toFixed(1)}</span>
        </Space>
        <Space size={4} style={{ color: '#999', fontSize: 13 }}>
          <UserOutlined />{enrollment}
        </Space>
      </div>
    </Card>
  )
}
