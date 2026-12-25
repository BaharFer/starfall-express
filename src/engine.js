import { mail, dining } from './stops.js'
import * as T from 'three'
import {
  red,
  brass,
  iron,
  steel,
  bulb,
  glass,
  snow,
  pine,
  random,
  part,
  box,
  ball,
  cyl,
  pipe,
  ring,
  bake,
} from './model.js'

const side = Math.PI / 2,
  sides = [-1, 1],
  axles = [-2, -0.68, 0.64, 1.96]
const burgundy = 0x791321,
  velvet = 0xbe071a

function wreath(g) {
  ring(g, pine, -2.91, 2.1, 0, 0.596, 0.116, side)
  for (let i = 0; i < 94; i++) {
    const a = (i / 94) * Math.PI * 2,
      r = 0.59 + 0.05 * Math.sin(i * 2)
    const y = 2.1 + Math.cos(a) * r,
      z = Math.sin(a) * r
    for (let j = 0; j < 4; j++) {
      const leaf = cyl(
        g,
        j % 2 ? pine : 0x326238,
        -3.015 - random() * 0.05,
        y,
        z,
        0.037,
        0.13 + random() * 0.09,
        0.45,
        0,
        5,
      )
      leaf.rotation.x = a + 1.6 + random() * 1.7 - 0.85
    }
    if (i % 4 === 0) ball(g, i % 3 ? red : brass, -3.092, y, z, 0.046)
    if (i % 3 === 0 && Math.cos(a) > -0.55) ball(g, snow, -3.073, y + 0.045, z, 0.035, 0.027, 0.064)
  }
  for (const s of sides) {
    const loop = ball(g, velvet, -3.14, 1.55, 0.137 * s, 0.064, 0.11, 0.182, 16)
    loop.rotation.x = -s * 0.18
    ball(g, burgundy, -3.194, 1.56, 0.166 * s, 0.015, 0.05, 0.1, 12)
    box(g, velvet, -3.145, 1.37, 0.108 * s, 0.055, 0.38, 0.145, 0, 0.02).rotation.x = -s * 0.36
  }
  ball(g, velvet, -3.19, 1.55, 0, 0.09)
}
function roof(g, x, y, w) {
  for (const [color, off] of [
    [iron, 0],
    [snow, 0.1],
  ]) {
    const cap = box(g, color, x, y + off, 0, w, 0.17, 2.38, 0, 0.076)
    const pos = cap.geometry.attributes.position
    // Arch each roof along its length, keeping the snow and eaves together.
    cap.geometry = cap.geometry.clone()
    for (let i = 0; i < pos.count; i++)
      cap.geometry.attributes.position.setY(i, pos.getY(i) + 0.18 * (1 - pos.getZ(i) ** 2 / 1.42))
    cap.geometry.computeVertexNormals()
  }
  for (let i = 0; i < w * 12; i++)
    ball(g, snow, x - w / 2 + i / 12, y + 0.126, 1.133, 0.137, 0.04 + random() * 0.071, 0.069)
}
function cab(g, coaches) {
  box(g, burgundy, 1.8, 2.29, 0, 2.01, 2.21, 1.93, 0, 0.06)
  roof(g, 1.79, 3.47, 2.47)
  for (const s of sides) {
    for (const x of [1.34, 2.27]) {
      box(g, brass, x, 2.74, s * 0.97, 0.827, 1.19, 0.07, 0, 0.034)
      box(g, s === 1 && x < 2 ? iron : glass, x, 2.74, s * 1.013, 0.726, 1.084, 0.055, 0, 0.026)
      box(g, brass, x, 2.179, s * 1.055, 0.867, 0.064, 0.19)
      box(g, red, x, 1.74, s * 0.976, 0.815, 0.657, 0.049, 0, 0.022)
      for (let j = 0; j < 6; j++)
        box(g, burgundy, x - 0.31 + j * 0.125, 1.74, s * 1.004, 0.012, 0.6, 0.01)
      if (x > 2) box(g, brass, x, 2.74, s * 1.061, 0.035, 1.093, 0.055)
    }
    for (const x of [0.847, 1.815, 2.747]) box(g, brass, x, 2.37, s * 0.982, 0.034, 1.95, 0.067)
  }
  for (let i = 0; i < 2; i++) {
    g = coaches[i]
    const x = 5.8 + i * 5.7
    if (i === 1) dining(g, x)
    else box(g, burgundy, x, 2.02, 0, 5.25, 2.28, 1.94, 0, 0.07)
    roof(g, x, 3.19, 5.57)
    box(g, iron, x, 0.79, 0, 5.74, 0.33, 1.54)
    for (const y of [1, 1.665, 3.067]) box(g, brass, x, y, 0, 5.28, 0.046, 2.045)
    if (!i) mail(g, x)
    for (let j = -2; j <= 2; j++) {
      if (i || Math.abs(j) < 2) continue
      box(g, brass, x + j, 2.36, 0.98, 0.85, 1.15, 0.08)
      box(g, j % 2 ? glass : bulb, x + j, 2.36, 1.03, 0.754, 1, 0.05)
      box(g, burgundy, x + j, 2.36, 1.07, 0.041, 1, 0.043)
      box(g, burgundy, x + j, 2.63, 1.07, 0.8, 0.046, 0.048)
      for (let k = 0; k < 11; k++) {
        const y = 1.69 - 0.205 * Math.sin((Math.PI * k) / 10)
        ball(g, pine, x + j - 0.5 + k * 0.1, y, 1.04, 0.1, 0.087, 0.07)
        if (k % 2) ball(g, k === 5 ? red : bulb, x + j - 0.5 + k * 0.1, y, 1.12, 0.044)
      }
    }
    for (let w of [-2, -1.1, 1.1, 2]) {
      cyl(g, iron, x + w, 0.58, 0, 0.416, 1.76).rotation.x = side
      ring(g, steel, x + w, 0.58, 0.9, 0.366, 0.034)
      cyl(g, brass, x + w, 0.58, 0.91, 0.103, 0.12).rotation.x = side
    }
  }
}
function boiler(g) {
  const drum = (c, x, r, w) => cyl(g, c, x, 2.1, 0, r, w, side, r, 48)
  drum(red, -0.61, 0.829, 3.12)
  for (let x of [-2.16, -1.61, -0.58, 0.41, 0.76]) {
    drum(brass, x, 0.856, 0.069)
    drum(iron, x + 0.047, 0.84, 0.016)
  }
  drum(iron, -2.51, 0.919, 0.65)
  drum(brass, -2.83, 0.927, 0.065)
  drum(iron, -2.874, 0.881, 0.051)
  for (let j = 0; j < 28; j++) {
    const a = (j * Math.PI) / 14
    ball(g, brass, -2.916, 2.1 + 0.822 * Math.sin(a), 0.822 * Math.cos(a), 0.029)
  }
  drum(brass, -2.976, 0.385, 0.2)
  drum(iron, -3.09, 0.336, 0.05)
  ring(g, brass, -3.124, 2.1, 0, 0.311, 0.025, side)
  ball(g, bulb, -3.128, 2.1, 0, 0.076, 0.281, 0.281, 24)
  for (let i = -3; i <= 3; i++) {
    const span = Math.sqrt(0.077 - (i * 0.071) ** 2)
    box(g, glass, -3.123 - span * 0.272, 2.1, i * 0.071, 0.003, span * 1.41, 0.004)
  }
  wreath(g)
  const profile = [
    [0.37, 2.81],
    [0.4, 2.97],
    [0.31, 3.04],
    [0.29, 3.11],
    [0.375, 3.64],
    [0.439, 3.75],
    [0.43, 3.825],
    [0.348, 3.825],
    [0.31, 3.53],
  ]
  part(
    g,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      40,
    ),
    iron,
    -2.12,
    0,
    0,
  )
  for (const [y, r] of [
    [2.995, 0.371],
    [3.13, 0.31],
    [3.64, 0.412],
    [3.759, 0.45],
  ])
    cyl(g, brass, -2.12, y, 0, r, 0.059, 0, r, 40)
  for (const x of [-0.92, 0.221]) {
    const h = x < 0 ? 3.29 : 3.093
    cyl(g, brass, x, h - 0.265, 0, 0.31, 0.537, 0, 0.31, 28)
    ball(g, brass, x, h, 0, 0.31, 0.174, 0.31, 20)
    cyl(g, iron, x, h, 0, 0.324, 0.033)
    cyl(g, brass, x, h + 0.19, 0, 0.047, 0.16)
    ball(g, brass, x, h + 0.273, 0, 0.071)
  }
  for (const s of sides) {
    for (let y of [1.58, 2.22]) {
      pipe(g, brass, 0.031, [
        [0.83, y, s * 0.937],
        [-1.95, y, s * 0.937],
        [-2.24, y, s * 0.897],
        [-2.32, y - 0.055, s * 0.737],
      ])
      for (let x of [-2.13, -1.61, -0.58, 0.41]) cyl(g, brass, x, y, s * 0.936, 0.058, 0.081, side)
    }
    pipe(g, steel, 0.059, [
      [-2.55, 1.4, s * 0.991],
      [-2.53, 1.64, s * 0.991],
      [-2.27, 1.72, s * 0.991],
      [0.716, 1.72, s * 0.991],
    ])
  }
  for (const x of [-1.6, -0.58, 0.41]) {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.189
      ball(g, brass, x, 2.1 + 0.862 * Math.cos(a), 0.862 * Math.sin(a), 0.021)
    }
  }
  for (let i = 0; i < 43; i++)
    ball(
      g,
      snow,
      -2.841,
      2.1 + 0.923 * Math.cos(i * 0.04 - 0.84),
      0.922 * Math.sin(i * 0.04 - 0.84),
      0.07,
      0.026 + 0.04 * random(),
      0.054,
    )
}
function chassis(g) {
  box(g, iron, 0, 1.064, 0, 5.84, 0.388, 1.27)
  box(g, red, 0, 1.382, 0, 5.81, 0.137, 2.234, 0, 0.044)
  box(g, brass, 0, 1.331, 0, 5.82, 0.032, 2.245)
  box(g, red, -2.984, 1.054, 0, 0.401, 0.397, 2.317, 0, 0.066)
  for (let j = -7; j <= 7; j++) ball(g, brass, -3.192, 1.102, j * 0.15, 0.022)
  for (let j = -5; j <= 5; j++) {
    box(g, brass, -3.32, 0.624, j * 0.181, 0.073, 0.761, 0.067, -0.644).rotation.x = -j * 0.03
    ball(g, snow, -3.548, 0.351, j * 0.202, 0.068, 0.042, 0.122)
  }
  box(g, iron, -3.538, 0.326, 0, 0.154, 0.064, 2.231)
  box(g, brass, -3.607, 0.342, 0, 0.038, 0.032, 2.24)
  for (const s of sides) {
    cyl(g, iron, -3.258, 1.054, 0.873 * s, 0.152, 0.21, side)
    cyl(g, brass, -3.369, 1.054, 0.873 * s, 0.178, 0.081, side)
    const z = 1.015 * s
    box(g, brass, -2.975, 1.551, z, 0.309, 0.431, 0.323, 0, 0.04)
    ball(g, bulb, -3.146, 1.551, z, 0.065, 0.132, 0.132, 16)
    cyl(g, brass, -2.975, 1.83, z, 0.205, 0.157, 0, 0.076)
    ball(g, brass, -2.975, 1.951, z, 0.057)
    for (let j = 0; j < 47; j++)
      ball(g, snow, -2.824 + j * 0.12, 1.447, 1.071 * s, 0.115, 0.019 + 0.038 * random(), 0.055)
  }
}
export function engine() {
  const train = new T.Group(),
    wheels = [],
    rods = []
  const coaches = [new T.Group(), new T.Group()]
  boiler(train)
  chassis(train)
  cab(train, coaches)
  coaches.forEach(bake)
  for (const x of axles) {
    cyl(train, iron, x, 0.74, 0, 0.136, 1.862).rotation.x = side
    for (const s of sides) {
      for (const [r, t, c] of [
        [0.552, 0.044, steel],
        [0.481, 0.055, red],
      ]) {
        ring(train, c, x, 0.74, s * 0.942, r, t)
        ring(train, c, x, 0.74, s * 0.855, r, t)
      }
      cyl(train, iron, x, 0.74, s * 0.773, 0.536, 0.111).rotation.x = side
      cyl(train, brass, x, 0.74, s * 0.995, 0.132, 0.149).rotation.x = side
    }
  }
  bake(train)
  for (const s of sides) {
    for (const x of axles) {
      const wheel = new T.Group()
      for (let j = 0; j < 8; j++) box(wheel, red, 0, 0, 0, 0.937, 0.044, 0.092, (j * Math.PI) / 8)
      bake(wheel)
      wheel.position.set(x, 0.74, s * 0.932)
      wheels.push(wheel)
      train.add(wheel)
    }
    const rod = new T.Group()
    box(rod, brass, 0, 0, 0, 4, 0.124, 0.084)
    box(rod, iron, 0, 0, s * 0.044, 3.98, 0.039, 0.018)
    for (const x of axles) {
      cyl(rod, brass, x, 0, 0, 0.113, 0.113).rotation.x = side
      cyl(rod, steel, x, 0, s * 0.064, 0.062, 0.047, 0, 0.062, 6).rotation.x = side
    }
    bake(rod)
    rod.position.z = s * 1.112
    train.add(rod)
    rods.push(rod)
  }
  const lamp = new T.PointLight(0xff9a32, 1.46, 5)
  lamp.position.set(-3.64, 1.87, 0)
  train.add(lamp)
  const cabin = new T.PointLight(0xffac54, 0.87, 2.7)
  cabin.position.set(1.43, 3.35, 2.65)
  cabin.intensity = 2.78
  train.add(cabin)
  const candle = new T.PointLight(0xff9f40, 1.8, 3.21)
  candle.position.set(11.04, 2.556, 0.713)
  coaches[1].add(candle)
  const post = new T.PointLight(0xffba70, 1.48, 2.64)
  post.position.set(5.42, 2.703, 2.157)
  coaches[0].add(post)
  return { train, wheels, rods, candle, coaches }
}
