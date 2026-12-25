import * as T from 'three'

// Rising lobes share one draw call. A radial fade softens the mesh edges.
export function steam(train) {
  const cloud = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 }, coast: { value: 0 } },
      vertexShader: `
   uniform float clock,coast;
   varying vec3 local;
   varying float density;
   varying float shade;
   void main(){
    float i=float(gl_InstanceID);
    float t=fract(i/43.+clock*.207);
    float spin=i*7.37+t*3.;
    vec3 center=vec3(-2.12+7.*t*t,3.8+2.52*t,-1.6*t);
    center+=vec3(sin(spin),cos(spin),cos(i*2.7))*(.075+.49*t);
    vec3 p=position;
    float billow=sin(p.x*7.+spin)*sin(p.y*6.-spin)*cos(p.z*8.);
    p*=1.+.117*billow;
    vec4 view=modelViewMatrix*vec4(center+p*(.235+t*.95),1.);
    local=position+vec3(i*.31,clock*.25,0.);
    shade=.48+.35*position.y+.09*billow+t*.19;
    float edge=max(dot(normalize(normalMatrix*normal),normalize(-view.xyz)),0.);
    density=.52*(1.-coast*smoothstep(.03,.51,t)*.98)*(1.-.56*coast)*smoothstep(0.,.07,t)*(1.-smoothstep(.42,1.,t))*smoothstep(.02,.85,edge);
    gl_Position=projectionMatrix*view;
   }`,
      fragmentShader: `
   varying vec3 local;
   varying float density;
   varying float shade;
   void main(){
    float noise=sin(local.x*21.)*cos(local.y*23.)*sin(local.z*17.);
    vec3 color=mix(vec3(.85,.46,.255),vec3(.29,.40,.65),shade);
    gl_FragColor=vec4(color*(.73+.33*shade+.07*noise),density*(.84+.16*noise));
    #include <colorspace_fragment>
   }`,
    }),
    43,
  )
  cloud.boundingSphere = new T.Sphere(new T.Vector3(1, 5, 0), 6)
  train.add(cloud)
  return (t, coast) => {
    cloud.material.uniforms.clock.value = t
    cloud.material.uniforms.coast.value = coast
  }
}
