import { segments } from "./moderation.js";
import { chatLimit } from "./session.js";

function words(text) {
  const span = document.createElement("span");
  for (const part of segments(text)) {
    if (!part.hidden) span.append(part.text);
    else {
      const hidden = document.createElement("span");
      hidden.className = "blurred";
      hidden.textContent = part.text;
      span.append(hidden);
    }
  }
  return span;
}

export function chatBox({ say, stop, notify }) {
  const box = document.getElementById("chat");
  const log = box.querySelector("ol");
  const form = box.querySelector("form");
  const input = form.querySelector("input");
  input.maxLength = chatLimit;
  let fade;
  function show(lines) {
    box.classList.toggle("quiet", !lines && form.hidden);
    clearTimeout(fade);
    if (lines && form.hidden)
      fade = setTimeout(() => box.classList.add("quiet"), 12000);
  }
  function open() {
    stop();
    input.placeholder = "Message everyone";
    form.hidden = false;
    show(false);
    input.focus();
  }
  function close() {
    input.value = "";
    form.hidden = true;
    input.blur();
    show(true);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    if (input.value.trim() && !say(input.value)) notify("Not connected");
    close();
  };
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (e.code === "Escape") {
      e.preventDefault();
      close();
    }
  };
  input.onkeyup = (e) => e.stopPropagation();
  input.onblur = () => {
    if (!form.hidden && !input.value.trim()) close();
  };
  function append(line) {
    log.append(line);
    while (log.children.length > 8) log.firstChild.remove();
    show(true);
    return line;
  }
  function add(name, text, mine) {
    const line = document.createElement("li");
    const who = words(name);
    who.className = mine ? "name mine" : "name";
    line.append(who, words(text));
    return append(line);
  }
  function event(text) {
    const line = document.createElement("li");
    line.className = "event";
    line.textContent = text;
    append(line);
  }
  function hint() {
    // Local to this player's log. Only form submissions go through say().
    add("System", "Press / to chat").classList.add("hint");
  }
  return { open, close, add, event, hint, typing: () => !form.hidden };
}
