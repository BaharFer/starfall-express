import * as T from 'three'

// A repeating volume of flakes in world coordinates. Recenter only at its
// outer faces, where the particles have already faded to zero.
export function snowfall(scene, map, random) {
  const count = 10500
  const volume = new T.BufferGeometry()
  const positions = Float32Array.from({ length: count * 3 }, () => random() - 0.5)
  volume.setAttribute('position', new T.BufferAttribute(positions, 3))
  const uniforms = {
    clock: { value: 0 },
    opacity: { value: 1 },
    flake: { value: map },
    scale: { value: 1 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float clock,scale,opacity;
      varying float density;
      void main(){
        float id=float(gl_VertexID);
        float size=fract(id*.618);
        vec3 span=vec3(54.,34.,54.);
        vec3 p=position*span;
        p.y-=clock*(.48+.85*size);
        p.x+=.22*clock+.31*sin(.82*clock+id);
        p.z+=.18*sin(clock*.65+id*3.);
        vec3 offset=mod(p-cameraPosition+span*.5,span)-span*.5;
        vec4 v=viewMatrix*vec4(cameraPosition+offset,1.);
        gl_Position=projectionMatrix*v;
        float range=length(offset);
        density=opacity*(.28+size*.6)*smoothstep(.64,2.4,range)*(1.-smoothstep(10.,16.8,range));
        gl_PointSize=clamp(scale*(.025+size*.058)/max(.6,-v.z),1.,22.);
      }`,
    fragmentShader: `
      uniform sampler2D flake;
      varying float density;
      void main(){
        gl_FragColor=vec4(.83,.9,1.,texture2D(flake,gl_PointCoord).a*density);
        #include <colorspace_fragment>
      }`,
  })
  const particles = new T.Points(volume, material)
  particles.frustumCulled = false
  scene.add(particles)
  return (time, opacity, height) => {
    uniforms.clock.value = time
    uniforms.opacity.value = opacity
    uniforms.scale.value = height
    particles.visible = opacity > 0.001
  }
}
