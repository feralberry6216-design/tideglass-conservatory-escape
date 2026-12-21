// state.js — the whole game state, the item catalogue, and the clue chain.
// Puzzle chain (each step earns the tool for the next):
//   1. Tide chart says high tide 7:42 → set the stopped clock true → screwdriver.
//   2. Screwdriver opens the floor vent → brass crank.
//   3. Crank winds the telescope orrery → moonlight reveals keypad code 3814
//      and the painting's dial order (Moon, Star, Sun).
//   4. Gardener's note: pull books Vine → Moon → Tide → safe opens → brass key.
//   5. Door: brass key + keypad 3814 + dials Moon/Star/Sun → escape.

export const ITEMS = {
  screwdriver: { icon: "🪛", name: "Screwdriver", blurb: "A flat-head screwdriver, still warm from the clock case." },
  crank: { icon: "🕹️", name: "Brass crank", blurb: "A heavy brass crank. Something round is missing this." },
  brassKey: { icon: "🗝️", name: "Brass key", blurb: "A long brass key, cut like a fern frond." },
  note: { icon: "📜", name: "Gardener's note", blurb: "“Pull what climbs, then what glows, then what floods.”" },
};

export const CLOCK_ANSWER = { hour: 7, minute: 42 };
export const KEYPAD_CODE = "3814";
export const DIAL_SYMBOLS = ["☀", "☾", "★", "♆"];
export const DIAL_NAMES = ["Sun", "Moon", "Star", "Neptune"];
export const DIAL_ANSWER = [1, 2, 0]; // Moon, Star, Sun
export const BOOK_ORDER = ["vine", "moon", "tide"];

export function freshState() {
  return {
    started: false,
    won: false,
    seconds: 0,
    examined: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    seen: {},
    clock: { hour: 4, minute: 17, solved: false },
    ventOpen: false,
    crankTaken: false,
    orreryWound: false,
    codeSeen: false,
    booksPulled: [],
    safeOpen: false,
    keyTaken: false,
    locks: { key: false, keypad: false, dials: false },
    dials: [0, 0, 0],
    keypadEntry: "",
  };
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

// Progressive hints: each one names the next unsolved link in the chain,
// so a hint is only useful once the room has actually stalled.
export function nextHint(state) {
  if (!state.seen.chart) return "Start with the tide chart pinned beside the clock — it disagrees with the clock, on purpose.";
  if (!state.clock.solved) return "The chart says high tide is 7:42. Click the clock and set its hands to 7:42, then wind it.";
  if (!hasItem(state, "screwdriver") && !state.ventOpen) return "The clock case gave you a screwdriver. Look low — vents and grates love screws.";
  if (!state.ventOpen) return "Select the screwdriver in your inventory, then click the floor vent under the plant shelf.";
  if (!state.orreryWound) return "The brass crank fits the telescope's orrery. Select it, then click the telescope.";
  if (!state.codeSeen) return "With the orrery wound, look at the painting again — moonlight is a kind of ink.";
  if (!state.safeOpen) return "The gardener's note is a book order: what climbs (Vine), what glows (Moon), what floods (Tide).";
  if (!state.keyTaken) return "The safe behind the books is open. Take the brass key.";
  if (!state.locks.key) return "Select the brass key, then click the door to use it on the keyhole.";
  if (!state.locks.keypad) return "The painting's moonlit numbers are the keypad code: 3 · 8 · 1 · 4.";
  if (!state.locks.dials) return "Turn the door dials to the painting's order: Moon, then Star, then Sun.";
  return "All three locks are open. Click the door and walk out into the dawn.";
}
