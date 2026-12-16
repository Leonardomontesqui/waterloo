const slots = 8,
  outer = 240,
  inner = 128,
  gap = 2.5;
// Solid silhouettes: [width, height, scale, markup]. The hand is traced from
// the character model.
const icons = {
  hand: [
    43,
    60,
    1.25,
    '<path d="M19.3 0.1L18.1 0.4L17.3 1.9L15.5 17.2L15.2 24.6L14.8 25.7L14.3 25.4L12.8 16.2L12.2 6.0L11.9 4.8L11.2 4.0L10.1 3.8L9.1 4.5L8.3 7.1L7.3 20.7L7.7 27.2L7.2 28.5L6.6 28.5L6.0 27.5L4.9 23.3L4.0 17.0L3.6 16.1L2.7 15.5L1.6 15.7L0.7 16.7L0.2 17.9L0.0 22.4L0.4 27.1L2.3 36.4L2.3 40.5L3.7 52.0L5.6 59.9L25.6 59.9L31.0 55.0L34.6 51.0L36.8 46.6L41.0 40.7L41.8 37.4L43.3 34.3L43.3 33.2L42.8 32.1L42.3 31.8L40.9 31.9L38.1 34.0L35.4 37.7L33.0 40.3L31.8 40.7L31.2 40.2L30.6 38.0L30.2 32.5L31.1 22.0L30.9 11.6L30.4 6.1L29.7 5.1L28.3 4.9L27.3 6.1L26.2 11.4L24.6 23.4L24.0 25.1L23.4 25.7L22.8 25.8L22.2 25.3L21.7 22.7L20.7 2.2L20.2 0.7Z"/>',
  ],
  chainsaw: [
    124,
    47,
    0.95,
    '<mask id="saw-cuts"><path fill="#fff" d="M0 0h124v52H0z"/><g fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round"><path d="M41 24.5h12M41 28h12M41 31.5h12M41 35h12M36 19.5h30M70.2 24v21M75 34h36"/><circle cx="62" cy="33" r="4.2"/></g></mask><g mask="url(#saw-cuts)"><path fill-rule="evenodd" d="M36 19 20 15.5Q8 13.5 6 22L3.5 37Q2.8 44 10 44.5H36ZM33 24.5 19 21.5Q13 20.5 12 25L10.3 35Q10 38.5 13.5 38.5H33Z"/><path d="M25.5 23.2 23.8 29.5 26.8 30 28.8 23.8Z"/><path d="M34 18.5 39 14H60L66 18.5H70Q72 18.5 72 21V43Q72 46 69 46H37Q34 46 34 43Z"/><path fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" d="M43 16 46 5.5Q46.700 3 49.5 3H61Q64.3 3 63.6 6L61 17"/><path d="M66 20 70.5 4.5 73.8 5.2 72 22Z"/><path d="M70 27H112Q121 27.5 121 34 121 40.5 112 41H70Z"/><path d="M73 27.2l1.1-2.2h1.7l.5 2.2zM74.5 40.8l1.1 2.2h1.7l.5-2.2zM78 27.2l1.1-2.2h1.7l.5 2.2zM79.5 40.8l1.1 2.2h1.7l.5-2.2zM83 27.2l1.1-2.2h1.7l.5 2.2zM84.5 40.8l1.1 2.2h1.7l.5-2.2zM88 27.2l1.1-2.2h1.7l.5 2.2zM89.5 40.8l1.1 2.2h1.7l.5-2.2zM93 27.2l1.1-2.2h1.7l.5 2.2zM94.5 40.8l1.1 2.2h1.7l.5-2.2zM98 27.2l1.1-2.2h1.7l.5 2.2zM99.5 40.8l1.1 2.2h1.7l.5-2.2zM103 27.2l1.1-2.2h1.7l.5 2.2zM104.5 40.8l1.1 2.2h1.7l.5-2.2zM108 27.2l1.1-2.2h1.7l.5 2.2zM109.5 40.8l1.1 2.2h1.7l.5-2.2z"/></g>',
  ],
};

// Offsetting each side by the same distance keeps the gaps parallel.
function sector(i) {
  const half = Math.PI / slots,
    mid = (i / slots) * Math.PI * 2;
  const at = (r, sign) => {
    const a = mid + sign * (half - Math.asin(gap / r));
    return (r * Math.sin(a)).toFixed(2) + " " + (-r * Math.cos(a)).toFixed(2);
  };
  return (
    `M${at(outer, -1)}A${outer} ${outer} 0 0 1 ${at(outer, 1)}` +
    `L${at(inner, 1)}A${inner} ${inner} 0 0 0 ${at(inner, -1)}Z`
  );
}

function picture(name, i) {
  const [w, h, scale, markup] = icons[name],
    mid = (i / slots) * Math.PI * 2,
    r = (outer + inner) / 2;
  const x = r * Math.sin(mid) - (w * scale) / 2,
    y = -r * Math.cos(mid) - (h * scale) / 2;
  return `<g class="icon" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">${markup}</g>`;
}

// Hold to open, point at a slot, let go to equip.
// items: [{ id, name, icon, owned() }] placed clockwise from the top.
export function itemWheel(root, items, equip, current) {
  const box = document.createElement("div");
  box.id = "wheel";
  box.hidden = true;
  box.innerHTML =
    `<svg viewBox="${-outer} ${-outer} ${outer * 2} ${outer * 2}">` +
    Array.from(
      { length: slots },
      (_, i) =>
        `<g data-slot="${i}"><path d="${sector(i)}"/>` +
        (items[i] ? picture(items[i].icon, i) : "") +
        "</g>",
    ).join("") +
    '<text y="8" text-anchor="middle"></text></svg>';
  root.append(box);
  const groups = [...box.querySelectorAll("[data-slot]")],
    label = box.querySelector("text"),
    ring = box.querySelector("svg");
  let chosen = -1;
  function usable(i) {
    return !!items[i] && items[i].owned();
  }
  function show() {
    groups.forEach((g, i) => {
      g.classList.toggle("on", i === chosen);
      g.classList.toggle("empty", !usable(i));
    });
    label.textContent = chosen >= 0 ? items[chosen].name : "";
  }
  function aim(x, y) {
    const r = ring.getBoundingClientRect(),
      dx = x - (r.left + r.width / 2),
      dy = y - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.15) return;
    const i =
      Math.round((Math.atan2(dx, -dy) / (Math.PI * 2)) * slots + slots) % slots;
    if (usable(i) && i !== chosen) {
      chosen = i;
      show();
    }
  }
  box.addEventListener("pointermove", (e) => aim(e.clientX, e.clientY));
  box.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const slot = e.target.closest("[data-slot]");
    if (slot && usable(+slot.dataset.slot)) chosen = +slot.dataset.slot;
    else if (slot) return;
    close(!!slot);
  });
  function open() {
    if (!box.hidden) return;
    chosen = Math.max(
      0,
      items.findIndex((item) => item.id === current()),
    );
    show();
    box.hidden = false;
  }
  function close(apply = true) {
    if (box.hidden) return;
    box.hidden = true;
    if (apply && chosen >= 0 && items[chosen].id !== current())
      equip(items[chosen].id);
  }
  return {
    open,
    close,
    aim,
    get shown() {
      return !box.hidden;
    },
  };
}
