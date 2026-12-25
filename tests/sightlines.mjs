import * as T from 'three'
import { village } from '../src/village.js'
import { timetable, trainX, positionCamera, stops } from '../src/route.js'
import { pose } from '../src/railway.js'
import assert from 'node:assert/strict'
const scene = new T.Scene()
const { land } = village(scene)
scene.updateMatrixWorld()
const cam = new T.PerspectiveCamera(42, 1, 0.1, 95)
// Only test static objects on the camera side of the platforms.
const objects = []
land.traverse((o) => {
  if (o.isInstancedMesh) {
    for (let i = 0; i < o.count; i++) {
      const mesh = new T.Mesh(o.geometry, o.material)
      o.getMatrixAt(i, mesh.matrixWorld)
      objects.push(mesh)
    }
  } else if (o.isMesh) objects.push(o)
})
const failures = new Map()
for (const i of [2, 9, 14]) {
  for (const fraction of [-0.65, -0.28, 0, 0.28, 0.65]) {
    const sch = timetable(stops[i] + fraction),
      s = trainX(sch.travel)
    const center = new T.Vector3(),
      a = pose(center, s)
    for (const [w, h] of [
      [1366, 768],
      [320, 740],
      [390, 844],
      [375, 667],
      [800, 900],
    ]) {
      global.innerWidth = w
      global.innerHeight = h
      positionCamera(cam, sch, s, w / h, 0)
      for (const [x, y, z] of [
        [1.32, 2.7, 1.14],
        [1.9, 2.39, 1.67],
        [2.43, 2.69, 2.16],
        [2.47, 2.22, 2.43],
      ]) {
        const v = new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(center)
        const r = new T.Raycaster(
          cam.position,
          v.clone().sub(cam.position).normalize(),
          0,
          v.distanceTo(cam.position),
        )
        const hit = r.intersectObjects(objects, false)[0]
        if (!hit) continue
        const location = new T.Vector3()
          .setFromMatrixPosition(hit.object.matrixWorld)
          .toArray()
          .join()
        failures.set(location, { i, fraction, w, x })
      }
    }
  }
}
console.log(failures)
assert.equal(failures.size, 0)
