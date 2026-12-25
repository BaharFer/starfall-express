import { parlourTree } from './spruce.js'
import { surface } from './surfaces.js'
import { Group, MeshStandardMaterial } from 'three'
import {
  box,
  ball,
  cyl,
  pipe,
  ring,
  bake,
  red,
  brass,
  iron,
  timber,
  snow,
  pine,
  bulb,
  glass,
} from './model.js'

const oak = 0x492c23,
  cream = 0xe6c79c
function hearth(g, bakery) {
  const z = -4.26
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 5; k++)
      box(
        g,
        (j + k) % 3 ? 0x752e1d : timber,
        0.95 + k * 0.39 + (j % 2) * 0.14,
        0.084 + j * 0.164,
        z,
        0.382,
        0.157,
        0.52,
      )
  box(g, oak, 1.8, 1.54, z, 2.36, 0.16, 0.81)
  box(g, iron, 1.8, 0.59, z + 0.28, 1.36, 1.17, 0.16, 0, 0.07)
  box(g, glass, 1.8, 0.43, z + 0.369, 1.06, 0.64, 0.04)
  for (let j = 0; j < 7; j++) {
    const x = 1.36 + j * 0.147
    ball(g, bulb, x, 0.31, z + 0.4, 0.086, 0.14 + 0.24 * Math.sin(j * 4) ** 2, 0.056).rotation.z =
      0.21
    cyl(g, iron, x, 0.411, z + 0.46, 0.015, 0.808)
  }
  for (let j = 0; j < 4; j++) {
    const x = 1.06 + j * 0.48
    if (bakery) {
      cyl(g, brass, x, 1.8, z, 0.155, 0.33, 0, 0.17)
      cyl(g, oak, x, 1.98, z, 0.175, 0.038)
      ball(g, brass, x, 2.03, z, 0.04)
    } else {
      box(g, cream, x, 1.797, z + 0.17, 0.29, 0.357, 0.026, -0.09 + j * 0.06)
      for (let k = 0; k < 3; k++)
        cyl(g, pine, x, 1.74 + k * 0.055, z + 0.201, 0.092 - k * 0.019, 0.114, 0, 0.001)
      ball(g, red, x, 1.91, z + 0.2, 0.023)
      if (j === 0 || j === 3) {
        ball(g, red, x, 1.136, z + 0.49, 0.122, 0.307, 0.083)
        ball(g, red, x + 0.074, 0.926, z + 0.49, 0.182, 0.098, 0.082)
        cyl(g, cream, x, 1.4, z + 0.49, 0.141, 0.121)
      }
    }
  }
}
function furnishings(bakery, coffee) {
  const g = new Group()
  hearth(g, bakery)

  for (let j = 0; j < 4; j++) {
    const y = 1.02 + j * 0.491
    box(g, oak, 0.049, y, -4.21, 1.42, 0.067, 0.51)
    for (let k = 0; k < 6; k++) {
      const x = -0.515 + k * 0.21
      if (bakery) {
        cyl(g, k % 2 ? cream : timber, x, y + 0.177, -4.18, 0.096, 0.285)
        cyl(g, brass, x, y + 0.334, -4.18, 0.1, 0.036)
        box(g, oak, x, y + 0.17, -4.092, 0.106, 0.086, 0.029, 0, 0.009)
        ball(g, brass, x, y + 0.17, -4.073, 0.023, 0.023, 0.006)
      } else {
        const h = 0.36 + 0.045 * Math.sin(k * j)
        box(
          g,
          [pine, timber, red, cream][(j + k) % 4],
          x,
          y + 0.036 + h / 2,
          -4.23,
          0.188,
          h,
          0.34,
          0,
          0.013,
        )
        for (const dy of [0.069, 0.103, 0.293])
          box(g, brass, x, y + dy, -4.058, 0.175, 0.009, 0.006)
        box(g, cream, x, y + 0.218, -4.057, 0.115, 0.069, 0.007)
      }
    }
  }
  box(g, timber, 2.61, 0.901, -2.16, 1.49, 0.117, 0.92, 0, 0.034)
  for (const x of [2.01, 3.18])
    for (const z of [-2.49, -1.84]) cyl(g, oak, x, 0.449, z, 0.056, 0.89, 0, 0.083)
  for (let i = 0; !coffee && i < 3; i++) {
    const z = -2.46 + i * 0.29
    if (bakery) {
      ball(g, 0xc87a32, 2.49, 1.063, z, 0.407, 0.124, 0.144, 20)
      for (let j = -2; j <= 2; j++)
        ball(
          g,
          cream,
          2.49 + j * 0.118,
          1.184 - 0.006 * j * j,
          z,
          0.021,
          0.009,
          0.085,
          12,
        ).rotation.y = 0.34
    } else {
      box(g, cream, 2.53, 0.99, z, 0.47, 0.045, 0.269).rotation.y = i * 0.065
      ball(g, red, 2.53, 1.019, z, 0.041, 0.013, 0.041)
    }
  }
  const lampX = 3.091
  const shade = new MeshStandardMaterial({
    color: 0xeac288,
    emissive: 0xffae51,
    emissiveIntensity: 1.04,
    ...surface('wool'),
  })
  cyl(g, brass, lampX, 1.213, -2.16, 0.019, 0.51, 0, 0.014, 32)
  for (const [y, r, h] of [
    [0.98, 0.135, 0.04],
    [1.013, 0.105, 0.032],
    [1.066, 0.042, 0.08],
    [1.375, 0.054, 0.096],
    [1.733, 0.024, 0.044],
  ]) {
    cyl(g, brass, lampX, y, -2.16, r, h, 0, r * 0.87, 32)
  }
  ball(g, oak, lampX, 1.151, -2.16, 0.056, 0.117, 0.056, 24)
  cyl(g, shade, lampX, 1.565, -2.16, 0.235, 0.283, 0, 0.145, 64)
  for (const [y, r] of [
    [1.425, 0.24],
    [1.706, 0.15],
  ])
    cyl(g, brass, lampX, y, -2.16, r, 0.011, 0, r, 56)
  for (let j = 0; j < 52; j++) {
    const a = (j * 6.283) / 52
    pipe(g, shade, 0.005, [
      [lampX + 0.236 * Math.cos(a), 1.425, -2.16 + 0.236 * Math.sin(a)],
      [lampX + 0.147 * Math.cos(a), 1.706, -2.16 + 0.147 * Math.sin(a)],
    ])
  }
  bake(g)
  const fir = parlourTree()
  fir.position.set(3.22, 0, -3.56)
  g.add(fir)
  return g
}
export function cottage(station, i) {
  const home = new Group(),
    g = new Group(),
    door = new Group()
  home.position.set(3.28, 0.985, 2.67)
  home.rotation.y = -Math.PI / 2
  station.add(home)
  const color = [0x175659, 0x623327, 0x791321][i]
  for (let j = 0; j < 17; j++) {
    const y = 0.094 + j * 0.188
    box(g, color, 2.47, y, 0, 3.34, 0.185, 0.142)
    if (j >= 14) box(g, color, -0.05, y, 0, 1.71, 0.185, 0.142)
    box(g, color, 1.65, y, -4.62, 5.02, 0.185, 0.14)
    for (const s of [-1, 1]) box(g, oak, 1.65 + 2.46 * s, y, -2.31, 0.14, 0.186, 4.62)
  }
  for (let j = 0; j < 19; j++) box(g, timber, 1.65, -0.088, -0.12 - j * 0.244, 5.06, 0.175, 0.241)
  box(g, oak, 1.65, -0.6, -2.31, 5, 1, 4.61)
  box(g, oak, 1.65, 3.19, -2.31, 5.34, 0.24, 5.35)
  // Snow-covered pitched roof and boarded gable ends.
  for (const side of [-1, 1]) {
    const x = 1.65 + side * 1.35
    box(g, oak, x, 3.89, -2.31, 3.1, 0.18, 5.55, -side * 0.45)
    box(g, snow, x, 4.02, -2.31, 3.18, 0.19, 5.62, -side * 0.45, 0.072)
  }
  for (let k = 0; k < 8; k++)
    box(g, color, 1.65, 3.36 + k * 0.147, -2.31, 4.84 - k * 0.602, 0.146, 4.69)
  box(g, oak, 3.13, 4.41, -3.48, 0.57, 1.84, 0.63)
  box(g, snow, 3.13, 5.36, -3.48, 0.68, 0.122, 0.74, 0, 0.054)
  for (const x of [0.22, 2.98]) {
    box(g, glass, x, 1.68, -4.71, 1.182, 1.39, 0.047)
    for (const k of [-1, 0, 1]) {
      box(g, oak, x + 0.59 * k, 1.68, -4.76, 0.067, 1.46, 0.096)
      box(g, oak, x, 1.68 + 0.697 * k, -4.76, 1.25, 0.071, 0.096)
    }
    box(g, snow, x, 0.97, -4.81, 1.41, 0.118, 0.24, 0, 0.039)
  }
  for (const x of [-0.79, 0.79, 4.03]) box(g, timber, x, 1.51, 0.067, 0.158, 3.02, 0.217)
  box(g, timber, 0, 2.63, 0.081, 1.77, 0.164, 0.22)
  box(g, glass, 2.61, 1.598, 0.084, 1.66, 1.626, 0.04)
  for (let j = -1; j <= 1; j++) {
    box(g, oak, 2.61 + j * 0.83, 1.6, 0.136, 0.078, 1.69, 0.122)
    box(g, oak, 2.61, 1.6 + j * 0.81, 0.136, 1.71, 0.087, 0.122)
  }
  box(g, snow, 2.61, 0.811, 0.224, 1.92, 0.1, 0.32, 0, 0.046)
  for (let j = 0; j < 43; j++) {
    const x = -0.77 + j * 0.112,
      y = 2.92 - 0.113 * Math.cos(x * 3)
    ball(g, pine, x, y, 0.245, 0.144, 0.123, 0.119)
    ball(g, j % 3 ? bulb : red, x, y - 0.061, 0.358, j % 3 ? 0.026 : 0.059)
  }
  cyl(g, bulb, 1.245, 2.068, 0.281, 0.125, 0.334)
  for (const y of [1.89, 2.25]) cyl(g, iron, 1.245, y, 0.281, 0.19, 0.114, 0, 0.093)
  pipe(g, iron, 0.021, [
    [1.245, 2.29, 0.281],
    [1.245, 2.52, 0.244],
    [1.245, 2.45, 0],
  ])
  // Pivot on the left jamb, inward, keeping the hall clear.
  door.position.x = -0.735
  for (let j = 0; j < 9; j++) box(door, timber, 0.081 + j * 0.163, 1.28, 0, 0.16, 2.56, 0.096)
  for (const y of [0.22, 1.18, 2.37]) box(door, oak, 0.736, y, 0.053, 1.46, 0.133, 0.066)
  ball(door, brass, 1.322, 1.087, 0.129, 0.072)
  ring(door, pine, 0.735, 1.812, 0.104, 0.384, 0.102)
  for (let j = 0; j < 22; j++)
    ball(
      door,
      j % 3 ? red : brass,
      0.735 + 0.377 * Math.cos(j * 0.286),
      1.812 + 0.377 * Math.sin(j * 0.286),
      0.203,
      0.048,
    )
  const room = furnishings(i === 2, i === 0)
  home.add(bake(g), bake(door))
  if (room) home.add(room)
  return (open, active) => {
    door.rotation.y = 1.572 * open
    if (room) room.visible = active
  }
}
