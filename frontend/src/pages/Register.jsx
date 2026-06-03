import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { App } from 'antd'
import { authApi } from '../api'
import { useAuth } from '../context/AuthContext'
import LoginScene from '../components/login/LoginScene'
import { useLoginSceneAnimation } from '../hooks/useLoginSceneAnimation'
import './Login.css'

const OCCUPATIONS = ['学生', '教师', '工程师', '其他']

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { message } = App.useApp()

  const sceneRef = useRef(null)
  const usernameRef = useRef(null)
  const passwordRef = useRef(null)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [occupation, setOccupation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useLoginSceneAnimation({
    sceneRef,
    usernameRef,
    passwordRef,
    showPassword,
    passwordLength: password.length,
    isTyping,
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('请输入用户名')
      return
    }
    if (username.trim().length < 3) {
      setError('用户名至少 3 个字符')
      return
    }
    if (!password) {
      setError('请输入密码')
      return
    }
    if (password.length < 6) {
      setError('密码至少 6 位')
      return
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('邮箱格式不正确')
      return
    }

    setLoading(true)
    try {
      const data = await authApi.register({
        username: username.trim(),
        password,
        email: email.trim() || undefined,
        occupation: occupation || undefined,
      })
      login(data)
      message.success('注册成功')
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-layout">
        <LoginScene
          ref={sceneRef}
          title="加入学习社区"
          subtitle="注册后即可评价课程、收藏与学习笔记"
        />

        <div className="login-panel login-panel-scroll">
          <div className="login-form-wrap">
            <div className="login-mobile-brand">
              <span>课程评价与推荐</span>
            </div>

            <div className="login-form-header">
              <h1>创建账号</h1>
              <p>填写信息完成注册</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="reg-username">用户名</label>
                <input
                  id="reg-username"
                  ref={usernameRef}
                  type="text"
                  placeholder="至少 3 个字符"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                />
              </div>

              <div className="login-field">
                <label htmlFor="reg-password">密码</label>
                <div className="login-password-wrap">
                  <input
                    id="reg-password"
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="至少 6 位"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-toggle-pwd"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="reg-email">邮箱（选填）</label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="your@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="login-field">
                <label htmlFor="reg-occupation">职业（选填）</label>
                <select
                  id="reg-occupation"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                >
                  <option value="">请选择</option>
                  {OCCUPATIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              {error && <div className="login-error">{error}</div>}

              <button type="submit" className="login-submit" disabled={loading}>
                {loading ? '注册中…' : '注册'}
              </button>
            </form>

            <div className="login-register">
              已有账号？
              <Link to="/login">返回登录</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
