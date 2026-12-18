const sceneryURL = new URL('assets/', document.currentScript.src)

// Both panoramas have four 960 × 208 strips, in back-to-front order.
function createLandscape(stage) {
  const canvas = stage.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const { width, height } = canvas
  const { sin, cos, round, PI } = Math
  let atlas, night, timer, lastTick
  let seconds = 0
  let visible = false
  let paused = true

  function layer(row, speed = 0) {
    const offset = Math.floor(seconds * speed) % width
    const remaining = width - offset
    ctx.drawImage(atlas, offset, row * height, remaining, height, 0, 0, remaining, height)
    if (offset) ctx.drawImage(atlas, 0, row * height, offset, height, remaining, 0, offset, height)
  }

  // Wingtips alternate short flapping bursts with a longer glide.
  function swift(x, y, size, phase) {
    const cycle = (seconds + phase) % 3.6
    const wing = cycle < 1.4 ? cos(cycle * PI * 4) : 0.62
    const mid = round(y + wing * 0.45)
    let previous
    for (let i = -3 * size; i <= 3 * size; i++) {
      const span = Math.abs(i) / (3 * size)
      const rise = wing * 2.8 * span + sin(span * PI) * 0.9
      const top = mid - round(rise * size)
      const gap = (previous ?? top) - top
      ctx.fillRect(round(x) + i, top + Math.min(0, gap + 1), 1, Math.max(Math.abs(gap), span < 0.3 ? size : 1))
      previous = top
    }
  }

  function swifts() {
    ctx.fillStyle = '#254862'
    for (const start of [20, 228, 471, 550, 764]) {
      const x = (start + seconds * 17) % (width + 70) - 35
      const underPeak = (x - 495) / 48
      const y = 40 + 23 * Math.exp(-underPeak * underPeak) + 4 * sin(seconds * 0.8 + start)
      swift(x, y + 6, 1, 0.8)
      swift(x + 15, y, start === 471 ? 2 : 1, 0)
      if (start % 2) swift(x + 29, y + 5, 1, 1.5)
    }
  }

  function reflections() {
    ctx.fillStyle = night ? '#a4d8ff' : '#fffef3'
    for (let i = 0; i < 106; i++) {
      const wave = seconds * (1.5 + (i % 7) / 4) + i * 3.71
      const x = 354 + sin(i * 34.13) * (i % 45) + 5 * sin(wave)
      const y = 171 + (17 * i % 37)
      const glint = (1 + cos(wave)) / 2
      ctx.globalAlpha = glint * (night ? 0.66 : 0.96)
      ctx.fillRect(round(x), y, 1 + round(glint * (i % 10)), 1)
    }
    ctx.globalAlpha = 1
  }

  function stars() {
    for (let i = 0; i < 65; i++) {
      const x = (i * 619) % width
      const y = 3 + (i * 37) % 91
      const sparkle = (1 + sin(i + seconds * (1.2 + i % 4 / 3))) / 2
      ctx.fillStyle = '#fff9dc'
      ctx.globalAlpha = sparkle * 0.9
      ctx.fillRect(x, y, 1, 1)
      if (sparkle > 0.84 && i % 4 === 0) {
        ctx.globalAlpha = (sparkle - 0.84) * 4
        ctx.fillRect(x - 1, y, 3, 1)
        ctx.fillRect(x, y - 2, 1, 5)
      }
    }
    ctx.globalAlpha = 1
  }

  function fireflies() {
    for (let i = 0; i < 58; i++) {
      const t = seconds * (0.6 + i % 5 / 10)
      const x = round(515 + (i * 137) % 306 + 7 * sin(t + i))
      const y = round(153 + (i * 47) % 56 + 5 * cos(1.3 * t + i * 3))
      const glow = (1 + sin(i * 2.4 + t * 2)) / 2
      ctx.globalAlpha = glow * 0.2
      ctx.fillStyle = '#ffb931'
      ctx.fillRect(x - 1, y - 1, 3, 3)
      ctx.globalAlpha = glow
      ctx.fillStyle = '#fff989'
      ctx.fillRect(x, y, 1, 1)
    }
    ctx.globalAlpha = 1
  }

  function draw() {
    layer(0)
    if (night) stars()
    layer(1, 2.4)
    layer(2, 5.6)
    if (!night) swifts()
    reflections()
    layer(3)
    if (night) fireflies()
  }

  function updatePlayback() {
    clearInterval(timer)
    const running = visible && !document.hidden && !paused && atlas?.naturalHeight === 4 * height
    stage.classList.toggle('running', !!running)
    if (!running) return
    lastTick = performance.now()
    // Keep the stepped motion of the pixel art, with no work below the fold.
    timer = setInterval(() => {
      const now = performance.now()
      seconds += Math.min(now - lastTick, 200) / 1000
      lastTick = now
      draw()
    }, 1000 / 15)
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updatePlayback()
  }).observe(stage)
  document.addEventListener('visibilitychange', updatePlayback)

  return {
    setTheme(isNight) {
      if (isNight === night) return
      night = isNight
      const image = new Image()
      atlas = image
      updatePlayback()
      ctx.clearRect(0, 0, width, height)
      image.onload = () => {
        if (image !== atlas || image.naturalHeight !== height * 4) return
        draw()
        updatePlayback()
      }
      image.src = new URL(night ? 'night.png?v=2' : 'day.png?v=2', sceneryURL)
    },
    setPaused(value) {
      paused = value
      updatePlayback()
    },
  }
}
