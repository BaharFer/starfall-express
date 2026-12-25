import { recipientPosition } from '../src/deliveries.js'
import assert from 'node:assert/strict'
import { Vector3, Group, PerspectiveCamera } from 'three'
import { length, timetable, trainX, positionCamera, deliveries, stops } from '../src/route.js'
import { pose, placeCar, rail, spacing, centers } from '../src/railway.js'
import { story } from '../src/story.js'

assert.equal(stops.length, story.length)
const cars = centers.map(() => new Group())
const camera = new PerspectiveCamera(42, 1.77, 0.1, 95)
const up = new Vector3(0, 1, 0)
const recipients = deliveries.map((t) => {
  const p = new Vector3(),
    a = pose(p, trainX(t))
  return { p, a }
})
let clearance = Infinity,
  axleError = 0,
  headroom = Infinity,
  previous = 0
for (let n = 0; n <= 4000; n++) {
  const schedule = timetable((n * length) / 4000)
  const s = trainX(schedule.travel)
  assert(s <= previous + 0.000001)
  previous = s
  if (schedule.phase > 0 && schedule.phase < 1)
    assert(
      Math.abs(s - trainX(deliveries[schedule.stop])) < 1e-5,
      'Train must be stationary during a handoff',
    )
  cars.forEach((car, i) => {
    placeCar(car, s, i)
    for (const d of [-2, 2]) {
      const pin = car.localToWorld(new Vector3(centers[i] + d, 0, 0))
      axleError = Math.max(axleError, pin.distanceTo(rail(new Vector3(), s + spacing[i] + d)))
    }
  })
  for (let i = 0; i < 2; i++) {
    for (const side of [-1, 1]) {
      const front = cars[i + 1].localToWorld(new Vector3(centers[i + 1] - 2.785, 0, side * 1.19))
      const end = centers[i] + (i === 0 ? 3.025 : 2.785)
      clearance = Math.min(clearance, cars[i].worldToLocal(front).x - end)
    }
  }
  for (const [w, h] of [
    [1366, 768],
    [390, 844],
    [800, 740],
  ]) {
    global.innerWidth = w
    global.innerHeight = h
    positionCamera(camera, schedule, s, w / h, 0)
    recipients.forEach(({ p, a }, i) => {
      const here = schedule.stop === i
      const walk = here ? schedule.walk : Number(schedule.travel > deliveries[i])
      const v = recipientPosition(new Vector3(), walk, here ? schedule.phase : 0)
      if (i === 0) v.z -= 0.365 * (here ? schedule.down : walk)
      v.applyAxisAngle(up, a).add(p)
      headroom = Math.min(headroom, camera.position.distanceTo(v))
    })
  }
}
console.log({ clearance, axleError, headroom })
assert(clearance > 0.05 && axleError < 0.02 && headroom > 2)
