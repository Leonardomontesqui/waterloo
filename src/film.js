import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const vertexShader = `
varying vec2 st;
void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
`;
const viewSpace = `
uniform highp sampler2D depth;
uniform mat4 invProj;
uniform vec2 pixel;
// Rebuild the point at the centre of the pixel that holds the depth.
vec3 viewPoint(ivec2 at) {
 at=clamp(at,ivec2(0),textureSize(depth,0)-1);
 float z=texelFetch(depth,at,0).r;
 vec2 uv=(vec2(at)+.5)*pixel;
 // Clip control maps reversed depth directly into zero to one.
 #ifndef USE_REVERSED_DEPTH_BUFFER
  z=z*2.-1.;
 #endif
 vec4 p=invProj*vec4(uv*2.-1.,z,1.);
 return p.xyz/p.w;
}`;
// Contact shade at half resolution, with its distance beside it. Each block
// of four pixels turns the same spiral by a quarter, and the final pass
// averages the four, so no noise is left and no history is needed.
const contact = `
varying vec2 st;
${viewSpace}
vec3 slope(vec3 p,ivec2 at,ivec2 d){
 vec3 a=viewPoint(at+d)-p,b=p-viewPoint(at-d);
 return abs(a.z)<abs(b.z)?a:b;
}
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy)*2;
 vec3 pos=viewPoint(at);
 gl_FragColor=vec4(1.,pos.z,0.,1.);
 if(pos.z<-130.)return;
 vec3 n=cross(slope(pos,at,ivec2(1,0)),slope(pos,at,ivec2(0,1)));
 n*=inversesqrt(max(dot(n,n),1.e-20));
 float radius=clamp(-pos.z*.06,.3,2.6);
 float reach=radius/(-pos.z*invProj[1][1]*2.*pixel.y);
 vec2 cell=mod(floor(gl_FragCoord.xy),2.);
 float seed=(cell.x+2.*cell.y)*1.5708+.4;
 vec2 delta=vec2(cos(seed),sin(seed));
 float occ=0.;
 for(int i=0;i<12;i++){
  float t=(float(i)+.8)/12.;
  vec3 q=viewPoint(at+ivec2(round(reach*delta*t*t)))-pos;
  float dist=length(q);
  occ+=max(dot(n,q)/(dist+.001)-.085,0.)*(1.-smoothstep(.03,radius,dist));
  delta=mat2(-.73737,.67549,-.67549,-.73737)*delta;
 }
 gl_FragColor.r=1.-min(.72,occ*.27)*smoothstep(-130.,-6.,pos.z);
}`;
const finish = `
varying vec2 st;
uniform sampler2D image,shade;
${viewSpace}
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float steps(float z,ivec2 d){
 ivec2 at=ivec2(gl_FragCoord.xy);
 return min(abs(viewPoint(at+d).z-z),abs(viewPoint(at-d).z-z));
}
float contactShade(float z){
 ivec2 last=textureSize(shade,0)-1,at=ivec2(gl_FragCoord.xy-1.)/2;
 // Ground seen at a low angle changes distance fast from row to row.
 float range=-z*.02+3.*(steps(z,ivec2(1,0))+steps(z,ivec2(0,1)));
 float sum=0.,total=0.;
 for(int i=0;i<4;i++){
  vec2 s=texelFetch(shade,clamp(at+ivec2(i&1,i>>1),ivec2(0),last),0).rg;
  float w=max(1.e-3,1.-abs(s.g-z)/range);
  sum+=s.r*w;
  total+=w;
 }
 return sum/total;
}
uniform sampler2D glow;
uniform float bloom,time;
vec3 sharpen(vec3 c){
 vec3 n=texture2D(image,st+vec2(0.,pixel.y)).rgb,s=texture2D(image,st-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(image,st+vec2(pixel.x,0.)).rgb,w=texture2D(image,st-vec2(pixel.x,0.)).rgb;
 vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));
 return clamp(c+(c-(n+s+e+w)*.25)*.42,lo,hi);
}
void main(){
 float z=viewPoint(ivec2(gl_FragCoord.xy)).z;
 vec3 rgb=sharpen(texture2D(image,st).rgb);
 if(z>-130.)rgb*=contactShade(z);
 rgb+=texture2D(glow,st).rgb*bloom;
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
 float grain=rand(gl_FragCoord.xy+fract(time*vec2(.6123,.3719))*487.)-.5;
 gl_FragColor.rgb=clamp(gl_FragColor.rgb+grain*(.012+.02*(1.-l)),0.,1.);
}`;
const down = `
varying vec2 st;
uniform sampler2D src;
uniform vec2 texel;
vec3 tap(float x,float y){return texture2D(src,st+vec2(x,y)*texel).rgb;}
#ifdef FIRST
vec3 karis(vec3 a,vec3 b,vec3 c,vec3 d){
 vec4 w=1./(1.+vec4(dot(a,vec3(.2126,.7152,.0722)),dot(b,vec3(.2126,.7152,.0722)),dot(c,vec3(.2126,.7152,.0722)),dot(d,vec3(.2126,.7152,.0722))));
 return (a*w.x+b*w.y+c*w.z+d*w.w)/(w.x+w.y+w.z+w.w);
}
#endif
void main(){
 vec3 a=tap(-2.,2.),b=tap(0.,2.),c=tap(2.,2.),d=tap(-2.,0.),e=tap(0.,0.),f=tap(2.,0.);
 vec3 g=tap(-2.,-2.),h=tap(0.,-2.),i=tap(2.,-2.),j=tap(-1.,1.),k=tap(1.,1.),l=tap(-1.,-1.),m=tap(1.,-1.);
 #ifdef FIRST
 vec3 o=karis(j,k,l,m)*.5+karis(a,b,d,e)*.125+karis(b,c,e,f)*.125+karis(d,e,g,h)*.125+karis(e,f,h,i)*.125;
 #else
 vec3 o=e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125;
 #endif
 gl_FragColor=vec4(min(o,vec3(48.)),1.);
}`;
const up = `
varying vec2 st;
uniform sampler2D src;
uniform vec2 texel;
void main(){
 vec2 t=texel*1.25;
 vec3 o=texture2D(src,st).rgb*4.;
 o+=(texture2D(src,st+vec2(t.x,0.)).rgb+texture2D(src,st-vec2(t.x,0.)).rgb+texture2D(src,st+vec2(0.,t.y)).rgb+texture2D(src,st-vec2(0.,t.y)).rgb)*2.;
 o+=texture2D(src,st+t).rgb+texture2D(src,st-t).rgb+texture2D(src,st+vec2(t.x,-t.y)).rgb+texture2D(src,st+vec2(-t.x,t.y)).rgb;
 gl_FragColor=vec4(o/16.,1.);
}`;
export function installGrade() {
  const C = T.ShaderChunk;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
 vec3 c=AgXToneMapping(color);
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=max(mix(vec3(l),c,1.24),0.);
 c*=mix(vec3(.94,.99,1.06),vec3(1.05,1.,.92),smoothstep(0.,.55,l));
 vec3 e=sqrt(c);
 e=mix(e,e*e*(3.-2.*e),.66);
 return pow(e*e,vec3(1.07));
}`,
  );
}
export function film(renderer, camera, mobile) {
  function withPrecompile(render, target) {
    if (renderer.extensions.has("KHR_parallel_shader_compile")) {
      render.prepare = (group, scene) => {
        const previous = renderer.getRenderTarget();
        if (target) renderer.setRenderTarget(target);
        try {
          return renderer.compileAsync(group, camera, scene);
        } finally {
          if (target) renderer.setRenderTarget(previous);
        }
      };
    }
    return render;
  }
  if (mobile || !renderer.extensions.has("EXT_color_buffer_float"))
    return withPrecompile((scene) => renderer.render(scene, camera));
  const hdr = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 2,
    depthTexture: new T.DepthTexture(
      1,
      1,
      renderer.capabilities.reversedDepthBuffer
        ? T.FloatType
        : T.UnsignedIntType,
    ),
  });
  const pixel = new T.Vector2(),
    size = new T.Vector2();
  const shade = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    format: T.RGFormat,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthBuffer: false,
  });
  const occlusion = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: contact,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        pixel: { value: pixel },
        depth: { value: hdr.depthTexture },
        invProj: { value: camera.projectionMatrixInverse },
      },
    }),
  );
  const composite = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: finish,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        pixel: { value: pixel },
        image: { value: hdr.texture },
        shade: { value: shade.texture },
        depth: { value: hdr.depthTexture },
        invProj: { value: camera.projectionMatrixInverse },
      },
    }),
  );
  const chain = Array.from(
    { length: 6 },
    () =>
      new T.WebGLRenderTarget(1, 1, {
        type: T.HalfFloatType,
        depthBuffer: false,
      }),
  );
  const pass = (fragmentShader, defines = {}, blending = T.NoBlending) =>
    new FullScreenQuad(
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        defines,
        blending,
        depthWrite: false,
        depthTest: false,
        uniforms: { src: { value: null }, texel: { value: new T.Vector2() } },
      }),
    );
  const first = pass(down, { FIRST: "" }),
    shrink = pass(down),
    grow = pass(up, {}, T.AdditiveBlending);
  const uniforms = composite.material.uniforms;
  uniforms.glow = { value: chain[0].texture };
  uniforms.bloom = { value: 0.055 };
  uniforms.time = { value: 0 };
  function draw(quad, source, target) {
    quad.material.uniforms.src.value = source.texture;
    quad.material.uniforms.texel.value.set(1 / source.width, 1 / source.height);
    renderer.setRenderTarget(target);
    quad.render(renderer);
  }
  renderer.info.autoReset = false;
  return withPrecompile((scene) => {
    renderer.info.reset();
    renderer.getDrawingBufferSize(size);
    if (size.x !== hdr.width || size.y !== hdr.height) {
      hdr.setSize(size.x, size.y);
      pixel.set(1 / size.x, 1 / size.y);
      shade.setSize(Math.ceil(size.x / 2), Math.ceil(size.y / 2));
      chain.forEach((target, i) =>
        target.setSize(
          Math.max(1, size.x >> (i + 1)),
          Math.max(1, size.y >> (i + 1)),
        ),
      );
    }
    renderer.setRenderTarget(hdr);
    renderer.render(scene, camera);
    draw(first, hdr, chain[0]);
    for (let i = 1; i < chain.length; i++) draw(shrink, chain[i - 1], chain[i]);
    for (let i = chain.length - 1; i > 0; i--) draw(grow, chain[i], chain[i - 1]);
    renderer.setRenderTarget(shade);
    occlusion.render(renderer);
    uniforms.time.value = (performance.now() / 1000) % 1000;
    renderer.setRenderTarget(null);
    composite.render(renderer);
  }, hdr);
}
