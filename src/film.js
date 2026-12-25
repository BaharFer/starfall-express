import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Linear high dynamic range scene, quarter-resolution highlight diffusion,
// then a single display transform. No image plates or pre-rendered frames.
export function film(renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return null
  const compact = matchMedia('(pointer:coarse)').matches
  const sceneTarget = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: compact ? 0 : 2,
  })
  sceneTarget.depthTexture = new T.DepthTexture(1, 1)
  const small = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })
  const bright = small(),
    blur = small()
  function pass(uniforms, fragmentShader) {
    return new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader:
          'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: 'varying vec2 coord;\n' + fragmentShader,
      }),
    )
  }
  const pixel = new T.Vector2()
  const spread = pass(
    { image: { value: null }, stepSize: { value: new T.Vector2() }, cut: { value: 0 } },
    `
 uniform sampler2D image;
 uniform vec2 stepSize;
 uniform float cut;
 vec3 sampleLight(vec2 v){
  vec3 c=texture2D(image,v).rgb;
  float peak=max(c.r,max(c.b,c.g));
  return min(c,vec3(8.))*smoothstep(cut,cut+.65,peak+1.-step(.01,cut));
 }
 void main(){
  vec3 col=sampleLight(coord)*.227;
  for(int j=1;j<=4;j++){
   vec2 d=float(j)*stepSize;
   col+=(sampleLight(coord+d)+sampleLight(coord-d))*.227*exp(-.158*float(j*j));
  }
  gl_FragColor=vec4(col,1.);
 }`,
  )
  const focus = { value: 8 }
  const finish = pass(
    {
      focus,
      depth: { value: sceneTarget.depthTexture },
      frame: { value: sceneTarget.texture },
      bloom: { value: blur.texture },
      pixel: { value: pixel },
    },
    `
 uniform sampler2D frame,bloom,depth;
 uniform float focus;
 float viewDepth(vec2 uv){
  return 9.5/(95.-94.9*texture2D(depth,uv).r);
 }
 uniform vec2 pixel;
 void main(){
  vec3 c=texture2D(frame,coord).rgb;
  float z=viewDepth(coord);
  // Thin-lens falloff around the tracked subject. Preserve sharp silhouettes.
  float coc=min(3.6,abs(1.-focus/z)*4.3);
  vec3 sum=c;
  float weight=1.;
  float occlusion=0.;
  float scale=clamp(62./z,2.,14.);
  for(int i=0;i<${compact ? 6 : 10};i++){
   float a=float(i)*2.39996;
   vec2 dir=vec2(cos(a),sin(a))*sqrt((float(i)+1.)/${compact ? '6.' : '10.'});
   vec2 pos=coord+pixel*dir*coc;
   float sampleWeight=smoothstep(-.28,0.,viewDepth(pos)-z);
   sum+=texture2D(frame,pos).rgb*sampleWeight;
   weight+=sampleWeight;
   float delta=z-viewDepth(coord+pixel*dir*scale);
   occlusion+=smoothstep(.026,.12,delta)*(1.-smoothstep(.16,.71,delta));
  }
  c=sum/weight*(1.-occlusion*${compact ? '.096' : '.058'});
  vec3 glow=texture2D(bloom,coord).rgb;
  vec3 wide=vec3(0.);
  for(int i=0;i<8;i++){
   float a=float(i)*.785398;
   wide+=texture2D(bloom,coord+pixel*vec2(cos(a),sin(a))*19.).rgb;
  }
  c+=glow*.28+wide*.016;
  float vignette=dot(coord-.5,coord-.5);
  c*=1.17-.82*vignette;
  // Filmic shoulder preserves the warm fringes of the lamps.
  c=(c*(2.03*c+.16))/(c*(1.93*c+.76)+.19);
  c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.095);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.026;
 }`,
  )
  function resize() {
    renderer.getDrawingBufferSize(pixel)
    sceneTarget.setSize(pixel.x, pixel.y)
    bright.setSize(Math.ceil(pixel.x / 4), Math.ceil(pixel.y / 4))
    blur.setSize(bright.width, bright.height)
    pixel.set(1 / pixel.x, 1 / pixel.y)
  }
  function resolve(distance) {
    focus.value = distance
    const u = spread.material.uniforms
    u.image.value = sceneTarget.texture
    u.stepSize.value.set(pixel.x * 3, 0)
    u.cut.value = 0.84
    renderer.setRenderTarget(bright)
    spread.render(renderer)
    u.image.value = bright.texture
    u.stepSize.value.set(0, pixel.y * 3)
    u.cut.value = 0
    renderer.setRenderTarget(blur)
    spread.render(renderer)
    renderer.setRenderTarget(null)
    finish.render(renderer)
  }
  return { resize, resolve, sceneTarget }
}
