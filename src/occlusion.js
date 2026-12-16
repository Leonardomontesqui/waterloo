import * as T from "three";

// Ask the GPU if any pixel of a slightly expanded building-sized box
// survives the depth buffer. A query never waits for an answer. If a view
// changes before an answer arrives, fall back to drawing the building.
// This pass writes neither depth nor colour and never affects shadows.
export function trackOcclusion(renderer, camera, buildings) {
  const gl = renderer.getContext();
  if (!gl.createQuery)
    return (mobile, focus = camera.position) => {
      for (const root of buildings) root.userData.detail?.(focus, mobile);
    };
  const geometry = new T.BoxGeometry();
  const material = new T.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const target = gl.ANY_SAMPLES_PASSED_CONSERVATIVE;
  const view = new T.Frustum(),
    matrix = new T.Matrix4();
  const records = [];
  const lastPosition = new T.Vector3(),
    lastRotation = new T.Quaternion();
  let active = false,
    issued = 0;
  function watch(root) {
    const i = records.length;
    const bounds = new T.Box3().setFromObject(root).expandByScalar(1.3);
    const at = new T.Vector3(),
      angle = new T.Quaternion();
    const probe = new T.Mesh(geometry, material);
    probe.name = "Sightline";
    bounds.getCenter(probe.position).sub(root.position);
    bounds.getSize(probe.scale);
    probe.visible = false;
    probe.raycast = () => {};
    probe.userData.drawOnly = true;
    probe.userData.query = true;
    probe.renderOrder = 9999;
    root.add(probe);
    let pending = false,
      misses = 0,
      next = i % 9,
      aspect,
      fov,
      query;
    probe.onBeforeRender = () => {
      query ??= gl.createQuery();
      if (!query) return;
      at.copy(camera.position);
      angle.copy(camera.quaternion);
      fov = camera.fov;
      aspect = camera.aspect;
      gl.beginQuery(target, query);
    };
    probe.onAfterRender = () => {
      if (!query) return;
      gl.endQuery(target);
      pending = true;
    };
    const update = (frame, mobile, focus) => {
      probe.visible = false;
      if (!root.visible) {
        misses = 0;
        return;
      }
      const eligible =
        !active &&
        !root.userData.relocated &&
        bounds.distanceToPoint(camera.position) > 12 &&
        view.intersectsBox(bounds);
      const relevant =
        eligible &&
        aspect === camera.aspect &&
        camera.position.distanceToSquared(at) < 0.09 &&
        Math.abs(camera.quaternion.dot(angle)) > 0.999997 &&
        Math.abs(fov - camera.fov) < 0.08;
      // A late query from the previous direction (or a single missed
      // sample) must never blank a building or a parked row for a frame.
      if (!relevant) misses = 0;
      if (
        eligible &&
        pending &&
        gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)
      ) {
        misses =
          relevant && !gl.getQueryParameter(query, gl.QUERY_RESULT)
            ? Math.min(2, misses + 1)
            : 0;
        pending = false;
        next = frame + (misses ? 2 : 9);
      }
      if (eligible && !pending && frame >= next && issued > 0) {
        probe.visible = true;
        issued--;
      }
      root.userData.detail?.(focus, mobile, misses >= 2, view);
    };
    update.reset = () => {
      pending = false;
      misses = 0;
      query = null;
    };
    records.push(update);
  }
  for (const b of buildings) watch(b);
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    for (const update of records) update.reset?.();
  });
  let frame = 0;
  function sight(mobile, focus = camera.position, moving = false) {
    frame++;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
    active =
      moving ||
      lastPosition.distanceToSquared(camera.position) > 0.04 ||
      Math.abs(camera.quaternion.dot(lastRotation)) < 0.999997;
    lastPosition.copy(camera.position);
    lastRotation.copy(camera.quaternion);
    issued = mobile ? 2 : 5;
    // Rotate the first candidate so adjacent dense blocks share query slots.
    for (let i = 0; i < records.length; i++)
      records[(frame + i) % records.length](frame, mobile, focus);
  }
  sight.watch = watch;
  return sight;
}
