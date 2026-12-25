import * as T from 'three'

// Move the cheek pads, smile lines and chin on the original skin mesh.
export function cheekMotion(geometry) {
  const p = geometry.attributes.position
  const lifted = geometry.clone()
  const bell = (a, b) => Math.exp(-a * a - b * b)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (z < 0.065) continue
    const side = Math.sign(x),
      u = Math.abs(x)
    const pad = bell((u - 0.094) / 0.045, (y + 0.055) / 0.033)
    const corner = bell((u - 0.056) / 0.024, (y + 0.101) / 0.025)
    const crease = bell((u - 0.055 + 0.54 * (y + 0.086)) / 0.008, (y + 0.085) / 0.027)
    const chin = bell(u / 0.081, (y + 0.17) / 0.041)
    lifted.attributes.position.setXYZ(
      i,
      x + side * (0.004 * pad + 0.006 * corner),
      y + 0.009 * pad + 0.012 * corner - 0.005 * chin,
      z + 0.008 * pad - 0.003 * crease - 0.002 * corner,
    )
  }
  lifted.computeVertexNormals()
  // Soften the local shading across the nose and cheek folds.
  for (const mesh of [geometry, lifted]) {
    const n = mesh.attributes.normal,
      q = mesh.attributes.position
    const normal = new T.Vector3(),
      base = new T.Vector3()
    for (let i = 0; i < q.count; i++) {
      base.fromBufferAttribute(q, i)
      if (base.z < 0.06) continue
      const blend = 0.31 + 0.24 * bell(base.x / 0.113, (base.y + 0.083) / 0.072)
      base.y *= 0.63
      normal.fromBufferAttribute(n, i).lerp(base.normalize(), blend).normalize()
      n.setXYZ(i, normal.x, normal.y, normal.z)
    }
  }
  geometry.morphAttributes.position = [lifted.attributes.position]
  geometry.morphAttributes.normal = [lifted.attributes.normal]
}

// Upper and lower lids slide over a stationary eye. The lash line follows
// the moving edge, retaining a narrow curved seam on a full blink.
export function eyelids(eye, skin, hair, side) {
  const layers = [skin, skin, hair].map((color) => {
    const geo = new T.PlaneGeometry(1, 1, 24, 5)
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide }),
    )
    eye.add(mesh)
    return geo
  })
  let previous = ''
  return (blink, joy) => {
    const state = Math.round(blink * 512) + Math.round(joy * 512) * 1024
    if (previous === state) return
    previous = state
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1,
        f = 1 - u * u
      const x = 0.035 * u,
        tilt = 0.002 * side * u
      const seam = (-0.002 + 0.004 * joy) * f + tilt
      const top = lerp(0.015 * f + tilt, seam, blink)
      const bottom = lerp((-0.013 + 0.004 * joy) * f + tilt, seam, blink)
      for (let j = 0; j < 3; j++)
        for (let row = 0; row <= 5; row++) {
          const t = row / 5
          const y =
            j === 0
              ? lerp(0.026 * f + tilt, top, t)
              : j === 1
                ? lerp(bottom, -0.024 * f + tilt, t)
                : top - 0.0027 * t * f
          const z =
            0.001 +
            0.025 * Math.sqrt(Math.max(0, 1 - u * u - (y / 0.026) ** 2)) +
            (j === 2 ? 0.0012 : 0)
          layers[j].attributes.position.setXYZ(row * 25 + i, x, y, z)
        }
    }
    for (const geo of layers) {
      geo.attributes.position.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
}
const lerp = T.MathUtils.lerp
