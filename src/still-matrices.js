import { Object3D } from "three";

// Three recomposes every transform on every frame, and one getWorldPosition
// call marks the whole chain above it, which then cascades back down. Keep
// the pose each matrix was made from, and a version of each world matrix,
// so only what moved is recomputed. Values are compared, never intercepted.
const proto = Object3D.prototype;
const { updateMatrix } = proto;

function keep(o) {
  const p = o.position,
    q = o.quaternion,
    s = o.scale,
    c = o._pose;
  if (c === undefined) {
    o._pose = [p.x, p.y, p.z, q._x, q._y, q._z, q._w, s.x, s.y, s.z];
    return;
  }
  c[0] = p.x;
  c[1] = p.y;
  c[2] = p.z;
  c[3] = q._x;
  c[4] = q._y;
  c[5] = q._z;
  c[6] = q._w;
  c[7] = s.x;
  c[8] = s.y;
  c[9] = s.z;
}

function moved(o) {
  const c = o._pose;
  if (c === undefined || o.pivot !== null) return true;
  const p = o.position,
    q = o.quaternion,
    s = o.scale;
  return (
    c[0] !== p.x ||
    c[1] !== p.y ||
    c[2] !== p.z ||
    c[3] !== q._x ||
    c[4] !== q._y ||
    c[5] !== q._z ||
    c[6] !== q._w ||
    c[7] !== s.x ||
    c[8] !== s.y ||
    c[9] !== s.z
  );
}

function rewritten(o) {
  const e = o.matrix.elements;
  let c = o._local;
  if (c === undefined) {
    o._local = e.slice();
    return true;
  }
  let changed = false;
  for (let i = 0; i < 16; i++)
    if (c[i] !== e[i]) {
      c[i] = e[i];
      changed = true;
    }
  return changed;
}

export function refresh(o, force) {
  if (o.matrixAutoUpdate) {
    if (moved(o)) o.updateMatrix();
  } else if (rewritten(o)) o.matrixWorldNeedsUpdate = true;
  const parent = o.parent,
    above = parent === null ? 0 : (parent._worldVersion ?? 0);
  if (
    o.matrixWorldNeedsUpdate ||
    force ||
    o._parent !== parent ||
    o._above !== above ||
    !o.matrixWorldAutoUpdate
  ) {
    if (o.matrixWorldAutoUpdate === true) {
      if (parent === null) o.matrixWorld.copy(o.matrix);
      else o.matrixWorld.multiplyMatrices(parent.matrixWorld, o.matrix);
    }
    o.matrixWorldNeedsUpdate = false;
    o._parent = parent;
    o._above = above;
    o._worldVersion = (o._worldVersion ?? 0) + 1;
  }
}

proto.updateMatrix = function () {
  updateMatrix.call(this);
  keep(this);
};
proto.updateMatrixWorld = function (force) {
  refresh(this, force);
  const children = this.children;
  for (let i = 0, l = children.length; i < l; i++)
    children[i].updateMatrixWorld(force);
};
proto.updateWorldMatrix = function (updateParents, updateChildren, force = false) {
  if (updateParents === true && this.parent !== null)
    this.parent.updateWorldMatrix(true, false);
  refresh(this, force);
  if (updateChildren === true) {
    const children = this.children;
    for (let i = 0, l = children.length; i < l; i++)
      children[i].updateWorldMatrix(false, true, force);
  }
};
