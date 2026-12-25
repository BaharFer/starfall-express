import { cheekMotion, eyelids } from './expressions.js'
import { china } from './porcelain.js'
import { parcel, keepsake } from './presents.js'
import { cottage } from './cottages.js'
import * as T from 'three'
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
  part,
} from './model.js'
import { pose } from './railway.js'
import { deliveries, trainX } from './route.js'

const V = T.Vector3,
  vertical = new V(0, 1, 0),
  forward = new V(0, 0, 1),
  sides = [-1, 1]
const navy = 0x193450,
  ivory = 0xf5dfb6,
  leather = 0x4d291b
const people = [
  { coat: navy, hat: navy, scarf: red, skin: 0xe69762, hair: 0x43241d },
  {
    coat: 0x175659,
    hat: 0x931c2e,
    scarf: ivory,
    skin: 0xb76a43,
    hair: 0x321f19,
    wrap: red,
    ribbon: brass,
  },
  {
    coat: 0x623327,
    hat: 0x1d4930,
    scarf: 0xd79038,
    skin: 0xe3a072,
    hair: 0xada18d,
    wrap: pine,
    ribbon: ivory,
  },
  {
    coat: 0x87243a,
    hat: ivory,
    scarf: 0x274863,
    skin: 0xf1ad78,
    hair: 0x7d361c,
    wrap: 0x214986,
    ribbon: brass,
  },
  { coat: 0x623327, scarf: 0x87243a, skin: 0xe6a57d, hair: 0xd9d3c7 },
  { coat: 0x193450, hat: 0x175659, scarf: 0xd79038, skin: 0xe4a479, hair: 0x47261c },
  { coat: 0x87243a, hat: 0xf5dfb6, scarf: 0x175659, skin: 0xe8a97d, hair: 0x874329 },
]
const smooth = T.MathUtils.smootherstep
function lathe(group, color, points, y, depth = 1) {
  const mesh = part(
    group,
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      28,
    ),
    color,
    0,
    y,
    0,
  )
  mesh.scale.z = depth
  return mesh
}
function portrait(id) {
  const g = new T.Group(),
    { skin, hair, hat } = people[id]
  // Sculpt the orbital sockets, cheek pads, jaw and bridge on one skin surface.
  const family = id >= 4
  const geo = new T.SphereGeometry(1, family ? 128 : 80, family ? 92 : 56),
    p = geo.attributes.position
  const colors = [],
    base = new T.Color(skin),
    tone = new T.Color()
  const gauss = (x, y) => Math.exp(-x * x - y * y)
  for (let n = 0; n < p.count; n++) {
    const y = p.getY(n) * 0.22,
      x = p.getX(n) * 0.178 * (1 - 0.15 * smooth(-y, 0.066, 0.19))
    const cheek = gauss((Math.abs(x) - 0.096) / 0.047, (y + 0.059) / 0.041)
    const socket = gauss((Math.abs(x) - 0.068) / 0.044, y / 0.031)
    let z = p.getZ(n) * 0.184
    if (z > 0)
      z +=
        0.016 * cheek -
        0.01 * socket +
        0.024 * gauss(x / 0.024, (y + 0.028) / 0.063) +
        0.018 * gauss(x / 0.077, (y + 0.117) / 0.064)
    if (z > 0) {
      z +=
        0.011 * gauss(x / 0.056, (y + 0.17) / 0.034) - 0.004 * gauss(x / 0.009, (y + 0.079) / 0.018)
      z += 0.009 * gauss((Math.abs(x) - 0.073) / 0.055, (y - 0.041) / 0.015)
      z -= 0.004 * gauss((Math.abs(x) - 0.059) / 0.011, (y + 0.101) / 0.018)
    }
    if (z > 0) {
      const fold = gauss((Math.abs(x) - 0.036 + 0.52 * (y + 0.057)) / 0.006, (y + 0.087) / 0.035)
      z -= (id === 4 ? 0.006 : 0.002) * fold
      if (id === 4) z += 0.0013 * Math.sin(480 * y) * gauss(x / 0.095, (y - 0.078) / 0.025)
      z += 0.007 * gauss(x / 0.022, (y + 0.012) / 0.059)
    }
    if (family && z > 0) {
      const wing = gauss((Math.abs(x) - 0.019) / 0.013, (y + 0.055) / 0.01)
      z += 0.032 * gauss(x / 0.022, (y + 0.051) / 0.017) + 0.014 * wing
      z -= 0.004 * gauss((Math.abs(x) - 0.016) / 0.006, (y + 0.062) / 0.004)
      z += 0.006 * gauss((Math.abs(x) - 0.104) / 0.042, (y + 0.034) / 0.039)
      z -= 0.008 * gauss((Math.abs(x) - 0.093) / 0.045, (y + 0.127) / 0.03)
    }
    p.setXYZ(n, x, y, z)
    tone.copy(base).lerp(new T.Color(0xcd5248), z > 0 ? 0.52 * cheek + 0.17 * socket : 0)
    tone.multiplyScalar(0.986 + 0.026 * Math.sin(n * 485.9) + 0.012 * Math.sin(174 * x + 82 * y))
    if (z > 0) {
      tone.multiplyScalar(
        1 -
          0.15 * gauss(x / 0.046, (y + 0.065) / 0.009) -
          0.12 * gauss(x / 0.054, (y + 0.136) / 0.014),
      )
      tone.lerp(base, 0.16)
    }
    if (family && z > 0) {
      tone.multiplyScalar(1 - 0.48 * gauss((Math.abs(x) - 0.015) / 0.006, (y + 0.062) / 0.004))
      tone.lerp(new T.Color(0xbf6553), 0.19 * gauss(x / 0.028, (y + 0.052) / 0.018))
    }
    colors.push(tone.r, tone.g, tone.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  if (family) cheekMotion(geo)
  const face = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.69 }))
  if (family) {
    face.material.emissive.set(skin)
    face.material.emissiveIntensity = 0.093
  }
  face.receiveShadow = true
  face.castShadow = true
  const eyes = new T.Group(),
    mouth = new T.Group(),
    irises = [],
    brows = []
  ball(g, hair, 0, 0.048, -0.058, 0.185, 0.193, 0.178, 26)
  for (const s of sides) {
    ball(g, skin, s * 0.167, -0.036, 0, 0.035, 0.056, 0.031, 16)
    ball(g, 0xb75f46, s * 0.185, -0.036, 0.02, 0.014, 0.032, 0.011, 14)
    if (id % 2) ball(g, brass, s * 0.18, -0.086, 0.014, 0.014)
    ball(g, hair, s * 0.157, 0.041, 0.045, 0.034, 0.081, 0.061, 18)
    if (id === 4) {
      for (let j = 0; j < 3; j++) {
        const d = j * 0.006
        pipe(g, 0xc3896c, 0.0012, [
          [s * 0.045, -0.023 - d, 0.18],
          [s * 0.071, -0.03 - d, 0.172],
          [s * 0.098, -0.021 - d, 0.158],
        ])
      }
    }
    const eye = new T.Group()
    eye.position.set(s * 0.068, 0, 0.159)
    eye.rotation.y = s * 0.32
    eyes.add(eye)
    ball(eye, 0xeedccc, 0, 0, 0, 0.033, 0.015, 0.016, 24)
    const pupil = new T.Group()
    pupil.position.x = -0.006 * s
    irises.push({ eye, pupil, s })
    ball(pupil, 0x331b13, 0, 0, 0.012, 0.015, 0.015, 0.007, 18)
    ball(pupil, id === 2 ? 0x527a71 : 0x874223, 0, -0.002, 0.016, 0.013, 0.013, 0.005, 16)
    ball(pupil, 0x190f0c, 0, 0.002, 0.019, 0.009, 0.011, 0.004, 16)
    ball(pupil, 0xfff9eb, -0.005, 0.006, 0.023, 0.0029)
    if (!family) {
      pipe(eye, 0x502e24, 0.0027, [
        [-0.035, 0, 0.001],
        [0, 0.014, 0.013],
        [0.035, 0.001, 0.001],
      ])
      pipe(eye, skin, 0.003, [
        [-0.033, 0, 0.003],
        [0, -0.013, 0.011],
        [0.033, 0, 0.002],
      ])
      pipe(eye, skin, 0.005, [
        [-0.033, 0.004, 0],
        [0, 0.019, 0.01],
        [0.033, 0.004, 0],
      ])
      pipe(eye, skin, 0.0048, [
        [-0.03, -0.004, 0],
        [0, -0.017, 0.009],
        [0.03, -0.004, 0],
      ])
    }
    const arch = new T.Group()
    brows.push(arch)
    const brow = id === 4 ? 0x75635a : hair
    for (let k = 0; k < 6; k++) {
      const h = k * 0.002
      pipe(arch, brow, 0.0018, [
        [s * (0.029 + h), 0.039 + h, 0.182],
        [s * 0.073, 0.045 + h, 0.171],
        [s * (0.121 - h), 0.033 + h * 0.5, 0.14],
      ])
    }
    if (!family)
      for (let k = 0; k < 8; k++) {
        const u = k * 0.0037
        pipe(eye, hair, 0.00092, [
          [s * u, 0.017 - u * 0.4, 0.009],
          [s * (u + 0.004), 0.021 - u * 0.43, 0.015],
        ])
      }
    pipe(g, skin, 0.003, [
      [s * 0.041, -0.028, 0.179],
      [s * 0.079, -0.027, 0.165],
      [s * 0.106, -0.019, 0.15],
    ])
    if (!family) ball(g, skin, s * 0.019, -0.054, 0.185, 0.016, 0.013, 0.016, 16)
    if (!family) ball(g, 0x8c4435, s * 0.017, -0.062, 0.197, 0.007, 0.004, 0.005)
    if (id !== 2)
      for (let k = 0; k < 8; k++)
        ball(
          g,
          0xa65841,
          s * (0.064 + 0.008 * k),
          -0.043 + 0.009 * Math.sin(k * 5),
          0.179 - 0.0055 * k,
          0.0021,
        )
    for (let k = 0; k < 6; k++) {
      const h = 0.086 - k * 0.021
      ball(g, hair, s * (0.142 + k * 0.006), h, 0.077 - k * 0.008, 0.028, 0.042, 0.024, 12)
    }
    if (id === 1 || id === 4) {
      ring(g, brass, s * 0.068, 0, 0.192, 0.047, 0.004)
      pipe(g, brass, 0.003, [
        [s * 0.114, 0.006, 0.192],
        [s * 0.178, 0.018, 0.02],
      ])
    }
    if (id === 3 || id === 6)
      for (let k = 0; k < 6; k++)
        ball(
          g,
          hair,
          s * (0.168 + 0.013 * Math.sin(k * 2)),
          -0.04 - 0.046 * k,
          0.032 + k * 0.014,
          0.041,
          0.055,
          0.048,
        )
  }
  if (id === 1 || id === 4) box(g, brass, 0, 0.008, 0.192, 0.047, 0.008, 0.007)
  if (!family) ball(g, skin, 0, -0.049, 0.198, 0.024, 0.021, 0.022, 26)
  // The lip rims follow the curvature of the jaw. Each strip shares its
  // boundary with the next, so the mouth can open without separating.
  const strips = [0xa24e43, 0xf4ddc5, 0x612c2a, 0xc96a5e].map((color) => {
    const surface = new T.PlaneGeometry(1, 1, 32, 4)
    part(mouth, surface, color, 0, 0, 0)
    return surface
  })
  let previous = -1
  function smile(joy) {
    if (joy === previous) return
    previous = joy
    for (let col = 0; col <= 32; col++) {
      const u = col / 16 - 1,
        round = 1 - u * u
      const lift = family ? 0.021 : 0.014
      const asymmetry = family ? 0.0025 * u * joy * (id === 5 ? -1 : 1) : 0
      const x = u * (0.047 + 0.012 * joy),
        y = -0.107 + (0.004 + lift * joy) * u * u + asymmetry
      const gap = (0.002 + (id === 4 ? 0.009 : id === 5 ? 0.018 : 0.014) * joy * joy) * round
      const rows = [
        y + 0.01 * round + 0.003 * Math.exp(-((Math.abs(u) - 0.25) ** 2) * 50),
        y,
        y - gap * 0.57 * joy,
        y - gap,
        y - gap - 0.011 * round,
      ]
      for (let j = 0; j < 4; j++)
        for (let row = 0; row <= 4; row++) {
          const f = row / 4,
            h = T.MathUtils.lerp(rows[j], rows[j + 1], f)
          const z =
            0.184 * Math.sqrt(1 - (h / 0.22) ** 2 - (x / 0.169) ** 2) +
            0.018 * Math.exp(-((x / 0.077) ** 2) - ((h + 0.117) / 0.064) ** 2)
          const ridge = j === 0 || j === 3 ? 0.006 * Math.sin(f * Math.PI) : 0
          strips[j].attributes.position.setXYZ(
            row * 33 + col,
            x,
            h,
            z + 0.002 + (0.004 + ridge) * round,
          )
        }
    }
    for (const geo of strips) {
      geo.attributes.position.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
  smile(0)
  if (id === 2) {
    for (let k = -6; k <= 6; k++) {
      const h = Math.abs(k) / 6
      ball(
        g,
        hair,
        k * 0.022,
        -0.172 + 0.097 * h * h,
        0.124 - 0.046 * h,
        0.038,
        0.113 - 0.062 * h,
        0.055,
        12,
      )
    }
    for (const s of sides)
      ball(g, hair, 0.039 * s, -0.086, 0.164, 0.057, 0.024, 0.021, 12).rotation.z = -s * 0.18
  }
  if (!id) {
    cyl(g, hat, 0, 0.168, 0, 0.185, 0.121, 0, 0.225, 28)
    ball(g, hat, 0, 0.228, 0, 0.226, 0.045, 0.222, 24)
    cyl(g, brass, 0, 0.124, 0, 0.196, 0.021, 0, 0.196, 32)
    ball(g, iron, 0, 0.104, 0.141, 0.174, 0.017, 0.155, 18)
    ball(g, brass, 0, 0.175, 0.209, 0.037, 0.037, 0.012, 16)
  } else if (id === 4) {
    ball(g, hair, 0, 0.165, -0.149, 0.122, 0.103, 0.119, 32)
    ball(g, hair, 0, 0.132, -0.021, 0.17, 0.115, 0.184, 36)
    for (let k = 0; k < 52; k++) {
      const a = k * 0.121
      pipe(g, [0xafaba7, 0xf5ebd9, hair][k % 3], 0.004, [
        [0.148 * Math.cos(a), 0.15, 0.152 * Math.sin(a) - 0.019],
        [0.093 * Math.cos(a + 0.18), 0.229, 0.1 * Math.sin(a + 0.18) - 0.028],
        [0.036 * Math.cos(a + 0.38), 0.243, -0.094],
      ])
    }
    for (const s of sides) {
      for (let j = 0; j < 26; j++) {
        const d = j * 0.004
        pipe(g, [hair, 0xaba498, 0xeee7d9][j % 3], 0.0035, [
          [s * 0.003, 0.101 + d, 0.166 - d * 0.49],
          [s * 0.077, 0.135 + d * 0.59, 0.147 - d * 0.52],
          [s * 0.139, 0.129 + d * 0.29, 0.087 - d * 0.4],
          [s * 0.162, 0.075 + d * 0.28, -0.056],
        ])
      }
      for (let j = 0; j < 20; j++) {
        const u = j * 0.0043
        pipe(g, [0xf1eddd, 0xaaa39e, hair][j % 3], 0.008, [
          [0, 0.114 + u, 0.154 - u * 0.36],
          [s * 0.105, 0.113 + u * 0.77, 0.126 - u * 0.58],
          [s * (0.164 + u * 0.2), 0.067, 0.063 - u],
          [s * 0.155, -0.014, -0.058 - u],
        ])
      }
      for (let j = 0; j < 3; j++)
        pipe(g, 0xb87c61, 0.0016, [
          [s * 0.102, -0.006, 0.151],
          [s * 0.119, -0.011 - j * 0.009, 0.139],
          [s * 0.135, -0.007 - j * 0.012, 0.121],
        ])
      pipe(g, 0xbd8168, 0.002, [
        [s * 0.043, -0.063, 0.178],
        [s * 0.061, -0.09, 0.164],
        [s * 0.069, -0.121, 0.145],
      ])
      ball(g, ivory, s * 0.174, -0.087, 0.026, 0.015)
    }
  } else {
    // Shallow ribs in the turned-up band, with fine seams up the crown.
    const crown = ball(g, hat, 0, 0.158, -0.031, 0.197, 0.167, 0.207, 38)
    crown.rotation.x = -0.19
    lathe(
      g,
      hat,
      [
        [0.169, 0.067],
        [0.191, 0.062],
        [0.199, 0.071],
        [0.199, 0.135],
        [0.195, 0.145],
        [0.186, 0.151],
      ],
      0,
      1.03,
    )
    for (let k = 0; k < 88; k++) {
      const a = (k * Math.PI) / 44,
        u = Math.cos(a),
        v = Math.sin(a)
      pipe(g, hat, 0.005, [
        [0.194 * u, 0.068, 0.201 * v],
        [0.199 * u, 0.105, 0.205 * v],
        [0.196 * u, 0.143, 0.202 * v],
      ])
      if (k % 11 === 0)
        pipe(g, hat, 0.004, [
          [0.196 * u, 0.148, 0.207 * v - 0.03],
          [0.177 * u, 0.231, 0.187 * v - 0.03],
          [0.105 * u, 0.3, 0.109 * v - 0.03],
          [0, 0.325, -0.038],
        ])
    }
    for (const s of sides)
      for (let k = 0; k < 9; k++) {
        const d = k * 0.0037
        pipe(g, hair, 0.003, [
          [s * (0.121 + d), 0.077, 0.113 - d],
          [s * (0.139 + d), 0.025, 0.095 - d],
          [s * (0.136 + d), -0.029, 0.084 - d],
        ])
      }
    if (id !== 2) ball(g, ivory, 0, 0.343, -0.096, 0.077, 0.081, 0.078, 16)
    else for (const s of sides) ball(g, hat, 0.191 * s, 0.022, 0, 0.034, 0.106, 0.075, 12)
  }
  bake(g)
  g.add(eyes, mouth, face)
  for (const arch of brows) g.add(bake(arch))
  const lids = []
  for (const { eye, pupil, s } of irises) {
    bake(eye)
    eye.add(bake(pupil))
    if (family) lids.push(eyelids(eye, skin, id === 4 ? 0x624638 : hair, s))
  }
  // Raise the corners of the lips and compress the lower eyelids together.
  g.scale.set(id === 2 ? 0.989 : 0.934, id === 4 ? 1.055 : 1.044, 1.008)
  g.expression = (time, joy, relax = 0) => {
    const blink = (time + 0.34 + id * 0.78) % 4.63
    eyes.scale.y = 1 - 0.93 * Math.exp(-((blink - 2) ** 2) / 0.0038) - 0.064 * joy
    if (family) {
      face.morphTargetInfluences[0] = joy
      const closed = Math.max(relax, Math.max(0, 1 - eyes.scale.y - 0.064 * joy))
      for (const lid of lids) lid(closed, joy)
    }
    for (const { pupil, s } of irises) {
      const glance = Math.min(0.005, Math.max(-0.005, g.rotation.y * 0.005))
      const gaze = family
        ? Math.max(-0.004, Math.min(0.004, g.rotation.x * 0.018))
        : 0.006 * Math.min(1, g.rotation.x * 3)
      pupil.position.set((family ? -0.001 : -0.004) * s - glance, -gaze, family ? -0.002 : 0)
    }
    brows.forEach((arch, i) => {
      arch.position.y = 0.006 * joy - 0.004 * relax + 0.0015 * Math.sin(time * 1.6 + i)
      arch.rotation.z = sides[i] * (0.043 * joy - 0.03)
    })
    smile(joy)
    eyes.scale.y = family ? 1 : eyes.scale.y * (1 - 0.115 * joy) * (1 - 0.91 * relax)
    g.position.y = 0.006 * Math.sin(time * 2 + id)
  }
  return g
}

function clothing(id) {
  const g = new T.Group(),
    { coat, scarf } = people[id]
  g.legs = []
  if (id) {
    for (const s of sides) {
      const leg = new T.Group()
      leg.position.y = -0.924
      g.legs.push(leg)
      const x = 0.128 * s
      cyl(leg, iron, x, -1.18, 0, 0.086, 0.859, 0, 0.124)
      cyl(leg, leather, x, -1.493, 0, 0.095, 0.35, 0, 0.104)
      ball(leg, leather, x, -1.631, 0.049, 0.107, 0.081, 0.17, 14)
      box(leg, iron, x, -1.692, 0.046, 0.213, 0.046, 0.339, 0, 0.019)
      cyl(leg, brass, x, -1.381, 0, 0.104, 0.014)
      for (const child of leg.children) child.position.y += 0.924
      bake(leg)
    }
  }
  if (id) {
    lathe(
      g,
      coat,
      [
        [0, 0],
        [0.288, 0.01],
        [0.3, 0.055],
        [0.245, 0.38],
        [0.221, 0.51],
        [0.255, 0.675],
        [0.246, 0.733],
        [0.168, 0.804],
        [0.101, 0.84],
        [0, 0.86],
      ],
      -1.053,
      0.75,
    )
    for (const s of sides) {
      box(g, coat, s * 0.179, -0.818, 0.154, 0.117, 0.148, 0.031, 0, 0.014).rotation.y = s * 0.43
      box(g, leather, s * 0.18, -0.744, 0.166, 0.135, 0.021, 0.027).rotation.y = s * 0.43
      pipe(g, leather, 0.007, [
        [s * 0.215, -0.61, 0.086],
        [s * 0.224, -0.76, 0.11],
        [s * 0.252, -0.994, 0.119],
      ])
    }
    for (let k = 0; k < 5; k++)
      ball(g, brass, 0, -0.441 - k * 0.126, 0.197, 0.018, 0.018, 0.016, 12)
    pipe(g, leather, 0.009, [
      [0.036, -0.32, 0.193],
      [0.034, -0.637, 0.179],
      [0.035, -1.03, 0.22],
    ])
  } else {
    // Rest the chest just above the sill, with the waist inside the cab.
    const jacket = lathe(
      g,
      coat,
      [
        [0.138, -0.59],
        [0.183, -0.48],
        [0.205, -0.409],
        [0.237, -0.328],
        [0.211, -0.246],
        [0.11, -0.16],
      ],
      0,
      0.73,
    )
    const p = jacket.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      const d = smooth(-p.getY(i), 0.29, 0.575)
      p.setZ(i, p.getZ(i) - d * 0.514)
    }
    jacket.geometry.computeVertexNormals()
  }
  const collar = lathe(
    g,
    scarf,
    [
      [0.119, -0.334],
      [0.18, -0.328],
      [0.19, -0.307],
      [0.183, -0.276],
      [0.195, -0.258],
      [0.186, -0.234],
      [0.169, -0.212],
      [0.088, -0.197],
    ],
    0,
    0.938,
  )
  collar.rotation.z = -0.106
  collar.position.x = 0.028
  ball(g, scarf, 0, -0.268, 0, 0.191, 0.073, 0.178, 32)
  for (let k = 0; k < 3; k++) {
    const y = -0.237 - k * 0.03
    pipe(g, scarf, 0.009, [
      [0.177, y - 0.035, 0.039],
      [0.137, y - 0.025, 0.129],
      [0.029, y - 0.013, 0.175],
      [-0.091, y + 0.012, 0.151],
      [-0.171, y + 0.01, 0.06],
    ])
  }
  box(
    g,
    scarf,
    -0.082,
    -0.322 - (id ? 0.1 : 0),
    0.186,
    0.097,
    id ? 0.359 : 0.13,
    0.038,
    -0.13,
    0.015,
  )
  for (let k = 0; k < 3; k++)
    box(g, ivory, -0.1, (id ? -0.54 : -0.35) - 0.012 * k, 0.205, 0.096, 0.006, 0.006, -0.13)
  for (let k = 0; k < 9; k++)
    cyl(g, scarf, -0.141 + 0.011 * k, id ? -0.618 : -0.41, 0.2, 0.004, 0.064, 0.11)
  bake(g)
  for (const leg of g.legs) g.add(leg)
  return g
}

function arm(parent, coat, glove, side, id) {
  const links = [0, 1].map(() => {
    const sleeve = lathe(
      parent,
      coat,
      [
        [0.068, -0.5],
        [0.077, -0.37],
        [0.084, -0.32],
        [0.079, -0.26],
        [0.085, -0.23],
        [0.081, -0.18],
        [0.093, 0.21],
        [0.099, 0.31],
        [0.091, 0.411],
        [0.069, 0.5],
        [0, 0.53],
      ],
      0,
    )
    return sleeve
  })
  const cuff = cyl(parent, leather, 0, 0, 0, 0.083, 0.061, 0, 0.087, 16)
  const elbow = ball(parent, coat, 0, 0, 0, 0.09, 0.092, 0.09, 14)
  const hand = new T.Group()
  if (glove === leather) {
    ball(hand, glove, 0, 0, 0, 0.067, 0.048, 0.07, 16)
    for (let k = 0; k < 4; k++)
      ball(
        hand,
        glove,
        -0.045 + k * 0.03,
        -0.01,
        0.058,
        0.017,
        0.031,
        0.048 + 0.012 * Math.sin(k),
        12,
      )
    ball(hand, glove, -side * 0.039, 0.035, 0.012, 0.034, 0.03, 0.057, 12)
  } else {
    // Individually tapered phalanges and a thumb set across the palm.
    const knit = id === 4
    const palm = ball(hand, glove, 0, 0, -0.006, 0.055, 0.033, 0.066, 24)
    palm.rotation.z = 0.074 * side
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.026 * side,
        len = [0.085, 0.095, 0.089, 0.073][k]
      const width = [0.014, 0.014, 0.013, 0.011][k]
      const tip = x * 1.04
      pipe(hand, glove, width, [
        [x, 0, 0.019],
        [x, 0.004, len * 0.67],
        [tip, -0.003, len],
        [tip, -0.018, len + 0.016],
      ])
      ball(hand, glove, tip, -0.018, len + 0.016, width, width, 0.014, 16)
      ball(hand, glove, x, 0.008, 0.036, width * 1.13, 0.015, 0.022, 14)
      if (!knit)
        ball(hand, 0xe3aa87, tip, -0.005, len + 0.019, 0.008, 0.004, 0.01, 12).rotation.x = 0.74
    }
    pipe(hand, glove, 0.016, [
      [-side * 0.028, 0, -0.036],
      [-side * 0.048, 0.006, -0.006],
      [-side * 0.048, 0.018, 0.022],
      [-side * 0.044, 0.021, 0.047],
    ])
    ball(hand, glove, -side * 0.044, 0.021, 0.047, 0.016, 0.016, 0.021, 16)
    if (knit) {
      for (let j = 0; j < 20; j++) {
        const a = (2 * Math.PI * j) / 20
        cyl(
          hand,
          glove,
          0.054 * Math.cos(a),
          0.048 * Math.sin(a),
          -0.069,
          0.008,
          0.064,
        ).rotation.x = Math.PI / 2
      }
      for (const z of [-0.082, -0.073])
        cyl(hand, ivory, 0, 0, z, 0.06, 0.004, 0, 0.06, 28).rotation.x = Math.PI / 2
      for (const s of [-1, 1])
        for (let j = 0; j < 5; j++) {
          const x = (j - 2) * 0.012
          pipe(hand, ivory, 0.0016, [
            [x - 0.005, s * 0.031, -0.018],
            [x, s * 0.034, -0.01],
            [x + 0.005, s * 0.031, -0.018],
          ])
        }
    }
  }
  if (id !== 4)
    cyl(hand, ivory, 0, 0, -0.074, glove === leather ? 0.081 : 0.059, 0.052).rotation.x =
      Math.PI / 2
  parent.add(bake(hand))
  hand.name = side < 0 ? 'left glove' : 'right glove'
  if (id >= 4)
    for (const mesh of hand.children) {
      const geo = mesh.geometry,
        base = geo.attributes.position,
        curled = base.clone()
      for (let k = 0; k < base.count; k++) {
        const y = base.getY(k),
          z = base.getZ(k)
        const bend = 0.89 * smooth(z, 0.034, 0.114)
        curled.setY(k, y * Math.cos(bend) - (z - 0.049) * Math.sin(bend))
        curled.setZ(k, 0.049 + (z - 0.049) * Math.cos(bend) + y * Math.sin(bend))
      }
      geo.morphAttributes.position = [curled]
      mesh.updateMorphTargets()
    }
  const verticalGrip = new T.Quaternion()
  const joint = new V(),
    direction = new V(),
    bend = new V()
  function link(m, a, b) {
    m.position.lerpVectors(a, b, 0.5)
    m.scale.y = a.distanceTo(b) + 0.028
    m.quaternion.setFromUnitVectors(vertical, direction.subVectors(a, b).normalize())
  }
  return (shoulder, wrist, side, brace = 0, curl = 0) => {
    // Solve the elbow from the shoulder and mitten targets. Bias the bend
    // down and out to keep sleeves clear of the parcel and window.
    direction.subVectors(wrist, shoulder)
    const length = direction.length()
    direction.normalize()
    bend.set(side * 0.59, -1, -0.28)
    bend.addScaledVector(direction, -bend.dot(direction)).normalize()
    joint
      .lerpVectors(shoulder, wrist, 0.495)
      .addScaledVector(bend, Math.sqrt(Math.max(0.003, 0.358 ** 2 - length ** 2 * 0.25)))
    elbow.position.copy(joint)
    link(links[0], shoulder, joint)
    link(links[1], joint, wrist)
    cuff.position.lerpVectors(joint, wrist, 0.715)
    cuff.quaternion.copy(links[1].quaternion)
    hand.position.copy(wrist)
    hand.quaternion.setFromUnitVectors(forward, direction.subVectors(wrist, joint).normalize())
    if (id >= 4) for (const mesh of hand.children) mesh.morphTargetInfluences[0] = curl
    if (brace) hand.quaternion.slerp(verticalGrip, brace)
  }
}

function character(id) {
  const root = new T.Group(),
    head = portrait(id),
    body = clothing(id)
  root.add(body, head)
  const arms = sides.map((s) =>
    arm(root, people[id].coat, id === 4 ? 0x87243a : id > 4 ? people[id].skin : leather, s, id),
  )
  const shoulder = new V(),
    hand = new V(),
    inv = new T.Quaternion(),
    offset = new V()
  function reach(point, t) {
    inv.copy(root.quaternion).invert()
    arms.forEach((aim, i) => {
      const s = sides[i]
      shoulder.set(0.213 * s, id ? -0.386 : -0.324, 0)
      hand.set(0.226 * s, id ? -1 : -0.461, id ? 0.092 : 0.272)
      offset.copy(point).sub(root.position).applyQuaternion(inv)
      offset.x += s * 0.201
      offset.y += id ? -0.125 : -0.065
      offset.z -= id ? 0.092 : 0.119
      hand.lerp(offset, t)
      aim(shoulder, hand, s)
    })
  }
  function grip(side, target, brace, curl) {
    shoulder.set(0.213 * side, -0.386, 0)
    arms[side > 0 ? 1 : 0](shoulder, target, side, brace, curl)
  }
  return { root, head, reach, grip, legs: body.legs, expression: head.expression }
}

function coffeeTable(station, texture) {
  const iris = character(4),
    g = iris.root
  station.add(g)
  g.position.set(6.136, 2.508, 5.311)
  g.rotation.y = -Math.PI / 2
  iris.legs.forEach((leg) => (leg.rotation.x = -1.24))
  const chair = new T.Group()
  box(chair, timber, 0, -0.515, -0.252, 0.59, 1.086, 0.072, 0, 0.034)
  box(chair, timber, 0, -0.903, 0, 0.631, 0.086, 0.622)
  for (const x of [-0.26, 0.26])
    for (const z of [-0.21, 0.21]) cyl(chair, timber, x, -1.23, z, 0.038, 0.61)
  g.add(bake(chair))
  const gift = parcel({ wrap: 0x175659, ribbon: brass }, 4)
  station.add(gift)
  gift.position.set(5.57, 2.095, 5.19)
  g.name = 'Iris'
  const frame = keepsake(texture)
  frame.name = 'Picture frame'
  station.add(frame)
  frame.rotation.order = 'YXZ'
  gift.rotation.y = Math.PI / 2
  const serve = china(g)
  const wrist = new V()
  const rest = new V(),
    grasp = new V()
  return (time, { sip, inside, down, unwrap, delight, finale, stop }) => {
    g.visible = !!finale || (stop === 0 && inside > 0)
    if (!g.visible) {
      frame.visible = false
      return
    }
    if (finale) down = unwrap = delight = 1
    const lift = smooth(unwrap, 0.54, 0.79),
      slide = smooth(unwrap, 0.12, 0.92)
    frame.visible = lift > 0
    const place = smooth(delight, 0.06, 0.87),
      extend = smooth(unwrap, 0.685, 0.99)
    const stand = smooth(delight, 0.02, 0.78)
    frame.position.set(
      5.57 - 0.29 * extend,
      2.163 + 0.128 * lift - 0.199 * place,
      5.19 + 0.051 * extend - 0.038 * Math.sin(place * Math.PI),
    )
    frame.rotation.set(-Math.PI * 0.5 * (1 - stand), -Math.PI / 2, 0)
    gift.reveal(unwrap)
    iris.head.position.x = 0.035 * Math.sin(lift * Math.PI * 0.65) * (1 - place)
    iris.head.rotation.set(
      0.19 - 0.243 * sip + 0.25 * down - 0.217 * delight + 0.052 * Math.sin(Math.PI * delight),
      -0.26 * (1 - sip) + 0.51 * down * (1 - unwrap) + 0.151 * delight,
      -0.044 + 0.117 * delight,
    )
    const recognition = smooth(delight, 0.06, 0.91)
    iris.expression(
      time,
      0.085 * (1 - sip) + 0.915 * recognition,
      sip + 0.14 * Math.sin(Math.PI * recognition),
    )
    const cup = serve(time, sip, down)
    for (const s of sides) {
      wrist.set(s > 0 ? 0.131 : -0.105, -0.027, -0.008).add(cup)
      const reach = smooth(down, s > 0 ? 0.97 : 0.5, 1)
      rest.set(s * 0.235, -0.49, 0.33)
      grasp.set(-0.121 + s * 0.197, -0.38, 0.49)
      if (s < 0) {
        grasp.x -= 0.206 * slide
        grasp.y += 0.176 * Math.sin(Math.PI * unwrap) - 0.112 * slide
        grasp.lerp(rest, smooth(unwrap, 0.69, 0.97))
      } else {
        // In Iris’s coordinates the long edge always runs along X.
        // Keep the palm outside the rail while the frame rotates about that axis.
        const edge = frame.position.z - g.position.z + 0.265
        const release = smooth(delight, 0.91, 1)
        grasp.set(
          edge,
          frame.position.y - g.position.y - 0.035,
          g.position.x - frame.position.x - 0.059,
        )
        grasp.lerp(rest, release)
      }
      wrist.lerp(rest, Math.sin(reach * Math.PI) * 0.52).lerp(grasp, reach)
      wrist.y += 0.094 * Math.sin(reach * Math.PI)
      const brace = s > 0 ? smooth(unwrap, 0.18, 0.51) * (1 - smooth(delight, 0.91, 1)) : 0
      iris.grip(s, wrist, brace, 0.71 * (1 - reach) + 0.32 * brace)
    }
  }
}
// The two small parcels travel together on the locomotive. Each child then
// takes one, keeping its position continuous through the change of hands.
function family(station, grandpa) {
  const gift = new T.Group()
  const kids = sides.map((side, j) => {
    const child = character(5 + j),
      size = j ? 0.735 : 0.688
    const box = parcel({ wrap: j ? 0x214986 : 0x931c2e, ribbon: j ? brass : ivory }, j ? 5 : 2)
    child.root.name = j ? 'Nell' : 'Finn'
    box.name = child.root.name + ' parcel'
    box.scale.setScalar(0.566)
    gift.add(box)
    child.root.scale.setScalar(size)
    child.head.scale.multiplyScalar(1.098)
    station.add(child.root)
    return { child, box, size, side }
  })
  const wrist = new V(),
    dest = new V(),
    location = new V(),
    inv = new T.Quaternion(),
    home = new V()
  function animate(schedule, time) {
    const { stop, walk, share, open } = schedule
    const active = stop === 1
    inv.copy(gift.quaternion).invert()
    kids.forEach(({ child, box, size, side }, j) => {
      child.root.visible = active && schedule.door > 0
      const approach = active ? smooth(walk, 0.94, 1) * 0.34 + smooth(share, 0, 0.36) * 0.66 : 0
      const take = active ? smooth(share, 0.025 + j * 0.13, 0.91 + j * 0.08) : 0
      const lid = active ? smooth(open, j * 0.14, 0.83 + j * 0.17) : 0
      const happy = smooth(open, j ? 0.69 : 0.58, j ? 0.995 : 0.91)
      const turn = smooth(take, 0.46, 1)
      const step = Math.sin(approach * Math.PI * 4) * Math.sin(approach * Math.PI)
      const lean = Math.sin(Math.PI * take)
      const yaw = -Math.PI / 2 - side * (0.831 - 0.66 * turn)
      child.root.rotation.y = yaw
      child.root.position.set(
        5.77 + 0.24 * (1 - approach) + 0.11 * lean,
        0.984 + size * 1.715 + 0.033 * step * step + 0.006 * Math.sin(time * 2 + j) + 0.015 * happy,
        3.64 + side * (0.503 + (side < 0 ? 0.45 : 0.176) * (1 - approach) - 0.022 * lean),
      )
      child.legs.forEach((leg, k) => (leg.rotation.x = step * 0.44 * sides[k]))
      child.head.rotation.set(
        -0.34 + 0.67 * take - 0.346 * smooth(happy, 0.12, 0.98) + 0.054 * Math.sin(happy * 6.28),
        side * (0.23 - 0.155 * happy),
        side * (0.042 + 0.098 * happy),
      )
      child.expression(time, 0.035 + 0.965 * happy, 0.16 * Math.sin(happy * Math.PI))
      box.position.set(-side * 0.132, 0, 0)
      box.rotation.y = 0
      box.reveal(lid)
      if (!active || !walk) return
      dest
        .set(0, -0.483, 0.476)
        .applyQuaternion(child.root.quaternion)
        .multiplyScalar(size)
        .add(child.root.position)
      location.copy(box.position).applyQuaternion(gift.quaternion).add(gift.position)
      const pass = smooth(take, 0, 0.54),
        draw = smooth(take, 0.49, 1)
      home.set(5.505, 1.882 + j * 0.04, 3.64 + side * 0.219)
      location.lerp(home, pass).lerp(dest, draw)
      box.position.copy(location).sub(gift.position).applyQuaternion(inv)
      box.rotation.y = -0.18 * side * turn
      const hold = smooth(take, 0.08, 0.492)
      for (const s of sides) {
        wrist
          .copy(location)
          .sub(child.root.position)
          .applyAxisAngle(vertical, -yaw)
          .divideScalar(size)
        wrist.x += s * 0.171
        wrist.y -= 0.088
        wrist.z -= 0.074
        if (s === -1) {
          wrist.x -= 0.108 * lid
          wrist.y += 0.113 * Math.sin(Math.PI * lid)
        }
        wrist.lerp(dest.set(s * 0.239, -0.97, 0.115), 1 - hold)
        child.grip(s, wrist, 0, hold * (0.42 + 0.26 * lid))
      }
      if (share > 0) {
        wrist
          .copy(location)
          .sub(grandpa.root.position)
          .applyAxisAngle(vertical, -grandpa.root.rotation.y)
        wrist.y -= 0.091
        wrist.z -= 0.063
        wrist.x += side * 0.045
        wrist.lerp(dest.set(0.26 * side, -0.93, 0.186), smooth(take, 0.57, 0.89))
        grandpa.grip(side, wrist)
      }
    })
  }
  return { gift, animate }
}

function platform() {
  const g = new T.Group()
  for (let j = 0; j < 12; j++) box(g, timber, 2.4, 0.943, 1.57 + j * 0.163, 2.94, 0.085, 0.157)
  for (const x of [1.12, 3.69]) {
    for (const z of [1.68, 3.22]) box(g, timber, x, 0.488, z, 0.164, 0.902, 0.153)
    box(g, iron, x, 0.821, 2.451, 0.124, 0.17, 1.96)
  }
  for (const z of [1.51, 3.416]) {
    box(g, leather, 2.4, 0.839, z, 2.96, 0.233, 0.091)
    box(g, snow, 2.4, 0.99, z, 2.988, 0.065, 0.132, 0, 0.022)
  }
  for (let k = 0; k < 3; k++)
    box(g, timber, 4.024 + k * 0.245, 0.78 - k * 0.17, 2.51, 0.252, 0.098, 1.53)
  return bake(g)
}
export function recipientPosition(out, step, phase) {
  const move = smooth(step, 0.08, 0.95)
  return out.set(
    2.464 + 3.74 * move - 0.06 * Math.sin(phase * Math.PI),
    2.698,
    2.156 + 0.51 * smooth(step, 0, 0.24) + 0.97 * smooth(move, 0.36, 1),
  )
}
export function giftStops(scene, train, texture) {
  const conductor = character(0)
  train.add(conductor.root)
  const sites = deliveries.map((t, i) => {
    const station = new T.Group(),
      local = character(i + 1)
    const familyScene = i === 1 ? family(station, local) : null
    const gift = familyScene?.gift ?? parcel(people[i + 1], i + 1)
    station.rotation.y = pose(station.position, trainX(t))
    station.add(platform(), local.root)
    scene.add(station)
    train.add(gift)
    local.root.position.set(2.464, 2.698, 2.156)
    return { station, local, gift, familyScene, home: cottage(station, i) }
  })
  const iris = coffeeTable(sites[0].station, texture)
  const wrist = new V()
  const lamp = new T.PointLight(0xffba78, 0, 6)
  scene.add(lamp)
  const point = new V(),
    start = new V(1.653, 2.292, 1.597),
    contact = new V(1.894, 2.345, 1.706),
    held = new V()
  return (schedule, travel, time) => {
    const { stop, phase, weight, walk, door, inside, open, joy, coffee, finale } = schedule
    iris(time, schedule)
    const lift = smooth(phase, 0.07, 0.485),
      take = smooth(phase, 0.55, 0.94)
    const lean = weight * (0.32 + 0.68 * lift) * (1 - take),
      nod = Math.sin(Math.PI * take)
    conductor.root.position.set(1.34 + 0.054 * lean, 2.758 - 0.042 * lean, 1.052 + 0.118 * lean)
    conductor.root.rotation.y = -0.24 + weight * 0.863
    conductor.head.rotation.set(
      0.035 + 0.137 * Math.sin(Math.PI * lift) + 0.125 * nod,
      -0.43 + weight * 0.27 + 0.104 * lift,
      -0.064 * lean,
    )
    conductor.expression(time, lean * 0.71 + 0.19 * nod)
    point.lerpVectors(start, contact, lift)
    point.y += 0.028 * Math.sin(lift * Math.PI)
    conductor.reach(
      point,
      stop === -1 ? 0 : smooth(weight, 0, 0.045) * (1 - smooth(phase, 0.53, 0.66)),
    )
    lamp.intensity = 0
    sites.forEach(({ station, local, gift, familyScene, home }, i) => {
      const active = stop === i,
        after = travel > deliveries[i] + 0.001
      const returning = i === 0 && finale > 0
      station.visible =
        returning ||
        (!finale &&
          (active || inside < 1) &&
          station.position.distanceToSquared(train.position) < 56 ** 2)
      if (!station.visible) {
        gift.visible = false
        return
      }
      const receive = active ? take : after ? 1 : 0
      const step = active ? walk : after ? 1 : 0
      const sidestep = i === 0 && active ? Math.sin(schedule.down * Math.PI) : 0
      const stride =
        Math.sin(smooth(step, 0.08, 0.95) * Math.PI * 7) * Math.sin(step * Math.PI) +
        0.21 * sidestep
      const turn = smooth(step, 0, 0.24),
        arrive = smooth(step, 0.74, 1)
      const yaw = -2.24 + 0.98 * receive + 2.55 * turn + (i === 1 ? 3.422 : 3.03) * arrive
      const bob = 0.047 * stride ** 2 + 0.005 * Math.sin(time * 2 + i)
      recipientPosition(local.root.position, step, active ? phase : 0)
      local.root.position.y += bob
      if (i === 0) local.root.position.z -= 0.365 * (active ? schedule.down : after ? 1 : 0)
      local.root.rotation.set(0, yaw, 0.028 * stride, 'YXZ')
      local.head.rotation.set(
        0.028 +
          0.235 * (active ? Math.sin(phase * Math.PI) ** 2 : 0) +
          0.145 * receive -
          0.117 * arrive,
        0.82 * (1 - receive) +
          0.18 * receive +
          0.27 * Math.sin(step * Math.PI * 2) -
          0.145 * arrive,
        0.063 * receive - 0.05 * stride,
      )
      const reveal = active ? open : after ? 1 : 0
      const smile = active ? joy : after ? 1 : 0
      local.head.rotation.x += arrive * (0.42 - 0.35 * smile)
      local.head.rotation.y += arrive * (0.32 - 0.19 * smile)
      local.head.rotation.z -= 0.105 * smile
      local.expression(time, 0.25 * receive + 0.75 * smile)
      if (familyScene) {
        local.head.rotation.x += 0.26 * arrive * smile
        local.head.rotation.y += arrive * (-0.14 + 0.37 * Math.sin(schedule.share * 5))
      } else gift.reveal(reveal)
      local.legs.forEach((leg, j) => (leg.rotation.x = sides[j] * stride * 0.42))
      home(active ? door : 0, active || returning)
      if (returning) {
        lamp.position
          .set(4.91, 2.77, 4.92)
          .applyQuaternion(station.quaternion)
          .add(station.position)
        lamp.intensity = 4.82
      }
      if (active) {
        lamp.position
          .set(
            1.56 + 3.43 * inside - 0.08 * coffee - (i === 1 ? 0.49 * inside : 0),
            3.04 - 0.27 * coffee - (i === 1 ? 0.49 * inside : 0),
            3.22 + 1.21 * inside + 0.49 * coffee - (i === 1 ? 0.41 * inside : 0),
          )
          .applyQuaternion(station.quaternion)
          .add(station.position)
        lamp.intensity =
          weight * (2.06 + 4.18 * inside - 1.42 * coffee - (i === 1 ? 1.77 * inside : 0))
      }
      held
        .set(0.462 * Math.sin(yaw), -0.454 + 0.024 * stride - 0.096 * reveal, 0.462 * Math.cos(yaw))
        .add(local.root.position)
      const delivered = active ? phase > 0.67 : after
      if (delivered && gift.parent !== station) station.add(gift)
      if (!delivered && gift.parent !== train) train.add(gift)
      gift.visible = delivered || (active && weight > 0.045)
      gift.position.copy(active ? point : held).lerp(held, receive)
      gift.position.y += 0.065 * Math.sin(receive * Math.PI)
      gift.rotation.y = T.MathUtils.lerp(0.74, yaw + Math.PI, receive)
      local.reach(gift.position, active ? smooth(phase, 0.197, 0.495) : receive)
      if (familyScene) familyScene.animate(schedule, time)
      else if (reveal > 0) {
        // Left hand lifts the lid, right hand supports the box throughout.
        const slide = smooth(reveal, 0.12, 0.92)
        wrist.set(
          -0.201 - 0.166 * slide,
          -0.55 + 0.132 * Math.sin(Math.PI * reveal) - 0.04 * slide,
          0.378 - 0.07 * slide,
        )
        wrist.y -= 0.005 * reveal
        wrist.y = T.MathUtils.lerp(-0.579, wrist.y, smooth(reveal, 0, 0.14))
        local.grip(-1, wrist)
      }
    })
  }
}
