import { scooterGrid } from "./vehicle-grid.js";
import "./atlas.css";
import { censor } from "./moderation.js";
import { parkChart } from "./waterloo-park.js";
import { parkStops, streetStops } from "./map-view.js";
import { drawBusRoute } from "./bus-map.js";
import { openAtlas, atlasLabels } from "./large-map.js";
import { lotB } from "./lot-b.js";
import { point, length as islandLength } from "./island.js";
import { hospital } from "./hospital-platform.js";
import { allen } from "./ion-allen-route.js";
import { square, willis } from "./ion-uptown.js";
import { research, northfield, conestoga } from "./ion-north-route.js";
import { parkPoint, parkLength } from "./ion-park.js";
import { mobileGraphics } from "./render-budget.js";
import { outlets } from "./directory";
import { byId, places, iconTowers, distance, counterAction } from "./places";
import { width } from "./grounds";
import { tileSize } from "./city-plan.js";
export function maps(
  data,
  player,
  go,
  close,
  notify,
  peers,
  actions,
  preview,
  tracks,
  city,
  busRoutes,
) {
  const directory = [
    ...places,
    ...iconTowers,
    ...parkStops,
    ...streetStops,
    ...[...places, byId.SLCB].flatMap((host) =>
      (outlets[host.id] || []).map((store, counter) => {
        const zone = host.walkIn && counterAction(actions, host, counter);
        return {
          ...host,
          ...(zone && { x: zone.x, y: zone.y, z: zone.z }),
          name: store.name,
          host,
          counter,
        };
      }),
    ),
  ];
  const cache = document.createElement("canvas");
  const side = mobileGraphics ? 1152 : 2400;
  cache.width = cache.height = side;
  const g = cache.getContext("2d");
  g.translate(side / 2, side / 2);
  g.scale(side / 1800, side / 1800);
  function line(p, c, w = 0) {
    g.beginPath();
    p.forEach(([x, z]) => g.lineTo(x, z));
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    } else {
      g.fillStyle = c;
      g.fill();
    }
  }
  data.water.forEach((p) => line(p, "#366778"));
  data.paths.forEach(([t, p]) =>
    line(p, width(t) > 4 ? "#65716d" : "#3f4d49", width(t) * 0.81),
  );
  line(lotB, "#53605d");
  // Share the running lines with the bogies. The street tracks extend
  // beyond the campus and park canvases, so cache them in map coordinates.
  const streetRails = new Path2D();
  const northRails = new Path2D();
  const platforms = new Path2D();
  for (const site of [willis, square]) {
    platforms.moveTo(...site.point(0));
    platforms.lineTo(...site.point(site.length));
  }
  if (tracks[0]?.conestoga != null) {
    for (const site of [research, northfield, allen, hospital]) {
      platforms.moveTo(...site.point(0));
      platforms.lineTo(...site.point(site.length));
    }
    for (const side of [-1, 1]) {
      const r = side * (conestoga.edge + conestoga.width / 2);
      platforms.moveTo(...conestoga.point(0, r));
      platforms.lineTo(...conestoga.point(conestoga.length, r));
    }
    for (const rail of [tracks[0], tracks[1].west]) {
      const end = rail.sample(rail.start);
      northRails.moveTo(end.x, end.z);
      for (let s = rail.start + 5; s < 0; s += 5) {
        const { x, z } = rail.sample(s);
        northRails.lineTo(x, z);
      }
      const start = rail.sample(0);
      northRails.lineTo(start.x, start.z);
    }
  }
  for (const rail of tracks) {
    const path = [];
    for (let s = 0; s < rail.junction; s += 5) {
      const { x, z } = rail.sample(s);
      path.push([x, z]);
    }
    line(path, "#75c6df", 2);
    const start = rail.sample(rail.junction);
    streetRails.moveTo(start.x, start.z);
    for (let s = rail.junction + 3; s < rail.length; s += 3) {
      const { x, z } = rail.sample(s);
      streetRails.lineTo(x, z);
    }
    const end = rail.sample(rail.length);
    streetRails.lineTo(end.x, end.z);
  }
  line([point(0), point(islandLength)], "#f8d671", 4.45);
  line([parkPoint(0), parkPoint(parkLength)], "#f8d671", 4.45);
  data.buildings.forEach(([id, , , , p]) =>
    line(p, id ? "#808884" : "#515d5c"),
  );
  const drawPark = parkChart(mobileGraphics, tracks);
  const radar = document.querySelector("#radar").getContext("2d");
  let target = null,
    selected;
  function draw(g, x, z, scale, angle, mini, interior, atlas) {
    const { width: w, height: h } = g.canvas;
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(angle);
    g.scale(scale, scale);
    g.translate(-x, -z);
    if (atlas) atlas.drawTiles(g, atlas.view);
    else
      for (const tile of city?.tiles.values() ?? [])
        if (tile.chart)
          g.drawImage(tile.chart, ...tile.origin, tileSize, tileSize);
    g.drawImage(cache, -900, -900, 1800, 1800);
    drawPark(g);
    g.strokeStyle = "#75c6df";
    g.lineWidth = 2;
    g.stroke(streetRails);
    if (atlas || z - (w + h) / (2 * scale) < 0) g.stroke(northRails);
    g.strokeStyle = "#f8d671";
    g.lineWidth = 4.1;
    g.stroke(platforms);
    if (atlas) {
      if (atlas.route) drawBusRoute(g, atlas.route, scale / atlas.ratio);
      atlasLabels(
        g,
        atlas,
        atlas.route?.points ?? directory,
        selected,
        target,
        player,
        peers,
        byId,
        interior || player,
      );
      g.restore();
      return;
    }
    const radius = Math.hypot(w, h) / (2 * scale) + 25;
    function marker(p, label, color, size) {
      if (Math.abs(p.x - x) > radius || Math.abs(p.z - z) > radius) return;
      g.save();
      g.translate(p.x, p.z);
      g.rotate(-angle);
      g.scale(1 / scale, 1 / scale);
      g.fillStyle = color;
      g.font = "bold " + size + "px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeStyle = "#121b1c";
      g.lineWidth = 5;
      g.strokeText(label, 0, 0);
      g.fillText(label, 0, 0);
      g.restore();
    }
    for (const p of directory)
      if ((!p.store && !p.host) || p === selected || p === target)
        marker(
          p,
          p.id.length > 7 ? "◆" : p.id,
          p === target ? "#ffd137" : "#fff",
          mini ? 23 : 24,
        );
    for (const s of scooterGrid.near({ x, z }, radius))
      if (s !== player.board) marker(s, "●", "#a6ed45", mini ? 22 : 16);
    if (target?.pin) marker(target, "◆", "#ffd137", 24);
    for (const friend of peers.values()) {
      const point = friend.zone === "world" ? friend : byId[friend.zone];
      if (point)
        marker(point, mini ? "◆" : censor(friend.name), "#57ede2", mini ? 24 : 22);
    }
    const here = interior || player;
    g.translate(here.x, here.z);
    g.rotate(-player.angle);
    g.scale(1 / scale, 1 / scale);
    g.beginPath();
    g.moveTo(0, 18);
    g.lineTo(13, -13);
    g.lineTo(0, -7);
    g.lineTo(-13, -13);
    g.closePath();
    g.lineWidth = 5;
    g.strokeStyle = "#141618";
    g.stroke();
    g.fillStyle = "#ffca0b";
    g.fill();
    g.restore();
  }
  function indoor(g, room, yaw, zone) {
    const size = g.canvas.width,
      scale = (size - 42) / Math.hypot(room.w, room.d);
    g.clearRect(0, 0, size, size);
    g.save();
    g.translate(size / 2, size / 2);
    g.rotate(yaw);
    g.scale(scale, scale);
    g.fillStyle = "#334346";
    g.fillRect(-room.w / 2, -room.d / 2, room.w, room.d);
    g.fillStyle = "#859190";
    for (const [x, z, w, d] of room.layout)
      g.fillRect(
        x - w / 2,
        z - d / 2,
        Math.max(w, 2 / scale),
        Math.max(d, 2 / scale),
      );
    function dot(x, z, color) {
      g.beginPath();
      g.arc(x, z, 9 / scale, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
    }
    for (const a of room.actions) dot(a.x, a.z, "#ffd137");
    for (const friend of peers.values())
      if (friend.zone === zone) dot(friend.x, friend.z, "#57ede2");
    dot(...room.entrance, "#93ebae");
    g.translate(player.x, player.z);
    g.rotate(-player.angle);
    g.scale(1 / scale, 1 / scale);
    g.beginPath();
    g.moveTo(0, 14);
    g.lineTo(11, -12);
    g.lineTo(0, -9);
    g.lineTo(-11, -12);
    g.closePath();
    g.fillStyle = "white";
    g.fill();
    g.restore();
  }
  function tick(yaw, interior, room) {
    if (interior) indoor(radar, room, yaw, interior.id);
    if (!interior) draw(radar, player.x, player.z, 1.44, yaw, true);
    const el = document.querySelector("#target");
    el.hidden = !target || !!interior;
    if (!el.hidden) {
      const angle =
        Math.atan2(target.x - player.x, -(target.z - player.z)) + yaw;
      const rise = (target.y ?? player.y) - player.y;
      el.textContent =
        "↑↗→↘↓↙←↖"[(Math.round((angle * 4) / Math.PI) + 8000) % 8] +
        "   " +
        (target.id.length > 7 ? target.name : target.id) +
        "   " +
        Math.round(distance(target, player)) +
        " m" +
        (rise > 1.85 ? ", upstairs" : rise < -1.85 ? ", downstairs" : "");
      if (distance(target, player) < 5 && Math.abs(rise) <= 1.85) {
        notify("Reached " + target.name);
        target = null;
      }
    }
  }
  function open(panel, interior) {
    openAtlas(panel, {
      draw,
      directory,
      player,
      interior,
      target,
      city,
      routes: busRoutes?.(),
      select(p, request) {
        selected = p;
        if (request) preview?.(p);
      },
      pin(p) {
        target = target === p ? null : p;
        close();
      },
      travel(p) {
        target = null;
        go(p);
        close();
      },
    });
  }
  return { tick, open };
}
