import * as T from "three";

// Borrow the player's rig and WebGL context. The world stays paused until
// the player submits the form and the same skeleton returns to campus.
export function studio({ renderer, avatar, pose }, stage) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.035, 14);
  const root = pose.root,
    home = root.parent;
  // The same relaxed stance leaves room to see the waist and sleeves on
  // every build. The pose sampler restores the rig before each new frame.
  const arms = ["upperarm_L", "upperarm_R"].map((name) =>
    pose.avatar.getObjectByName(name),
  );
  const axis = new T.Vector3(),
    parent = new T.Quaternion(),
    turn = new T.Quaternion();
  pose.avatar.visible = true;
  const sky = new T.HemisphereLight(0xf1f6ff, 0xe3cbbd, 1.1);
  const key = new T.DirectionalLight(0xfff0e3, 1.75);
  const rim = new T.DirectionalLight(0xe6f5ff, 2.15);
  const edge = new T.DirectionalLight(0xffd48c, 1.34);
  key.position.set(3, 3, 4);
  rim.position.set(-3, 2, -3);
  edge.position.set(2, 0.7, -3);
  scene.add(sky, key, rim, edge, root);
  const paper = document.createElement("canvas");
  paper.width = paper.height = 768;
  const ctx = paper.getContext("2d");
  const glow = ctx.createRadialGradient(367, 347, 8, 367, 382, 530);
  glow.addColorStop(0, "#a8ac9e");
  glow.addColorStop(0.58, "#636d6a");
  glow.addColorStop(1, "#303c3d");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 768, 768);
  const background = new T.CanvasTexture(paper);
  background.colorSpace = T.SRGBColorSpace;
  scene.background = background;
  let target = 1,
    shown = false,
    warming = null,
    angle = 0.13,
    dist,
    height;
  const views = [
    [4.46, 0.84, 1.66],
    [1.73, 1.412, 1.17],
    [0.84, 1.61, 0.625],
  ];
  function draw(dt, look, ready) {
    pose(dt);
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    for (const [i, arm] of arms.entries()) {
      arm.parent.getWorldQuaternion(parent).invert();
      axis.set(0, 0, 1).applyQuaternion(parent);
      arm.quaternion.premultiply(
        turn.setFromAxisAngle(axis, i ? -0.116 : 0.116),
      );
    }
    root.rotation.y = angle;
    avatar.detail(0, look);
    // Keep requesting the chosen assets, but never show another body
    // underneath the loading message while a selection is in flight.
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Link the body's shaders in the background before it first appears,
    // so the page does not freeze while the loading screen fades.
    if (ready && !warming) {
      pose.avatar.visible = true;
      warming = renderer.compileAsync(scene, camera).then(() => (shown = true));
    }
    pose.avatar.visible = ready && shown;
    const aspect = rect.width / rect.height;
    const [d, h, w] = views[target];
    const distance = Math.max(d, w / aspect);
    const tween = 1 - Math.exp(-18 * dt);
    dist = T.MathUtils.lerp(dist ?? distance, distance, tween);
    height = T.MathUtils.lerp(height ?? h, h, tween);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(0, height + 0.045 * dist, dist);
    camera.lookAt(0, height, 0);
    renderer.setViewport(
      rect.left,
      innerHeight - rect.bottom,
      rect.width,
      rect.height,
    );
    renderer.render(scene, camera);
    renderer.setViewport(0, 0, innerWidth, innerHeight);
  }
  return {
    draw,
    turn(radians) {
      angle += radians;
    },
    zoom(value, instant) {
      target = value;
      if (instant) dist = height = undefined;
    },
    reset() {
      angle = 0.13;
    },
    dispose() {
      home.add(root);
      pose.avatar.visible = true;
      pose(0);
      background.dispose();
    },
  };
}
