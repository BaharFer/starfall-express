import { setupSound } from './sound.js'
import { stops, length as routeLength, storyPosition } from './timeline.js'
import { follow } from './motion.js'
import { story as chapters, sources } from './story.js'
import { gsap } from 'gsap'
const el = (s) => document.querySelector(s)
const last = chapters.length - 1
document.body.style.height = 'calc(100dvh + ' + routeLength * 100 + 'svh)'
el('#progress strong').textContent = String(last + 1).padStart(2, '0')
for (const [title, url] of sources) {
  const a = document.createElement('a')
  a.textContent = title
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  el('details').append(a)
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const dialog = el('dialog')
let index = 0,
  move
function go(n) {
  if (dialog.open) dialog.close()
  startScene()
  const target = (stops[n] * (document.documentElement.scrollHeight - innerHeight)) / routeLength
  move?.kill()
  if (reduce.matches) {
    scrollTo(0, target)
    return
  }
  const cursor = { y: scrollY }
  const spans = Math.abs(target - scrollY) / innerHeight
  move = gsap.to(cursor, {
    y: target,
    duration: Math.min(3.1, 0.4 + 0.68 * spans),
    ease: 'power1.inOut',
    onUpdate: () => scrollTo(0, cursor.y),
    onComplete: () => {
      move = null
    },
  })
}
for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
  addEventListener(
    event,
    () => {
      move?.kill()
      move = null
    },
    { passive: true },
  )
}
chapters.forEach(([a, b], n) => {
  const link = document.createElement('button')
  link.textContent = a + ' ' + b
  link.onclick = () => go(n)
  dialog.insertBefore(link, el('details'))
})
el('#menu').onclick = () => {
  dialog.showModal()
  links[index].focus({ preventScroll: true })
  links[index].scrollIntoView({ block: 'nearest' })
}
el('#close').onclick = () => dialog.close()
el('#home').onclick = () => go(0)
el('#next').onclick = () => {
  if (!world && !sceneUnavailable) {
    startScene()
    return
  }
  go((index + 1) % chapters.length)
}
addEventListener('keydown', (e) => {
  if (dialog.open) return
  if (e.key === 'ArrowRight') go(Math.min(last, index + 1))
  if (e.key === 'ArrowLeft') go(Math.max(0, index - 1))
})
setupSound(el('#sound'))
const canvas = el('canvas')
let world
let sceneUnavailable = false
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  document.body.classList.add('fallback')
})
canvas.addEventListener('webglcontextrestored', () => {
  document.body.classList.remove('fallback')
  dirty = true
})
const copyBlock = el('#copy')
const meter = el('#progress div div')
const links = dialog.querySelectorAll('button:not(#close)')
let transition
function chapter(n, immediate = false) {
  const direction = Math.sign(n - index)
  index = n
  const [a, b, copy] = chapters[n]
  function write() {
    el('h1').innerHTML = a + '<br><em>' + b + '</em>'
    el('p').textContent = copy
    el('#label').hidden = n !== 0
    copyBlock.classList.toggle('story', n !== 0)
  }
  transition?.kill()
  if (immediate) {
    write()
    gsap.set(copyBlock, { opacity: 1, y: 0 })
  } else {
    transition = gsap
      .timeline()
      .to(copyBlock, { opacity: 0, y: -direction * 14, duration: 0.16, ease: 'power1.in' })
      .call(write)
      .fromTo(
        copyBlock,
        { y: direction * 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out', immediateRender: false },
      )
  }
  el('#next span').textContent =
    n === 0
      ? world || sceneUnavailable
        ? 'Scroll to begin'
        : 'Start 3D journey'
      : n === last
        ? 'Read again'
        : 'Keep scrolling'
  el('b').textContent = n === last ? '↑' : '↓'
  el('#progress span').textContent = String(n + 1).padStart(2, '0')
  links.forEach((btn, i) =>
    i === n ? btn.setAttribute('aria-current', 'step') : btn.removeAttribute('aria-current'),
  )
}
// Keep native scrolling and the 3D camera on one playhead.
let scrollRange = document.documentElement.scrollHeight - innerHeight
function scrollProgress() {
  return scrollRange > 0 ? Math.max(0, Math.min(1, scrollY / scrollRange)) : 0
}
let travel = scrollProgress() * routeLength,
  dirty = true
let renderTime = 0
const advance = follow(travel)
chapter(Math.round(storyPosition(travel)), true)
function frame(time, delta) {
  if (document.hidden) return
  const dt = Math.min(0.064, delta / 1000)
  const previous = travel
  travel = advance(scrollProgress() * routeLength, dt, reduce.matches)
  const position = storyPosition(travel)
  const n = Math.round(position)
  const changed = n !== index
  if (changed) chapter(n, reduce.matches)
  if (dirty || travel !== previous)
    meter.style.transform = 'scaleX(' + (position + 1) / chapters.length + ')'
  if (world) {
    renderTime += dt
    if (dirty || (reduce.matches ? changed : renderTime >= 0.03)) {
      world.draw(
        reduce.matches ? stops[n] : travel,
        reduce.matches ? 0 : renderTime,
        Math.abs(travel - previous) > 0.003,
      )
      renderTime = 0
    }
  }
  dirty = false
}
// Preserve the chapter on rotation and coalesce visual viewport updates.
let resizeFrame,
  viewportWidth = innerWidth
addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(() => {
    scrollRange = document.documentElement.scrollHeight - innerHeight
    if (innerWidth !== viewportWidth) {
      viewportWidth = innerWidth
      const progress = travel / routeLength
      scrollTo(0, progress * (document.documentElement.scrollHeight - innerHeight))
    }
    world?.resize()
    dirty = true
  })
})
reduce.onchange = () => {
  dirty = true
  chapter(index, true)
}
frame(0, 0)
gsap.ticker.add(frame)
// Keep the opening screen interactive while WebGL starts on entry.
async function startScene() {
  if (world || canvas.dataset.initializing) return
  canvas.dataset.initializing = 'true'
  const nextLabel = el('#next span')
  nextLabel.textContent = 'Loading 3D…'
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
  if (!canvas.getContext('webgl2', { alpha: true, antialias: false })) {
    sceneUnavailable = true
    chapter(index, true)
    return
  }
  try {
    const { journey } = await import('./world.js')
    world = await journey(canvas)
    dirty = true
    frame(0, 0)
    document.body.classList.remove('fallback')
    chapter(index, true)
  } catch (error) {
    sceneUnavailable = true
    chapter(index, true)
    console.error('Unable to initialize the 3D scene', error)
  }
}
// Scroll and navigation are alternate ways to enter the same 3D journey.
for (const event of ['scroll', 'wheel']) {
  addEventListener(event, startScene, { once: true, passive: true })
}
