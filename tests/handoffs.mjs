import assert from 'node:assert/strict'
import * as T from 'three'
import { giftStops } from '../src/deliveries.js'
import { timetable, stops } from '../src/route.js'
const train = new T.Group(),
  scene = new T.Scene()
const draw = giftStops(scene, train, new T.Texture())
const iris = scene.getObjectByName('Iris'),
  frame = scene.getObjectByName('Picture frame')
const corner = new T.Vector3(),
  transform = new T.Matrix4(),
  bounds = new T.Box3(new T.Vector3(-0.197, -0.147, -0.015), new T.Vector3(0.197, 0.147, 0.033))
let min = Infinity,
  at,
  count = 0
for (let n = 0; n < 460; n++) {
  const t = stops[4] + n * 0.008,
    s = timetable(t)
  draw(s, s.travel, 0)
  if (!frame.visible) continue
  count++
  frame.updateWorldMatrix(true, false)
  for (const hand of [iris.getObjectByName('left glove'), iris.getObjectByName('right glove')]) {
    hand.updateWorldMatrix(true, false)
    transform.copy(frame.matrixWorld).invert().multiply(hand.matrixWorld)
    for (const mesh of hand.children) {
      const points = mesh.geometry.attributes.position
      for (let j = 0; j < points.count; j++) {
        const d = bounds.distanceToPoint(mesh.getVertexPosition(j, corner).applyMatrix4(transform))
        if (d < min) {
          min = d
          at = t
        }
      }
    }
  }
}
console.log({ min, at, count })
assert(count > 100 && min > 0)
const envelope = new T.Box3(new T.Vector3(-0.224, -0.15, -0.21), new T.Vector3(0.224, 0.25, 0.21))
for (const name of ['Finn', 'Nell']) {
  const child = scene.getObjectByName(name)
  const parcel = scene.getObjectByName(name + ' parcel') || train.getObjectByName(name + ' parcel')
  let clearance = Infinity,
    distance
  for (let j = 0; j <= 320; j++) {
    const t = stops[10] - 1.79 + 0.01 * j
    const s = timetable(t)
    draw(s, s.travel, 0)
    if (!child.visible) continue
    const center = parcel.worldToLocal(child.getWorldPosition(new T.Vector3()))
    const gap = envelope.distanceToPoint(center) * parcel.scale.x - 0.235 * child.scale.x
    if (gap < clearance) {
      clearance = gap
      distance = t
    }
  }
  console.log({ name, clearance, distance })
  assert(clearance > 0 && Number.isFinite(clearance))
}
