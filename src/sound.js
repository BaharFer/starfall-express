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
  sound.onclick = async () => {
    if (!song.paused) {
      song.pause()
      return
    }
    try {
      song.currentTime = 194
      await song.play()
    } catch (error) {
      if (error.name !== 'AbortError') {
        soundState(false)
        sound.querySelector('span').textContent = 'Retry sound'
      }
    }
  }
}
