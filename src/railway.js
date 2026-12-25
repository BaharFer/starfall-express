import { MathUtils, Vector3 } from 'three'

// Integrate heading by distance, so one metre of wheel travel always advances
// one metre along the railway, including through the reversing bends.
const step = 0.04,
  origin = 3300
const pathX = new Float64Array(5001),
  pathZ = new Float64Array(5001)
export function yaw(s) {
  const tangent = 0.61 * Math.sin((s + 2) / 9.3) + 0.115 * Math.sin((s - 4) / 5.2)
  if (s <= -0.7) return tangent
  // The tail of the train enters from the wooded return curve.
  return MathUtils.lerp(
    tangent,
    0.15 * Math.sin((s + 1.4) / 2.94) - 0.018 * s,
    MathUtils.smootherstep(s, -0.7, 3.8),
  )
}
for (const direction of [-1, 1]) {
  for (let i = origin + direction; i >= 0 && i < pathX.length; i += direction) {
    const a = yaw((i - origin - direction * 0.5) * step)
    pathX[i] = pathX[i - direction] + direction * step * Math.cos(a)
    pathZ[i] = pathZ[i - direction] - direction * step * Math.sin(a)
  }
}
export function rail(out, s, y = 0, z = 0) {
  const k = s / step + origin,
    i = Math.floor(k),
    a = yaw(s)
  return out.set(
    MathUtils.lerp(pathX[i], pathX[i + 1], k - i) + z * Math.sin(a),
    y,
    MathUtils.lerp(pathZ[i], pathZ[i + 1], k - i) + z * Math.cos(a),
  )
}
// Farther out, keep the terrain from folding back across itself on tight bends.
export function landscape(out, s, y, z) {
  const edge = MathUtils.clamp(z, -5, 5)
  rail(out, s, y, edge)
  out.z += z - edge
  return out
}
const v = new Vector3()
export function bend(geo) {
  const p = geo.attributes.position,
    n = geo.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i),
      a = yaw(s)
    landscape(v, s, p.getY(i), p.getZ(i))
    p.setXYZ(i, v.x, v.y, v.z)
    const nx = n.getX(i),
      nz = n.getZ(i)
    n.setXYZ(i, nx * Math.cos(a) + nz * Math.sin(a), n.getY(i), nz * Math.cos(a) - nx * Math.sin(a))
  }
  geo.computeBoundingSphere()
}
const front = new Vector3(),
  back = new Vector3()
// Fit each rigid vehicle to the chord between its front and rear axles.
export function pose(out, s) {
  rail(front, s - 1.95)
  rail(back, s + 1.95)
  out.copy(front).lerp(back, 0.5)
  return Math.atan2(front.z - back.z, back.x - front.x)
}
export const centers = [0, 5.8, 11.5]
export const spacing = [0, 6.51, 12.81]
export function placeCar(car, s, i) {
  car.rotation.y = pose(car.position, s + spacing[i])
  car.translateX(-centers[i])
}
