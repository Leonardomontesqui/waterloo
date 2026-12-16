import { outlets } from "./directory.js";
import { fncc } from "./fred-nichols.js";
import { dining } from "./laurier-dining.js";

export function laurierDining(actions) {
  function counter(building, index, u, v, y, face) {
    const store = outlets[building][index];
    const [x, z] = (building === "FNCC" ? fncc : dining).point(u, v);
    actions.push({
      building,
      store,
      name: (store.kind === "retail" ? "Shop at " : "Order at ") + store.name,
      x,
      y,
      z,
      face,
      reach: 1.82,
    });
  }
  const terrace = [-10.307, -4.831, 0.645, 6.121, 11.597, 17.073];
  terrace.forEach((u, i) => counter("FNCC", i, u, 12.315, 0.094, Math.PI));
  counter("FNCC", 6, 0.614, 14.67, 4.192, Math.PI);
  counter("FNCC", 7, -13.111, 1.394, 4.177, Math.PI);
  counter("WDH", 0, -3.29, 5.82, 0.154, Math.PI / 2);
  counter("WDH", 1, -5.473, 9.85, 0.154, 0);
  counter("WDH", 2, -8.628, 9.85, 0.154, 0);

  const [x, z] = fncc.point(-23.658, -1.272);
  const [sx, sz] = dining.point(-32.993, 14.644);
  actions.push(
    {
      building: "FNCC",
      name: "Study in the Concourse",
      x,
      z,
      y: 4.177,
      reach: 2.21,
    },
    {
      building: "WDH",
      name: "Study in the Solarium",
      x: sx,
      z: sz,
      y: 4.162,
      reach: 1.78,
    },
  );
}
