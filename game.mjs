import {
  launch,
  puzzle,
  fresh,
  probe,
  finalFour,
  restore,
  result,
  stats,
  submit,
} from "./engine.mjs";

const $ = (s) => document.querySelector(s);
const dialog = $("dialog");
const content = $("#content");
const entry = $("#word");
const prefix = "guest-list:v1:";
const dailyKey = `${prefix}daily:`;
const memory = new Map();
const prefersMotion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const localDay = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
};
const dateName = (day) =>
  new Date(day * 86400000).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
const dayName = () => `Daily #${today - launch + 350}`;
const count = (n) => (n === 1 ? "1 test" : `${n} tests`);
let today = localDay();
let daily = true;
let game, round;
let noticeTimer;

function notify(text) {
  const el = $("#notice");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    el.hidden = true;
  }, 3000);
}
function read(key) {
  try {
    return memory.get(key) ?? localStorage.getItem(key);
  } catch {
    return memory.get(key);
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
    notify("Progress is available in this tab only.");
  }
}
function roundKey() {
  return daily ? dailyKey + today : `${prefix}practice`;
}
function save() {
  store(roundKey(), JSON.stringify({ ...round, day: game.day }));
}

let audio;
let muted = read(`${prefix}mute`) === "1";
function chime(...notes) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  for (const [i, hz] of notes.entries()) {
    const t = audio.currentTime + i * 0.09;
    const voice = audio.createOscillator(),
      volume = audio.createGain();
    voice.frequency.value = hz;
    volume.gain.setValueAtTime(0.001, t);
    volume.gain.exponentialRampToValueAtTime(0.1, t + 0.009);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    voice.connect(volume).connect(audio.destination);
    voice.start(t);
    voice.stop(t + 0.4);
  }
}
function soundControl() {
  $("#sound use").setAttribute("href", muted ? "#mute" : "#volume");
  $("#sound").setAttribute("aria-pressed", String(!muted));
  $("#sound").title = muted ? "Turn sound on" : "Mute sound";
}
$("#sound").onclick = () => {
  muted = !muted;
  store(`${prefix}mute`, muted ? "1" : "0");
  soundControl();
  chime(440, 660);
};
soundControl();

function open(title) {
  $("#dialog-title").textContent = title;
  content.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function close() {
  dialog.close();
}
$("#close").onclick = close;
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    close();
};
function element(tag, text, cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
}
function say(text, cls = "") {
  content.append(element("p", text, cls));
}
function action(label, fn, cls = "outline") {
  const btn = element("button", label, cls);
  btn.onclick = fn;
  content.append(btn);
}
function glyph(id) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  el.setAttribute("class", "icon");
  el.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(el.namespaceURI, "use");
  use.setAttribute("href", `#${id}`);
  el.append(use);
  return el;
}
function choosePractice() {
  let candidate;
  do {
    candidate = puzzle(1000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 1000000));
  } while (candidate.accepts === game?.accepts || candidate.accepts === puzzle(today).accepts);
  return candidate;
}
function start(isDaily, restart = false) {
  close();
  daily = isDaily;
  const saved = restart ? null : read(roundKey());
  round = fresh();
  try {
    if (daily) game = puzzle(today);
    else if (saved) {
      const { day } = JSON.parse(saved);
      if (!Number.isSafeInteger(day) || day < 1000000 || day >= 2000000)
        throw new Error("Invalid practice day");
      game = puzzle(day);
    } else game = choosePractice();
    if (saved) round = restore(game, saved);
  } catch {
    game = daily ? puzzle(today) : choosePractice();
    notify("This round couldn’t be restored.");
  }
  if (!daily) save();
  $("#mode span").textContent = daily ? dayName() : "Practice";
  $("#mode").setAttribute("aria-label", `${$("#mode span").textContent}. Choose puzzle`);
  entry.value = "";
  render();
  window.scrollTo(0, 0);
}
function dayChanged() {
  if (today === localDay()) return false;
  today = localDay();
  if (daily) {
    start(true);
    notify("A new guest list is ready.");
  }
  return daily;
}
window.addEventListener("focus", dayChanged);
document.addEventListener("visibilitychange", dayChanged);
setInterval(dayChanged, 30000);
window.addEventListener("storage", (e) => {
  if (e.key === roundKey() && daily) start(true);
});

function listFor(admitted) {
  return [
    ...(admitted ? game.inside : game.outside),
    ...round.probes.filter((w) => game.accepts(w) === admitted),
  ];
}
function message(text, kind = "") {
  const line = $("#message");
  line.textContent = text;
  line.className = kind;
}
function renderClues(newest) {
  for (const admitted of [true, false]) {
    const list = admitted ? $("#admitted") : $("#denied");
    list.replaceChildren();
    const all = listFor(admitted);
    for (const [i, word] of all.entries()) {
      if (i < all.length - 3) continue;
      const row = element("li", word, i >= 3 ? "tested" : "");
      row.style.setProperty("--fit", `${(word.length > 12 ? 130 : 118) / word.length}cqw`);
      list.append(row);
      if (prefersMotion && word === newest)
        row.animate(
          [
            { transform: "scale(1.13)", opacity: 0.4 },
            { transform: "scale(1)", opacity: 1 },
          ],
          { duration: 280, easing: "ease-out" },
        );
    }
  }
  const n = round.probes.length;
  $("#tests span").textContent = n ? `${count(n)} · View all` : "0 tests";
  $("#tests").disabled = !n;
  $("#hint").lastChild.textContent = round.hint ? "Show hint" : "Hint";
}
$("#test-word").onsubmit = (e) => {
  e.preventDefault();
  if (dayChanged()) return;
  const verdict = probe(game, round, entry.value);
  const feedback = {
    invalid: "Use 1–16 letters, A through Z.",
    repeat: "Already on the list. Try a new word.",
    full: "Only the final four are left. Ready?",
  };
  if (feedback[verdict]) {
    message(feedback[verdict], "bad");
    entry.focus();
    entry.select();
    return;
  }
  if (verdict === "locked") return;
  save();
  const word = round.probes.at(-1);
  renderClues(word);
  const inside = verdict === "in";
  message(inside ? `${word} gets in.` : `${word} is turned away.`, inside ? "good" : "bad");
  if (inside) chime(523, 784);
  else chime(294, 220);
  entry.value = "";
  entry.focus({ preventScroll: true });
};
function review() {
  open("Guest list");
  for (const inside of [true, false]) {
    content.append(element("h3", inside ? "Admitted" : "Denied", inside ? "yes" : "no"));
    say(listFor(inside).join(" · "), "list");
  }
  say(`${count(round.probes.length)}${round.hint ? " · Hint used" : ""}`, "note");
  if (round.hint) say(game.hint);
  action("Back to game", close, "gold");
}
$("#tests").onclick = review;
$("#review").onclick = review;
function showHint() {
  open("A little help");
  if (round.hint) {
    say(game.hint);
    action("Got it", close, "gold");
    return;
  }
  say("A hint is free. Your result will show that you used it.");
  action(
    "Reveal hint",
    () => {
      if (dayChanged() || round.picks) return;
      round.hint = true;
      save();
      renderClues();
      showHint();
    },
    "gold",
  );
  action("Keep guessing", close);
}
$("#hint").onclick = showHint;
$("#ready").onclick = () => {
  open("Ready for the door?");
  say("You’ll get four new words to let in or turn away. Get all four right to win.");
  say("You can review the list, but you can’t test more words once you start.", "note");
  action(
    "Start the final four",
    () => {
      if (dayChanged() || round.picks) return;
      round.picks = [null, null, null, null];
      save();
      close();
      chime(392, 523);
      render();
    },
    "gold",
  );
  action("Keep testing", close);
};

function updateSelections() {
  for (const [i, group] of [...document.querySelectorAll(".options")].entries()) {
    for (const [j, btn] of [...group.children].entries())
      btn.setAttribute("aria-pressed", String(round.picks[i] === (j === 0)));
  }
  const n = round.picks.filter((v) => v !== null).length;
  $("#progress").textContent = `${n} of 4 chosen`;
  $("#submit").disabled = n !== 4;
}
function render() {
  const testing = !round.picks;
  $("#play").hidden = !testing;
  $("#final").hidden = testing;
  if (testing) {
    $("#intro").textContent = "Test words to discover who gets in.";
    renderClues();
    message("Find the secret rule in as few tests as possible.");
    return;
  }
  const scored = result(game, round);
  $("#intro").textContent = "The final four. Who gets in?";
  const rows = $("#choices");
  rows.replaceChildren();
  for (const [i, word] of finalFour(game, round).entries()) {
    const row = element("div", "", "guest");
    row.append(element("strong", word));
    if (scored) {
      const right = scored.correct[i];
      const label = game.accepts(word) ? "Admit" : "Deny";
      const flag = element(
        "span",
        right ? `${label} · Correct` : `Should ${label.toLowerCase()}`,
        right ? "verdict right admit" : "verdict",
      );
      flag.prepend(glyph(right ? "check" : "cross"));
      row.append(flag);
    } else {
      const group = element("div", "", "options");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", word);
      for (const inside of [true, false]) {
        const label = inside ? "Admit" : "Deny";
        const btn = element("button", label, inside ? "admit" : "deny");
        btn.prepend(glyph(inside ? "check" : "cross"));
        btn.setAttribute("aria-label", `${label} ${word}`);
        btn.onclick = () => {
          if (dayChanged() || round.done) return;
          round.picks[i] = inside;
          updateSelections();
          save();
          chime(392);
        };
        group.append(btn);
      }
      row.append(group);
    }
    rows.append(row);
  }
  $("#submit").hidden = round.done;
  $("#reveal").hidden = !round.done;
  if (!scored) {
    updateSelections();
    return;
  }
  const hits = scored.correct.filter(Boolean).length;
  $("#intro").textContent = scored.won
    ? "Perfect! All four correct."
    : `${hits} of 4 correct. The list is closed.`;
  $("#progress").textContent = count(scored.tests) + (round.hint ? " · Hint used" : "");
  $("#explain").textContent = game.answer;
  $("#share").hidden = !daily;
  $("#again").textContent = daily ? "Play practice" : "Next practice";
}
$("#submit").onclick = () => {
  if (dayChanged() || !submit(round)) return;
  save();
  render();
  if (result(game, round).won) chime(392, 494, 587, 784, 988);
  else chime(330, 294, 247);
  $("#reveal").scrollIntoView({ block: "nearest" });
};
$("#again").onclick = () => start(false, true);
$("#share").onclick = async () => {
  const score = result(game, round);
  const marks = score.correct.map((v) => (v ? "🟩" : "🟥")).join("");
  const text = `Guest List · ${dayName()}\n${marks} · ${count(score.tests)}${round.hint ? " · Hint" : ""}\nhttps://katherinebernstein.github.io/guest-list/`;
  try {
    await navigator.clipboard.writeText(text);
    notify("Result copied!");
  } catch {
    open("Copy result");
    const copy = element("textarea", text);
    copy.readOnly = true;
    copy.setAttribute("aria-label", "Copy your result");
    content.append(copy);
    copy.select();
  }
};
$("#mode").onclick = () => {
  open("Choose a list");
  say("The daily rule changes at local midnight. Practice rounds don’t affect your streak.");
  action(`${dayName()} · ${dateName(today)}`, () => (daily ? close() : start(true)), "gold");
  if (daily) action("Practice", () => start(false));
  if (!daily) action("New practice round", () => start(false, true));
};
$("#stats").onclick = () => {
  const data = new Map();
  for (let day = launch - 349; day <= today; day++) {
    const raw = read(dailyKey + day);
    if (raw) {
      try {
        data.set(day, restore(puzzle(day), raw));
      } catch {
        notify("Skipped an unreadable score.");
      }
    }
  }
  const { played, wins, streak, best } = stats(data, today);
  open("Daily stats");
  const panel = element("div", "", "stats");
  for (const [key, n] of [
    ["Played", played],
    ["Won", wins],
    ["Streak", streak],
    ["Best", best],
  ]) {
    const item = element("div", key);
    item.prepend(element("strong", n));
    panel.append(item);
  }
  content.append(panel);
  say(
    "Get all four decisions right to keep your daily streak. Your stats stay in this browser.",
    "note",
  );
  action("Back to game", close, "gold");
};
$("#help").onclick = () => {
  open("How to play");
  const rules = element("ol", "");
  for (const text of [
    "One secret rule decides which words get in. Compare the admitted and denied words.",
    "Test any combination of 1–16 letters at the door. Repeats don’t count. Fewer tests earn a better score.",
    "When you’re ready, sort four new words. You can change your picks until you submit. Get all four right to win.",
  ])
    rules.append(element("li", text));
  content.append(rules);
  say(
    "Vowels are A, E, I, O and U. Treat Y as a consonant. Think about spelling, not meaning.",
    "note",
  );
  action("Got it", close, "gold");
};
start(true);
