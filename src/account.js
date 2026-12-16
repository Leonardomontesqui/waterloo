import { validLook } from "./appearance.js";
import {
  cents,
  firstCarry,
  maxMoney,
  priceOf,
  startingMoney,
  studyGap,
  studyPay,
  studyRest,
  studySites,
} from "./economy.js";
import { cleanName } from "./session.js";

// A new account keeps what the guest had, up to a limit. After that the
// browser can only change the name and the look.
export function settle(saved, input, now) {
  const name = cleanName(input?.name) || saved?.name || "";
  const look = validLook(input?.look) ? input.look : (saved?.look ?? null);
  if (saved) return { ...saved, name, look, at: now };
  const carried = Number(input?.money ?? startingMoney);
  const money =
    carried >= 0 ? cents(Math.min(carried, firstCarry)) / 100 : startingMoney;
  return { name, look, money, at: now };
}

function study(profile, { site }, now) {
  if (!studySites.has(site)) return { error: "You cannot study here" };
  const here = profile.studied?.[site] ?? -Infinity;
  const last = Math.max(-Infinity, ...Object.values(profile.studied ?? {}));
  if (now - here < studyRest || now - last < studyGap)
    return { error: "Take a break and come back in a minute" };
  return {
    profile: {
      ...profile,
      studied: { ...profile.studied, [site]: now },
      money: Math.min(maxMoney, cents(profile.money + studyPay) / 100),
    },
    item: site,
  };
}

function order(profile, { store, item }) {
  const cost = priceOf(store, item);
  if (cost === undefined) return { error: "That item is not for sale" };
  const left = cents(profile.money) - cents(cost);
  if (left < 0) return { error: "Not enough money" };
  return {
    profile: { ...profile, money: left / 100 },
    item: store + "/" + item,
  };
}

const actions = new Map([
  ["study", study],
  ["order", order],
]);

// The only way money moves. The server runs it for accounts and the browser
// runs it for guests. An entry describes the change for the payment record.
export function updateAccount(saved, input, now) {
  if (!input?.action) return { profile: settle(saved, input, now) };
  const act = actions.get(input.action);
  if (!act) return { error: "Unknown transaction" };
  const before = saved ?? settle(null, {}, now);
  const { profile, item, error } = act(before, input, now);
  if (error) return { error };
  if (profile === before) return { profile };
  return {
    profile,
    entry: {
      kind: input.action,
      item,
      cents: cents(profile.money) - cents(before.money),
    },
  };
}

export async function loadAccount() {
  try {
    const r = await fetch("/account", { cache: "no-store" });
    return r.ok ? await r.json() : { signedIn: false };
  } catch {
    return { signedIn: false };
  }
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// Retries reuse the request id, so a lost reply never pays or charges twice.
async function post(input) {
  const body = JSON.stringify(input);
  for (const wait of [600, 1800, 0]) {
    try {
      const r = await fetch("/account", {
        method: "POST",
        body,
        keepalive: true,
        headers: { "content-type": "application/json" },
      });
      if (r.status < 500) return { status: r.status, saved: await r.json() };
    } catch {}
    if (wait) await pause(wait);
  }
}

export function wallet(account, display, expired) {
  const { signedIn } = account;
  const opening = signedIn && !account.profile;
  let profile = account.profile ?? settle(
    null,
    { money: opening ? sessionStorage.getItem("guestMoney") : startingMoney },
    Date.now(),
  );
  if (signedIn && !opening) sessionStorage.removeItem("guestMoney");
  display(profile.money);
  let queue = Promise.resolve(),
    unanswered;
  function keepOnDevice(input) {
    const { profile: next, error } = updateAccount(profile, input, Date.now());
    if (error) return error;
    profile = next;
  }
  async function keepOnAccount(input) {
    const key = JSON.stringify(input);
    const id =
      unanswered?.key === key ? unanswered.id : crypto.randomUUID();
    const reply = await post(input.action ? { ...input, id } : input);
    unanswered = reply ? null : { key, id };
    if (!reply) return "Could not reach your account. Try again.";
    const { status, saved } = reply;
    if (status === 401) {
      expired();
      return "You are signed out. Sign in to save your progress.";
    }
    if (status !== 200) {
      if (saved.profile) profile = saved.profile;
      return saved.error || "Could not update your account";
    }
    profile = saved;
    if (opening) sessionStorage.removeItem("guestMoney");
  }
  async function submit(input) {
    const error = await (signedIn ? keepOnAccount : keepOnDevice)(input);
    display(profile.money);
    return error;
  }
  function send(input) {
    queue = queue.then(() => submit(input));
    return queue;
  }
  return {
    get money() {
      return profile.money;
    },
    save: (name, look) => send({ name, look, money: profile.money }),
    study: (site) => send({ action: "study", site }),
    order: (store, item) => send({ action: "order", store, item }),
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
