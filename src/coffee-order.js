import { beginReach, contactTime, tapPhase } from "./ion-fare.js";
import { smoothstep } from "./ease.js";

// Coordinate the register, the in-world sales point and map arrival.
// Negative Z faces the public concourse. The pick-up surface and small
// horizontal WatCard pad use their own hand targets.
export const register = Object.freeze({
  x: 207.168,
  z: -106.15,
  y: 1.081,
  nx: 0,
  nz: -1,
  flat: true,
  machine: true,
});
export const pickup = Object.freeze({
  x: 210.839,
  z: -106.087,
  y: 1.055,
  nx: 0,
  nz: -1,
  machine: true,
  collect: true,
});
export const front = Object.freeze({
  x: 207.233,
  z: -107.08,
  y: 0.046,
  face: Math.PI,
});
// The signs at each end used to be outside a radius measured from the
// midpoint. Limit the transaction to the clear customer side of the main hall.
export function atCounter(p) {
  return (
    p.x >= 205.534 &&
    p.x < 211.968 &&
    p.z >= -108.966 &&
    p.z <= -106.249 &&
    Math.abs(p.y - 0.046) < 0.29 &&
    !p.indoor &&
    !p.air &&
    !p.board &&
    !p.car &&
    !p.down &&
    !p.seated
  );
}
export function coffeeTill(store) {
  let order = null;
  let serial = 0;
  return {
    get order() {
      return order;
    },
    label(p) {
      if (!atCounter(p) || p.tap || p.action) return;
      if (!order) return "Order at " + store.name;
      if (order.left > 0) return "Check order #" + order.number;
      return "Pick up " + order.item.title;
    },
    buy(p, item, balance) {
      if (
        order ||
        !store.menu.includes(item) ||
        item.cost > balance ||
        !atCounter(p)
      )
        return false;
      // Charge at physical contact only. Looking elsewhere, switching rooms
      // or fast travelling before the tap will discard this pending request.
      return beginReach(p, { ...register, item });
    },
    cancel(pending) {
      if (order === pending) order = null;
    },
    step(dt) {
      if (!order || order.left <= 0) return false;
      order.left = Math.max(0, order.left - dt);
      return !order.left;
    },
    collect(p) {
      if (!order || order.left > 0 || !atCounter(p)) return false;
      const drink = ["hot", "iced"].includes(order.item.pack);
      return beginReach(p, {
        ...pickup,
        drink,
        item: order.item,
        number: order.number,
        duration: drink ? 2.04 : 1.39,
      });
    },
    contact(p, pad, balance) {
      if (
        p.tap?.reader !== pad ||
        tapPhase(p.tap) < contactTime - 1e-6 ||
        !atCounter(p) ||
        !store.menu.includes(pad.item) ||
        Math.hypot(p.x - pad.x, p.z - pad.z) > 0.64
      )
        return;
      if (pad.collect) {
        if (
          !order ||
          order.number !== pad.number ||
          order.item !== pad.item ||
          order.left > 0
        )
          return;
        order = null;
        p.boost = Math.max(p.boost, 60);
        return "picked";
      }
      if (
        order ||
        pad.item.cost > balance ||
        pad.x !== register.x ||
        pad.z !== register.z
      )
        return;
      const time =
        pad.item.pack === "iced" ? 4.22 : pad.item.pack === "hot" ? 3.92 : 3.62;
      serial = (serial % 99) + 1;
      order = { item: pad.item, number: serial, left: time };
      return "paid";
    },
  };
}

// Grip point relative to the grounded player's feet. During contact the
// hand and the prop use this exact same curve. Lift clear of the stone,
// lead with the elbow, bring lid (or straw) to the lips and lower it.
const blend = (a, b, t) => smoothstep((t - a) / (b - a));
export function holdOrder(time, target) {
  const lift = blend(contactTime, 0.924, time);
  const sip = target.drink
    ? blend(0.88, 1.226, time) * (1 - blend(1.476, 1.812, time))
    : 0;
  const hot = target.item.pack === "hot";
  const finish = target.duration;
  const stow = blend(finish - 0.329, finish - 0.065, time);
  const curl =
    blend(0.399, 0.596, time) * (1 - blend(finish - 0.226, finish, time));
  const weight =
    blend(0.215, 0.518, time) * (1 - blend(finish - 0.286, finish, time));
  // The other two items are packed in a bag or folded carton.
  const mid = target.drink ? 0.072 : 0.066;
  return {
    x: -0.164 - 0.037 * lift + (hot ? 0.203 : 0.21) * sip - 0.084 * stow,
    y:
      target.y +
      mid -
      front.y +
      0.198 * lift +
      (hot ? 0.223 : 0.124) * sip -
      0.306 * stow,
    z: 0.575 - 0.244 * lift - (hot ? 0.136 : 0.17) * sip - 0.152 * stow,
    pitch: sip * (hot ? -0.514 : -0.166),
    curl,
    weight,
    lift,
    sip,
    stow,
    mid,
  };
}
