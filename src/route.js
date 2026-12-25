import { MathUtils, Vector3 } from 'three'
import { pose, centers, spacing } from './railway.js'

// One unit is one viewport of travel. Longer camera moves get more room.
const originals = [0, 1.8, 3.2, 4.6, 5.75, 7.85, 8.85, 10.8, 12.25]
export const deliveries = [2.44, 6.24, 10.06]
const durations = [12.4, 9.3, 7.1]
const delay = (t) => deliveries.reduce((sum, d, i) => sum + (d < t ? durations[i] : 0), 0)
export const stops = [
  ...originals.map((t) => t + delay(t)),
  ...deliveries.flatMap((t, i) =>
    (i === 0 ? [1.05, 4.98, 7.05, 9.92] : i === 1 ? [1.05, 4.52, 6.69] : [1.05, 4.98]).map(
      (u) => t + delay(t) + u,
    ),
  ),
].sort((a, b) => a - b)

export const arrival = stops.at(-1)
stops.push(arrival + 2.2)

// A finite braking ramp on each side of a stationary handoff. No time-based
// triggers, so the exact same object and poses are recovered on reverse scroll.
export function timetable(distance) {
  let travel = Math.min(distance, arrival),
    stop = -1,
    phase = 0,
    weight = 0,
    walk = 0,
    inside = 0,
    door = 0,
    open = 0,
    joy = 0,
    coffee = 0,
    sip = 0,
    down = 0,
    unwrap = 0,
    delight = 0,
    share = 0
  const ramp = 0.27
  function smoothPositive(t) {
    if (t <= -ramp) return 0
    if (t >= ramp) return t
    return (t + ramp) ** 2 / (4 * ramp)
  }
  deliveries.forEach((start, i) => {
    const u = distance - start - delay(start),
      duration = durations[i]
    travel -= smoothPositive(u) - smoothPositive(u - duration)
    if (u > -0.43 && u < duration + 0.43) {
      stop = i
      phase = MathUtils.clamp((u - ramp) / (2.1 - 2 * ramp), 0, 1)
      {
        const ease = MathUtils.smootherstep
        open = ease(u, 3.63, 4.65)
        joy = ease(u, 4.27, 4.99)
        if (i === 1) {
          share = ease(u, 3.72, 5.47)
          open = ease(u, 5.52, 6.64)
          joy = ease(u, 5.97, 6.73)
        }
        if (i === 0) {
          coffee = ease(u, 5.19, 6.53) * (1 - ease(u, 10.25, 11.27))
          down = ease(u, 7.62, 8.34)
          unwrap = ease(u, 8.56, 9.66)
          delight = ease(u, 9.28, 10.03)
          sip = ease(u, 6.32, 7.01) * (1 - ease(u, 7.21, 7.89))
        }
        walk = ease(u, 1.56, 3.66)
        inside = ease(u, 1.94, 3.65) * (1 - ease(u, duration - 1.58, duration - 0.38))
        door = ease(u, 1.25, 2.11) * (1 - ease(u, duration - 0.7, duration - 0.05))
      }
      weight = MathUtils.smootherstep(Math.min(u, duration - u), -0.43, 0.55)
    }
  })
  const finale = MathUtils.smootherstep(distance, arrival, stops.at(-1))
  return {
    travel,
    stop,
    phase,
    weight,
    walk,
    inside,
    door,
    open,
    joy,
    coffee,
    sip,
    down,
    unwrap,
    delight,
    finale,
    share,
  }
}
export function sceneIndex(t) {
  let i = 0
  while (i < originals.length - 2 && t > originals[i + 1]) i++
  return i + (t - originals[i]) / (originals[i + 1] - originals[i])
}
export const length = stops.at(-1)

export function storyPosition(travel) {
  const end = stops.findIndex((value) => value > travel)
  if (end < 0) return stops.length - 1
  if (end === 0) return 0
  return end - 1 + (travel - stops[end - 1]) / (stops[end] - stops[end - 1])
}

// Shape-preserving Hermite curves. The slope at each key is shared by
// both adjoining spans, including when the spacing between keys varies.
function curve(keys, column, logarithmic = false) {
  const values = keys.map((row) => (logarithmic ? Math.log(row[column]) : row[column]))
  const gaps = keys.slice(1).map((row, i) => row[0] - keys[i][0])
  const speeds = gaps.map((gap, i) => (values[i + 1] - values[i]) / gap)
  const slopes = values.map((_, i) => {
    const a = speeds[i - 1],
      b = speeds[i]
    if (!(a * b > 0)) return 0
    const l = 2 * gaps[i] + gaps[i - 1],
      r = gaps[i] + 2 * gaps[i - 1]
    return (l + r) / (l / a + r / b)
  })
  return (travel) => {
    let i = 0
    while (i < gaps.length - 1 && travel > keys[i + 1][0]) i++
    const t = MathUtils.clamp((travel - keys[i][0]) / gaps[i], 0, 1)
    const result =
      MathUtils.lerp(values[i], values[i + 1], t * t * (3 - 2 * t)) +
      gaps[i] * t * (1 - t) * ((1 - t) * slopes[i] - t * slopes[i + 1])
    return logarithmic ? Math.exp(result) : result
  }
}

// The wheels follow rail distance independently of the lens and subject.
export const trainX = curve(
  [
    [0, 0],
    [0.65, -5.9],
    [1.8, -16.5],
    [3.2, -28],
    [4.6, -37.4],
    [5.75, -43.1],
    [7.85, -60.5],
    [8.85, -64.7],
    [10.8, -71],
    [12.25, -72.6],
  ],
  1,
)

// Travel, subject relative to engine (x,y,z), azimuth, range, rise, focus trim.
// Intermediate keys move along the carriages before closing in on details.
const shots = [
  [0, -1.28, 2.1, 0, -0.945, 9.32, 0.74, -1.66],
  [0.52, -0.62, 1.95, 0, -0.66, 10.4, 0.28, -1.15],
  [1.01, 2.24, 2.16, 0.35, -0.47, 9.5, 0.55, -0.6],
  [1.46, 5.28, 2.29, 1.12, -0.28, 5.15, 0.41, -0.14],
  [1.8, 5.8, 2.22, 1.21, -0.17, 3.48, 0.16, -0.12],
  [2.14, 5.62, 2.21, 1.05, -0.07, 5.08, 0.28, -0.17],
  [2.7, 1.39, 2.16, 0.25, 0.32, 11.6, 3.92, -0.4],
  [3.2, -0.5, 1.83, 0, 1.34, 12.6, 10.7, -0.35],
  [3.84, -2.35, 2.36, -0.5, 1.21, 12.9, 9.62, -0.27],
  [4.6, -2.35, 3.14, -2.86, 0.08, 16.4, 8.2, 0.92],
  [5.2, 0.1, 3.84, -3.39, -0.12, 15.2, 6.7, 1.02],
  [5.75, 2.8, 4.21, -4.02, -0.34, 13.92, 5.1, 0.36],
  [6.22, 4.27, 3.19, -1.89, -0.46, 14.68, 4.09, -0.3],
  [6.77, 7.2, 2.27, 0.32, -0.32, 12.1, 1.43, -0.68],
  [7.34, 10.68, 2.25, 0.63, -0.15, 5.49, 0.55, -0.08],
  [7.85, 11.01, 2.35, 0.55, -0.04, 2.16, 0.21, 0],
  [8.28, 11.17, 2.29, 0.5, 0.06, 2.64, 0.29, 0],
  [8.85, 11.47, 2.12, 0.28, 0.19, 4.28, 0.53, -0.18],
  [9.44, 9.21, 2.19, 0.25, 0.14, 10.8, 1.65, -0.42],
  [10, 4.12, 2.84, -0.36, -0.13, 16.3, 5.12, 0.15],
  [10.8, 0.34, 3.4, -1.94, -1.02, 14.8, 12.42, 0.54],
  [11.53, -0.55, 4.12, -1.22, -0.89, 15.6, 4.11, -0.98],
  [12.25, -0.88, 3.08, 0, -1.13, 12.7, 1.41, -2.16],
]
const [along, height, depth, heading, distance, elevation, focusOffset] = [1, 2, 3, 4, 5, 6, 7].map(
  (i) => curve(shots, i, i === 5),
)

const target = new Vector3()
const anchor = new Vector3()
const next = new Vector3()
const up = new Vector3(0, 1, 0)

// Dolly along the actual car bodies. The close-ups use the coordinate system
// of their carriage, while the wider shots blend between successive headings.
export function positionCamera(camera, schedule, x, aspect, drift) {
  const { travel, weight, phase, stop } = schedule
  if (schedule.finale > 0) {
    const f = schedule.finale
    const yaw = pose(anchor, trainX(deliveries[0]))
    const mobile = aspect <= 1
    const radius = 0.269 * Math.pow((mobile ? 2.16 : 1.63) / 0.269, f)
    target
      .set(5.256 + 0.37 * f, 2.092 + 0.198 * f, 5.241 + 0.127 * f)
      .applyAxisAngle(up, yaw)
      .add(anchor)
    camera.position
      .set(-radius, 0.262 * f, -0.055 * f)
      .applyAxisAngle(up, yaw)
      .add(target)
    camera.zoom = MathUtils.lerp(Math.max(1, aspect / 1.49), mobile ? 0.74 : 1, f)
    camera.lookAt(target)
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      mobile ? 0 : -innerWidth * 0.174 * f,
      -innerHeight * (mobile ? 0.16 : 0.024) * f,
      innerWidth,
      innerHeight,
    )
    return { angle: yaw, focus: radius - 0.13 * f }
  }
  const mix = (a, b) => MathUtils.lerp(a, b, weight)
  const mobile = aspect <= 1
  const intro = 1 - MathUtils.smootherstep(travel, 0, 1.8)
  const dx = mix(along(travel), 1.85)
  const dz = mix(depth(travel), 1.65)
  const car = dx <= centers[1] ? 0 : 1
  const blend = MathUtils.smootherstep(dx, centers[car] + 1, centers[car + 1] - 1)
  const a = pose(anchor, x + spacing[car]),
    b = pose(next, x + spacing[car + 1])
  anchor.add(target.set(dx - centers[car], 0, dz).applyAxisAngle(up, a))
  next.add(target.set(dx - centers[car + 1], 0, dz).applyAxisAngle(up, b))
  target.copy(anchor).lerp(next, blend)
  target.y = mix(height(travel), 2.446)
  const angle = MathUtils.lerp(a, b, blend) + mix(heading(travel), -0.95 + 0.24 * phase) + drift
  const radius =
    mix(distance(travel), 3.03) *
    (mobile ? Math.max(1.53, 0.91 / aspect) : Math.max(1, 1.42 / aspect))
  camera.position
    .set(Math.sin(angle) * radius, mix(elevation(travel), 0.49), Math.cos(angle) * radius)
    .add(target)
  // Crane up before the near-side roofs cross the line of sight.
  const ease = MathUtils.smootherstep
  const over = (start, end) => ease(travel, start, end) * (1 - ease(weight, 0, 0.62))
  const climb =
    travel < 2.44
      ? over(1.81, 2.14)
      : travel < 6.24
        ? over(3.21, 4.59)
        : travel < 10.06
          ? over(8.86, 9.58)
          : 0
  camera.position.y += climb * (mobile ? 12 : 9)
  if (travel < 2.44) {
    // Track along the carriage roof while crossing the first cottage.
    const cross = ease(travel, 1.93, 2.18) * (1 - ease(weight, 0.15, 0.57))
    pose(anchor, x)
    camera.position.lerp(
      next
        .set(dx - 1.6, camera.position.y, 2.68)
        .applyAxisAngle(up, a)
        .add(anchor),
      cross,
    )
    target.lerp(next.set(dx, 2.7, 0.1).applyAxisAngle(up, a).add(anchor), cross)
  }
  const { inside, walk } = schedule
  if (inside > 0 || walk > 0) {
    pose(anchor, x)
    // Pass through the open doorway on the same axis as the hall.
    const room = (u, y, z) => next.set(u, y, z).applyAxisAngle(up, a).add(anchor)
    const { open, coffee } = schedule
    const close = (stop === 1 ? 0 : open) * ease(inside, 0.75, 1)
    camera.position.lerp(
      room(3.64 + 0.56 * close, 2.47 + 0.28 * close, 2.82 + 0.31 * close),
      inside,
    )
    camera.position.lerp(
      room(
        4.1 - 0.055 * schedule.down,
        2.51 + 0.154 * schedule.down + 0.264 * schedule.unwrap * (1 - schedule.delight),
        4.98 + 0.11 * schedule.down,
      ),
      coffee,
    )
    const follow = ease(walk, 0, 0.65) * (walk < 0.99 ? 1 : ease(inside, 0, 0.87))
    target.lerp(
      room(2.46 + 3.74 * ease(walk, 0.08, 0.95), 2.37, 2.67 + 0.97 * ease(walk, 0.36, 1)),
      follow,
    )
    target.lerp(room(6.11, 2.39, mobile ? 3.67 : 3.85), inside)
    if (stop === 1) target.lerp(room(5.88, 2.201, mobile ? 3.64 : 3.87), inside)
    target.lerp(room(5.96, 2.301 - 0.134 * schedule.down, mobile ? 5.27 : 5.45), coffee)
  }
  const center = ease(travel, 11.97, 12.25)
  camera.zoom = MathUtils.lerp(
    1 - inside * (mobile ? 0.364 + 0.116 * schedule.open : 0.084),
    (mobile ? Math.max(1.53, 0.91 / aspect) : Math.max(1, 1.42 / aspect)) *
      Math.max(1, aspect / 1.5),
    center,
  )
  if (stop === 1) camera.zoom *= 1 - inside * (mobile ? 0.24 : 0.051)
  camera.lookAt(target)
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    mobile ? 0 : -innerWidth * (0.205 + 0.023 * intro) * (1 - center),
    -innerHeight * (mobile ? 0.16 : 0.024) * (1 - center),
    innerWidth,
    innerHeight,
  )
  return {
    angle,
    focus:
      camera.position.distanceTo(target) +
      mix(focusOffset(travel), 0) -
      0.36 * schedule.coffee * schedule.down,
  }
}
