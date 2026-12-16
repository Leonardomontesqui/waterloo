import { asset } from "./asset.js";
import { refresh } from "./still-matrices.js";
import { showOnly } from "./shown-children.js";

// Three normally walks hidden children too. Outdoor roots have independent
// render batches, so skip a hidden branch as a whole. Each object knows which
// version of its parent it last used, so a branch catches up once shown.
export function updateVisibleBranches(force) {
  refresh(this, force);
  if (!this.visible) return;
  const children = showOnly(this);
  for (let i = 0, l = children.length; i < l; i++)
    if (children[i].visible) children[i].updateMatrixWorld(force);
}

// A nearby group may sit behind a whole concrete floor. Use the player's
// focus (feet + 1.36 m), so an orbit cannot pull in a storey of desks.
// Leave atria and other spaces with long vertical views unrestricted.
export function inDetailRange(
  { eyeMin, eyeMax, views, center, range, rangeDistance },
  focus,
) {
  if (
    (eyeMin !== undefined && focus.y < eyeMin) ||
    (eyeMax !== undefined && focus.y > eyeMax) ||
    (rangeDistance
      ? rangeDistance(focus) >= range
      : center.distanceToSquared(focus) >= range * range)
  )
    return false;
  // Only for rooms with known lines of sight. Include the entire approach
  // on the far side of every open doorway and vision panel.
  if (!views) return true;
  const { x, z } = focus;
  for (const [west, north, east, south] of views)
    if (x >= west && x <= east && z >= north && z <= south) return true;
  return false;
}

// Pick once at startup. Landscape rotation must not switch texture sets or
// allocate a second set of render targets while the old ones are still live.
export const mobileGraphics =
  typeof window !== "undefined" &&
  (window.matchMedia(
    "(any-pointer: coarse), (pointer: coarse), (max-width: 730px)",
  ).matches ||
    (navigator.maxTouchPoints > 1 &&
      /iPhone|iPad|Macintosh/.test(navigator.userAgent)));

export function materialPath(name, mobile = mobileGraphics) {
  return asset((mobile ? "/mobile/" : "/") + name + ".webp");
}

// Use the same logical space for all the hand-painted signs, even on the
// phone. The font metrics and the placement on a door must not change.
export function bitmapSize(w, h, phone, panel = false) {
  if (!phone || (w <= 128 && h <= 128)) return [w, h];
  const edge = panel ? 512 : 768;
  const ratio = Math.min(
    panel ? 0.625 : 1,
    edge / Math.max(w, h),
    Math.sqrt((panel ? 64000 : 256 * 1024) / (w * h)),
  );
  return [
    Math.max(1, Math.round(w * ratio)),
    Math.max(1, Math.round(h * ratio)),
  ];
}

// Choose a stable drawing buffer for this viewport. Recreating the colour,
// depth, MSAA and bloom targets in the middle of an orbit can cost more than
// the original turn. Preserve the full CSS viewport on large displays.
export function surfaceScale(width, height, ratio, phone) {
  const pixels = phone ? 950000 : 2457600;
  return Math.min(
    ratio,
    phone ? 1.2 : 1.5,
    Math.sqrt(pixels / Math.max(1, width * height)),
  );
}

// Large graphics don't need a multi-megapixel canvas just because they
// are tall. Preserve the original coordinates in the drawing callback.
export function panelSize(w, h, phone) {
  if (phone) return bitmapSize(w, h, true, true);
  const ratio = Math.min(1, 1280 / Math.max(w, h), Math.sqrt(524288 / (w * h)));
  return [
    Math.max(1, Math.round(w * ratio)),
    Math.max(1, Math.round(h * ratio)),
  ];
}

// A sign is only rasterized when it actually survives camera culling. Keep
// nearby signs warm across quick camera turns, then release *both* WebGL's
// texture and WebKit's 2D backing store. Never evict a visible sign.
export function panelCache(
  maxPixels,
  idleFrames = 300,
  {
    perFrame = mobileGraphics ? 2 : 4,
    area = mobileGraphics ? 96000 : 360000,
  } = {},
) {
  const recipes = new WeakMap(),
    requests = new Map();
  let eye;
  const entries = new Map();
  let pixels = 0,
    frame = 0;
  function drop({ target }) {
    const entry = entries.get(target);
    if (!entry) return;
    pixels -= entry.area;
    entries.delete(target);
    target.removeEventListener("dispose", drop);
    target.image.width = target.image.height = 0;
    target.image = null;
  }
  function use(map, create) {
    let entry = entries.get(map);
    if (!entry) {
      const image = create();
      map.image = image;
      map.needsUpdate = true;
      entry = { area: image.width * image.height };
      pixels += entry.area;
      map.addEventListener("dispose", drop);
    } else if (entry.frame === frame) return;
    else entries.delete(map);
    entry.frame = frame;
    entries.set(map, entry);
  }
  // A frustum pass only nominates signs. Drop requests that no longer
  // face the camera each frame, so a turn cannot leave a long backlog.
  function register(map, create, size) {
    recipes.set(map, { create, size });
  }
  function request(map, matrix) {
    const recipe = recipes.get(map);
    if (!recipe || !eye) return true;
    if (entries.has(map)) {
      use(map, recipe.create);
      return true;
    }
    const m = matrix.elements;
    const d =
      (eye.x - m[12]) ** 2 + (eye.y - m[13]) ** 2 + (eye.z - m[14]) ** 2;
    const old = requests.get(map);
    if (!old || d < old.d) requests.set(map, { map, d, ...recipe });
    return false;
  }
  function finish(upload) {
    let used = 0,
      built = 0;
    if (requests.size) {
      const queue = [...requests.values()].sort((a, b) => a.d - b.d);
      requests.clear();
      for (const { map, create, size } of queue) {
        if (built >= perFrame || (built && used + size > area)) break;
        if (entries.has(map)) continue;
        use(map, create);
        upload?.(map);
        built++;
        used += size;
      }
    }

    for (const [map, entry] of entries) {
      if (
        entry.frame === frame ||
        (pixels <= maxPixels && frame - entry.frame <= idleFrames)
      )
        break;
      map.dispose();
    }
    frame++;
  }
  return {
    register,
    begin(position) {
      eye = position;
    },
    request,
    use,
    finish,
    get pixels() {
      return pixels;
    },
  };
}
