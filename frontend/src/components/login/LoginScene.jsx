import { forwardRef } from 'react'

/** 登录/注册页左侧品牌区 + 互动卡通角色 */
const LoginScene = forwardRef(function LoginScene(
  {
    title = '发现优质在线课程',
    subtitle = '真实评价 · 智能推荐 · 记录你的学习之旅',
  },
  ref,
) {
  return (
    <section ref={ref} className="login-hero">
      <div className="login-hero-brand">
        <div className="login-hero-logo">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
        </div>
        <span>课程评价与推荐</span>
      </div>

      <div className="login-hero-tagline">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="login-characters-wrap">
        <div className="login-characters">
          <div id="char-purple" className="login-char login-char-purple">
            <div id="face-purple" className="login-face login-face-purple">
              <div className="eye-purple eye-container"><div className="pupil pupil-purple" data-max-dist="5" /></div>
              <div className="eye-purple eye-container"><div className="pupil pupil-purple" data-max-dist="5" /></div>
            </div>
          </div>
          <div id="char-black" className="login-char login-char-black">
            <div id="face-black" className="login-face login-face-black">
              <div className="eye-black eye-container"><div className="pupil pupil-black" data-max-dist="4" /></div>
              <div className="eye-black eye-container"><div className="pupil pupil-black" data-max-dist="4" /></div>
            </div>
          </div>
          <div id="char-orange" className="login-char login-char-orange">
            <div id="face-orange" className="login-face login-face-orange">
              <div className="eye-container"><div className="pupil pupil-orange" data-max-dist="5" /></div>
              <div className="eye-container"><div className="pupil pupil-orange" data-max-dist="5" /></div>
            </div>
          </div>
          <div id="char-yellow" className="login-char login-char-yellow">
            <div id="face-yellow" className="login-face login-face-yellow">
              <div className="eye-container"><div className="pupil pupil-yellow" data-max-dist="5" /></div>
              <div className="eye-container"><div className="pupil pupil-yellow" data-max-dist="5" /></div>
            </div>
            <div id="mouth-yellow" className="login-mouth-yellow" />
          </div>
        </div>
      </div>

      <div className="login-hero-footer">
        <span>数据库课程设计 · Spring Boot + React + SQL Server</span>
      </div>
      <div className="login-hero-grid" aria-hidden />
      <div className="login-hero-blur login-hero-blur-1" aria-hidden />
      <div className="login-hero-blur login-hero-blur-2" aria-hidden />
    </section>
  )
})

export default LoginScene
