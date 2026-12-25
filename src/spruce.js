import * as T from 'three'
import { ball, cyl, pipe, box, bake, red, brass, bulb, timber } from './model.js'

// Tapered sprays grow along a bowed spine, with younger, lighter tips.
// The mesh is shared by the houses and instanced across each outdoor stand.
const cache = new Map()
export function boughs(level) {
  if (cache.has(level)) return cache.get(level).clone()
  const position = [],
    color = []
  let seed = 873
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const vec = (x, y, z) => new T.Vector3(x, y, z)
  const rows = level === 2 ? 21 : level === 1 ? 15 : 9
  function spray(a, b, w, tint) {
    const axis = b.clone().sub(a)
    const n = vec(axis.z, 0.01, -axis.x).normalize().multiplyScalar(w)
    const l = a.clone().add(n),
      r = a.clone().sub(n)
    const top = a.clone().lerp(b, 0.31)
    top.y += w * 0.86
    for (const p of [l, b, top, top, b, r, l, top, r]) {
      position.push(p.x, p.y, p.z)
      const light = tint * (p === b ? 1.55 : p === top ? 1.13 : 0.64)
      color.push(0.023 * light, 0.102 * light, 0.061 * light)
    }
  }
  for (let j = 0; j < rows; j++) {
    const t = j / rows,
      count = Math.round(15 - 8 * t)
    for (let k = 0; k < count; k++) {
      const a = (6.283 * k) / count + j * 2.39 + rand() * 0.21
      const len = 0.27 * (1 - 0.89 * t) * (0.81 + 0.29 * rand())
      const y = 0.19 + 0.78 * t + rand() * 0.034
      const at = (d, v = 0, h = 0) =>
        vec(
          len * (d * Math.cos(a) - v * Math.sin(a)),
          y + len * (h - 0.52 * d + 0.33 * d * d),
          len * (d * Math.sin(a) + v * Math.cos(a)),
        )
      spray(at(0.02), at(1), len * 0.21, 0.65)
      const n = [3, 6, 9][level]
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
          const f = 0.17 + (0.78 * i) / n,
            d = (1 - f * 0.68) * (0.19 + rand() * 0.19)
          const start = at(f),
            end = at(f + d * 0.74, s * d, 0.09 * rand() - 0.048)
          const shade = 0.64 + rand() * 0.73
          spray(start, end, len * d * 0.36, shade)
          if (level > 0)
            for (let m = 0; m < (level === 2 ? 7 : 3); m++) {
              const u = m / (level === 2 ? 8 : 4)
              const base = start.clone().lerp(end, u)
              const tip = base
                .clone()
                .add(
                  vec(
                    Math.cos(a + s * m) * 0.081,
                    0.04 + rand() * 0.105,
                    Math.sin(a + s * m) * 0.081,
                  ).multiplyScalar(len),
                )
              spray(base, tip, len * (level === 2 ? 0.019 : 0.032), shade * 1.22)
            }
        }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.89 }),
  )
  mesh.receiveShadow = true
  cache.set(level, mesh)
  return mesh.clone()
}

let decorated
export function parlourTree() {
  if (decorated) return decorated.clone()
  const g = new T.Group()
  cyl(g, timber, 0, 1.35, 0, 0.056, 2.7, 0, 0.012)
  cyl(g, brass, 0, 0.146, 0, 0.219, 0.292, 0, 0.273, 32)
  const wire = []
  for (let i = 0; i < 196; i++) {
    const t = i / 196,
      a = t * 45,
      r = 0.645 * (1 - t) + 0.058
    const x = r * Math.cos(a),
      y = 0.405 + t * 2.15 + 0.042 * Math.sin(a * 3),
      z = r * Math.sin(a)
    wire.push([x, y, z])
    if (i % 2 === 0) ball(g, bulb, x, y, z, 0.014)
    if (i % 5 === 1) {
      const size = 0.034 + 0.021 * Math.sin(i) ** 2
      cyl(g, brass, x, y - 0.02, z, 0.009, 0.044)
      ball(g, [red, brass, 0x831b22][i % 3], x, y - 0.041 - size, z, size, size * 1.13, size, 16)
    }
  }
  pipe(g, 0x163326, 0.004, wire)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5
    box(g, brass, 0.053 * Math.sin(a), 2.73 + 0.053 * Math.cos(a), 0, 0.072, 0.143, 0.028, -a, 0.01)
  }
  bake(g)
  const needles = boughs(2)
  needles.scale.set(2.94, 2.78, 2.94)
  g.add(needles)
  decorated = g
  return g.clone()
}
