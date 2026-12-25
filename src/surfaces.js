import * as T from 'three'

// Tileable grain across multiple scales. The seed is independent of scenery.
let seed = 938
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const table = Float32Array.from({ length: 65536 }, rand)
function noise(x, y, n) {
  const a = x * n,
    b = y * n,
    i = Math.floor(a),
    j = Math.floor(b)
  const u = (a - i) ** 2 * (3 - 2 * (a - i)),
    v = (b - j) ** 2 * (3 - 2 * (b - j))
  const x1 = i & (n - 1),
    x2 = (i + 1) & (n - 1),
    y1 = (j & (n - 1)) * 256,
    y2 = ((j + 1) & (n - 1)) * 256
  return (
    (table[y1 + x1] * (1 - u) + table[y1 + x2] * u) * (1 - v) +
    (table[y2 + x1] * (1 - u) + table[y2 + x2] * u) * v
  )
}
function map(data, size) {
  const t = new T.DataTexture(data, size, size, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
const maps = {}
export function surface(kind) {
  if (maps[kind]) return maps[kind]
  const size = kind === 'powder' ? 512 : 256
  const pixels = new Uint8ClampedArray(size * size * 4),
    relief = new Uint8ClampedArray(pixels.length)
  for (let i = 0; i < pixels.length; i += 4) {
    const u = ((i / 4) % size) / size,
      v = Math.floor(i / 4 / size) / size
    const patina =
      0.4 * noise(u, v, 4) +
      0.29 * noise(u, v, 8) +
      0.18 * noise(u, v, 32) +
      0.13 * noise(u, v, 128)
    const grit = rand(),
      pits = noise(u, v, 128)
    let a = 0,
      b = 0
    if (kind === 'wool') {
      const yarn = Math.sin(u * 201.062 + 1.84 * Math.sin(v * 150.796)) ** 2
      a = 146 + 47 * patina + 27 * yarn + 64 * grit
      b = 35 + 78 * yarn + 117 * grit
    } else if (kind === 'cedar') {
      const t = v + 0.079 * noise(u, v, 4) + 0.012 * noise(u, v, 16)
      const veins = Math.abs(Math.sin(t * 157.08)) ** 7
      a = 120 + 114 * patina + 32 * grit - 74 * veins
      b = 60 + 105 * patina + 50 * grit - 48 * veins
    } else if (kind === 'powder') {
      a = 173 + 68 * patina + 47 * grit + Math.max(0, grit - 0.94) * 620
      b = 60 + 86 * patina + 86 * grit + 38 * pits
    } else {
      const tarnish = Math.max(0, 0.41 - patina) * 390
      const scratch = rand() > 0.976 ? 45 : 0
      a = 144 + 123 * patina + 34 * grit - tarnish - scratch
      b = 74 + 86 * pits + 56 * grit + tarnish - scratch
    }
    pixels[i] = a
    pixels[i + 1] = a
    pixels[i + 2] = a
    pixels[i + 3] = 255
    relief[i] = b
    relief[i + 1] = b + 52
    relief[i + 2] = b
    relief[i + 3] = 255
  }
  return (maps[kind] = {
    map: map(new Uint8Array(pixels.buffer), size),
    bumpMap: map(new Uint8Array(relief.buffer), size),
  })
}
