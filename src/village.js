import { boughs } from './spruce.js'
import { landscape, bend, yaw } from './railway.js'
import { christmasTree } from './stops.js'
import * as T from 'three'
import {
  brass,
  iron,
  steel,
  bulb,
  glass,
  snow,
  timber,
  random,
  part,
  box,
  ball,
  cyl,
  bake,
  material,
} from './model.js'

const dark = 0x341e1c,
  green = 0x193e2c
const height = (x, z) =>
  Math.max(0, -z - 4) * 0.26 + 0.18 * Math.sin(0.82 * x) * Math.min(1, Math.abs(z) / 4)
function ground(land) {
  const geo = new T.PlaneGeometry(158, 75, 460, 193)
  geo.rotateX(-Math.PI / 2)
  geo.translate(-35, 0, -7.5)
  const pos = geo.attributes.position,
    cols = [],
    color = new T.Color(),
    colorPoint = new T.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      d = Math.abs(z)
    const amount = T.MathUtils.smoothstep(d, 0.97, 2.1)
    const drifts =
      0.28 + 0.15 * Math.sin(2.35 * z + 0.4 * x) + 0.07 * Math.sin(3.2 * x + z) + random() * 0.08
    const point = landscape(
      colorPoint,
      x,
      0.049 + random() * 0.035 + amount * (height(x, z) + drifts),
      z,
    )
    pos.setXYZ(i, point.x, point.y, point.z)
    color.set(0xa6c7f7).multiplyScalar((0.54 + 0.46 * amount) * (0.78 + 0.22 * random()))
    const lamp = Math.exp(
      -((x - 2.67 - 5 * Math.round((x - 2.67) / 5)) ** 2 + (z + 2.55) ** 2) * 0.7,
    )
    color.r += lamp * 0.85
    color.g += lamp * 0.22
    cols.push(color.r, color.g, color.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  geo.computeVertexNormals()
  const snowpack = material(snow).clone()
  snowpack.vertexColors = true
  snowpack.color.set(0xffffff)
  snowpack.map = snowpack.map.clone()
  snowpack.map.repeat.set(28, 14)
  snowpack.map.needsUpdate = true
  snowpack.bumpMap = snowpack.bumpMap.clone()
  snowpack.bumpMap.repeat.set(28, 14)
  snowpack.bumpMap.needsUpdate = true
  const hill = new T.Mesh(geo, snowpack)
  hill.receiveShadow = true
  land.add(hill)
}
function mountain(land) {
  const geo = new T.PlaneGeometry(180, 74, 201, 76)
  geo.rotateX(-Math.PI / 2)
  geo.translate(-15, 0, -58)
  const p = geo.attributes.position,
    colors = [],
    col = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i)
    const ridge = Math.max(0, 1 - Math.abs(z + 46 + 5 * Math.sin(0.21 * x)) * 0.041)
    const h =
      ridge * (14 + 4 * Math.sin(x * 0.31) + 2 * Math.sin(x * 0.66) + 2 * random()) +
      Math.sin(z * 0.41)
    p.setY(i, h)
    col.set(h > 12 + 3 * random() ? 0xc4e4ff : 0x496a9c)
    colors.push(col.r, col.g, col.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const peaks = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  )
  land.add(peaks)
}
function fir(detail) {
  // Each drooping branch has a separate uneven snow mantle.
  const g = new T.Group()
  cyl(g, dark, 0, 0.395, 0, 0.028, 0.79, 0, 0.006, 7)
  for (let row = 0; row < detail; row++) {
    const t = row / detail,
      count = Math.round(10 - t * 4)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 2 * Math.PI + row * 2.39 + random() * 0.22
      const len = 0.223 * (1 - 0.83 * t) * (0.81 + 0.34 * random())
      const y = 0.18 + 0.773 * t + random() * 0.033
      for (let layer = 0; layer < 2; layer++) {
        const branch = cyl(
          g,
          layer ? snow : 0x0b2f2c,
          Math.cos(a) * len * 0.47,
          y + layer * 0.021,
          -Math.sin(a) * len * 0.47,
          len * (layer ? 0.209 : 0.341),
          len * 1.29,
          1.98 + t * 0.43,
          len * 0.036,
          6,
        )
        branch.rotation.order = 'YXZ'
        branch.rotation.y = a + Math.PI
        branch.scale.x *= 0.71
        if (detail > 5 && layer) {
          for (let k = 0; k < 5; k++) {
            const b = a + (k - 2) * 0.133,
              d = len * (0.55 + random() * 0.52)
            const twig = cyl(
              g,
              0x0b2f2c,
              Math.cos(b) * d,
              y - len * 0.38,
              -Math.sin(b) * d,
              0.011,
              0.078,
              2.38,
              0.001,
              4,
            )
            twig.rotation.order = 'YXZ'
            twig.rotation.y = b + Math.PI
          }
          for (let k = 0; k < 3; k++) {
            const b = a + (k - 1) * 0.233,
              d = len * (0.63 + random() * 0.39)
            const twig = ball(
              g,
              snow,
              Math.cos(b) * d,
              y + 0.024 - len * 0.41,
              -Math.sin(b) * d,
              len * 0.223,
              len * 0.124,
              len * 0.103,
              5,
            )
            twig.rotation.order = 'YXZ'
            twig.rotation.set(0, b, -0.53)
          }
        }
      }
    }
  }
  cyl(g, snow, 0, 0.925, 0, 0.051, 0.172, 0, 0.002, 7)
  bake(g)
  if (detail > 5) g.add(boughs(detail > 10 ? 1 : 0))
  return g
}
function grove(land) {
  for (let layer = 0; layer < 2; layer++) {
    const tree = fir(layer ? 9 : 5),
      placements = []
    for (let i = 0; i < (layer ? 53 : 112); i++) {
      const x = random() * 123 - 80,
        z = layer ? -4 - random() * 13 : -18 - random() * 12
      if (layer && (x > -3 || x < -43 || (x < -36 && z > -9))) continue
      if (layer && x < -8 && x > -36 && z > -15 && z < -5.5) continue
      placements.push([x, z, layer ? 3.9 + random() * 5 : 4 + random() * 6])
    }
    if (layer) {
      placements.push(
        [22, -4, 9],
        [26, -4, 8],
        [18, -6, 9],
        [20, -8, 8],
        [24, -3, 7],
        [-3.8, -5.7, 8.2],
        [-2.2, -6.9, 6.6],
        [-1.3, -4.3, 4.8],
        [5.3, -8, 5],
        [9.2, -5.9, 5.6],
      )
      for (let i = 0; i < 11; i++)
        placements.push([-46 - i * 4.9, -4.9 - random() * 2, 3 + random() * 3])
    }
    if (layer) {
      // Sparse foreground firs below the sightline on the wider tracking shots.
      placements.push(
        [-21, 3.42, 1.35],
        [-22.1, 3.77, 1.97],
        [-31, 3.65, 1.47],
        [-32, 3.76, 1.94],
        [-64.2, 3.62, 1.82],
        [-65.1, 3.47, 1.31],
        [-76.2, 3.61, 1.22],
      )
      for (let j = 0; j < 12; j++) placements.push([-81 - j * 1.52, -6 - (j % 4) * 3, 5 + (j % 3)])
      // Stagger the near bank to let the train pass between two lines of firs.
      for (let j = 0; j < 13; j++) {
        placements.push([
          -28.6 - j * 1.41,
          4.52 + 0.62 * Math.sin(j),
          1.81 + 0.85 * Math.cos(j * 0.81),
        ])
        placements.push([
          -31 - j * 1.24,
          (j >= 8 ? 13.52 : 8.12) + Math.cos(j * 2.7),
          2.52 + 1.06 * Math.sin(j),
        ])
        placements.push([
          -35 - j * 1.5,
          12.37 + Math.cos(j * 2.71),
          3.6 + 1.22 * Math.sin(j * 0.72),
        ])
        placements.push([-74 - j * 1.38, 4.92 + Math.cos(j), 1.88 + 0.67 * Math.sin(j)])
        placements.push([-76 - j * 1.6, 13 + Math.sin(j * 2.3), 4.4 + 1.37 * Math.sin(j)])
        placements.push([-1 + j * 1.5, 5.9 + Math.cos(j), 5.41 + 1.82 * Math.sin(j)])
      }
      for (let j = 0; j < 14; j++)
        placements.push([-64 - j * 1.5, 17 + 1.48 * Math.sin(j), 4.55 + 1.62 * Math.cos(j)])
    }
    // Separate spatial batches let the camera cull entire stands of firs.
    const dummy = new T.Object3D()
    placements.sort((a, b) => a[0] - b[0])
    for (let start = 0; start < placements.length; start += 10) {
      const stand = placements.slice(start, start + 10)
      for (let child of tree.children) {
        const mesh = new T.InstancedMesh(child.geometry, child.material, stand.length)
        stand.forEach(([x, z, h], i) => {
          landscape(dummy.position, x, height(x, z), z)
          dummy.scale.setScalar(h)
          dummy.rotation.y = i * 1.893
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
        })
        mesh.computeBoundingSphere()
        land.add(mesh)
      }
    }
  }
}
function chalet(style) {
  const g = new T.Group(),
    wall = [0x944023, 0xb87743, 0x752e1d][style]
  box(g, wall, 0, 1.19, 0, 3.54, 3.59, 3.11)
  box(g, wall, 0, 2.96, 0, 2.48, 2.48, 3.09, Math.PI / 4)
  box(g, dark, 0, 1.72, 0, 3.63, 0.151, 3.2)
  box(g, dark, 0, 2.972, 0, 3.65, 0.192, 3.21)
  for (let j = 0; j < 20; j++) {
    const y = 0.34 + 0.146 * j
    box(g, timber, 0, y, 1.556, 3.53, 0.022, 0.021)
    box(g, timber, -1.774, y, 0, 0.022, 0.022, 3.09)
  }
  for (const s of [-1, 1]) {
    const tilt = (-s * Math.PI) / 4
    box(g, dark, s * 1.076, 3.694, 0, 3.087, 0.241, 4.062, tilt)
    box(g, snow, s * 1.114, 3.842, 0, 3.19, 0.244, 4.172, tilt, 0.112)
    box(g, dark, s * 1.69, 1.591, 1.564, 0.162, 3, 0.191)
    box(g, dark, -1.791, 1.591, s * 1.45, 0.125, 3, 0.176)
    for (let j = 0; j < 12; j++) {
      const x = 0.09 + j * 0.185
      ball(g, snow, s * x, 4.936 - x, 2.055, 0.219, 0.071 + random() * 0.042, 0.061).rotation.z =
        tilt
      cyl(g, snow, s * x, 4.704 - x, 2.05, 0.006, 0.12 + random() * 0.31, 0, 0.04, 5)
      ball(g, j % 2 ? bulb : glass, s * x, 4.45 - x, 2.038, 0.047)
    }
    for (const a of [1.035, 2.37]) {
      for (const front of [true, false]) {
        const pane = new T.Group()
        box(pane, dark, 0, 0, 0, 1.044, 1.081, 0.139)
        box(pane, glass, 0, 0, 0.074, 0.831, 0.862, 0.031)
        box(pane, bulb, 0, -0.074, 0.095, 0.65, 0.61, 0.018)
        box(pane, timber, 0, 0, 0.121, 0.049, 0.958, 0.054)
        box(pane, timber, 0, 0.1, 0.121, 0.883, 0.043, 0.045)
        box(pane, snow, 0, -0.537, 0.084, 1.121, 0.092, 0.271)
        pane.position.set(front ? s * 0.998 : -1.775, a, front ? 1.586 : s * 0.71)
        if (!front) pane.rotation.y = -Math.PI / 2
        g.add(pane)
      }
    }
  }
  box(g, dark, 0, 0.797, 1.641, 0.693, 1.692, 0.158)
  box(g, glass, 0, 1.262, 1.735, 0.415, 0.42, 0.054)
  box(g, dark, 0, 3.623, 1.572, 0.734, 0.82, 0.089)
  box(g, bulb, 0, 3.623, 1.638, 0.551, 0.621, 0.074)
  box(g, timber, 0, 3.623, 1.69, 0.041, 0.65, 0.056)
  box(g, timber, 0, 3.623, 1.69, 0.6, 0.04, 0.056)
  box(g, dark, 0, 1.81, 1.902, 3.8, 0.129, 0.842)
  for (let i = -9; i <= 9; i++) {
    box(g, timber, i * 0.19, 2.04, 2.282, 0.074, 0.56, 0.091)
    ball(g, green, i * 0.19, 2.266 - 0.094 * Math.cos(i * 0.79), 2.365, 0.142, 0.118, 0.089)
    ball(
      g,
      i % 4 ? bulb : 0xaf1014,
      i * 0.19,
      2.263 - 0.094 * Math.cos(i * 0.79),
      2.459,
      i % 4 ? 0.031 : 0.071,
    )
  }
  box(g, snow, 0, 2.36, 2.277, 3.731, 0.089, 0.235)
  box(g, timber, 1.141, 4, -0.54, 0.456, 1.698, 0.508)
  box(g, dark, 1.141, 4.831, -0.54, 0.632, 0.19, 0.624)
  box(g, snow, 1.141, 4.947, -0.54, 0.682, 0.129, 0.68)
  return bake(g)
}

export function village(scene) {
  const land = new T.Group(),
    track = new T.Group(),
    windows = []
  scene.add(land)
  mountain(land)
  ground(land)
  grove(land)
  const houses = [0, 1, 2].map(chalet)
  function house(x, z, size, i) {
    const g = houses[i % 3].clone()
    const y = height(x, z)
    g.scale.setScalar(size)
    g.rotation.y = yaw(x) * 0.63 - 0.18 - random() * 0.26 + (z > 0 ? Math.PI : 0)
    landscape(g.position, x, y, z)
    land.add(g)
    for (const side of [-1, 1]) {
      windows.push(g.localToWorld(new T.Vector3(side, 2.34, 2.34)).toArray())
    }
  }
  house(2.28, -8.51, 0.817, 0)
  house(7.5, -11.6, 0.872, 1)
  house(10.73, -14.9, 1, 2)
  house(4.09, -14.2, 1.09, 0)
  house(16.45, -13, 1.26, 1)
  for (let i = 0; i < 14; i++)
    house(
      -48 - (i % 7) * 5.31,
      -8 - 6.44 * Math.floor(i / 7) - random(),
      0.772 + random() * 0.39,
      i,
    )
  // Villages remain in the same world as the camera passes the carriages.
  for (const [x, z, size, i] of [
    [-10, -9, 1, 1],
    [-16, -12, 1.18, 2],
    [-21, -8.6, 0.89, 0],
    [-27, -10, 1.12, 1],
    [-32, -8, 0.81, 2],
    [-34, -14, 1.01, 0],
    [-45, -13, 0.88, 1],
  ]) {
    house(x, z, size, i)
  }
  for (const [x, z, size, i] of [
    [-32.5, 10.6, 0.81, 2],
    [-39, 14.6, 0.74, 0],
    [-66, 12.7, 0.69, 1],
    [-60.4, 8.8, 0.72, 0],
    [-70.8, 14.7, 0.78, 2],
    [-77.7, 8.7, 0.74, 0],
    [-84.4, 8.5, 0.9, 2],
    [-91, 8.24, 1.14, 1],
    [2.4, 11.4, 1.14, 2],
    [9.3, 9.82, 1.1, 1],
  ]) {
    house(x, z, size, i)
  }
  for (const x of [13, -54]) {
    const z = -17.5,
      y = height(x, z) - 2.5
    box(track, 0x985e3c, x, y + 3.46, z, 1.84, 7.37, 1.85)
    for (const k of [-1, 1]) {
      box(track, bulb, x + k * 0.38, y + 6.46, z + 0.94, 0.398, 1.22, 0.04)
      box(track, glass, x - 0.94, y + 6.46, z + k * 0.38, 0.04, 1.22, 0.398)
    }
    cyl(track, iron, x, y + 8.953, z, 1.957, 3.82, 0, 0.045, 4).rotation.y = Math.PI / 4
    cyl(track, snow, x, y + 9.103, z, 1.943, 3.822, 0, 0.025, 4).rotation.y = Math.PI / 4
    ball(track, bulb, x, y + 11.111, z, 0.152)
  }
  for (const s of [-1, 1]) {
    for (const [color, y, h, w] of [
      [iron, 0.09, 0.112, 0.129],
      [steel, 0.14, 0.045, 0.175],
    ]) {
      part(track, new T.BoxGeometry(150, h, w, 600, 1, 1), color, -33, y, s * 0.865)
    }
  }
  for (let i = -176; i < 68; i++) {
    box(track, 0x492c23, i * 0.61, 0.073, 0, 0.215, 0.106, 2.135)
    for (let s of [-1, 1])
      ball(
        track,
        snow,
        i * 0.61,
        0.042,
        s * (1.215 + random() * 0.13),
        0.365 + random() * 0.41,
        0.049 + random() * 0.104,
        0.24 + random() * 0.151,
      )
  }
  for (let i = -16; i < 6; i++) {
    const x = i * 5 + 2.67
    cyl(track, iron, x, 1.103, -2.62, 0.061, 2.778)
    cyl(track, iron, x, 0.318, -2.62, 0.191, 0.884, 0, 0.098)
    for (let j = 0; j < 5; j++)
      ball(
        track,
        snow,
        x + random() * 0.53 - 0.25,
        0.117 + random() * 0.114,
        -2.58 + random() * 0.27,
        0.44,
        0.255,
        0.37,
      )
    cyl(track, iron, x, 0.54, -2.62, 0.133, 0.69, 0, 0.079)
    cyl(track, brass, x, 2.4, -2.62, 0.211, 0.116)
    cyl(track, bulb, x, 2.698, -2.62, 0.139, 0.491, 0, 0.207, 6)
    for (let s of [-1, 1])
      box(track, iron, x + s * 0.178, 2.698, -2.51, 0.031, 0.535, 0.035, -s * 0.13)
    cyl(track, iron, x, 3.041, -2.62, 0.32, 0.239, 0, 0.05)
    cyl(track, snow, x, 3.12, -2.62, 0.269, 0.216, 0, 0.045)
    windows.push(landscape(new T.Vector3(), x - 0.24, 2.69, -2.32).toArray())
    for (let k = 0; k < 3; k++) {
      const a = x + (k * 5) / 3
      box(track, timber, a, 0.511, -3.343, 0.12, 1.69, 0.12)
      ball(track, snow, a, 1.352, -3.343, 0.123, 0.082, 0.131)
    }
    part(track, new T.BoxGeometry(5, 0.134, 0.119, 14), timber, x + 2.5, 1.031, -3.34)
    part(track, new T.BoxGeometry(5, 0.069, 0.158, 14), snow, x + 2.5, 1.114, -3.34)
  }
  // Berry stems and accumulated snow break up the trackside silhouette.
  for (let i = 0; i < 46; i++) {
    const x = -71 + random() * 94,
      z = -1.98 - random()
    for (let j = 0; j < 5; j++) {
      const slope = (random() - 0.5) * 1.5,
        h = 0.36 + 0.74 * random()
      cyl(track, dark, x, 0.35 + h * 0.26, z, 0.017, h, slope, 0.008, 5)
      const tip = x - Math.sin(slope) * h * 0.5,
        y = 0.35 + h * 0.26 + Math.cos(slope) * h * 0.5
      ball(track, 0x97202b, tip, y, z, 0.052)
      ball(track, snow, tip - 0.008, y + 0.046, z, 0.071, 0.043, 0.063)
    }
  }
  // Short runs of wooden fencing provide near-field parallax and leave
  // the ends of the route clear for the two low three-quarter views.
  for (const x of [-35, -28, -66.8, -73.8]) {
    for (let i = 0; i < 5; i++) {
      const a = x + i * 1.4
      box(track, timber, a, 0.63, 3.56, 0.134, 1.2, 0.134)
      ball(track, snow, a, 1.234, 3.56, 0.13, 0.079, 0.128)
      if (i === 4) continue
      box(track, timber, a + 0.7, 1.02, 3.56, 1.4, 0.109, 0.115)
      box(track, snow, a + 0.7, 1.109, 3.56, 1.4, 0.079, 0.141)
      for (let k = 0; k < 8; k++) {
        const y = 1 - 0.212 * Math.sin((Math.PI * k) / 8)
        ball(track, green, a + k * 0.175, y, 3.656, 0.147, 0.089, 0.092)
        if (k % 2 === 1) ball(track, bulb, a + k * 0.175, y, 3.752, 0.031)
      }
    }
  }
  land.add(bake(track))
  track.children.forEach((m) => bend(m.geometry))
  return { land, windows, tree: christmasTree(land, fir) }
}
