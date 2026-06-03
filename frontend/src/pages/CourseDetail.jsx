import { useEffect, useState, useCallback } from 'react'
import {
  Row, Col, Card, Tag, Rate, Button, Space, Typography, Avatar, List, Input,
  Form, Modal, Spin, Empty, Descriptions, Divider, App, Statistic,
} from 'antd'
import {
  HeartOutlined, HeartFilled, EditOutlined, DeleteOutlined, UserOutlined,
  FormOutlined, FireOutlined,
} from '@ant-design/icons'
import { useParams, useNavigate, Link } from 'react-router-dom'
import dayjs from 'dayjs'
import { courseApi, reviewApi, favoriteApi, noteApi } from '../api'
import { useAuth } from '../context/AuthContext'
import RatingChart from '../components/RatingChart'

const { Title, Paragraph, Text } = Typography
const difficultyColor = { 初级: 'green', 中级: 'blue', 高级: 'volcano' }

export default function CourseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const { message, modal } = App.useApp()

  const [course, setCourse] = useState(null)
  const [distribution, setDistribution] = useState([])
  const [comments, setComments] = useState([])
  const [favorited, setFavorited] = useState(false)
  const [myReview, setMyReview] = useState(null)
  const [loading, setLoading] = useState(true)

  const [reviewForm] = Form.useForm()
  const [noteOpen, setNoteOpen] = useState(false)
  const [noteForm] = Form.useForm()

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [c, dist, cmts] = await Promise.all([
        courseApi.detail(id),
        courseApi.scoreDistribution(id),
        courseApi.comments(id),
      ])
      setCourse(c)
      setDistribution(dist)
      setComments(cmts)
      if (isAuthenticated) {
        const fav = await favoriteApi.check(id).catch(() => false)
        setFavorited(fav)
        const mine = await reviewApi.mine().catch(() => [])
        const found = mine.find((r) => String(r.course?.id) === String(id))
        setMyReview(found || null)
        if (found) reviewForm.setFieldsValue({ score: found.score, comment: found.comment })
      }
    } catch (e) {
      message.error(e.message)
    } finally {
      setLoading(false)
    }
  }, [id, isAuthenticated])

  useEffect(() => { loadAll() }, [loadAll])

  const requireLogin = () => {
    message.warning('请先登录')
    navigate('/login', { state: { from: `/courses/${id}` } })
  }

  const toggleFavorite = async () => {
    if (!isAuthenticated) return requireLogin()
    try {
      if (favorited) {
        await favoriteApi.remove(id)
        message.success('已取消收藏')
      } else {
        await favoriteApi.add(id)
        message.success('收藏成功')
      }
      await loadAll()
    } catch (e) {
      message.error(e.message)
    }
  }

  const submitReview = async (values) => {
    if (!isAuthenticated) return requireLogin()
    try {
      if (myReview) {
        await reviewApi.update(myReview.id, values)
        message.success('评价已更新')
      } else {
        await reviewApi.add({ courseId: Number(id), ...values })
        message.success('评价成功')
      }
      await loadAll()
    } catch (e) {
      message.error(e.message)
    }
  }

  const deleteMyReview = () => {
    modal.confirm({
      title: '确认删除你的评价？',
      onOk: async () => {
        await reviewApi.remove(myReview.id)
        message.success('已删除')
        reviewForm.resetFields()
        setMyReview(null)
        await loadAll()
      },
    })
  }

  const submitNote = async (values) => {
    try {
      await noteApi.add({ courseId: Number(id), ...values })
      message.success('笔记已保存')
      setNoteOpen(false)
      noteForm.resetFields()
    } catch (e) {
      message.error(e.message)
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>
  if (!course) return <Empty description="课程不存在" />

  const rating = Number(course.rating ?? 0)

  return (
    <div>
      <Row gutter={24}>
        <Col xs={24} md={10}>
          <img src={course.coverUrl} alt={course.title} style={{ width: '100%', borderRadius: 12 }} />
        </Col>
        <Col xs={24} md={14}>
          <Title level={3} style={{ marginTop: 0 }}>{course.title}</Title>
          <Space wrap style={{ marginBottom: 12 }}>
            <Tag color="geekblue">{course.category}</Tag>
            <Tag color={difficultyColor[course.difficulty]}>{course.difficulty}</Tag>
            {course.platform && <Tag>{course.platform}</Tag>}
            {course.institution && <Tag color="purple">{course.institution.name}</Tag>}
          </Space>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={8}><Statistic title="综合评分" value={rating.toFixed(2)} prefix={<Rate disabled allowHalf count={1} value={1} style={{ fontSize: 14 }} />} /></Col>
            <Col span={8}><Statistic title="学习人数" value={course.enrollmentCount} prefix={<FireOutlined />} /></Col>
            <Col span={8}><Statistic title="评论数" value={course.reviewCount} /></Col>
          </Row>
          <Paragraph type="secondary">{course.description}</Paragraph>
          <Space>
            <Button type={favorited ? 'default' : 'primary'} icon={favorited ? <HeartFilled style={{ color: '#eb2f96' }} /> : <HeartOutlined />} onClick={toggleFavorite}>
              {favorited ? '已收藏' : '收藏'}
            </Button>
            <Button icon={<FormOutlined />} onClick={() => isAuthenticated ? setNoteOpen(true) : requireLogin()}>添加笔记</Button>
          </Space>
          <Divider />
          <Text strong>授课教师</Text>
          <div style={{ marginTop: 12 }}>
            <Space wrap size={16}>
              {(course.teachers || []).map((t) => (
                <Space key={t.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/teachers/${t.id}`)}>
                  <Avatar src={t.avatarUrl} icon={<UserOutlined />} />
                  <span>{t.name}</span>
                </Space>
              ))}
            </Space>
          </div>
        </Col>
      </Row>

      <Row gutter={24} style={{ marginTop: 24 }}>
        <Col xs={24} md={10}>
          <Card title="评分分布">
            <RatingChart distribution={distribution} />
          </Card>
        </Col>
        <Col xs={24} md={14}>
          <Card title={myReview ? '修改我的评价' : '发表评价'}>
            <Form form={reviewForm} onFinish={submitReview} layout="vertical">
              <Form.Item name="score" label="评分" rules={[{ required: true, message: '请选择评分' }]}>
                <Rate />
              </Form.Item>
              <Form.Item name="comment" label="评论"
                rules={[{ max: 1000, message: '评论不能超过 1000 字' }]}>
                <Input.TextArea rows={3} placeholder="分享你的学习体验..." />
              </Form.Item>
              <Space>
                <Button type="primary" htmlType="submit">{myReview ? '更新评价' : '提交评价'}</Button>
                {myReview && <Button danger icon={<DeleteOutlined />} onClick={deleteMyReview}>删除评价</Button>}
              </Space>
            </Form>
          </Card>
        </Col>
      </Row>

      <Card title={`课程评论（${comments.length}）`} style={{ marginTop: 24 }}>
        {comments.length === 0 ? (
          <Empty description="暂无评论" />
        ) : (
          <List
            itemLayout="horizontal"
            pagination={{ pageSize: 5, hideOnSinglePage: true }}
            dataSource={comments}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} />}
                  title={
                    <Space>
                      <span>{item.Reviewer}</span>
                      <Rate disabled value={item.Score} style={{ fontSize: 12 }} />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.ReviewDate ? dayjs(item.ReviewDate).format('YYYY-MM-DD HH:mm') : ''}
                      </Text>
                    </Space>
                  }
                  description={item.Comment || '（无评论内容）'}
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <Modal title="添加学习笔记" open={noteOpen} onCancel={() => setNoteOpen(false)}
        onOk={() => noteForm.submit()} okText="保存">
        <Form form={noteForm} onFinish={submitNote} layout="vertical">
          <Form.Item name="chapter" label="章节/标题">
            <Input placeholder="如：第一章 绪论" />
          </Form.Item>
          <Form.Item name="content" label="笔记内容" rules={[{ required: true, message: '请输入笔记内容' }]}>
            <Input.TextArea rows={4} placeholder="记录你的学习心得..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
