import { rail } from './railway.js'
import * as T from 'three'
import {
  box,
  ball,
  cyl,
  pipe,
  ring,
  red,
  brass,
  iron,
  timber,
  pine,
  bulb,
  glass,
  snow,
  bake,
} from './model.js'

const ivory = 0xffefcf,
  mahogany = 0x491916,
  linen = 0xefe3c9
const sides = [-1, 1]
function envelope(g, x, y, z, scale, angle) {
  const card = new T.Group()
  box(card, ivory, 0, 0, 0, 1.21, 0.751, 0.036, 0, 0.012)
  for (const s of sides) {
    box(card, 0xba9065, s * 0.303, 0.156, 0.019, 0.743, 0.008, 0.004, s * 0.605)
    box(card, 0xb79a7b, s * 0.356, -0.183, 0.019, 0.622, 0.005, 0.004, -s * 0.665)
  }
  cyl(card, red, 0, -0.055, 0.042, 0.101, 0.03, 0, 0.102, 28).rotation.x = Math.PI / 2
  ring(card, 0x911722, 0, -0.055, 0.061, 0.077, 0.009)
  for (let i = 0; i < 3; i++)
    box(card, 0xe68c47, 0, -0.055, 0.065, 0.112, 0.009, 0.006, (i * Math.PI) / 3)
  card.position.set(x, y, z)
  card.rotation.z = angle
  card.scale.setScalar(scale)
  g.add(card)
}
export function mail(g, x) {
  box(g, mahogany, x, 2.333, 1.021, 3.012, 1.37, 0.11)
  for (let i = 0; i < 4; i++) {
    const y = 1.81 + i * 0.31
    box(g, timber, x, y, 1.148, 2.98, 0.039, 0.19)
    for (let j = -2; j <= 2; j++) {
      box(g, brass, x + j * 0.56 - 0.276, y + 0.144, 1.142, 0.022, 0.315, 0.18)
      envelope(g, x + j * 0.56, y + 0.102, 1.174, 0.357, 0.08 * Math.sin(i + j))
    }
  }
  for (const s of sides) {
    box(g, brass, x + s * 1.485, 2.331, 1.207, 0.035, 1.391, 0.044)
    envelope(g, x + s * 0.59, 2.114, 1.266, 0.733, -s * 0.125)
  }
  envelope(g, x, 2.236, 1.319, 1.04, -0.085)
  box(g, mahogany, x, 1.805, 1.321, 2.948, 0.088, 0.32)
  box(g, brass, x, 1.853, 1.472, 2.978, 0.03, 0.046)
}
export function dining(g, x) {
  // An open section of the carriage, visible from the track side.
  for (const s of sides) {
    box(g, mahogany, x + s * 2.514, 2.032, 0, 0.227, 2.275, 1.94)
    box(g, timber, x + s * 2.372, 2.12, 0, 0.049, 1.921, 1.863)
    box(g, brass, x + s * 2.387, 2.14, 0.962, 0.048, 2.055, 0.071)
  }
  box(g, mahogany, x, 1.01, 0, 5.21, 0.34, 1.93)
  box(g, mahogany, x, 1.348, 0.897, 5.19, 0.47, 0.121)
  box(g, brass, x, 1.575, 0.897, 5.2, 0.044, 0.147)
  box(g, mahogany, x, 2.075, -0.931, 5.18, 2.223, 0.131)
  box(g, mahogany, x, 3.098, 0, 5.22, 0.188, 1.96)
  for (let j = -2; j <= 2; j++) {
    box(g, timber, x + j, 2.313, -0.836, 0.91, 1.24, 0.081)
    box(g, 0x142946, x + j, 2.313, -0.784, 0.781, 1.098, 0.041)
    box(g, brass, x + j, 2.312, -0.741, 0.021, 1.092, 0.022)
    box(g, timber, x + j, 2.55, -0.741, 0.802, 0.029, 0.03)
    for (let k = 0; k < 8; k++)
      ball(
        g,
        bulb,
        x + j + 0.35 * Math.sin(j + k * 6.4),
        2.3 + 0.451 * Math.cos(3 * j + k * 2.7),
        -0.743,
        0.011,
      )
  }
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 1.28
    box(g, mahogany, a, 1.641, -0.429, 0.81, 0.118, 0.625, 0, 0.038)
    box(g, red, a, 1.654, -0.436, 0.79, 0.153, 0.619, 0, 0.068)
    for (const s of sides) box(g, timber, a + s * 0.312, 1.831, -0.661, 0.069, 1.301, 0.072)
    box(g, mahogany, a, 2.23, -0.645, 0.716, 0.352, 0.102, 0, 0.042)
    box(g, red, a, 2.236, -0.591, 0.604, 0.279, 0.059, 0, 0.029)
    for (const s of sides) box(g, brass, a + s * 0.521, 1.534, 0.51, 0.074, 0.849, 0.076)
  }
  box(g, linen, x, 1.945, 0.301, 4.35, 0.107, 0.82, 0, 0.041)
  box(g, linen, x, 1.784, 0.695, 4.36, 0.346, 0.041)
  box(g, 0x8b161f, x, 1.811, 0.718, 4.38, 0.032, 0.011)
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 1.279
    cyl(g, brass, a, 2, 0.34, 0.283, 0.02)
    cyl(g, ivory, a, 2.024, 0.34, 0.263, 0.032, 0, 0.278, 32)
    ring(g, brass, a, 2.044, 0.34, 0.228, 0.006).rotation.x = Math.PI / 2
    box(g, red, a, 2.07, 0.34, 0.167, 0.041, 0.396, 0.01, 0.012)
    ring(g, brass, a, 2.076, 0.34, 0.093, 0.012)
    for (const s of sides) box(g, brass, a + s * 0.342, 2.015, 0.34, 0.025, 0.02, 0.435)
    cyl(g, brass, a + 0.362, 2.102, 0.044, 0.014, 0.206)
    cyl(g, brass, a + 0.362, 2.196, 0.044, 0.04, 0.143, 0, 0.098)
  }
  for (const i of [-1, 1]) {
    const a = x + i * 0.494
    cyl(g, brass, a, 2.042, 0.546, 0.111, 0.084, 0, 0.057)
    cyl(g, ivory, a, 2.253, 0.546, 0.063, 0.362)
    cyl(g, iron, a, 2.461, 0.546, 0.007, 0.063)
    ball(g, glass, a, 2.536, 0.546, 0.039, 0.102, 0.041, 14)
    ball(g, bulb, a, 2.52, 0.577, 0.026, 0.057, 0.024)
    for (let k = 0; k < 9; k++)
      ball(
        g,
        pine,
        a + 0.134 * Math.cos(k * 2),
        2.045,
        0.546 + 0.088 * Math.sin(k * 2),
        0.069,
        0.041,
        0.046,
      )
  }
}
export function christmasTree(land, fir) {
  const tree = new T.Group()
  const evergreen = fir(14)
  evergreen.scale.set(9.2, 6.85, 9.2)
  tree.add(evergreen)
  const lamps = new T.Group(),
    fruit = new T.Group()
  const lightColors = [0xf62914, 0xffddb5, 0x4583ff].map(
    (c) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(5) }),
  )
  const strand = []
  for (let i = 0; i < 80; i++) {
    const t = i / 80,
      a = t * 31.416,
      r = 2.12 * (1 - 0.879 * t),
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      y = 1.13 + t * 5.42
    strand.push([x, y, z])
    ball(lamps, lightColors[i % 3], x, y, z, 0.066)
    if (i % 2 === 0) {
      const b = a + 0.26,
        dx = (r - 0.053) * Math.sin(b),
        dz = (r - 0.053) * Math.cos(b)
      ball(fruit, i % 4 ? red : brass, dx, y - 0.301, dz, 0.147, 0.152, 0.147, 12)
      cyl(fruit, brass, dx, y - 0.133, dz, 0.027, 0.093)
      if (i % 4) ball(fruit, pine, dx + 0.049, y - 0.108, dz, 0.083, 0.029, 0.046).rotation.z = 0.44
    }
  }
  pipe(fruit, pine, 0.017, strand)
  for (let i = 0; i < 10; i++) {
    const x = 1.58 * Math.sin(i * 2.52),
      z = 1.58 * Math.cos(i * 2.52),
      h = 0.39 + 0.33 * Math.sin(i) ** 2
    box(fruit, i % 2 ? red : pine, x, h / 2, z, 0.619, h, 0.62, 0, 0.019)
    box(fruit, brass, x, h / 2, z, 0.094, h + 0.01, 0.639)
    box(fruit, brass, x, h / 2, z, 0.636, h + 0.02, 0.08)
  }
  tree.add(bake(fruit), bake(lamps))
  land.add(tree)
  rail(tree.position, -40.3, 0.416, -4.95)
  const light = new T.PointLight(0xff9b32, 0, 6)
  rail(light.position, -40.3, 3.12, -2.53)
  land.add(light)
  return (p, time) => {
    const level = T.MathUtils.smoothstep(p, 3.12, 3.87)
    lightColors.forEach((c) =>
      c.color.copy((c.userData.base ??= c.color.clone())).multiplyScalar(0.016 + 0.984 * level),
    )
    light.intensity = level * 11
    tree.rotation.y = time * 0.145 + level * 1.8
  }
}
