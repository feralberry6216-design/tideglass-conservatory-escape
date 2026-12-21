// panels.js — close-up views that open over the room: the clock you set,
// the books you pull, the note you read, and the door's three locks.
// Each builder returns HTML; main.js binds the buttons by data-action.

import { DIAL_SYMBOLS, DIAL_NAMES } from "./state.js";

function shell(title, sub, body) {
  return `<div class="panel-card" role="dialog" aria-label="${title}">
    <button class="panel-close" type="button" data-action="close" aria-label="Close">✕</button>
    <h2>${title}</h2>
    <p class="sub">${sub}</p>
    ${body}
  </div>`;
}

export function chartPanel() {
  return shell("The tide chart", "Pinned beside the clock, in the gardener's careful hand:", `
    <div class="note-paper">
      <strong>TIDE CHART — glasshouse door</strong><br>
      Low water … 1:18<br>
      <strong>High tide … 7:42</strong> — the door seals itself then.<br>
      <em>The clock lies. Set it true, and it will give up what it keeps.</em>
      <div class="sig">— M.</div>
    </div>
    <div class="panel-actions"><button type="button" data-action="close">Back to the room</button></div>`);
}

export function notePanel() {
  return shell("The gardener's note", "Pinned to the potting desk, weighted with a shell:", `
    <div class="note-paper">
      If the tide shuts you in, don't force the door — it has three tempers.<br><br>
      For the shelf: <strong>pull what climbs, then what glows, then what floods.</strong>
      The safe behind the books keeps the brass key.<br><br>
      The painting remembers the dials. The moon remembers the numbers,
      once the orrery turns.
      <div class="sig">— M., night gardener</div>
    </div>
    <div class="panel-actions"><button type="button" data-action="close">Back to the room</button></div>`);
}

export function paintingPanel(state) {
  const revealed = state.orreryWound;
  return shell("“Moon, Star, Sun”", revealed
    ? "Moonlight from the turning orrery falls across the canvas — and something written in silver ink answers it."
    : "A small oil painting of the night sky over the glasshouse. Three symbols are painted large, in order:", `
    <div class="big-readout" aria-label="Painting symbols">${revealed ? "☾ ★ ☀&ensp;3814" : "☾&ensp;★&ensp;☀"}</div>
    <p class="sub">${revealed
      ? "Silver numbers glow under the symbols: <strong>3 · 8 · 1 · 4</strong>. A keypad code, hidden in plain sight all along."
      : "Moon, then Star, then Sun. The order feels deliberate — like a combination. Faint silver lines under the paint catch the light, but won't read yet."}</p>
    <div class="panel-actions"><button type="button" data-action="close">Back to the room</button></div>`);
}

export function clockPanel(state) {
  const hh = String(state.clock.hour).padStart(2, "0");
  const mm = String(state.clock.minute).padStart(2, "0");
  return shell("The stopped clock", state.clock.solved
    ? "It ticks again, true and steady. Its case stands open, empty now."
    : "The hands are stuck, but they move when you push them. The tide chart said high tide is <strong>7:42</strong>.", `
    <div class="big-readout" id="clockReadout">${hh}:${mm}</div>
    <div class="stepper-row">
      <div class="stepper"><span class="lab">Hour</span>
        <button type="button" data-action="hour-down" aria-label="Hour down">−</button>
        <button type="button" data-action="hour-up" aria-label="Hour up">+</button></div>
      <div class="stepper"><span class="lab">Minutes</span>
        <button type="button" data-action="min-down5">−5</button>
        <button type="button" data-action="min-down" aria-label="Minute down">−</button>
        <button type="button" data-action="min-up" aria-label="Minute up">+</button>
        <button type="button" data-action="min-up5">+5</button></div>
    </div>
    <div class="panel-actions">
      <button type="button" class="primary" data-action="wind-clock">🕰️ Wind the clock</button>
      <button type="button" data-action="close">Step back</button>
    </div>`);
}

const BOOKS = [
  { id: "sun", glyph: "☀", name: "Sun", color: "#8a5a1e", h: 128 },
  { id: "vine", glyph: "🌿", name: "Vine", color: "#2e5d3a", h: 142 },
  { id: "stone", glyph: "🪨", name: "Stone", color: "#4c4c58", h: 118 },
  { id: "moon", glyph: "☾", name: "Moon", color: "#31456e", h: 148 },
  { id: "fern", glyph: "🍃", name: "Fern", color: "#37594a", h: 124 },
  { id: "tide", glyph: "🌊", name: "Tide", color: "#17506e", h: 138 },
];

export function booksPanel(state) {
  if (state.safeOpen) {
    return shell("The safe behind the books", state.keyTaken
      ? "The little safe stands open and empty. The shelf has given up its secret."
      : "The three books click home and a section of shelf swings aside. Inside the safe, on green felt:", `
      <div class="big-readout">${state.keyTaken ? "·" : "🗝️"}</div>
      <div class="panel-actions">
        ${state.keyTaken ? "" : `<button type="button" class="primary" data-action="take-key">Take the brass key</button>`}
        <button type="button" data-action="close">Step back</button>
      </div>`);
  }
  const dots = [0, 1, 2].map(i => i < state.booksPulled.length ? "●" : "○").join(" ");
  const row = BOOKS.map(b => `
    <button type="button" class="book ${state.booksPulled.includes(b.id) ? "pulled" : ""}"
      style="background:${b.color};height:${b.h}px" data-action="pull-book" data-book="${b.id}"
      aria-label="Pull the ${b.name} book">
      <span class="glyph">${b.glyph}</span><span>${b.name}</span>
    </button>`).join("");
  return shell("The gardener's shelf", "Six books sit slightly proud of the others, as if pulled often. The note said: <strong>what climbs, what glows, what floods</strong>.", `
    <div class="book-row">${row}</div>
    <div class="seq-dots" aria-label="Books pulled so far">${dots}</div>
    <div class="panel-actions"><button type="button" data-action="close">Step back</button></div>`);
}

export function doorPanel(state, hasKey) {
  const row = (action, icon, name, desc, open, st) => `
    <button type="button" class="lock-row ${open ? "open" : ""}" data-action="${action}">
      <span>${icon}</span><span><strong>${name}</strong><br><small>${desc}</small></span>
      <span class="st">${open ? "✓ open" : st}</span>
    </button>`;
  const allOpen = state.locks.key && state.locks.keypad && state.locks.dials;
  return shell("The conservatory door", allOpen
    ? "Key turned, code accepted, dials aligned. The whole door sighs and leans toward the dawn."
    : "Three locks, three tempers — exactly as the note warned. Open all three.", `
    <div class="lock-list">
      ${row("lock-key", "🗝️", "Brass keyhole", hasKey ? "Your brass key should fit." : "Needs a long brass key.", state.locks.key, hasKey ? "use key →" : "locked")}
      ${row("lock-keypad", "🔢", "Four-digit keypad", "Numbers hidden somewhere in this room.", state.locks.keypad, "enter code →")}
      ${row("lock-dials", "☾ ★ ☀", "Three turning dials", "Symbols in an order the room remembers.", state.locks.dials, "turn dials →")}
    </div>
    <div class="panel-actions">
      ${allOpen ? `<button type="button" class="primary" data-action="escape">🌅 Push the door open</button>` : ""}
      <button type="button" data-action="close">Step back</button>
    </div>`);
}

export function keypadPanel(state) {
  const shown = state.locks.keypad ? "OPEN" : state.keypadEntry.padEnd(4, "·");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]
    .map(k => `<button type="button" data-action="keypad" data-key="${k}">${k}</button>`).join("");
  return shell("The keypad", "Four digits. The room knows them — have you found where they're written?", `
    <div class="big-readout" id="keypadReadout">${shown}</div>
    <div class="keypad">${keys}</div>
    <div class="panel-actions">
      <button type="button" class="primary" data-action="keypad-enter">Enter</button>
      <button type="button" data-action="door-back">← All three locks</button>
    </div>`);
}

export function dialsPanel(state) {
  const dial = (i) => `
    <div class="dial">
      <div class="face" aria-label="Dial ${i + 1}: ${DIAL_NAMES[state.dials[i]]}">${DIAL_SYMBOLS[state.dials[i]]}</div>
      <button type="button" data-action="dial" data-dial="${i}" data-dir="-1" aria-label="Dial ${i + 1} back">◀</button>
      <button type="button" data-action="dial" data-dial="${i}" data-dir="1" aria-label="Dial ${i + 1} forward">▶</button>
      <div class="lab" style="margin-top:6px;color:#8fd0c2;font-size:13px">${DIAL_NAMES[state.dials[i]]}</div>
    </div>`;
  return shell("The three dials", "Each dial turns through Sun ☀, Moon ☾, Star ★ and Neptune ♆. Somewhere in this room, the right order is painted in plain sight.", `
    <div class="dial-row">${dial(0)}${dial(1)}${dial(2)}</div>
    <div class="panel-actions">
      <button type="button" class="primary" data-action="dials-try">Try the handle</button>
      <button type="button" data-action="door-back">← All three locks</button>
    </div>`);
}
