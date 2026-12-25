function smootherstep(value, min, max) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  return t ** 3 * (t * (6 * t - 15) + 10)
}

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
      phase = Math.max(0, Math.min(1, (u - ramp) / (2.1 - 2 * ramp)))
      {
        const ease = smootherstep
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
      weight = smootherstep(Math.min(u, duration - u), -0.43, 0.55)
    }
  })
  const finale = smootherstep(distance, arrival, stops.at(-1))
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
