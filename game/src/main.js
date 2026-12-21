// main.js — wires the room together: hotspot clicks, inventory use,
// panel actions, the hint ladder, the timer, and the escape ending.

import {
  ITEMS, CLOCK_ANSWER, KEYPAD_CODE, DIAL_ANSWER, BOOK_ORDER,
  freshState, locksOpen, hasItem, giveItem, formatClock, nextHint,
} from "./state.js";
import { renderScene } from "./scene.js";
import {
  chartPanel, notePanel, paintingPanel, clockPanel,
  booksPanel, doorPanel, keypadPanel, dialsPanel,
} from "./panels.js";
import { sfx, setSoundEnabled, soundEnabled } from "./audio.js";

const $ = (id) => document.getElementById(id);
let state = freshState();
let toastTimer = null;

function say(text) {
  $("message").textContent = text;
}

function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function render() {
  $("scene").innerHTML = renderScene(state);
  document.querySelectorAll("[data-hotspot]").forEach((el) => {
    el.addEventListener("click", () => onHotspot(el.dataset.hotspot));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onHotspot(el.dataset.hotspot); }
    });
  });
  $("lockHud").textContent = `${state.won ? "🔓" : "🔒"} ${locksOpen(state)} / 3 locks`;
  $("moveHud").textContent = `👁 ${state.examined} examined`;
  renderInventory();
}

function renderInventory() {
  const box = $("inventory");
  if (!state.inventory.length) {
    box.innerHTML = `<span class="inv-empty">empty — examine the room</span>`;
  } else {
    box.innerHTML = state.inventory.map((id) => `
      <button type="button" class="inv-item ${state.selected === id ? "selected" : ""}"
        data-item="${id}" title="${ITEMS[id].blurb}" aria-label="${ITEMS[id].name}">
        <span class="ico">${ITEMS[id].icon}</span><span class="nm">${ITEMS[id].name}</span>
      </button>`).join("");
    box.querySelectorAll("[data-item]").forEach((el) =>
      el.addEventListener("click", () => onItem(el.dataset.item)));
  }
  $("selectedLabel").textContent = state.selected
    ? `using: ${ITEMS[state.selected].name}` : "nothing selected";
}

function openPanel(html) {
  const panel = $("panel");
  panel.innerHTML = html;
  panel.hidden = false;
  panel.querySelectorAll("[data-action]").forEach((el) =>
    el.addEventListener("click", () => onPanelAction(el)));
}

function closePanel() {
  $("panel").hidden = true;
  $("panel").innerHTML = "";
}

function pickup(id, message) {
  giveItem(state, id);
  sfx.pickup();
  toast(`${ITEMS[id].icon} Picked up: ${ITEMS[id].name}`);
  say(message);
  render();
}

function examine(id) {
  state.examined += 1;
  state.seen[id] = true;
}

function onItem(id) {
  if (id === "note") { sfx.examine(); openPanel(notePanel()); return; }
  state.selected = state.selected === id ? null : id;
  sfx.click();
  say(state.selected
    ? `${ITEMS[id].icon} ${ITEMS[id].name} selected. ${ITEMS[id].blurb} Now click where to use it.`
    : "You put it away.");
  render();
}

function wrongUse(itemId, where) {
  sfx.wrong();
  say(`The ${ITEMS[itemId].name.toLowerCase()} doesn't help with ${where}. Think about what each thing is for.`);
}

function onHotspot(id) {
  if (!state.started) { begin(); }
  if (state.won) return;
  examine(id);
  const sel = state.selected;

  if (id === "window") {
    sfx.examine();
    say("Through the arched glass: moonlight, black water, and the tide climbing the panes. Whatever opens this door, it is inside the room.");
  } else if (id === "chart") {
    sfx.examine();
    openPanel(chartPanel());
    say("The tide chart: high tide 7:42, and a warning that the clock lies.");
  } else if (id === "clock") {
    sfx.examine();
    openPanel(clockPanel(state));
    say(state.clock.solved ? "The clock ticks true at 7:42." : "A stopped clock. Its hands move when pushed — and the chart says what true time is.");
  } else if (id === "desk") {
    if (!hasItem(state, "note")) {
      pickup("note", "You take the gardener's note from the potting desk and read it.");
    } else sfx.examine();
    openPanel(notePanel());
  } else if (id === "books") {
    sfx.examine();
    openPanel(booksPanel(state));
    say(state.safeOpen ? "The safe behind the books." : "Six books sit proud of the shelf: Sun, Vine, Stone, Moon, Fern, Tide. The note named an order.");
  } else if (id === "plant") {
    sfx.examine();
    say("A monstera the size of a wardrobe, glossy and unbothered. Below its pot, the floor vent's four screws catch the light.");
  } else if (id === "vent") {
    onVent(sel);
  } else if (id === "telescope") {
    onTelescope(sel);
  } else if (id === "painting") {
    sfx.examine();
    if (state.orreryWound) state.codeSeen = true;
    openPanel(paintingPanel(state));
    say(state.orreryWound
      ? "Silver numbers under Moon, Star, Sun: 3 · 8 · 1 · 4. The keypad code was in plain sight."
      : "“Moon, Star, Sun” — three symbols in a deliberate order. Faint silver lines won't read in this light.");
  } else if (id === "door") {
    onDoor(sel);
  }
  render();
}

function onVent(sel) {
  if (!state.ventOpen) {
    if (sel === "screwdriver") {
      state.ventOpen = true;
      state.selected = null;
      sfx.screw();
      setTimeout(() => sfx.clunk(), 320);
      say("Four screws, one by one. The vent cover comes away — and inside, wrapped in oilcloth, sits a heavy brass crank. Click the vent to take it.");
      toast("🔩 The vent is open");
    } else if (sel) {
      wrongUse(sel, "the vent screws");
    } else {
      sfx.examine();
      say("A floor vent, held by four flat-head screws. You need a screwdriver — select it in your inventory, then click here.");
    }
    return;
  }
  if (!state.crankTaken) {
    state.crankTaken = true;
    pickup("crank", "You lift out the brass crank. Something round in this room is missing exactly this.");
  } else {
    sfx.examine();
    say("The open vent is empty now, smelling of rain and iron.");
  }
}

function onTelescope(sel) {
  if (state.orreryWound) {
    sfx.examine();
    say("The orrery turns slowly, its little moon throwing a blade of light across the painting. Look at the painting again.");
    return;
  }
  if (sel === "crank") {
    state.orreryWound = true;
    state.selected = null;
    sfx.clunk();
    setTimeout(() => sfx.chime(), 350);
    toast("☾ The orrery turns — moonlight moves");
    say("The crank fits the orrery's square socket. You wind, gears sigh, and the brass moon swings a beam of real moonlight onto the painting. Something silver is written there.");
  } else if (sel) {
    wrongUse(sel, "the telescope");
  } else {
    sfx.examine();
    say("A telescope on an orrery mount — planets on brass arms, frozen mid-orbit. The winding socket is square and empty. It wants a crank.");
  }
}

function onDoor(sel) {
  if (locksOpen(state) === 3) { escape(); return; }
  if (sel === "brassKey" && !state.locks.key) {
    turnKey();
    return;
  }
  sfx.examine();
  openPanel(doorPanel(state, hasItem(state, "brassKey")));
  say("The door: a brass keyhole, a four-digit keypad, and three turning dials. All three must open.");
}

function turnKey() {
  state.locks.key = true;
  state.selected = null;
  sfx.unlock();
  toast("🗝️ Lock 1 of 3 — the key turns");
  say("The brass key slides in like it was cut yesterday. One lock down; the keypad and the dials remain.");
  render();
  checkAllLocks();
}

function checkAllLocks() {
  if (locksOpen(state) === 3) {
    say("Key, code and dials — all three locks stand open. Click the door and walk out into the dawn.");
    toast("🔓 All three locks are open!");
  }
}

function escape() {
  if (locksOpen(state) < 3 || state.won) return;
  state.won = true;
  closePanel();
  sfx.win();
  render();
  const mins = formatClock(state.seconds);
  const rank = state.hintsUsed === 0 ? "Master gardener — no hints needed."
    : state.hintsUsed <= 2 ? "Night gardener, first class."
    : "Out is out. The tide keeps no grudges.";
  $("winCard").innerHTML = `
    <p class="eyebrow" style="text-transform:uppercase;letter-spacing:.22em;font-size:11.5px;color:#8fd0c2;margin:0 0 6px">You escaped</p>
    <h2>🌅 Dawn, and dry shoes.</h2>
    <p>The door opens on a pink sky and a tide already turning. Behind you the
       clock ticks true, the orrery slows, and the monstera keeps its counsel.</p>
    <div class="stats">
      <span>⏱ ${mins}</span><span>👁 ${state.examined} examined</span>
      <span>💡 ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}</span>
      <span>🔓 3 / 3 locks</span>
    </div>
    <p><strong>${rank}</strong></p>
    <button id="againBtn" type="button">↻ Play again</button>`;
  $("winCard").hidden = false;
  $("againBtn").addEventListener("click", restart);
  say("You step out into the dawn. The Tideglass Conservatory locks itself politely behind you.");
}

function onPanelAction(el) {
  const action = el.dataset.action;
  if (action === "close") { sfx.click(); closePanel(); return; }

  if (action === "hour-up" || action === "hour-down") {
    state.clock.hour = (state.clock.hour + (action === "hour-up" ? 1 : 11)) % 12;
    sfx.dial(); openPanel(clockPanel(state)); render(); return;
  }
  if (action.startsWith("min-")) {
    const delta = { "min-up": 1, "min-down": 59, "min-up5": 5, "min-down5": 55 }[action];
    state.clock.minute = (state.clock.minute + delta) % 60;
    sfx.dial(); openPanel(clockPanel(state)); render(); return;
  }
  if (action === "wind-clock") { windClock(el); return; }

  if (action === "pull-book") { pullBook(el.dataset.book); return; }
  if (action === "take-key") {
    state.keyTaken = true;
    closePanel();
    pickup("brassKey", "The brass key is yours — long, fern-cut, and clearly made for the door's keyhole.");
    return;
  }

  if (action === "lock-key") {
    if (state.locks.key) { say("The keyhole lock already stands open."); return; }
    if (hasItem(state, "brassKey")) { closePanel(); turnKey(); return; }
    sfx.wrong();
    say("No key, no turn. The gardener's note said the safe behind the books keeps the brass key.");
    return;
  }
  if (action === "lock-keypad") { sfx.click(); openPanel(keypadPanel(state)); return; }
  if (action === "lock-dials") { sfx.click(); openPanel(dialsPanel(state)); return; }
  if (action === "door-back") { sfx.click(); openPanel(doorPanel(state, hasItem(state, "brassKey"))); return; }
  if (action === "escape") { escape(); return; }

  if (action === "keypad") {
    const k = el.dataset.key;
    sfx.keypad();
    if (k === "C") state.keypadEntry = "";
    else if (k === "⌫") state.keypadEntry = state.keypadEntry.slice(0, -1);
    else if (state.keypadEntry.length < 4) state.keypadEntry += k;
    openPanel(keypadPanel(state));
    render();
    return;
  }
  if (action === "keypad-enter") { enterKeypad(el); return; }

  if (action === "dial") {
    const i = Number(el.dataset.dial);
    const dir = Number(el.dataset.dir);
    state.dials[i] = (state.dials[i] + dir + 4) % 4;
    sfx.dial();
    openPanel(dialsPanel(state));
    render();
    return;
  }
  if (action === "dials-try") { tryDials(el); return; }
}

function windClock(el) {
  if (state.clock.solved) {
    say("It already ticks true. The case gave up its screwdriver long ago.");
    return;
  }
  if (state.clock.hour === CLOCK_ANSWER.hour && state.clock.minute === CLOCK_ANSWER.minute) {
    state.clock.solved = true;
    sfx.chime();
    closePanel();
    pickup("screwdriver", "7:42. The clock chimes once, deep as a bell under water — and its case springs open. Inside: a flat-head screwdriver.");
    toast("🕰️ The clock chimes — a compartment opens");
  } else {
    sfx.wrong();
    el.closest(".panel-card").classList.add("shake");
    say(`You wind it at ${String(state.clock.hour).padStart(2, "0")}:${String(state.clock.minute).padStart(2, "0")} and it only groans. The chart was specific: high tide, 7:42.`);
  }
  render();
}

function pullBook(id) {
  if (state.safeOpen) return;
  sfx.book();
  state.booksPulled.push(id);
  const step = state.booksPulled.length - 1;
  if (BOOK_ORDER[step] !== id) {
    state.booksPulled = [];
    sfx.wrong();
    say("The books thud back into place. Wrong order — the note said: what climbs, then what glows, then what floods.");
    openPanel(booksPanel(state));
    render();
    return;
  }
  if (state.booksPulled.length === BOOK_ORDER.length) {
    state.safeOpen = true;
    sfx.clunk();
    setTimeout(() => sfx.unlock(), 300);
    toast("📚 A section of shelf swings aside");
    say("Vine, Moon, Tide — click, click, click. A section of shelf swings aside on the little safe, and the brass key glints on green felt.");
  } else {
    say(`The ${id} book stays pulled with a soft click. ${state.booksPulled.length} of 3.`);
  }
  openPanel(booksPanel(state));
  render();
}

function enterKeypad(el) {
  if (state.locks.keypad) { say("The keypad already reads OPEN."); return; }
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    sfx.unlock();
    toast("🔢 Lock 2 of 3 — code accepted");
    say("3-8-1-4. The keypad chirps green. Two locks down — the dials remain.");
    openPanel(doorPanel(state, hasItem(state, "brassKey")));
    render();
    checkAllLocks();
  } else {
    sfx.wrong();
    el.closest(".panel-card").classList.add("shake");
    say(state.keypadEntry.length < 4
      ? "Four digits — the keypad wants all four before it judges you."
      : "A flat buzz. Those aren't the moon's numbers. Have you read the painting by orrery-light?");
    state.keypadEntry = "";
    setTimeout(() => { if (!$("panel").hidden) openPanel(keypadPanel(state)); render(); }, 420);
  }
}

function tryDials(el) {
  if (state.locks.dials) { say("The dials already sit at Moon, Star, Sun — open."); return; }
  if (state.dials.every((v, i) => v === DIAL_ANSWER[i])) {
    state.locks.dials = true;
    sfx.unlock();
    toast("☾ ★ ☀ Lock 3 of 3 — dials aligned");
    say("Moon, Star, Sun. Somewhere inside the door, a heavy bolt slides home — the good way.");
    openPanel(doorPanel(state, hasItem(state, "brassKey")));
    render();
    checkAllLocks();
  } else {
    sfx.wrong();
    el.closest(".panel-card").classList.add("shake");
    say("The handle refuses. The painting's order was deliberate: Moon, then Star, then Sun.");
  }
}

function begin() {
  if (state.started) return;
  state.started = true;
  $("introCard").hidden = true;
  sfx.examine();
  say("The door clicks shut behind you. Examine the room: the tide chart, the stopped clock, the painting, the shelf — everything answers something else.");
}

function restart() {
  state = freshState();
  closePanel();
  $("winCard").hidden = true;
  $("introCard").hidden = false;
  say("The door clicks shut behind you. Somewhere, water laps against glass.");
  render();
}

function bindChrome() {
  $("beginBtn").addEventListener("click", begin);
  $("restartBtn").addEventListener("click", () => { sfx.click(); restart(); });
  $("hintBtn").addEventListener("click", () => {
    if (!state.started) begin();
    state.hintsUsed += 1;
    sfx.examine();
    say(`💡 ${nextHint(state)}`);
    toast("💡 Hint — the next link in the chain");
  });
  $("soundBtn").addEventListener("click", (e) => {
    setSoundEnabled(!soundEnabled());
    e.currentTarget.textContent = soundEnabled() ? "🔊 Sound" : "🔇 Muted";
    e.currentTarget.setAttribute("aria-pressed", String(soundEnabled()));
    if (soundEnabled()) sfx.click();
  });
  $("panel").addEventListener("click", (e) => {
    if (e.target === $("panel")) closePanel();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanel();
  });
  setInterval(() => {
    if (state.started && !state.won) {
      state.seconds += 1;
      $("clockHud").textContent = `⏱ ${formatClock(state.seconds)}`;
      if (state.seconds % 20 === 0) render(); // tide creeps up the glass
    }
  }, 1000);
}

// Screenshot staging (?shot=room|clock|door|win): real game states,
// reached by setting the same flags play would set, for the maker's shots.
function stageShot(name) {
  state.started = true;
  $("introCard").hidden = true;
  if (name === "room") {
    state.seen = { chart: true, clock: true, desk: true, painting: true };
    state.examined = 9;
    state.seconds = 214;
    state.clock = { hour: 7, minute: 42, solved: true };
    state.ventOpen = true;
    state.crankTaken = true;
    state.orreryWound = true;
    state.codeSeen = true;
    state.inventory = ["note", "screwdriver", "crank"];
    say("Moonlight from the orrery strikes the painting — silver numbers: 3 · 8 · 1 · 4. The shelf, the safe and the brass key are next.");
  } else if (name === "clock") {
    state.seen = { chart: true };
    state.examined = 3;
    state.seconds = 68;
    state.inventory = ["note"];
    openPanel(clockPanel(state));
    say("The tide chart said high tide is 7:42. Set the stopped clock true, then wind it.");
  } else if (name === "door") {
    state.examined = 17;
    state.seconds = 402;
    state.clock = { hour: 7, minute: 42, solved: true };
    state.ventOpen = true; state.crankTaken = true;
    state.orreryWound = true; state.codeSeen = true;
    state.safeOpen = true; state.keyTaken = true;
    state.inventory = ["note", "screwdriver", "crank", "brassKey"];
    state.locks.key = true;
    state.dials = [1, 2, 3];
    openPanel(keypadPanel(state));
    say("One lock down. The painting's moonlit numbers — 3 · 8 · 1 · 4 — belong to the keypad.");
  } else if (name === "win") {
    state.examined = 21;
    state.seconds = 486;
    state.clock = { hour: 7, minute: 42, solved: true };
    state.ventOpen = true; state.crankTaken = true;
    state.orreryWound = true; state.codeSeen = true;
    state.safeOpen = true; state.keyTaken = true;
    state.inventory = ["note", "screwdriver", "crank", "brassKey"];
    state.locks = { key: true, keypad: true, dials: true };
    state.dials = [1, 2, 0];
    escape();
  }
  $("clockHud").textContent = `⏱ ${formatClock(state.seconds)}`;
  render();
  if (name === "clock") openPanel(clockPanel(state));
  if (name === "door") openPanel(keypadPanel(state));
}

// Scripted full playthrough (?selftest=1): clicks the real DOM the way a
// player would, then stamps the verdict on the document for the maker.
function selfTest() {
  const click = (sel) => document.querySelector(sel)
    ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  const hotspot = (id) => click(`[data-hotspot="${id}"]`);
  const action = (a, extra = "") => click(`[data-action="${a}"]${extra}`);
  const item = (id) => click(`[data-item="${id}"]`);
  begin();
  hotspot("chart"); action("close");
  hotspot("desk"); action("close");           // take + read the note
  hotspot("clock");
  action("hour-up"); action("hour-up"); action("hour-up");   // 4 -> 7
  action("min-up5"); action("min-up5"); action("min-up5");
  action("min-up5"); action("min-up5");                     // 17 -> 42
  action("wind-clock");                                     // screwdriver
  item("screwdriver"); hotspot("vent"); hotspot("vent");    // open, take crank
  item("crank"); hotspot("telescope");                      // wind orrery
  hotspot("painting"); action("close");                     // read 3814
  hotspot("books");
  action("pull-book", '[data-book="vine"]');
  action("pull-book", '[data-book="moon"]');
  action("pull-book", '[data-book="tide"]');
  action("take-key");                                       // brass key
  item("brassKey"); hotspot("door");                        // lock 1
  hotspot("door"); action("lock-keypad");
  for (const k of KEYPAD_CODE) action("keypad", `[data-key="${k}"]`);
  action("keypad-enter");                                   // lock 2
  action("lock-dials");
  action("dial", '[data-dial="0"][data-dir="1"]');          // Sun -> Moon
  action("dial", '[data-dial="1"][data-dir="1"]');
  action("dial", '[data-dial="1"][data-dir="1"]');          // Sun -> Star
  action("dials-try");                                      // lock 3
  action("escape");
  const ok = state.won && locksOpen(state) === 3
    && ["note", "screwdriver", "crank", "brassKey"].every((i) => hasItem(state, i));
  document.title = ok ? "SELFTEST PASS" : "SELFTEST FAIL";
  document.body.dataset.selftest = ok ? "pass" : "fail";
  say(ok ? "Self-test: full solution path completed, door open." : "Self-test FAILED — see state.");
}

bindChrome();
render();
const params = new URLSearchParams(location.search);
if (params.get("shot")) stageShot(params.get("shot"));
if (params.get("selftest")) selfTest();
window.__tideglass = { get state() { return state; } };
