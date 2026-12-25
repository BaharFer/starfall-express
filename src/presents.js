import { MeshBasicMaterial, Group, MathUtils } from 'three'
import { box, ball, cyl, pipe, ring, bake, red, brass, pine } from './model.js'
const paper = 0xffebc9

function surprise(id) {
  const g = new Group()
  if (id === 1) {
    for (const s of [-1, 1]) {
      const page = new Group()
      page.rotation.y = -s * 0.32
      g.add(page)
      box(page, paper, s * 0.089, 0.096, 0, 0.178, 0.192, 0.008)
      for (let j = 0; j < 4; j++)
        box(page, brass, s * 0.092, 0.045 + j * 0.027, 0.006, 0.098 - 0.012 * j, 0.005, 0.012)
      ball(page, red, s * 0.09, 0.158, 0.008, 0.014, 0.014, 0.006)
    }
    for (let k = 0; k < 4; k++) {
      cyl(g, pine, 0, 0.078 + k * 0.05, 0.091, 0.092 - k * 0.016, 0.116, 0, 0.004, 12)
      for (const s of [-1, 1])
        ball(
          g,
          k % 2 ? red : brass,
          s * (0.054 - 0.011 * k),
          0.044 + k * 0.051,
          0.148 - 0.009 * k,
          0.011,
        )
    }
    for (const a of [0, Math.PI / 4]) box(g, brass, 0, 0.288, 0.091, 0.041, 0.041, 0.009, a)
  } else if (id === 5) {
    // Carved wooden rocking horse.
    ball(g, 0xb87743, 0, 0.127, 0, 0.118, 0.053, 0.054, 16)
    ball(g, 0xb87743, 0.086, 0.173, 0, 0.044, 0.087, 0.04, 16).rotation.z = 0.28
    ball(g, 0xb87743, 0.117, 0.229, 0, 0.062, 0.032, 0.036, 16)
    cyl(g, 0x492c23, 0.08, 0.268, 0, 0.016, 0.045, 0, 0.002)
    for (const s of [-1, 1]) {
      ball(g, 0x271614, 0.109, 0.238, s * 0.031, 0.007)
      for (const k of [-1, 1])
        box(g, 0x793919, k * 0.078, 0.077, s * 0.03, 0.027, 0.107, 0.026, k * 0.21)
      pipe(g, brass, 0.012, [
        [-0.156, 0.05, s * 0.031],
        [0, 0.016, s * 0.031],
        [0.156, 0.05, s * 0.031],
      ])
    }
    box(g, red, -0.023, 0.179, 0, 0.105, 0.023, 0.102, 0, 0.011)
    pipe(g, 0x492c23, 0.018, [
      [-0.1, 0.145, 0],
      [-0.14, 0.135, 0],
      [-0.168, 0.078, 0],
    ])
  } else if (id === 2) {
    for (const s of [-1, 1]) {
      const mitten = new Group()
      g.add(mitten)
      mitten.position.x = s * 0.079
      mitten.rotation.z = s * 0.103
      ball(mitten, 0x931c2e, 0, 0.127, 0, 0.067, 0.111, 0.044, 24)
      ball(mitten, 0x931c2e, s * 0.061, 0.104, 0.018, 0.027, 0.059, 0.03, 16).rotation.z = -s * 0.43
      cyl(mitten, paper, 0, 0.033, 0, 0.064, 0.061)
      for (let k = -3; k <= 3; k++)
        box(
          mitten,
          red,
          0.015 * k,
          0.034,
          0.064 - 0.003 * k * k,
          0.006,
          0.02,
          0.006,
          k % 2 ? 0.54 : -0.54,
        )
      for (let k = 0; k < 3; k++)
        box(mitten, paper, 0, 0.14, 0.044, 0.072, 0.006, 0.004, (k * Math.PI) / 3)
    }
  } else {
    cyl(g, brass, 0, 0.094, 0, 0.114, 0.151, 0, 0.069, 40)
    ball(g, brass, 0, 0.16, 0, 0.071, 0.061, 0.071, 24)
    cyl(g, brass, 0, 0.023, 0, 0.13, 0.026, 0, 0.123, 40)
    ring(g, brass, 0, 0.236, 0, 0.031, 0.009)
    for (const s of [-1, 1]) ring(g, red, s * 0.043, 0.207, 0.026, 0.031, 0.01).scale.x = 1.48
  }
  return bake(g)
}

export function parcel({ wrap, ribbon }, id) {
  const g = new Group(),
    lid = new Group(),
    item = id === 4 ? new Group() : surprise(id)
  box(g, wrap, 0, -0.139, 0, 0.424, 0.018, 0.375)
  for (const s of [-1, 1]) {
    box(g, wrap, 0, -0.018, s * 0.18, 0.424, 0.244, 0.017)
    box(g, wrap, s * 0.204, -0.018, 0, 0.016, 0.244, 0.357)
    box(g, ribbon, 0, -0.018, s * 0.19, 0.054, 0.244, 0.006)
    box(g, ribbon, s * 0.214, -0.018, 0, 0.006, 0.244, 0.048)
    const loop = ring(lid, ribbon, 0.067 * s, 0.19, 0, 0.055, 0.012)
    loop.scale.set(1.37, 0.64, 1)
    loop.rotation.z = 0.36 * s
  }
  box(g, paper, 0, 0.024, 0, 0.395, 0.035, 0.337)
  box(lid, wrap, 0, 0.114, 0, 0.447, 0.084, 0.393, 0, 0.011)
  box(lid, ribbon, 0, 0.117, 0, 0.054, 0.088, 0.403)
  box(lid, ribbon, 0, 0.117, 0, 0.453, 0.088, 0.048)
  ball(lid, ribbon, 0, 0.182, 0, 0.031)
  box(lid, paper, 0.087, 0.089, 0.21, 0.088, 0.112, 0.008, 0.28)
  bake(g)
  g.add(bake(lid), item)
  g.reveal = (t) => {
    const slide = MathUtils.smootherstep(t, 0.12, 0.92)
    lid.position.set(0.428 * slide, 0.132 * Math.sin(Math.PI * t) - 0.117 * slide, 0.079 * slide)
    lid.rotation.z = 1.14 * slide
    if (id === 4) {
      lid.position.set(0.447 * slide, 0.176 * Math.sin(Math.PI * t) - 0.22 * slide, 0)
      lid.rotation.z = -0.12 * Math.sin(Math.PI * t)
    }
    item.visible = t > 0.48
    item.scale.y = 0.035 + 0.965 * MathUtils.smootherstep(t, 0.48, 1)
    item.position.y = 0.041
    item.rotation.y = Math.PI
  }
  g.reveal(0)
  return g
}

// A small, bevelled walnut frame with brass fillets and an ivory mount.
export function keepsake(texture) {
  const g = new Group()
  box(g, 0x492c23, 0, 0, 0, 0.393, 0.293, 0.029, 0, 0.01)
  box(g, paper, 0, 0, 0.016, 0.358, 0.258, 0.007)
  for (const s of [-1, 1]) {
    box(g, brass, 0, s * 0.128, 0.023, 0.37, 0.009, 0.009)
    box(g, brass, s * 0.18, 0, 0.023, 0.009, 0.264, 0.009)
    for (const t of [-1, 1]) ball(g, brass, s * 0.18, t * 0.128, 0.028, 0.009)
  }
  box(g, new MeshBasicMaterial({ map: texture, fog: false }), 0, 0, 0.022, 0.315, 0.21, 0.004)
  return bake(g)
}
