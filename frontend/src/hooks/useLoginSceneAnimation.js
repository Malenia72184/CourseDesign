import { useEffect } from 'react'

/**
 * 登录页左侧卡通角色动画（由 ade.html 交互逻辑移植）
 */
export function useLoginSceneAnimation({
  sceneRef,
  usernameRef,
  passwordRef,
  showPassword,
  passwordLength,
  isTyping,
}) {
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const charPurple = scene.querySelector('#char-purple')
    const facePurple = scene.querySelector('#face-purple')
    const charBlack = scene.querySelector('#char-black')
    const faceBlack = scene.querySelector('#face-black')
    const charOrange = scene.querySelector('#char-orange')
    const faceOrange = scene.querySelector('#face-orange')
    const charYellow = scene.querySelector('#char-yellow')
    const faceYellow = scene.querySelector('#face-yellow')
    const mouthYellow = scene.querySelector('#mouth-yellow')

    if (!charPurple) return

    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2
    let isLookingAtEachOther = false
    let isPurplePeeking = false
    let isPurpleBlinking = false
    let isBlackBlinking = false
    let rafId = 0

    const onMouseMove = (e) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }
    window.addEventListener('mousemove', onMouseMove)

    const scheduleBlink = (setBlink, minMs, maxMs) => {
      const t = setTimeout(
        () => {
          setBlink(true)
          setTimeout(() => {
            setBlink(false)
            scheduleBlink(setBlink, minMs, maxMs)
          }, 150)
        },
        Math.random() * (maxMs - minMs) + minMs,
      )
      return t
    }

    scheduleBlink((v) => { isPurpleBlinking = v }, 3000, 7000)
    scheduleBlink((v) => { isBlackBlinking = v }, 3000, 7000)

    const peekInterval = setInterval(() => {
      if (passwordLength > 0 && showPassword) {
        isPurplePeeking = true
        setTimeout(() => { isPurplePeeking = false }, 800)
      }
    }, 3500)

    const onUsernameFocus = () => {
      isLookingAtEachOther = true
      setTimeout(() => { isLookingAtEachOther = false }, 800)
    }
    const usernameEl = usernameRef?.current
    const passwordEl = passwordRef?.current
    usernameEl?.addEventListener('focus', onUsernameFocus)

    const calculatePosition = (element) => {
      if (!element) return { faceX: 0, faceY: 0, bodySkew: 0 }
      const rect = element.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 3
      const deltaX = mouseX - centerX
      const deltaY = mouseY - centerY
      return {
        faceX: Math.max(-15, Math.min(15, deltaX / 20)),
        faceY: Math.max(-10, Math.min(10, deltaY / 30)),
        bodySkew: Math.max(-6, Math.min(6, -deltaX / 120)),
      }
    }

    const calculatePupil = (eyeRect, maxDist, forceLookX, forceLookY) => {
      if (forceLookX !== undefined && forceLookY !== undefined) {
        return { x: forceLookX, y: forceLookY }
      }
      const centerX = eyeRect.left + eyeRect.width / 2
      const centerY = eyeRect.top + eyeRect.height / 2
      const deltaX = mouseX - centerX
      const deltaY = mouseY - centerY
      const distance = Math.min(Math.sqrt(deltaX ** 2 + deltaY ** 2), maxDist)
      const angle = Math.atan2(deltaY, deltaX)
      return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance }
    }

    const updatePupils = (selector, forceX, forceY) => {
      scene.querySelectorAll(selector).forEach((pupil) => {
        const container = pupil.parentElement
        const rect = container.getBoundingClientRect()
        const maxDist = parseFloat(pupil.getAttribute('data-max-dist') || '5')
        const pos = calculatePupil(rect, maxDist, forceX, forceY)
        pupil.style.transform = `translate(${pos.x}px, ${pos.y}px)`
      })
    }

    const renderFrame = () => {
      const pPos = calculatePosition(charPurple)
      const bPos = calculatePosition(charBlack)
      const oPos = calculatePosition(charOrange)
      const yPos = calculatePosition(charYellow)

      const passVisible = passwordLength > 0 && showPassword
      const passHidden = passwordLength > 0 && !showPassword
      const typingOrHidden = isTyping || passHidden

      charPurple.style.height = typingOrHidden ? '440px' : '400px'
      charPurple.style.transform = passVisible
        ? 'skewX(0deg)'
        : typingOrHidden
          ? `skewX(${pPos.bodySkew - 12}deg) translateX(40px)`
          : `skewX(${pPos.bodySkew}deg)`

      facePurple.style.left = passVisible ? '20px' : isLookingAtEachOther ? '55px' : `${45 + pPos.faceX}px`
      facePurple.style.top = passVisible ? '35px' : isLookingAtEachOther ? '65px' : `${40 + pPos.faceY}px`

      charBlack.style.transform = passVisible
        ? 'skewX(0deg)'
        : isLookingAtEachOther
          ? `skewX(${bPos.bodySkew * 1.5 + 10}deg) translateX(20px)`
          : typingOrHidden
            ? `skewX(${bPos.bodySkew * 1.5}deg)`
            : `skewX(${bPos.bodySkew}deg)`

      faceBlack.style.left = passVisible ? '10px' : isLookingAtEachOther ? '32px' : `${26 + bPos.faceX}px`
      faceBlack.style.top = passVisible ? '28px' : isLookingAtEachOther ? '12px' : `${32 + bPos.faceY}px`

      charOrange.style.transform = passVisible ? 'skewX(0deg)' : `skewX(${oPos.bodySkew}deg)`
      faceOrange.style.left = passVisible ? '50px' : `${82 + oPos.faceX}px`
      faceOrange.style.top = passVisible ? '85px' : `${90 + oPos.faceY}px`

      charYellow.style.transform = passVisible ? 'skewX(0deg)' : `skewX(${yPos.bodySkew}deg)`
      faceYellow.style.left = passVisible ? '20px' : `${52 + yPos.faceX}px`
      faceYellow.style.top = passVisible ? '35px' : `${40 + yPos.faceY}px`
      mouthYellow.style.left = passVisible ? '10px' : `${40 + yPos.faceX}px`
      mouthYellow.style.top = passVisible ? '88px' : `${88 + yPos.faceY}px`

      scene.querySelectorAll('.eye-purple').forEach((eye) => {
        eye.style.height = isPurpleBlinking ? '2px' : '18px'
        const pupil = eye.querySelector('.pupil')
        if (pupil) pupil.style.opacity = isPurpleBlinking ? '0' : '1'
      })
      scene.querySelectorAll('.eye-black').forEach((eye) => {
        eye.style.height = isBlackBlinking ? '2px' : '16px'
        const pupil = eye.querySelector('.pupil')
        if (pupil) pupil.style.opacity = isBlackBlinking ? '0' : '1'
      })

      const pForceX = passVisible ? (isPurplePeeking ? 4 : -4) : isLookingAtEachOther ? 3 : undefined
      const pForceY = passVisible ? (isPurplePeeking ? 5 : -4) : isLookingAtEachOther ? 4 : undefined
      updatePupils('.pupil-purple', pForceX, pForceY)

      const bForceX = passVisible ? -4 : isLookingAtEachOther ? 0 : undefined
      const bForceY = passVisible ? -4 : isLookingAtEachOther ? -4 : undefined
      updatePupils('.pupil-black', bForceX, bForceY)

      const oyForceX = passVisible ? -5 : undefined
      const oyForceY = passVisible ? -4 : undefined
      updatePupils('.pupil-orange', oyForceX, oyForceY)
      updatePupils('.pupil-yellow', oyForceX, oyForceY)

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      usernameEl?.removeEventListener('focus', onUsernameFocus)
      clearInterval(peekInterval)
    }
  }, [sceneRef, usernameRef, passwordRef, showPassword, passwordLength, isTyping])
}
