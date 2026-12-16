import {
  Box3,
  DynamicDrawUsage,
  InstancedMesh,
  InstancedBufferAttribute,
  Matrix4,
} from "three";

function readPlanes(view, out) {
  const planes = view.planes;
  let same = true;
  for (let k = 0; k < 6; k++) {
    const { normal, constant } = planes[k],
      j = k * 4;
    if (
      out[j] !== normal.x ||
      out[j + 1] !== normal.y ||
      out[j + 2] !== normal.z ||
      out[j + 3] !== constant
    ) {
      out[j] = normal.x;
      out[j + 1] = normal.y;
      out[j + 2] = normal.z;
      out[j + 3] = constant;
      same = false;
    }
  }
  return same;
}

function boxInside(p, b, o) {
  for (let j = 0; j < 24; j += 4) {
    const nx = p[j],
      ny = p[j + 1],
      nz = p[j + 2];
    if (
      nx * (nx > 0 ? b[o + 3] : b[o]) +
        ny * (ny > 0 ? b[o + 4] : b[o + 1]) +
        nz * (nz > 0 ? b[o + 5] : b[o + 2]) +
        p[j + 3] <
      0
    )
      return false;
  }
  return true;
}

// Keep the original layout for route checks and lighting bakes.
// The camera and directional light each draw their own visible instances.
// An instance outside the view can still cast a shadow into it.
export function cullInstances(source) {
  const n = source.count,
    positions = source.instanceMatrix.array;
  const colours = source.instanceColor?.array;
  if (!source.boundingSphere) source.computeBoundingSphere();
  const local = source.geometry;
  if (!local.boundingBox) local.computeBoundingBox();
  const unit = local.boundingBox;
  const basis = new Matrix4(),
    matrix = new Matrix4();
  const box = new Box3();
  const broad = new Box3();
  let boxes,
    layout = 0;
  function update() {
    if (boxes && basis.equals(source.matrixWorld)) return;
    boxes ??= new Float32Array(n * 6);
    basis.copy(source.matrixWorld);
    broad.makeEmpty();
    for (let i = 0; i < n; i++) {
      matrix.fromArray(positions, i * 16).premultiply(basis);
      box.copy(unit).applyMatrix4(matrix).expandByScalar(0.04);
      box.min.toArray(boxes, 6 * i);
      box.max.toArray(boxes, 6 * i + 3);
      broad.union(box);
    }
    layout++;
  }
  function pass(sun) {
    const o = new InstancedMesh(local, source.material, 0);
    o.boundingSphere = source.boundingSphere;
    o.boundingBox = source.boundingBox;
    o.castShadow = sun;
    o.receiveShadow = !sun && source.receiveShadow;
    o.layers.set(sun ? 1 : 2);
    o.userData.drawOnly = true;
    o.raycast = () => {};
    let previous,
      culled = -1;
    const planes = new Float64Array(24).fill(NaN);
    o.intersectsFrustum = function (view) {
      if (!view.intersectsObject(this)) return false;
      update();
      if (!view.intersectsBox(broad)) return false;
      if (readPlanes(view, planes) && culled === layout) {
        this.geometry = source.geometry;
        return this.count > 0;
      }
      culled = layout;
      // Keep unloaded rooms free of duplicate transform buffers.
      if (!previous) {
        this.instanceMatrix = new InstancedBufferAttribute(
          new Float32Array(n * 16),
          16,
        ).setUsage(DynamicDrawUsage);
        if (!sun && colours)
          this.instanceColor = new InstancedBufferAttribute(
            new Float32Array(colours.length),
            3,
          ).setUsage(DynamicDrawUsage);
        previous = new Int32Array(n).fill(-1);
      }
      let count = 0,
        first = n,
        last = -1;
      const m = this.instanceMatrix.array,
        c = this.instanceColor?.array;
      for (let i = 0; i < n; i++) {
        if (!boxInside(planes, boxes, i * 6)) continue;
        if (previous[count] !== i) {
          previous[count] = i;
          first = Math.min(first, count);
          last = count;
          for (let j = 0; j < 16; j++)
            m[count * 16 + j] = positions[i * 16 + j];
          if (c)
            for (let j = 0; j < 3; j++) c[count * 3 + j] = colours[i * 3 + j];
        }
        count++;
      }
      if (last >= first) {
        upload(this.instanceMatrix, first, last);
        if (this.instanceColor) upload(this.instanceColor, first, last);
      }
      // The coarser tapers and edge fillets fit inside the same envelope.
      this.geometry = source.geometry;
      this.count = count;
      return count > 0;
    };
    source.add(o);
    return o;
  }
  source.layers.disableAll();
  return [pass(false), source.castShadow ? pass(true) : null];
}
function upload(a, first, last) {
  a.clearUpdateRanges();
  a.addUpdateRange(first * a.itemSize, (last - first + 1) * a.itemSize);
  a.needsUpdate = true;
}
