import { useEffect, useState, useCallback } from 'react'
import { Row, Col, Card, Select, Input, Slider, Space, Pagination, Spin, Empty, Typography, Button, message } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import { useSearchParams } from 'react-router-dom'
import { courseApi } from '../api'
import CourseCard from '../components/CourseCard'

const { Title } = Typography

export default function Courses() {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    keyword: '',
    category: searchParams.get('category') || undefined,
    difficulty: undefined,
    platform: undefined,
    minRating: 0,
    sortBy: 'rating',
    order: 'desc',
  })
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ content: [], total: 0 })
  const [loading, setLoading] = useState(true)
  // 滑块的实时显示值（拖动时跟手，松手才提交筛选）
  const [ratingValue, setRatingValue] = useState(0)

  const load = useCallback(() => {
    setLoading(true)
    courseApi.search({
      keyword: filters.keyword || undefined,
      category: filters.category,
      difficulty: filters.difficulty,
      platform: filters.platform,
      minRating: filters.minRating || undefined,
      sortBy: filters.sortBy,
      order: filters.order,
      page,
      size: 12,
    })
      .then(setData)
      .catch((e) => {
        message.error(e.message || '加载课程列表失败')
        setData({ content: [], total: 0 })
      })
      .finally(() => setLoading(false))
  }, [filters, page])

  useEffect(() => { load() }, [load])

  const update = (key, value) => {
    setPage(1)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  const reset = () => {
    setPage(1)
    setRatingValue(0)
    setFilters({ keyword: '', category: undefined, difficulty: undefined, platform: undefined,
      minRating: 0, sortBy: 'rating', order: 'desc' })
  }

  return (
    <div>
      <Title level={3}>课程列表</Title>
      <Card style={{ marginBottom: 16 }}>
        <Space wrap size={[16, 12]}>
          <Input.Search
            placeholder="搜索课程名称"
            allowClear
            style={{ width: 240 }}
            value={filters.keyword}
            onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
            onSearch={() => { setPage(1); load() }}
            enterButton={<SearchOutlined />}
          />
          <Select placeholder="类别" allowClear style={{ width: 120 }} value={filters.category}
            onChange={(v) => update('category', v)}
            options={['编程', '设计', '语言', '管理'].map((v) => ({ value: v, label: v }))} />
          <Select placeholder="难度" allowClear style={{ width: 120 }} value={filters.difficulty}
            onChange={(v) => update('difficulty', v)}
            options={['初级', '中级', '高级'].map((v) => ({ value: v, label: v }))} />
          <Select placeholder="平台" allowClear style={{ width: 140 }} value={filters.platform}
            onChange={(v) => update('platform', v)}
            options={['Coursera', 'edX', '学堂在线'].map((v) => ({ value: v, label: v }))} />
          <Space>
            <span>最低评分</span>
            <Slider style={{ width: 120 }} min={0} max={5} step={0.5} value={ratingValue}
              onChange={setRatingValue}
              onChangeComplete={(v) => update('minRating', v)} />
            <span style={{ width: 24 }}>{ratingValue}</span>
          </Space>
          <Select style={{ width: 150 }} value={filters.sortBy} onChange={(v) => update('sortBy', v)}
            options={[
              { value: 'rating', label: '按评分' },
              { value: 'enrollment', label: '按学习人数' },
              { value: 'reviews', label: '按评论数' },
            ]} />
          <Select style={{ width: 110 }} value={filters.order} onChange={(v) => update('order', v)}
            options={[{ value: 'desc', label: '降序' }, { value: 'asc', label: '升序' }]} />
          <Button icon={<ReloadOutlined />} onClick={reset}>重置</Button>
        </Space>
      </Card>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
      ) : data.content.length === 0 ? (
        <Empty description="没有符合条件的课程" />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {data.content.map((c) => (
              <Col key={c.id} xs={24} sm={12} md={8} lg={6}>
                <CourseCard course={c} />
              </Col>
            ))}
          </Row>
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Pagination current={page} total={data.total} pageSize={12} showSizeChanger={false}
              onChange={setPage} showTotal={(t) => `共 ${t} 门课程`} />
          </div>
        </>
      )}
    </div>
  )
}
