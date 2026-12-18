const musicAssets = new URL('assets/', document.currentScript.src)

function createMusicPlayer(controls, report) {
  const slider = controls.querySelector('input')
  const songs = ['Ridgeline', 'Moonlake'].map(title => {
    const audio = document.createElement('audio')
    audio.loop = true
    audio.preload = 'none'
    audio.src = new URL(title.toLowerCase() + '.mp3', musicAssets)
    controls.append(audio)
    return { title, audio, level: 0 }
  })

  let selected = songs[0]
  let paused = false
  let shown = false
  let state = 'idle'
  let generation = 0
  let frame
  let context

  // On devices where media volume is read-only, mix through Web Audio.
  try { songs[0].audio.volume = .5 } catch {}
  if (songs[0].audio.volume !== .5) {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return null
    context = new Audio()
    for (const song of songs) {
      song.gain = context.createGain()
      context.createMediaElementSource(song.audio).connect(song.gain).connect(context.destination)
    }
  }

  function applyVolume() {
    for (const song of songs) {
      const level = song.level * slider.valueAsNumber / 100
      if (song.gain) song.gain.gain.value = level
      else song.audio.volume = level
    }
  }
  slider.oninput = applyVolume

  function render() {
    slider.hidden = state !== 'playing'
    controls.classList.toggle('playing', state === 'playing')
    report(state, selected.title)
  }

  function stop(nextState = 'idle') {
    generation++
    cancelAnimationFrame(frame)
    state = nextState
    for (const song of songs) {
      song.audio.pause()
      song.level = 0
    }
    applyVolume()
    render()
  }

  function fade() {
    const from = songs.map(song => song.level)
    const duration = from.some(level => level > 0) ? 2500 : 800
    const startedAt = performance.now()
    function mix(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration))
      // Interpolate power so the midpoint stays level, including on reversal.
      const blend = Math.sin(progress * Math.PI / 2) ** 2
      songs.forEach((song, i) => {
        const target = song === selected ? 1 : 0
        song.level = Math.sqrt(from[i] ** 2 * (1 - blend) + target * blend)
      })
      applyVolume()
      if (progress < 1) frame = requestAnimationFrame(mix)
      else songs.find(song => song !== selected).audio.pause()
    }
    frame = requestAnimationFrame(mix)
  }

  async function start() {
    const attempt = ++generation
    cancelAnimationFrame(frame)
    const audio = selected.audio
    if (audio.error) audio.load()
    state = 'playing'
    applyVolume()
    render()
    try {
      // A slow download must not fade out the current song prematurely.
      await Promise.all([context?.resume(), audio.play()])
      if (attempt === generation) fade()
    } catch (err) {
      if (attempt !== generation) return
      stop(err.name === 'NotAllowedError' ? 'blocked' : 'error')
    }
  }

  function setTheme(theme) {
    const song = songs[theme === 'night' ? 1 : 0]
    const changed = selected !== song
    selected = song
    if (!shown || paused || document.hidden) stop()
    else if (changed || state === 'idle') start()
    else render()
  }

  for (const song of songs) {
    song.audio.onerror = () => {
      if (selected === song && state === 'playing') stop('error')
    }
    song.audio.onpause = () => {
      if (selected === song && song.audio.paused && state === 'playing' && !document.hidden) {
        paused = true
        stop()
      }
    }
  }

  controls.querySelector('button').onclick = () => {
    paused = state === 'playing'
    if (paused) stop()
    else start()
  }

  // Browser autoplay policy can defer the default start until a user gesture.
  function unlock(event) {
    if (document.hidden || controls.contains(event.target)) return
    if (state === 'playing' && context?.state === 'suspended') {
      context.resume().catch(() => stop('blocked'))
      return
    }
    if (state !== 'blocked') return
    if (event.metaKey || event.altKey || event.ctrlKey || event.repeat) return
    start()
  }
  document.addEventListener('click', unlock)
  document.addEventListener('keydown', unlock)

  function restore() {
    shown = true
    try {
      const saved = JSON.parse(sessionStorage.getItem('samstack.music'))
      if (!saved) return
      paused = saved.paused === true
      if (saved.volume != null) slider.value = saved.volume
      for (const song of songs) {
        const time = saved.positions?.[song.title]
        if (Number.isFinite(time)) song.audio.currentTime = time
      }
    } catch {}
  }

  window.addEventListener('pagehide', () => {
    shown = false
    const positions = Object.fromEntries(songs.map(s => [s.title, s.audio.currentTime]))
    try {
      sessionStorage.setItem('samstack.music', JSON.stringify({ paused, positions, volume: slider.value }))
    } catch {}
    stop()
  })
  return { setTheme, restore }
}
