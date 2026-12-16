import { customLook, traitsOf, outerwear, saveProfile } from "./appearance.js";
import { choices, shuffle, standardFit, styled, swatches } from "./traits.js";
import { cleanName } from "./session.js";
import { studio } from "./studio.js";
import "./start.css";

const paths = {
  compare:
    "M12 2v20M8 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M3 12l5-5m-5 10 5-5m-3 8 3-3",
  shuffle:
    "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5m4-5C15 8 16 6 18 6h3m-3-3 3 3-3 3",
  reset: "M4 10a8.5 8.5 0 1 1 .7 6M4 4v6h6",
  adjust:
    "M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M7 4h4v4H7zM13 10h4v4h-4zM8 16h4v4H8z",
  next: "m9 5 7 7-7 7",
  prev: "m15 5-7 7 7 7",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  left: "m9 6-6 6 6 6M3 12h11a7 7 0 0 1 7 7",
  right: "m15 6 6 6-6 6M21 12H10a7 7 0 0 0-7 7",
  closer: "M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7M6 9h6m-3-3v6",
  wider: "M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7M6 9h6",
  check: "m4 12 5 5 11-11",
  body: "M15.5 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 21l-1-5c0-2 3-3.5 6-4h4c3 .5 6 2 6 4l-1 5M8 17v4m8-4v4",
  face: "M7 3H3v4m14-4h4v4M3 17v4h4m14-4v4h-4M8 10v1m8-1v1M9 15q3 3 6 0",
  hair: "M10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m11 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 15.5 20 3M4 3l11 12.5",
  details:
    "M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9Zm9 0v5m-2.5-2.5h5M19 17v4m-2-2h4",
  gear: "M10 14a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 1 1 8.5 0Zm12.5 0a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 1 1 8.5 0ZM10 14q2-2 4 0M2 12l3-7h2m15 7-3-7h-2",
  outfit: "m8 3-6 3 2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const action = (id, label, symbol = id) =>
  `<button type="button" data-action="${id}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
const sections = [
  ["Body", 1, ["sex", "build", "face", "shape", "skin", "complexion"]],
  ["Face", 2, ["eyes", "iris", "otherEye", "nose", "jaw", "lips"]],
  ["Hair", 2, ["hair", "shade", "dye", "tips", "brow", "beard"]],
  ["Details", 2, ["liner", "shadow", "blush", "lipColour", "ink", "scar"]],
  ["Gear", 2, ["hat", "hatColour", "glasses", "earrings", "piercing", "metal"]],
  ["Outfit", 0, ["outfit", "fabric", "pattern", "accent", "pants", "shoes"]],
];
const labels = {
  build: "Build",
  shoulders: "Shoulders",
  chest: "Chest",
  arms: "Arms",
  waist: "Waist",
  hips: "Hips",
  legs: "Legs",
  face: "Face preset",
  shape: "Face shape",
  skin: "Skin tone",
  complexion: "Complexion",
  eyes: "Eye shape",
  iris: "Eye colour",
  otherEye: "Right eye",
  nose: "Nose",
  jaw: "Jaw",
  lips: "Lips",
  lipColour: "Lip colour",
  hair: "Hairstyle",
  shade: "Hair colour",
  dye: "Dye style",
  tips: "Second colour",
  brow: "Eyebrows",
  beard: "Facial hair",
  liner: "Eyeliner",
  shadow: "Eye shadow",
  blush: "Blush",
  ink: "Face art",
  scar: "Scar",
  hat: "Headwear",
  hatColour: "Headwear colour",
  glasses: "Eyewear",
  earrings: "Earrings",
  piercing: "Piercing",
  metal: "Accessory colour",
  outfit: "Outfit",
  fabric: "Top colour",
  pattern: "Pattern",
  accent: "Pattern colour",
  pants: "Trousers",
  shoes: "Shoes",
};
const buildFields = Object.keys(standardFit);

function field(key) {
  const label = labels[key],
    list = choices[key];
  if (key === "sex")
    return `<div class="trait sex" role="group" aria-label="Sex"><span>Sex</span>
    <div>${list.map((name, i) => `<button type="button" data-trait="sex" data-index="${i}">${name}</button>`).join("")}</div></div>`;
  if (swatches[key]) {
    const cols = Math.min(10, list.length);
    const showNames = key !== "skin";
    const output = showNames ? `<output id="${key}-name"></output>` : "";
    const buttons = swatches[key].map(([name, hex], i) => {
      const title = showNames ? ` title="${name}"` : "";
      return `<button type="button" data-trait="${key}" data-index="${i}" aria-label="${name}"${title} style="--tone:${hex || "var(--original)"}">${icon("check")}</button>`;
    });
    return `<div class="colour" data-field="${key}" role="group" aria-label="${label}"><div>${label}${output}</div>
    <div class="samples" style="--cols:${cols}">${buttons.join("")}</div></div>`;
  }
  const edit =
    key === "build"
      ? `<button type="button" data-action="adjust" aria-label="Adjust build" aria-controls="fit" title="Adjust build">${icon("adjust")}<span>Edit</span></button>`
      : "";
  return `<div class="trait">
   <span><label for="${key}">${label}</label>${edit}</span>
   <div class="stepper">
     ${action("prev", "Previous " + label.toLowerCase())}
     <select id="${key}">${list.map((name, i) => `<option value="${i}">${name}</option>`).join("")}</select>
     ${action("next", "Next " + label.toLowerCase())}
   </div>
 </div>`;
}

function panel([name, , fields], i) {
  const fit =
    i === 0
      ? `
    <div id="fit" role="group" aria-label="Body proportions" hidden>
      <div class="fit-controls">
        <button type="button" data-action="back" aria-label="Back to body">${icon("prev")}Body</button>
        <strong></strong>
        <button type="button" data-action="clear">${icon("reset")}Reset build</button>
      </div>
      ${buildFields.map(field).join("")}
    </div>`
      : "";
  return `<div class="trait-page" data-section="${name.toLowerCase()}" role="tabpanel" id="page-${i}" aria-labelledby="tab-${i}" hidden>${fields.map(field).join("")}${fit}</div>`;
}

export function startScreen({ name, look, fresh }, game, done, { editing, signIn } = {}) {
  const entryLook = look;
  const form = document.createElement("form");
  form.id = "start";
  form.innerHTML = `
   <div class="stage">
     <div class="word">University of Waterloo</div>
     <div class="tools">${action("compare", "Hold to compare with original")}${action("reset", "Reset appearance")}${action("shuffle", "Randomize character")}</div>
     <div class="turntable">
       ${action("left", "Rotate left")}${action("right", "Rotate right")}
       <i></i>${action("wider", "Zoom out")}${action("closer", "Zoom in")}
     </div>
     <span role="status" hidden>Loading character…</span>
   </div>
   <div class="settings">
    <h2>${editing ? "Edit character" : "Create character"}</h2>
    <div class="tabs" role="tablist" aria-label="Character settings">${sections
      .map(
        ([name], i) => `
       <button type="button" role="tab" id="tab-${i}" aria-controls="page-${i}">${icon(name.toLowerCase())}${name}</button>`,
      )
      .join("")}</div>
    <div class="fields">
      ${sections.map(panel).join("")}
    </div>
    <div class="join">
      <div class="pack" hidden>Some character options couldn’t load. <button type="button">Retry</button></div>
      <label for="player-name">Display name <small id="name-hint" aria-live="polite"></small></label>
      <input id="player-name" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name" aria-describedby="name-hint" required>
      <button class="gold" type="submit">${editing ? "Save" : "Play " + icon("arrow")}</button>
      ${editing ? '<button type="button" class="side" data-action="cancel">Cancel</button>' : signIn ? '<button type="button" class="side save" data-action="sign-in">Sign in with Google to save your progress</button>' : ""}
    </div>
   </div>`;
  document.body.classList.add("choosing");
  document.body.append(form);
  const find = (s) => form.querySelector(s);
  const all = (s) => [...form.querySelectorAll(s)];
  const input = find("input"),
    hint = find("small"),
    play = find("button[type=submit]");
  const stage = find(".stage"),
    loading = find("[role=status]"),
    warning = find(".pack");
  const tabs = all("[role=tab]"),
    panels = all("[role=tabpanel]");
  const tool = (id) => find('[data-action="' + id + '"]');
  const fit = find("#fit");
  const compare = tool("compare"),
    word = find(".word"),
    title = word.textContent;
  const preview = studio(game, stage);
  const original = traitsOf(look);
  const before = customLook(original);
  const edited = new Set();
  let current = { ...original },
    comparing = false,
    wait = 0,
    level = 1;
  input.value = name;
  function availableFields() {
    const basic = !game.cast.detailed;
    warning.hidden = !basic;
    tool("shuffle").hidden = basic;
    const supported = (key) =>
      !basic || ["sex", "outfit", "fabric"].includes(key);
    sections.forEach(([, , fields], i) => {
      tabs[i].hidden = !fields.some(supported);
      fields.forEach((key, j) => {
        panels[i].children[j].hidden = !supported(key);
      });
    });
  }
  find(".pack button").onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      await game.cast.retryPortrait();
      availableFields();
      update();
    } catch {
      b.textContent = "Try again";
    } finally {
      b.disabled = false;
    }
  };
  function validate() {
    const invalid = !cleanName(input.value);
    input.setAttribute("aria-invalid", invalid && !!input.value);
    hint.textContent =
      invalid && input.value
        ? "Use letters, numbers, spaces or . _ ' -"
        : "Visible to other players";
    compare.disabled = !loading.hidden || look === before;
    play.disabled = invalid || !loading.hidden || comparing;
  }
  // Preview the saved settings on the same rig, at the current turn and
  // zoom. Comparing never changes the controls or what Play will save.
  function compareOriginal(active) {
    if (active && (compare.disabled || !game.cast.available(before))) return;
    comparing = active;
    compare.setAttribute("aria-pressed", active);
    word.textContent = active ? "Original" : title;
    word.classList.toggle("comparing", active);
    validate();
  }
  compare.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    compare.setPointerCapture(e.pointerId);
    compareOriginal(true);
  };
  const endComparison = () => {
    if (comparing) compareOriginal(false);
  };
  compare.onlostpointercapture = compare.onblur = endComparison;
  window.addEventListener("blur", endComparison);
  compare.onkeydown = compare.onkeyup = (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    compareOriginal(e.type === "keydown");
  };
  function update() {
    look = customLook(current);
    const adjusted = buildFields.some(
      (key) => current[key] !== standardFit[key],
    );
    find("#fit strong").textContent = choices.build[current.build];
    tool("clear").disabled = !adjusted;
    tool("adjust").classList.toggle("adjusted", adjusted);
    tool("adjust").querySelector("span").textContent = adjusted
      ? "Edited"
      : "Edit";
    for (const el of all("select")) el.selectedIndex = current[el.id];
    for (const el of all("[data-trait]"))
      el.setAttribute(
        "aria-pressed",
        Number(el.dataset.index) === current[el.dataset.trait],
      );
    const colours = {
      fabric: outerwear[current.outfit].colour,
      pants: "#38425a",
      shoes: "#d5d1c2",
      lipColour: "#b1766a",
      metal: "#95989b",
    };
    for (const [key, palette] of Object.entries(swatches)) {
      const value = current[key];
      const output = find("#" + key + "-name");
      if (output) output.textContent = palette[value][0];
      find('[data-trait="' + key + '"]').style.setProperty(
        "--original",
        colours[key] ?? "transparent",
      );
    }
    if (game.cast.detailed) {
      const { hair, dye, hat, glasses, earrings, piercing, pattern } = current;
      find("#dye").closest(".trait").hidden = hair === 10;
      for (const [key, needed] of Object.entries({
        tips: hair !== 10 && dye,
        hatColour: hat,
        metal: glasses || earrings || piercing,
        accent: pattern,
      }))
        find('[data-field="' + key + '"]').hidden = !needed;
    }
    loading.hidden = game.cast.available(look);
    wait = 0;
    loading.textContent = "Loading character…";
    compareOriginal(false);
  }
  for (const el of all("[data-trait]")) {
    el.onclick = () => {
      const { trait, index } = el.dataset;
      current[trait] = Number(index);
      edited.add(trait);
      if (trait === "fabric" || trait === "accent") zoom(1);
      if (trait === "pants" || trait === "shoes") zoom(0);
      // Only restyle a new profile. Keep explicitly chosen styles when
      // switching between bodies.
      if (trait === "sex" && fresh) {
        const restyled = shuffle(current);
        for (const key of styled)
          if (!edited.has(key)) current[key] = restyled[key];
      }
      if (trait === "sex" && level === 2) zoom(1);
      update();
    };
  }
  for (const select of all("select")) {
    const change = (step) => {
      edited.add(select.id);
      current[select.id] =
        (select.selectedIndex + select.length + step) % select.length;
      if (select.id === "build") {
        Object.assign(current, standardFit);
        zoom(0, true);
      }
      if (select.id === "pattern") zoom(1);
      if (select.id === "outfit") zoom(0);
      if (["face", "shape", "complexion"].includes(select.id)) zoom(2);
      update();
    };
    select.onchange = () => change(0);
    select.previousElementSibling.onclick = () => change(-1);
    select.nextElementSibling.onclick = () => change(1);
  }
  function editFit(open) {
    fit.hidden = !open;
    panels[0].classList.toggle("editing", open);
    find(".fields").scrollTop = 0;
  }
  tool("adjust").onclick = () => {
    editFit(true);
    zoom(0, true);
    tool("back").focus({ preventScroll: true });
  };
  tool("back").onclick = () => {
    editFit(false);
    tool("adjust").focus({ preventScroll: true });
  };
  tool("clear").onclick = () => {
    Object.assign(current, standardFit);
    update();
  };
  fit.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      tool("back").click();
    }
  };
  function zoom(target, instant = false) {
    level = Math.max(0, Math.min(2, target));
    preview.zoom(level, instant);
    tool("wider").disabled = level === 0;
    tool("closer").disabled = level === 2;
  }
  function show(index) {
    editFit(false);
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    zoom(sections[index][1]);
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => show(i);
    tab.onkeydown = (e) => {
      const visible = tabs.filter((t) => !t.hidden);
      const current = visible.indexOf(tab);
      const target = {
        ArrowRight: visible[(current + 1) % visible.length],
        ArrowLeft: visible.at(current - 1),
        Home: visible[0],
        End: visible.at(-1),
      }[e.key];
      if (target === undefined) return;
      e.preventDefault();
      target.click();
      target.focus();
    };
  });
  tool("shuffle").onclick = () => {
    current = shuffle(current);
    edited.add("hair");
    edited.add("brow");
    update();
  };
  tool("reset").onclick = () => {
    current = { ...original };
    edited.clear();
    preview.reset();
    update();
  };
  tool("left").onclick = () => preview.turn(-Math.PI / 4);
  tool("right").onclick = () => preview.turn(Math.PI / 4);
  tool("wider").onclick = () => zoom(level - 1);
  tool("closer").onclick = () => zoom(level + 1);
  let lastX;
  stage.onpointerdown = (e) => {
    if (e.target !== stage || !e.isPrimary) return;
    stage.setPointerCapture(e.pointerId);
    lastX = e.clientX;
  };
  stage.onpointermove = (e) => {
    if (!stage.hasPointerCapture(e.pointerId)) return;
    preview.turn((e.clientX - lastX) * 0.014);
    lastX = e.clientX;
  };
  stage.onwheel = (e) => {
    e.preventDefault();
    zoom(level - Math.sign(e.deltaY));
  };
  input.oninput = validate;
  function finish(chosen, chosenLook) {
    window.removeEventListener("blur", endComparison);
    game.avatar.detail(0, chosenLook);
    preview.dispose();
    form.remove();
    document.body.classList.remove("choosing");
    done(chosen, chosenLook);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const chosen = cleanName(input.value);
    if (!chosen || play.disabled) return;
    finish(chosen, look);
  };
  if (editing) tool("cancel").onclick = () => finish(name, entryLook);
  if (signIn)
    tool("sign-in").onclick = () => {
      saveProfile(cleanName(input.value) || name, look);
      location.href = signIn();
    };
  availableFields();
  show(0);
  update();
  if (matchMedia("(pointer: fine)").matches)
    input.focus({ preventScroll: true });
  return (dt) => {
    if (!loading.hidden) {
      if (game.cast.available(look)) {
        loading.hidden = true;
        validate();
      } else {
        wait += dt;
        if (wait > 8 && wait - dt <= 8)
          loading.textContent = "Still loading. Try a different outfit or sex.";
      }
    }
    preview.draw(comparing ? 0 : dt, comparing ? before : look, loading.hidden);
  };
}
