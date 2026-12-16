// The campus root has thousands of children and most are hidden. One pass
// before the draw lists the visible ones, and the renderer's own walks for
// the camera and the shadows then read only that list.
let drawing = false;
const swapped = [];

export function showOnly(root) {
  const { children } = root;
  if (!drawing) return children;
  const shown = (root._shown ??= []);
  let n = 0;
  for (let i = 0, l = children.length; i < l; i++)
    if (children[i].visible) shown[n++] = children[i];
  shown.length = n;
  swapped.push(root, children);
  root.children = shown;
  return shown;
}

export function listShown(renderer, scene) {
  const render = renderer.render;
  renderer.render = function (target, camera) {
    if (target !== scene) return render.call(this, target, camera);
    drawing = true;
    try {
      render.call(this, target, camera);
    } finally {
      drawing = false;
      for (let i = 0; i < swapped.length; i += 2)
        swapped[i].children = swapped[i + 1];
      swapped.length = 0;
    }
  };
}
