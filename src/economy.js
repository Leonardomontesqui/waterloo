import { lazeez, outlets, storefronts } from "./directory.js";

export const startingMoney = 25;
export const firstCarry = 200;
export const maxMoney = 1e6;
export const studyPay = 5;
export const studyRest = 60000;
export const studyGap = 10000;

export const cents = (dollars) => Math.round(dollars * 100);

export const studySites = new Set([
  "AHS",
  "B2",
  "CMH",
  "CPH",
  "DC",
  "DWE",
  "E6",
  "FARM",
  "FNCC",
  "ICON",
  "LAZ",
  "LIB",
  "MC",
  "PI",
  "PSE",
  "SCH",
  "SH",
  "SLC",
  "STC",
  "TC",
  "WDH",
]);

const prices = new Map();
for (const { name, menu } of [
  lazeez,
  ...storefronts.map((place) => place.store),
  ...Object.values(outlets).flat(),
])
  for (const { title, cost } of menu) prices.set(name + "/" + title, cost);

export const priceOf = (store, item) => prices.get(store + "/" + item);
