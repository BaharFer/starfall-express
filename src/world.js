import { giftStops } from './deliveries.js'
import { placeCar, rail, centers } from './railway.js'
import { snowfall } from './snowfall.js'
import { film } from './film.js'
import { steam } from './steam.js'
import { arrival, positionCamera, trainX, timetable, sceneIndex } from './route.js'
import * as T from 'three'
import { part, brass, lighting, random as rand } from './model.js'
import { engine } from './engine.js'
import { village } from './village.js'
const yieldFrame = () => new Promise((resolve) => setTimeout(resolve, 0))

export async function journey(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: false })
  renderer.autoClear = false
  const pipeline = film(renderer)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 95)
  const night = 0x061831
  scene.fog = new T.FogExp2(night, 0.032)
  await yieldFrame()
  const lightRig = lighting(renderer, scene)
  await yieldFrame()
  const { train, wheels, rods, candle, coaches } = engine()
  scene.add(train, ...coaches)
  const photograph = new T.WebGLRenderTarget(1152, 768, {
    type: pipeline ? T.HalfFloatType : T.UnsignedByteType,
  })
  let taken = false
  await yieldFrame()
  const gifts = giftStops(scene, train, photograph.texture)
  const vehicles = [train, ...coaches]
  const joints = coaches.map(() => {
    const link = new T.Mesh(
      new T.CylinderGeometry(0.085, 0.085, 1, 10),
      new T.MeshStandardMaterial({ color: 0x28252a, metalness: 0.63, roughness: 0.37 }),
    )
    scene.add(link)
    return link
  })
  const pin = new T.Vector3(),
    socket = new T.Vector3(),
    upAxis = new T.Vector3(0, 1, 0)
  await yieldFrame()
  const { land, windows, tree } = village(scene)
  await yieldFrame()
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.42 : 0.94,
      a = (i * Math.PI) / 5
    shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  shape.closePath()
  const star = part(
    scene,
    new T.ExtrudeGeometry(shape, {
      depth: 0.23,
      bevelThickness: 0.1,
      bevelSize: 0.09,
      bevelSegments: 3,
    }),
    brass,
    0,
    0,
    0,
  )
  star.material = star.material.clone()
  star.material.emissive.setHex(0xffad39)
  const glow = new T.PointLight(0xffba39, 20, 7)
  star.add(glow)
  let aspect
  const texture = document.createElement('canvas')
  texture.width = texture.height = 64
  const pen = texture.getContext('2d'),
    grad = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'white')
  grad.addColorStop(0.29, '#ffffff89')
  grad.addColorStop(0.71, '#ffffff18')
  grad.addColorStop(1, '#ffffff00')
  pen.fillStyle = grad
  pen.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(texture)
  const shine = new T.SpriteMaterial({
    map,
    color: 0xff9a32,
    transparent: true,
    opacity: 0.42,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  function flare(parent, x, y, z, size, material = shine) {
    const spark = new T.Sprite(material)
    spark.position.set(x, y, z)
    spark.scale.setScalar(size)
    parent.add(spark)
  }
  windows.forEach(([x, y, z]) => flare(land, x, y, z, y === 2.69 ? 1.93 : 3.17))
  const radiance = shine.clone()
  radiance.opacity = 0.61
  flare(train, -3.24, 2.1, 0, 1.23, radiance)
  flare(train, -3.26, 2.1, 0, 1.93)
  for (let s of [-1, 1]) flare(train, -3.22, 1.55, 1.015 * s, 0.87, radiance)
  const headlight = new T.SpotLight(0xffae49, 76, 9, 0.54, 0.91, 1.56)
  headlight.position.set(-3.53, 2.1, 0)
  headlight.target.position.set(-6.5, 0, 0)
  train.add(headlight, headlight.target)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(10, 4.2),
    new T.MeshBasicMaterial({
      map,
      color: 0x010813,
      transparent: true,
      opacity: 0.93,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.133
  train.add(shadow)
  for (let i = 1; i <= 2; i++) {
    const under = shadow.clone()
    under.position.x = centers[i]
    coaches[i - 1].add(under)
  }
  // Fine spray beside the wheel rims, carried back toward the carriages.
  const sprayGeometry = new T.BufferGeometry()
  const sprayPositions = new Float32Array(660 * 3)
  const seeds = Float32Array.from({ length: 660 * 3 }, rand)
  sprayGeometry.setAttribute('position', new T.BufferAttribute(sprayPositions, 3))
  const spray = new T.Points(
    sprayGeometry,
    new T.PointsMaterial({ map, size: 0.12, transparent: true, opacity: 0.46, depthWrite: false }),
  )
  spray.frustumCulled = false
  train.add(spray)
  const sky = new T.BufferGeometry(),
    stars = []
  for (let i = 0; i < 2400; i++) stars.push(-85 + rand() * 120, 6 + rand() * 46, -20 - rand() * 28)
  sky.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  scene.add(
    new T.Points(
      sky,
      new T.PointsMaterial({ color: 0xffe6bc, size: 0.18, map, transparent: true, fog: false }),
    ),
  )
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: 0xff9a27,
      opacity: 0.5,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  halo.scale.setScalar(5)
  star.add(halo)
  const snow = snowfall(scene, map, rand)
  const animateSteam = steam(train)
  let sharp = false
  let stillTime = 0
  function resize() {
    // Bound fragment shading cost in either orientation, including Retina tablets.
    const budget = innerWidth <= 1024 || matchMedia('(pointer:coarse)').matches ? 1050000 : 1550000
    const ratio = Math.min(
      devicePixelRatio,
      innerWidth < 600 ? (sharp ? 1.65 : 1.3) : 1.5,
      Math.sqrt(budget / (innerWidth * innerHeight)),
    )
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)
    pipeline?.resize()
    aspect = innerWidth / innerHeight
  }
  resize()
  let time = 0
  let previousX
  let direction = 0,
    drift = 0
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') direction = (e.clientX / innerWidth - 0.5) * 0.11
  })
  function draw(distance, dt, expose = false) {
    const schedule = timetable(distance)
    // Photograph the actual 3D train once, including when a menu jump skips the station.
    if (!taken && (schedule.finale || (schedule.stop === 0 && schedule.unwrap > 0.38))) {
      taken = true
      draw(arrival, 0, true)
    }
    const indoors = schedule.inside === 1 || schedule.finale > 0
    // Once through a doorway, the exterior cannot contribute to this view.
    land.visible = !indoors
    for (const car of vehicles) car.visible = !indoors
    for (const link of joints) link.visible = !indoors
    const { travel } = schedule
    const p = sceneIndex(travel)
    time += dt
    drift = dt ? T.MathUtils.damp(drift, direction, 3, dt) : 0
    renderer.setRenderTarget(expose ? photograph : (pipeline?.sceneTarget ?? null))
    renderer.setClearColor(night, 1)
    renderer.clear()
    // Ease into the stop while the star begins to rise.
    const stop = T.MathUtils.smoothstep(p, 6, 7)
    const x = trainX(travel)
    tree(p, time)
    candle.intensity = 1.03 + 0.086 * Math.sin(time * 8) + 0.052 * Math.sin(time * 19)
    // The train stays parked for several chapters. Reuse its wheel and coupling poses.
    if (x !== previousX) {
      previousX = x
      placeCar(train, x, 0)
      coaches.forEach((car, i) => placeCar(car, x, i + 1))
      joints.forEach((link, i) => {
        vehicles[i].localToWorld(pin.set(centers[i] + 2.52, 0.849, 0))
        vehicles[i + 1].localToWorld(socket.set(centers[i + 1] - 2.52, 0.849, 0))
        link.position.lerpVectors(pin, socket, 0.5)
        link.scale.y = pin.distanceTo(socket)
        link.quaternion.setFromUnitVectors(upAxis, pin.sub(socket).normalize())
      })
      for (const wheel of wheels) wheel.rotation.z = -x / 0.59
      for (const rod of rods) {
        rod.position.x = 0.28 * Math.cos(-x / 0.59)
        rod.position.y = 0.74 + 0.28 * Math.sin(-x / 0.59)
      }
    }
    gifts(schedule, travel, time)
    lightRig(train.position.x, train.position.z, schedule.stop !== -1 && !indoors)
    const rise = T.MathUtils.smootherstep(p, 6.42, 7.28)
    const finish = T.MathUtils.smootherstep(p, 7.12, 8)
    rail(
      star.position,
      x - 0.52 + finish * 0.53,
      8.48 + rise * 0.83 - finish * 3.48,
      -4.75 + finish * 2,
    )
    star.scale.setScalar(Math.max(0.001, rise * (0.76 - finish * 0.31)))
    star.rotation.z = time * 0.057
    glow.intensity = rise * 9
    star.visible = rise > 0 && !indoors
    const passingTree =
      T.MathUtils.smootherstep(p, 2.66, 3.2) * (1 - T.MathUtils.smootherstep(p, 4.05, 4.49))
    if (!indoors) animateSteam(time, Math.max(passingTree, schedule.weight * 0.86))
    spray.visible = p < 7 && schedule.weight < 1
    if (spray.visible) {
      spray.material.opacity = 0.46 * (1 - stop) * (1 - schedule.weight)
      for (let i = 0; i < seeds.length / 3; i++) {
        const a = seeds[3 * i],
          b = seeds[3 * i + 1],
          c = seeds[3 * i + 2],
          f = (time * 0.65 + a) % 1
        sprayPositions[3 * i] = -2.48 + (i % 4) * 1.32 + f * 2.7
        sprayPositions[3 * i + 1] = 0.17 + Math.sin(f * Math.PI) * b * b * 0.65
        sprayPositions[3 * i + 2] = 1.01 + c * 0.64 * f
      }
      sprayGeometry.attributes.position.needsUpdate = true
    }
    const { angle, focus } = positionCamera(camera, schedule, x, aspect, drift)
    star.rotation.y = angle + 0.24 * Math.sin(time)
    const inside =
      T.MathUtils.smoothstep(p, 4.53, 4.96) * (1 - T.MathUtils.smoothstep(p, 6.12, 6.55))
    snow(
      time,
      (schedule.finale ? 0 : 1 - schedule.inside) *
        (1 - inside) *
        (1 - 0.9 * Math.exp(-((p - 1) ** 2) * 22)),
      canvas.height,
    )
    if (expose) {
      camera.clearViewOffset()
      camera.aspect = 1.5
      camera.zoom = aspect <= 1 ? Math.max(1.53, 0.91 / aspect) : Math.max(1, 1.42 / aspect)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
      return
    }
    renderer.render(scene, camera)
    pipeline?.resolve(focus)
  }
  return {
    resize,
    draw(distance, dt, moving) {
      stillTime = moving ? 0 : stillTime + dt
      const detailed = innerWidth < 600 && (dt === 0 || stillTime > 0.45)
      if (sharp !== detailed) {
        sharp = detailed
        resize()
      }
      draw(distance, dt)
    },
  }
}
