import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "../src/account.js";
import { startingMoney, firstCarry } from "../src/economy.js";

test("A new account keeps a clean name, a valid look and guest money up to a limit", () => {
  const first = settle(null, { name: " Goose  ", look: 3, money: 61.239 }, 1000);
  assert.deepEqual(first, { name: "Goose", look: 3, money: 61.24, at: 1000 });
  assert.equal(settle(null, { money: 1e9 }, 0).money, firstCarry);
  assert.equal(settle(null, {}, 0).money, startingMoney);
});

test("A save from the browser never changes the balance of an account", () => {
  const saved = { name: "Goose", look: 3, money: 40, at: 0 };
  for (const money of [500, 12.5, -4, "x"])
    assert.equal(settle(saved, { money }, 60000).money, 40);
});

test("Bad names and looks keep the saved values", () => {
  const saved = { name: "Goose", look: 3, money: 40, at: 0 };
  const next = settle(saved, { name: "<b>", look: -1, money: 40 }, 1);
  assert.equal(next.name, "Goose");
  assert.equal(next.look, 3);
});
