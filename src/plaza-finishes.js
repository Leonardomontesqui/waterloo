import { Vector3 } from "three";
import { finishCourt } from "./court-finishes";
import { finishWest } from "./west-finishes";
import { finishPho } from "./pho-finishes";
// Surface details specific to the Plaza. The repeating printed patterns use
// the actual shop axes. Derivative filtering keeps grout and laminates from
// crawling across the screen on a phone.
export function localFinish(mat, body, [origin, turn] = row) {
  mat.customProgramCacheKey = () => body;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.plazaOrigin = { value: origin };
    shader.uniforms.plazaTurn = { value: turn };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform vec3 plazaOrigin;\nuniform mat2 plazaTurn;\nvoid main() {",
      )
      .replace(
        "#include <map_fragment>",
        `
   #include <map_fragment>
   vec3 plazaPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   plazaPos-=plazaOrigin;
   plazaPos.xz=plazaTurn*plazaPos.xz;
   ${body}
  `,
      );
  };
}
const diamond = `
  vec2 p=plazaPos.xz/.616;
  vec2 f=fract(p)-.5;
  float dist=abs(f.x)+abs(f.y);
  float w=max(.0005,length(fwidth(p)));
  float ornament=1.-smoothstep(.228-w,.228+w,dist);
  float chrome=1.-smoothstep(.07-w,.07+w,dist);
  vec2 grout=abs(fract(p*12.+.5)-.5);
  float joint=1.-smoothstep(.018,.057+w*6.,min(grout.x,grout.y));
  vec3 blue=mix(vec3(.048,.146,.252),vec3(.77,.52,.224),chrome);
  diffuseColor.rgb=mix(vec3(.679,.43,.183),blue,ornament*(1.-smoothstep(.18,.57,w)));
  diffuseColor.rgb*=1.-joint*.29*(1.-smoothstep(.009,.042,w));
`;
const mosaic = `
  // Rhombus tiles on the hot counter form three faces of a cube.
  vec2 p=(plazaPos.xy-vec2(18.77,.067))/.096;
  vec2 grid=vec2(1.73205,3.);
  vec2 a=mod(p,grid)-.5*grid;
  vec2 b=mod(p-.5*grid,grid)-.5*grid;
  vec2 f=dot(a,a)<dot(b,b)?a:b;
  float f1=dot(abs(f),vec2(.5,.866025));
  float d=.866025-max(f1,abs(f.x));
  float gap=abs(f.y-.57735*abs(f.x));
  float seam=min(d,min(gap,f.y<0.?abs(f.x):.99));
  float ink=f.y>.57735*abs(f.x)?1.447:(f.x<0.?.68:1.055);
  float aa=max(.018,length(fwidth(p)));
  float dots=fract(sin(dot(floor(p*37.),vec2(.37,.728)))*673.112);
  vec3 cubes=vec3(.493,.404,.333)*ink*(.78+.38*dots);
  diffuseColor.rgb=mix(vec3(.491,.392,.316),mix(vec3(.098,.077,.052),cubes,smoothstep(.008,.037+aa*.44,seam)),1.-smoothstep(.32,1.2,aa));
`;
const stripes = `
 vec2 p=plazaPos.xz*21.2;
 float k=fract(p.x)*2.-1.;
 float grain=sin(5.*p.x+sin(p.y*.161)*.106)*.053;
 float family=.82+.31*sin(floor(p.x)*1.158)+grain+.31*step(.377,k);
 float gap=smoothstep(.951,1.,abs(k));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.272,.154)*(family-.43*gap),1.-smoothstep(.36,1.,fwidth(p.x)));
`;
const shingle = `
  vec3 n=abs(normalize(cross(dFdx(plazaPos),dFdy(plazaPos))));
  vec2 p=vec2(n.z>n.x?plazaPos.x:plazaPos.z,plazaPos.y*3.15)/vec2(.354,.166);
  p.x+=.5*mod(floor(p.y),2.);
  vec2 a=fract(p);
  float shade=fract(sin(dot(floor(p),vec2(37.27,28.44)))*178.4);
  float w=length(fwidth(p));
  float edge=max(1.-smoothstep(.029,.068+w*.6,a.y),.74*(1.-smoothstep(.01,.031+w*.37,a.x)));
  float tile=1.+(.426*shade-.199-.54*edge)*(1.-smoothstep(.38,1.1,w));
  float speck=fract(sin(dot(floor(p*vec2(23.,12.)),vec2(9.4831,3.114)))*5375.057);
  diffuseColor.rgb=vec3(.104,.068,.049)*tile*(.96+.067*sin(2.47*p.x+2.15*p.y)+.531*(speck-.5)*(1.-smoothstep(.074,.33,w)));
`;
// Each block's origin and shop axes. They are uniforms, so one finish
// compiles once for every block that uses it.
const frame = (x, y, z, c, s) => [new Vector3(x, y, z), [c, s, -s, c]];
const court = frame(0, 0, 0, 1, 0);
const west = frame(441.77, 0, 159.18, -0.40832985, 0.912834);
const row = frame(421, 3.554, 61.37, 0.99955, 0.0299955);
const restaurant = frame(398.74, 3.302, 71.28, 0.700284, 0.713864);
export function finishPlaza(o, name, textures, code) {
  const finish = (m, detail) =>
    localFinish(
      m,
      detail,
      code === "Court"
        ? court
        : code === "PH"
          ? restaurant
          : code === "West"
            ? west
            : row,
    );
  if (code === "PH") finishPho(o, name, finish, textures);
  if (code === "West" || code === "Court") finishWest(o, name, finish);
  if (code === "Court") finishCourt(o, name, finish);

  if (name === "Plaza storefront") {
    o.material = textures.atrium.clone();
    o.material.color.set(0x453e33);
    const solid = code === "West" || code === "Court";
    o.material.opacity = solid ? 0.308 : 0.49;
    // West and Court have solid, closed glass panes. Render just the near face
    // from either direction so tint is applied once per crossing.
    if (solid) o.material.side = 0;
    o.material.roughness = 0.116;
    o.material.envMapIntensity = 0.931;
    o.material.depthWrite = false;
  }
  if (name === "Amber sconces") o.material.emissive.set(0xffdb8e);
  // Horizontal laps are visible from the car park and fade into the
  // colour of the fascia at a grazing angle. The exposed edges and
  // corner flashings keep their own profiles in the mesh.
  if (name === "Arcade siding")
    finish(
      o.material,
      `
      float band=plazaPos.y/.137;
      float fw=max(fwidth(band),.001);
      float bead=abs(fract(band+.5)-.5);
      float lip=1.-smoothstep(.015-fw*.5,.052+fw*.5,bead);
      float relief=.127*(fract(band)-.5)-.321*lip;
      diffuseColor.rgb*=1.+relief*(1.-smoothstep(.18,.94,fw));
    `,
    );
  if (name === "Heather brown shingles") finish(o.material, shingle);
  if (name === "Blue café mosaic") finish(o.material, diamond);
  if (name === "Sand mosaic") finish(o.material, mosaic);
  if (name === "Striped laminate") finish(o.material, stripes);
  if (name === "Honey stone cladding") {
    finish(
      o.material,
      `
   vec2 p=plazaPos.zy/vec2(.234,.057);
   p.x+=mod(floor(p.y),4.)*.367;
   vec2 gap=abs(fract(p+.5)-.5);
   float shade=fract(sin(dot(floor(p),vec2(21.07,42.67)))*1854.82);
   float grain=fract(sin(dot(floor(p*vec2(44.,12.)),vec2(.719,.63)))*117.31);
   float seam=max(1.-smoothstep(.012,.028+fwidth(p.x),gap.x),1.-smoothstep(.026,.079+fwidth(p.y),gap.y));
   diffuseColor.rgb*=1.+(.73*shade-.33-.22*seam+.295*(grain-.5))*(1.-smoothstep(.23,1.35,fwidth(p.y)));
  `,
    );
  }
  if (name === "Pale fieldstone") {
    o.material = textures.marble.clone();
    o.material.normalScale.setScalar(0.118);
    finish(
      o.material,
      `diffuseColor.rgb=diffuseColor.rgb*.174+vec3(.638,.491,.349);`,
    );
  }
  if (name === "Shelburne cedar") o.material.color.set(0x4f453d);
  if (name === "Champagne siding") o.material.color.set(0xa08d7c);
  if (name === "Maple stain") o.material.color.set(0x554a42);
  if (name === "Café millwork") o.material.color.set(0x75634c);
  if (
    ["Snow grey tile", "Charcoal ceramic", "Ristorante grey"].includes(name)
  ) {
    finish(
      o.material,
      `
    vec2 p=plazaPos.xz/.419;
    vec2 e=abs(fract(p+.5)-.5);
    vec2 w=fwidth(p);
    vec2 s=(1.-smoothstep(vec2(.001),w+.007,e))*(1.-smoothstep(vec2(.023),vec2(.13),w));
    float k=sin(dot(floor(p),vec2(13.7,17.22)));
    float alt=mod(floor(p.x)+floor(p.y),4.);
    diffuseColor.rgb*=1.+.053*k-.254*max(s.x,s.y);
    ${name === "Ristorante grey" ? "diffuseColor.rgb*=mix(vec3(.846,1.031,1.),vec3(1.07,.711,.587),step(2.9,alt));" : ""}
  `,
    );
  }
}
