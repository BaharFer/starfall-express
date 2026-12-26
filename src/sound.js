export function setupSound(sound) {
  const song = document.createElement('audio')
  song.preload = 'none'
  song.src = import.meta.env.BASE_URL + 'last-christmas.mp3'
  sound.after(song)
  function soundState(on) {
    sound.setAttribute('aria-pressed', String(on))
    const label = on ? 'Sound on' : 'Sound off'
    sound.setAttribute('aria-label', label)
    sound.querySelector('span').textContent = label
  }
  song.onplaying = () => soundState(true)
  song.onpause = song.onended = () => soundState(false)
  let automatic = true
  let pending = false

  async function play(manual = false) {
    if (pending || !song.paused) return
    pending = true
    try {
      song.currentTime = 194
      await song.play()
      automatic = false
    } catch (error) {
      if (manual && error.name !== 'AbortError') {
        soundState(false)
        sound.setAttribute('aria-label', 'Retry sound')
        sound.querySelector('span').textContent = 'Retry sound'
      }
    } finally {
      pending = false
    }
  }

  function startOnEntry() {
    if (automatic) void play()
  }

  sound.onclick = () => {
    automatic = false
    if (!song.paused) song.pause()
    else void play(true)
  }

  // Some browsers reject audio from a wheel or scroll event. A subsequent
  // scroll key or the end of a touch swipe can provide user activation.
  addEventListener(
    'wheel',
    (event) => {
      if (event.deltaY && !event.ctrlKey && !document.querySelector('dialog[open]')) startOnEntry()
    },
    { passive: true },
  )
  let touchStart
  addEventListener(
    'touchstart',
    (event) => {
      touchStart = event.target.closest('button, dialog') ? undefined : event.touches[0]?.clientY
    },
    { passive: true },
  )
  addEventListener(
    'touchend',
    (event) => {
      if (touchStart !== undefined && Math.abs(event.changedTouches[0].clientY - touchStart) > 18) {
        startOnEntry()
      }
      touchStart = undefined
    },
    { passive: true },
  )
  addEventListener('keydown', (event) => {
    if (
      document.querySelector('dialog[open]') ||
      event.target.closest?.('button, input, textarea, select, [contenteditable]')
    )
      return
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key))
      startOnEntry()
  })
  return startOnEntry
}
