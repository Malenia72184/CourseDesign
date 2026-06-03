import { useEffect, useState } from 'react'
import {
  Tabs, Card, List, Button, Rate, Typography, Row, Col, Statistic, Space,
  Slider, Progress, Empty, App, Modal, Form, Input, Tag,
} from 'antd'
import {
  DeleteOutlined, EditOutlined, HeartOutlined, MessageOutlined,
  FileTextOutlined, FireOutlined,
} from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { reviewApi, favoriteApi, noteApi, userApi, recommendApi } from '../api'
import { useAuth } from '../context/AuthContext'
import CourseCard from '../components/CourseCard'

const { Title, Text, Paragraph } = Typography

export default function Profile() {
  const { user } = useAuth()
  const { message, modal } = App.useApp()
  const navigate = useNavigate()

  const [summary, setSummary] = useState({})
  const [reviews, setReviews] = useState([])
  const [favorites, setFavorites] = useState([])
  const [notes, setNotes] = useState([])
  const [recommend, setRecommend] = useState([])

  const [editNote, setEditNote] = useState(null)
  const [noteForm] = Form.useForm()

  const loadAll = () => {
    userApi.summary().then(setSummary).catch((e) => message.error(e.message || '加载统计失败'))
    reviewApi.mine()
      .then(setReviews)
      .catch((e) => {
        message.error(e.message || '加载我的评论失败')
        setReviews([])
      })
    favoriteApi.mine()
      .then(setFavorites)
      .catch((e) => {
        message.error(e.message || '加载我的收藏失败')
        setFavorites([])
      })
    noteApi.mine()
      .then(setNotes)
      .catch((e) => {
        message.error(e.message || '加载我的笔记失败')
        setNotes([])
      })
    recommendApi.get({ minRating: 4.0, topN: 8 })
      .then(setRecommend)
      .catch((e) => {
        message.error(e.message || '加载推荐课程失败')
        setRecommend([])
      })
  }

  useEffect(() => { loadAll() }, [])

  const delReview = (r) => modal.confirm({
    title: '删除该评论？',
    onOk: async () => { await reviewApi.remove(r.id); message.success('已删除'); loadAll() },
  })

  const delFavorite = async (courseId) => {
    await favoriteApi.remove(courseId); message.success('已取消收藏'); loadAll()
  }

  const changeProgress = async (courseId, value) => {
    await favoriteApi.updateProgress(courseId, value)
    message.success('进度已更新')
    loadAll()
  }

  const openEditNote = (n) => {
    setEditNote(n)
    noteForm.setFieldsValue({ chapter: n.chapter, content: n.content })
  }

  const submitEditNote = async (values) => {
    await noteApi.update(editNote.id, values)
    message.success('笔记已更新')
    setEditNote(null)
    loadAll()
  }

  const delNote = (n) => modal.confirm({
    title: '删除该笔记？',
    onOk: async () => { await noteApi.remove(n.id); message.success('已删除'); loadAll() },
  })

  const items = [
    {
      key: 'overview', label: '概览',
      children: (
        <Row gutter={16}>
          <Col span={8}><Card><Statistic title="我的评论" value={summary.ReviewCount ?? summary.reviewCount ?? 0} prefix={<MessageOutlined />} /></Card></Col>
          <Col span={8}><Card><Statistic title="我的收藏" value={summary.FavoriteCount ?? summary.favoriteCount ?? 0} prefix={<HeartOutlined />} /></Card></Col>
          <Col span={8}><Card><Statistic title="我的笔记" value={summary.NoteCount ?? summary.noteCount ?? 0} prefix={<FileTextOutlined />} /></Card></Col>
        </Row>
      ),
    },
    {
      key: 'reviews', label: '我的评论',
      children: reviews.length === 0 ? <Empty description="还没有评论" /> : (
        <List
          dataSource={reviews}
          renderItem={(r) => (
            <List.Item actions={[
              <Button key="del" danger size="small" icon={<DeleteOutlined />} onClick={() => delReview(r)}>删除</Button>,
            ]}>
              <List.Item.Meta
                title={<Space><Link to={`/courses/${r.course?.id}`}>{r.course?.title}</Link><Rate disabled value={r.score} style={{ fontSize: 12 }} /></Space>}
                description={<><Paragraph style={{ marginBottom: 4 }}>{r.comment || '（无评论内容）'}</Paragraph><Text type="secondary" style={{ fontSize: 12 }}>{r.reviewDate ? dayjs(r.reviewDate).format('YYYY-MM-DD HH:mm') : ''}</Text></>}
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: 'favorites', label: '我的收藏',
      children: favorites.length === 0 ? <Empty description="还没有收藏" /> : (
        <List
          grid={{ gutter: 16, xs: 1, sm: 2, md: 3 }}
          dataSource={favorites}
          renderItem={(f) => (
            <List.Item>
              <Card
                size="small"
                cover={<img src={f.course?.coverUrl} alt="" className="course-cover" onClick={() => navigate(`/courses/${f.course?.id}`)} style={{ cursor: 'pointer' }} />}
                actions={[<Button key="del" type="link" danger icon={<DeleteOutlined />} onClick={() => delFavorite(f.course?.id)}>取消收藏</Button>]}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }} className="clamp-2">{f.course?.title}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>学习进度</Text>
                <Progress percent={Number(f.progress)} size="small" />
                <Slider min={0} max={100} value={Number(f.progress)} onChangeComplete={(v) => changeProgress(f.course?.id, v)} />
              </Card>
            </List.Item>
          )}
        />
      ),
    },
    {
      key: 'notes', label: '我的笔记',
      children: notes.length === 0 ? <Empty description="还没有笔记" /> : (
        <List
          dataSource={notes}
          renderItem={(n) => (
            <List.Item actions={[
              <Button key="edit" size="small" icon={<EditOutlined />} onClick={() => openEditNote(n)}>编辑</Button>,
              <Button key="del" size="small" danger icon={<DeleteOutlined />} onClick={() => delNote(n)}>删除</Button>,
            ]}>
              <List.Item.Meta
                title={<Space><Link to={`/courses/${n.course?.id}`}>{n.course?.title}</Link>{n.chapter && <Tag>{n.chapter}</Tag>}</Space>}
                description={<><Paragraph style={{ marginBottom: 4 }}>{n.content}</Paragraph><Text type="secondary" style={{ fontSize: 12 }}>{n.updateTime ? dayjs(n.updateTime).format('YYYY-MM-DD HH:mm') : ''}</Text></>}
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: 'recommend', label: <span><FireOutlined /> 为你推荐</span>,
      children: recommend.length === 0 ? <Empty description="暂无推荐" /> : (
        <Row gutter={[16, 16]}>
          {recommend.map((c) => (
            <Col key={c.CourseID ?? c.courseId ?? c.id} xs={24} sm={12} md={8} lg={6}>
              <CourseCard course={c} />
            </Col>
          ))}
        </Row>
      ),
    },
  ]

  return (
    <div>
      <Title level={3}>个人中心 · {user?.username}</Title>
      <Card>
        <Tabs items={items} />
      </Card>

      <Modal title="编辑笔记" open={!!editNote} onCancel={() => setEditNote(null)} onOk={() => noteForm.submit()} okText="保存">
        <Form form={noteForm} onFinish={submitEditNote} layout="vertical">
          <Form.Item name="chapter" label="章节/标题"><Input /></Form.Item>
          <Form.Item name="content" label="笔记内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
