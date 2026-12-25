import { surface } from './surfaces.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const red = 0xb71213,
  brass = 0xd8984e,
  iron = 0x202534,
  steel = 0x8c8480,
  snow = 0xd9eaff,
  pine = 0x0d402f,
  timber = 0x793919,
  bulb = 0xffdb83,
  glass = 0xff9a34
let seed = 721
export const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const mats = new Map(),
  templates = new Map()

// Keep scenery deterministic independently of the material maps.
seed = 1579341
export function material(c) {
  if (c.isMaterial) return c
  if (!mats.has(c)) {
    const metal = c === brass || c === iron || c === steel
    const finish = new T.MeshStandardMaterial({
      color: c,
      roughness: metal ? (c === iron ? 0.42 : 0.335) : c === red ? 0.315 : 0.84,
      metalness: metal ? 0.86 : c === red ? 0.52 : 0,
    })
    const wood = [
      timber,
      0x793919,
      0x944023,
      0xb87743,
      0x752e1d,
      0x341e1c,
      0x791321,
      0x492c23,
    ].includes(c)
    if (c === snow || metal || c === red || wood) {
      const maps = surface(c === snow ? 'powder' : wood ? 'cedar' : 'alloy')
      Object.assign(finish, maps)
      finish.roughnessMap = maps.bumpMap
      finish.bumpScale = c === snow ? 0.064 : wood ? 0.021 : 0.008
    }
    if (
      [0x193450, 0x175659, 0x931c2e, 0x623327, 0x1d4930, 0x87243a, 0x274863, 0xf5dfb6].includes(c)
    ) {
      Object.assign(finish, surface('wool'))
      finish.roughness = 0.91
      finish.bumpScale = 0.009
    }
    if (c === bulb || c === glass) {
      const lit = new T.MeshBasicMaterial()
      lit.color.setRGB(...(c === bulb ? [4.6, 1.82, 0.38] : [2.15, 0.51, 0.07]))
      mats.set(c, lit)
    } else mats.set(c, finish)
  }
  return mats.get(c)
}
function template(key, build) {
  if (!templates.has(key)) templates.set(key, build())
  return templates.get(key)
}
export function part(group, geometry, color, x, y, z, rz = 0, ry = 0) {
  const m = new T.Mesh(geometry, material(color))
  m.position.set(x, y, z)
  m.rotation.set(0, ry, rz)
  group.add(m)
  return m
}
export function box(g, c, x, y, z, w, h, d, r = 0, round = 0) {
  const geometry = round
    ? template([w, h, d, round].join(), () => new RoundedBoxGeometry(w, h, d, 1, round))
    : template('box', () => new T.BoxGeometry())
  const m = part(g, geometry, c, x, y, z, r)
  if (!round) m.scale.set(w, h, d)
  return m
}
export function ball(g, c, x, y, z, w, h = w, d = w, segments = 8) {
  const m = part(
    g,
    template(
      'ball' + segments,
      () => new T.SphereGeometry(1, segments, Math.max(4, (segments * 0.65) | 0)),
    ),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function cyl(g, c, x, y, z, r, h, angle = 0, top = r, segments = 16) {
  const key = 'tube' + segments + ':' + top / r
  const m = part(
    g,
    template(key, () => new T.CylinderGeometry(top / r, 1, 1, segments)),
    c,
    x,
    y,
    z,
    angle,
  )
  m.scale.set(r, h, r)
  return m
}
export function ring(g, c, x, y, z, r, t, rot = 0) {
  return part(
    g,
    template('ring' + r + ':' + t, () => new T.TorusGeometry(r, t, 8, 48)),
    c,
    x,
    y,
    z,
    0,
    rot,
  )
}
export function pipe(g, c, r, coords) {
  const curve = new T.CatmullRomCurve3(coords.map((p) => new T.Vector3(...p)))
  return part(g, new T.TubeGeometry(curve, coords.length * 3, r, 7, false), c, 0, 0, 0)
}
// Merge static details once in local space, preserving reusable unit meshes.
export function bake(group) {
  const batches = new Map()
  group.updateMatrixWorld(true)
  const inverse = group.matrixWorld.clone().invert()
  group.traverse((mesh) => {
    if (!mesh.isMesh) return
    let geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld))
    const mat = mesh.material
    if (!batches.has(mat)) batches.set(mat, [])
    batches.get(mat).push(geo)
  })
  group.clear()
  for (const [mat, list] of batches) {
    const m = new T.Mesh(mergeGeometries(list), mat)
    m.receiveShadow = true
    m.castShadow = !mat.isMeshBasicMaterial
    group.add(m)
  }
  return group
}

export function lighting(renderer, scene) {
  // A cool sky and warm strips of light reflected in the enamel and brass.
  const w = 256,
    h = 128,
    data = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h
      const sky = 0.03 + 0.34 * v
      const warm = Math.cos(u * 44) > 0.91 && v > 0.44 && v < 0.58 ? 8 : 0
      const cool = v > 0.68 && v < 0.72 ? 5 : v > 0.48 && v < 0.5 ? 1 : 0
      data.set(
        [
          sky * 0.55 + warm + cool * 0.67,
          sky * 0.72 + warm * 0.54 + cool * 0.8,
          sky + warm * 0.18 + cool,
          1,
        ],
        (j * w + i) * 4,
      )
    }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  env.mapping = T.EquirectangularReflectionMapping
  env.needsUpdate = true
  scene.environment = env
  scene.environmentIntensity = 0.31
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight(0xffceac, 1.26)
  sun.castShadow = true
  sun.shadow.autoUpdate = false
  Object.assign(sun.shadow.camera, { left: -7, right: 7, bottom: -5, top: 7, near: 0.1, far: 36 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(innerWidth < 680 ? 1024 : 1536)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.013
  const rim = new T.DirectionalLight(0x8ab4ff, 1.67)
  rim.position.set(1, 4, -5)
  scene.add(sun, sun.target, rim, new T.HemisphereLight(0x88baff, 0x37242d, 0.36))
  let lastX = Infinity
  return (x, z, active) => {
    if (x === lastX && !active) return
    lastX = x
    sun.shadow.needsUpdate = true
    sun.position.set(x - 7, 10, z + 5)
    sun.target.position.set(x, 1, z)
  }
}
