import * as T from 'three'
import { ball, cyl, part, pipe, bake, brass } from './model.js'

const glaze = new T.MeshStandardMaterial({ color: 0xf9e8ca, roughness: 0.21 })
const brew = new T.MeshStandardMaterial({ color: 0x30160b, roughness: 0.16 })
export function china(parent) {
  const mug = new T.Group()
  const profile = [
    [0, -0.088],
    [0.049, -0.088],
    [0.053, -0.085],
    [0.056, -0.08],
    [0.066, -0.074],
    [0.077, -0.055],
    [0.086, -0.023],
    [0.089, 0.055],
    [0.092, 0.078],
    [0.09, 0.081],
    [0.087, 0.08],
    [0.084, 0.059],
    [0.079, 0.02],
    [0, 0.02],
  ]
  part(
    mug,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      64,
    ),
    glaze,
    0,
    0,
    0,
  )
  cyl(mug, brass, 0, 0.076, 0, 0.092, 0.003, 0, 0.092, 64)
  cyl(mug, brass, 0, -0.081, 0, 0.057, 0.003, 0, 0.057, 48)
  pipe(mug, glaze, 0.011, [
    [0.084, 0.047, 0],
    [0.137, 0.052, 0],
    [0.148, 0.019, 0],
    [0.123, -0.026, 0],
    [0.076, -0.049, 0],
  ])
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6
    for (const s of [-1, 1]) {
      const v = a + 0.095 * s
      const leaf = ball(
        mug,
        0x1c493a,
        0.088 * Math.sin(v),
        0.018,
        0.088 * Math.cos(v),
        0.005,
        0.014,
        0.002,
        10,
      )
      leaf.rotation.set(0, v, -s * 0.59, 'YXZ')
    }
    ball(mug, 0x94201d, 0.089 * Math.sin(a), 0.007, 0.089 * Math.cos(a), 0.005)
  }
  bake(mug)
  const liquid = new T.Group()
  cyl(liquid, brew, 0, 0, 0, 0.086, 0.004, 0, 0.086, 64)
  for (let j = 0; j < 86; j++) {
    const a = (6.28 * j) / 86,
      r = 0.079 + 0.003 * Math.sin(1.7 * j)
    ball(
      liquid,
      0xb5743e,
      r * Math.sin(a),
      0.002,
      r * Math.cos(a),
      0.0024 + 0.0017 * Math.cos(j),
      0.001,
      0.002,
    )
  }
  bake(liquid)
  liquid.position.y = 0.054
  mug.add(liquid)
  parent.add(mug)
  // Thin translucent volumes taper and dissipate as the air rises.
  const vapor = new T.Group()
  const uniforms = { clock: { value: 0 }, opacity: { value: 1 } }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `uniform float clock;
  varying float fade;
  void main(){
   float t=uv.y;
   float a=clock*1.65-t*8.;
   vec3 p=position;
   p.x+=.028*sin(a)*t+.016*sin(1.84*a)*t;
   p.z+=.021*cos(a*1.2)*t;
   fade=(1.-t)*smoothstep(0.,.16,t)*(.64+.36*sin(a*2.));
   fade*=pow(abs(dot(normalize(normalMatrix*normal),vec3(0.,0.,1.))),1.8);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
    fragmentShader: `uniform float opacity;varying float fade;
   void main(){gl_FragColor=vec4(1.,.88,.75,fade*opacity);}`,
  })
  for (let i = 0; i < 5; i++) {
    const wisp = part(
      vapor,
      new T.CylinderGeometry(0.036, 0.009, 0.29, 12, 28, true),
      material,
      0.014 * (i - 2),
      0.145,
      0,
    )
    wisp.rotation.y = i * 1.62
    wisp.scale.y = 0.86 + 0.14 * Math.sin(i)
  }
  parent.add(vapor)
  return (time, sip, down) => {
    mug.position.set(
      0.065 * (1 - sip) + 0.264 * down,
      -0.383 + 0.202 * sip - 0.093 * down,
      0.449 - 0.172 * sip + 0.037 * down,
    )
    mug.rotation.x = -0.261 * sip
    liquid.rotation.x = -mug.rotation.x
    vapor.position.copy(mug.position)
    vapor.position.y += 0.066
    uniforms.clock.value = time
    uniforms.opacity.value = 0.205 - 0.125 * sip
    return mug.position
  }
}
