import { busDestinations, frameBusRoute } from "./bus-map.js";
import { censor } from "./moderation.js";
import { atlasTiles } from "./atlas-tiles.js";
import { districts, mapView, mapGestures } from "./map-view.js";
import { distance, scooters } from "./places.js";
import { cityExtent } from "./city-extent.js";

const inside = (p, [x, z, w, h]) =>
  Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < h / 2;
const searchKey = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "");
const label = (p) =>
  p.store
    ? "Shop"
    : p.host
      ? p.host.id
      : p.parkStop
        ? "Park"
        : p.streetStop
          ? "City"
          : p.id;
const zoomStep = 1.65;

export function openAtlas(
  panel,
  {
    draw,
    directory,
    player,
    interior,
    target,
    select,
    pin,
    travel,
    city,
    routes,
  },
) {
  panel.className = "map";
  panel.insertAdjacentHTML(
    "beforeend",
    `
    <h2>Waterloo</h2>
    <input id="searchMap" type="search" autocomplete="off" placeholder="Find a place or street" aria-label="Find a place or street">
    <div class="atlas">
      <section class="map-sheet">
        <canvas id="large" aria-label="Map of Waterloo. Drag to move, scroll or pinch to zoom. Use arrow keys and plus or minus with the keyboard." tabindex="0"></canvas>
        <nav aria-label="Map views">${Object.keys(districts)
          .map((name) => "<button>" + name + "</button>")
          .join(
            "",
          )}${routes?.length ? '<button id="busMap">Buses</button>' : ""}</nav>
        <div class="map-zoom">
          <button aria-label="Zoom in">+</button>
          <button aria-label="Zoom out">−</button>
          <button aria-label="Show my location"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 0v4m0 16v4M0 12h4m16 0h4"/></svg></button>
        </div>
        <span class="map-scale"></span>
      </section>
      <div id="list" aria-label="Destinations"></div>
    </div>
    <div class="map-caption"><strong></strong><span></span></div>
    <footer><button id="pin"></button><button id="travel" class="gold">Fast travel</button></footer>`,
  );
  const $ = (key) => panel.querySelector(key);
  const c = $("#large"),
    list = $("#list"),
    search = $("#searchMap"),
    scale = $(".map-scale");
  const way = $("#pin"),
    jump = $("#travel");
  const ctx = c.getContext("2d");
  const here = interior || player;
  const tabs = [
    ...panel.querySelectorAll(".map-sheet nav button:not(#busMap)"),
  ];
  const buses = $("#busMap");
  let route,
    rows,
    listing = false;
  let selected,
    view,
    frame = 0;
  const labels = [];
  const refresh = () => {
    if (!frame && panel.open && c.isConnected)
      frame = requestAnimationFrame(paint);
  };
  const drawTiles = atlasTiles(city, refresh);
  function paint() {
    frame = 0;
    if (!panel.open || !c.isConnected) return;
    const ratio = c.width / view.width;
    labels.length = 0;
    draw(ctx, view.x, view.z, view.scale * ratio, 0, false, interior, {
      view,
      drawTiles,
      route,
      ratio,
      labels,
    });
    const metres = 84 / view.scale;
    const order = 10 ** Math.floor(Math.log10(metres));
    const length =
      order * (metres / order >= 5 ? 5 : metres / order >= 2 ? 2 : 1);
    scale.textContent = length >= 1000 ? length / 1000 + " km" : length + " m";
    scale.style.width = length * view.scale + "px";
  }
  function custom() {
    for (const b of tabs) b.setAttribute("aria-pressed", "false");
    refresh();
  }
  function fit(name) {
    view.fit(...districts[name]);
    for (const b of tabs)
      b.setAttribute("aria-pressed", String(b.textContent === name));
    refresh();
  }
  const empty = document.createElement("p");
  empty.textContent = "No destinations found";
  function populate(items, placeholder) {
    list.replaceChildren();
    list.scrollTop = 0;
    search.value = "";
    search.placeholder = placeholder;
    search.setAttribute("aria-label", placeholder);
    rows = items.map((p) => {
      const el = document.createElement("button");
      const code = document.createElement("b");
      code.textContent = p.stop ?? label(p);
      el.append(document.createTextNode(p.name), code);
      el.onclick = () => choose(p, true);
      list.append(el);
      return {
        el,
        p,
        key: searchKey(
          [
            p.name,
            p.id,
            p.aliases,
            p.host?.name,
            p.parkStop ? "Waterloo Park" : "",
            p.store ? "shops" : "",
          ].join(" "),
        ),
      };
    });
    empty.hidden = true;
    list.append(empty);
  }
  function places() {
    route = null;
    listing = false;
    buses?.setAttribute("aria-pressed", "false");
    populate(directory, "Find a place or street");
  }
  function showRoutes() {
    const options = busDestinations(routes, here);
    listing = true;
    buses.setAttribute("aria-pressed", "true");
    populate(options, "Find a route or stop");
    const on = player.bus?.car;
    const match = options.find(
      (item) =>
        item.route === route ||
        (!route &&
          item.route.number === on?.route &&
          item.name === on?.destination),
    );
    choose(match || options[0], true, true);
  }
  function stops(point) {
    listing = false;
    populate(route.points, "Find a stop on the " + route.number);
    choose(point, false, true);
  }
  places();
  if (buses) buses.onclick = showRoutes;
  function choose(item, centre = false, scroll = false, preview = true) {
    if (listing) route = item?.route;
    const p = item?.nearest ?? item;
    selected = p;
    select(p, preview && !!p && !p.pin);
    for (const { el, p: row } of rows) {
      el.classList.toggle("selected", row === item);
      if (scroll && row === item)
        list.scrollTop = el.offsetTop - list.offsetTop;
    }
    way.disabled = !p;
    jump.disabled = listing ? !route : !route && (!p || !!p.pin);
    jump.textContent = listing
      ? "Show stops"
      : route
        ? "All buses"
        : "Fast travel";
    way.textContent =
      target && target === p ? "Clear waypoint" : "Set waypoint";
    $(".map-caption strong").textContent = p
      ? route
        ? route.number + " to " + route.name + " at " + p.name
        : p.name
      : "No matching destinations";
    $(".map-caption span").textContent = p
      ? Math.round(distance(p, here)) + " m"
      : "";
    if (listing && route) {
      frameBusRoute(view, route);
      custom();
    } else if (centre && p) {
      const span = p.store ? 120 : p.parkStop ? 400 : 520;
      view.fit(p.x, p.z, span, span);
      custom();
    } else refresh();
  }
  function clear() {
    if (listing || route) places();
    search.value = "";
    for (const { el } of rows) el.hidden = false;
    empty.hidden = true;
  }
  search.oninput = () => {
    const q = searchKey(search.value.trim()).split(/\s+/);
    let first, heading;
    for (const { el, p, key } of rows) {
      el.hidden = !q.every((word) => {
        if (!listing || !/^\d{1,3}[ab]?$/.test(word)) return key.includes(word);
        return (
          p.id.toLowerCase() === word ||
          (word === "19" && p.id.startsWith(word))
        );
      });
      if (el.hidden) continue;
      first ??= p;
      if (
        listing &&
        q.every((word) => searchKey(p.id + " " + p.name).includes(word))
      )
        heading ??= p;
    }
    first = heading ?? first;
    list.scrollTop = 0;
    empty.hidden = !!first;
    choose(first, !!search.value.trim());
  };
  function choosePoint(x, z, u, v) {
    const [l, n, r, s] = cityExtent;
    if (x < l || x > r || z < n || z > s) return;
    if (route) {
      const aim = { x, z };
      const closest = route.points.reduce((a, b) =>
        distance(aim, a) <= distance(aim, b) ? a : b,
      );
      const hit = labels.find(
        ([left, top, right, bottom, point]) =>
          point.stop && u >= left && v >= top && u <= right && v <= bottom,
      );
      if (hit || distance(closest, aim) * view.scale < 19)
        stops(hit?.[4] ?? closest);
      return;
    }
    clear();
    // Only marked destinations offer fast travel. Blank streets can be
    // pinned without sending a player through a wall or into the lake.
    const hit = labels.find(
      ([left, top, right, bottom]) =>
        u >= left && v >= top && u <= right && v <= bottom,
    );
    if (hit) {
      choose(hit[4], false, true);
      return;
    }
    const at = { x, z };
    let p =
      selected && distance(selected, at) * view.scale < 9
        ? selected
        : undefined;
    let best = p ? 0 : 19;
    for (const item of directory) {
      if (item.host || view.scale <= 0.073 || (item.store && view.scale < 0.52))
        continue;
      const d = distance(item, at) * view.scale;
      if (d < best) {
        p = item;
        best = d;
      }
    }
    choose(
      p ?? { x, z, id: "Pin", name: "Custom waypoint", pin: true },
      false,
      true,
    );
  }
  const [plus, minus, self] = panel.querySelectorAll(".map-zoom button");
  plus.onclick = () => {
    view.zoom(zoomStep);
    custom();
  };
  minus.onclick = () => {
    view.zoom(1 / zoomStep);
    custom();
  };
  self.onclick = () => {
    view.fit(here.x, here.z, 453, 453);
    custom();
  };
  const defaults = {
    Campus: "DC",
    Plaza: "LZ",
    Park: "WP",
    Laurier: "WQD",
    Uptown: "WPS",
    Bridgeport: "WMT",
    Conestoga: "CM",
    Area: "SL",
  };
  for (const b of tabs)
    b.onclick = () => {
      clear();
      const name = b.textContent;
      fit(name);
      choose(
        directory.find((p) => p.id === defaults[name]),
        false,
        true,
      );
    };
  way.onclick = () => pin(selected);
  jump.onclick = () => {
    if (listing) stops(selected);
    else if (route) showRoutes();
    else travel(selected);
  };
  function size() {
    const { width: w, height: h } = c.getBoundingClientRect();
    const dpi = Math.min(2, Math.max(1, window.devicePixelRatio));
    c.width = Math.round(w * dpi);
    c.height = Math.round(h * dpi);
    const old = view;
    view = mapView(w, h);
    mapGestures(c, view, custom, (u, v) => {
      const { x, z } = view.at(u, v);
      choosePoint(x, z, u, v);
    });
    if (old) {
      const active = tabs.find(
        (b) => b.getAttribute("aria-pressed") === "true",
      );
      if (active) fit(active.textContent);
      else view.move(old, w / 2, h / 2, old.scale);
    }
    refresh();
  }
  size();
  const start = target || here;
  const area =
    start.parkStop ||
    start.id === "LWP" ||
    (start.z > 505 && inside(start, districts.Park))
      ? "Park"
      : inside(start, districts.Plaza)
        ? "Plaza"
        : Object.keys(districts).find(
            (name) =>
              name !== "Area" &&
              name !== "Park" &&
              inside(start, districts[name]),
          );
  if (area) fit(area);
  else view.fit(start.x, start.z, 880, 880);
  choose(
    target ||
      directory.find((p) => p.id === defaults[area]) ||
      directory.reduce((a, b) =>
        distance(here, a) < distance(here, b) ? a : b,
      ),
    false,
    true,
    false,
  );
  const observer = new ResizeObserver(size);
  observer.observe(c);
  panel.addEventListener(
    "close",
    () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
}

export function atlasLabels(
  g,
  { view, ratio, labels },
  directory,
  selected,
  target,
  player,
  peers,
  byId,
  here,
) {
  g.save();
  g.resetTransform();
  g.scale(ratio, ratio);
  const { width: w, height: h, scale: k } = view;
  const screen = (p) => [
    (p.x - view.x) * k + w / 2,
    (p.z - view.z) * k + h / 2,
  ];
  const onScreen = ([u, v]) =>
    u >= -12 && u <= w + 12 && v >= -12 && v <= h + 12;
  const ink = "#101b1de6",
    gold = "#ffda55",
    mint = "#aaf172";
  const reserved = [];
  const dot = (u, v, r, fill) => {
    g.beginPath();
    g.arc(u, v, r, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.strokeStyle = ink;
    g.lineWidth = 1.7;
    g.fill();
    g.stroke();
  };
  function label(p, text, color, priority = false) {
    let [u, v] = screen(p);
    if (!onScreen([u, v])) return;
    g.font = priority ? "700 14px Jost" : "650 12px Jost";
    const width = g.measureText(text).width + 12;
    if (priority) {
      u = Math.max(width / 2 + 3, Math.min(w - width / 2 - 3, u));
      v += v < 32 ? 20 : -20;
    } else if (u - width / 2 < 0 || u + width / 2 > w || v < 10 || v > h - 10)
      return;
    const b = [u - width / 2, v - 10, u + width / 2, v + 10];
    if (
      !priority &&
      reserved.some(
        ([l, t, r, s]) => b[0] < r && b[1] < s && b[2] > l && b[3] > t,
      )
    )
      return;
    reserved.push(b);
    if (p.id) labels.push([...b, p]);
    g.fillStyle = priority ? gold : ink;
    g.beginPath();
    g.roundRect(b[0], v - 9.5, width, 19, 4);
    g.fill();
    g.fillStyle = priority ? "#111b1e" : color;
    g.fillText(text, u, v + 0.4);
  }
  g.textBaseline = "middle";
  g.textAlign = "center";
  if (k > 0.26) {
    for (const s of scooters) {
      if (s === player.board) continue;
      const [x, z] = screen(s);
      if (onScreen([x, z])) dot(x, z, k > 0.97 ? 4.6 : 3.4, mint);
    }
  }
  if (k > 0.073)
    for (const p of directory) {
      if (p.stop || p.host || (p.store && k < 0.52)) continue;
      const [x, z] = screen(p);
      if (onScreen([x, z]))
        dot(x, z, p.store ? 2.7 : 3.3, p.parkStop ? "#a6dcc9" : "#dbe8e5");
    }
  for (const s of new Set([target, selected])) {
    if (!s) continue;
    const [x, z] = screen(s);
    if (!onScreen([x, z])) continue;
    const name =
      s.store || s.host || s.parkStop || s.streetStop || s.pin ? s.name : s.id;
    dot(x, z, 6, gold);
    label(s, name, gold, true);
  }
  for (const friend of peers.values()) {
    const point = friend.zone === "world" ? friend : byId[friend.zone];
    if (point)
      label({ x: point.x, z: point.z }, censor(friend.name), "#76ffe5");
  }
  if (k < 0.18) {
    for (const [x, z, name] of [
      [42, 74, "UNIVERSITY OF WATERLOO"],
      [596, 870, "WATERLOO PARK"],
      [1250, 1490, "UPTOWN WATERLOO"],
      [1370, 276, "LAURIER"],
      [2020, 1100, "BRIDGEPORT"],
      [2550, -2040, "CONESTOGA MALL"],
    ])
      label({ x, z }, name, "#f0f5f0");
  } else
    for (const p of directory) {
      if (p === selected || p === target || p.host || (p.store && k < 0.93))
        continue;
      label(
        p,
        p.stop || p.parkStop || p.streetStop || p.store || p.id === "LZ"
          ? p.name
          : p.id,
        p.parkStop ? "#afe8d3" : "#f9f9f6",
      );
    }
  const [x, z] = screen(here);
  if (onScreen([x, z])) {
    g.translate(x, z);
    g.rotate(-player.angle);
    g.beginPath();
    g.moveTo(0, 12);
    g.lineTo(8, -8);
    g.lineTo(0, -5);
    g.lineTo(-8, -8);
    g.closePath();
    g.strokeStyle = ink;
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = gold;
    g.fill();
  }
  g.restore();
}
