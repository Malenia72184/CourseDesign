import { Navigate, useLocation } from 'react-router-dom'
import { Result, Button } from 'antd'
import { useAuth } from '../context/AuthContext'

export function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return children
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (!isAdmin) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="抱歉，你没有权限访问管理后台。"
        extra={<Button type="primary" href="/">返回首页</Button>}
      />
    )
  }
  return children
}
