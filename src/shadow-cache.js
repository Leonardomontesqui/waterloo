import { WebGLRenderTarget, DepthTexture, DepthFormat, UnsignedIntType } from "three";

// Most casters never move. Draw those once into a second depth map, then
// start each frame's shadow map from a copy of it and add only what moves.
// The result is the same map, so nothing in the lighting shader changes.
const settle = 20,
  none = [];

export function cacheShadows(renderer, sun, gate) {
  const gl = renderer.getContext(),
    { shadowMap, properties } = renderer,
    { shadow } = sun,
    draw = shadowMap.render;
  const view = new Float64Array(16),
    still = [],
    moving = [],
    parents = [];
  const list = {
    visible: true,
    layers: { test: () => false },
    children: none,
  };
  let saved = null,
    frame = 0,
    edition = 0,
    size = 0,
    valid = false,
    drawn = 0,
    retry = Infinity,
    kept = 0;

  function track(o) {
    const g = o.geometry,
      m = o.material,
      matrices = o.isInstancedMesh ? o.instanceMatrix.version : 0,
      count = o.isInstancedMesh ? o.count : 0,
      points = g.attributes.position?.version ?? 0,
      solid = m.visible !== false;
    let c = o._caster;
    if (c === undefined)
      c = o._caster = {
        world: -1,
        geometry: null,
        material: null,
        matrices: 0,
        count: 0,
        points: 0,
        solid: true,
        since: frame - settle,
        edition: 0,
      };
    if (
      c.world !== o._worldVersion ||
      c.geometry !== g ||
      c.material !== m ||
      c.matrices !== matrices ||
      c.count !== count ||
      c.points !== points ||
      c.solid !== solid
    ) {
      if (c.world !== -1) c.since = frame;
      c.world = o._worldVersion;
      c.geometry = g;
      c.material = m;
      c.matrices = matrices;
      c.count = count;
      c.points = points;
      c.solid = solid;
      c.edition = 0;
    }
    if (
      o.isSkinnedMesh ||
      o.isBatchedMesh ||
      o.morphTargetInfluences ||
      frame - c.since < settle
    ) {
      moving.push(o);
      return;
    }
    still.push(o);
    if (c.edition === edition) kept++;
  }

  function collect(o, layers, frustum) {
    if (o.visible === false) return;
    if (
      o.castShadow &&
      (o.isMesh || o.isLine || o.isPoints) &&
      o.layers.test(layers) &&
      (!o.frustumCulled || o.intersectsFrustum(frustum))
    )
      track(o);
    const { children } = o;
    for (let i = 0, l = children.length; i < l; i++)
      collect(children[i], layers, frustum);
  }

  function pass(casters, camera, map) {
    for (const o of casters) {
      parents.push(o.children);
      o.children = none;
    }
    list.children = casters;
    const own = shadow.map;
    shadow.map = map;
    try {
      draw.call(shadowMap, [sun], list, camera);
    } finally {
      shadow.map = own;
      list.children = none;
      for (let i = 0; i < casters.length; i++) casters[i].children = parents[i];
      parents.length = 0;
    }
  }

  function copySaved() {
    const { width, height } = saved,
      from = properties.get(saved).__webglFramebuffer,
      to = properties.get(shadow.map).__webglFramebuffer;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from);
    gl.blitFramebuffer(
      0, 0, width, height,
      0, 0, width, height,
      gl.DEPTH_BUFFER_BIT,
      gl.NEAREST,
    );
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, to);
  }

  shadowMap.render = function (lights, scene, camera) {
    if (!lights.includes(sun)) return draw.call(this, lights, scene, camera);
    const ready =
      shadowMap.enabled &&
      shadow.map?.depthTexture &&
      properties.get(shadow.map).__webglFramebuffer;
    if (!ready) {
      valid = false;
      return draw.call(this, lights, scene, camera);
    }
    if (lights.length > 1)
      draw.call(this, lights.filter((l) => l !== sun), scene, camera);
    const { width, height } = shadow.map;
    if (saved?.width !== width || saved.height !== height) {
      saved?.depthTexture.dispose();
      saved?.dispose();
      saved = new WebGLRenderTarget(width, height);
      const depth = (saved.depthTexture = new DepthTexture(width, height, UnsignedIntType)),
        own = shadow.map.depthTexture;
      depth.format = DepthFormat;
      depth.compareFunction = own.compareFunction;
      depth.minFilter = own.minFilter;
      depth.magFilter = own.magFilter;
      gate?.twin(shadow.map, saved);
      valid = false;
    }
    frame++;
    still.length = moving.length = kept = 0;
    shadow.camera._reversedDepth = renderer.state.buffers.depth.getReversed();
    shadow.updateMatrices(sun, camera);
    const { elements } = shadow.matrix;
    for (let i = 0; i < 16; i++)
      if (view[i] !== elements[i]) {
        view[i] = elements[i];
        valid = false;
      }
    const { layers } = shadow.camera;
    collect(scene, layers.mask & ~1 ? layers : camera.layers, shadow.getFrustum(0));
    if (kept !== size) valid = false;
    const extra = still.length - kept;
    if (
      !valid ||
      frame >= retry ||
      (extra > 0 && frame - drawn > (extra > 12 ? 10 : 60))
    ) {
      edition++;
      const held = gate?.held ?? 0;
      pass(still, camera, saved);
      for (const o of still) o._caster.edition = edition;
      size = still.length;
      drawn = frame;
      valid = true;
      // The gate skips a caster until its pipeline is ready. Try it again.
      retry = (gate?.held ?? 0) === held ? Infinity : frame + 15;
    } else if (extra > 0)
      for (const o of still) if (o._caster.edition !== edition) moving.push(o);
    const { clear } = renderer;
    renderer.clear = copySaved;
    try {
      pass(moving, camera, shadow.map);
    } finally {
      renderer.clear = clear;
    }
  };
}
