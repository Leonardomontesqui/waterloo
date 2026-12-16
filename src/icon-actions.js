import { iconTowers } from "./places.js";
import { lobbyAt, galleryHeight } from "./icon-floor.js";
import { amenitiesAt, amenityLift, amenityLevel } from "./icon-amenity-floor.js";
import { iconFloor } from "./icon-grade.js";
import { takeSeat } from "./campus-seat.js";

export function iconActions({ p, open, close, button, enter, lobbies, study, offer }) {
  function lift(name, floor) {
    const tower = iconTowers.find((entry) => entry.tower === name);
    open(tower.name);
    function visit(level) {
      close();
      if (level === amenityLevel) {
        const [x, z, walkAngle] = amenityLift(name);
        enter({ ...tower, walkIn: [x, z], walkHeight: level, walkAngle });
      } else {
        enter({
          ...tower,
          walkIn: tower.frame.point(-3.29 * tower.side, -6.725),
          walkHeight: level,
          walkAngle: tower.angle + Math.PI,
        });
      }
    }
    if (floor !== iconFloor)
      button("Lobby <b>G</b>", () => visit(iconFloor));
    if (floor !== galleryHeight)
      button("Study lounge <b>2</b>", () => visit(galleryHeight));
    if (floor !== amenityLevel)
      button("Amenities <b>8</b>", () => visit(amenityLevel));
  }

  return function nearby() {
    if (p.air || p.down || p.action || p.vault || p.car || p.board) return;
    const lobby = lobbyAt(p.x, p.z, p.y);
    if (!lobby && !amenitiesAt(p.x, p.z, p.y)) return;
    const active = lobby ? lobbies[lobby.tower] : lobbies.amenities;
    let nearest,
      best = Infinity;
    for (const point of active.actions) {
      if (Math.abs((point.y ?? 0) - p.y) > 0.61) continue;
      const d = Math.hypot(p.x - point.x, p.z - point.z);
      if (d < point.reach && d < best) {
        nearest = point;
        best = d;
      }
    }
    if (p.speed <= 2.8) {
      let seat;
      best = Math.min(best, 0.87);
      for (const chair of active.seats) {
        if (Math.abs(chair.approach[2] - p.y) > 0.24) continue;
        const d = Math.hypot(p.x - chair.approach[0], p.z - chair.approach[1]);
        if (d < best) {
          best = d;
          seat = chair;
        }
      }
      if (seat) return offer("Sit down", () => takeSeat(p, seat));
    }
    if (nearest?.kind === "lift") {
      const floor = !lobby ? amenityLevel : p.y > galleryHeight - 0.5 ? galleryHeight : iconFloor;
      offer(nearest.name, () => lift(nearest.tower ?? lobby.tower, floor));
    } else if (nearest?.kind === "study") {
      offer(nearest.name, () => study("ICON"));
    }
  };
}
