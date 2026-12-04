// BlendSmith game logic: 10 rounds, 20 seconds each, one fresh deal per game.
// The twist: two words melt into one real word. Score rewards speed and streaks.

const ROUNDS = 10;
const ROUND_SECONDS = 20;
const BASE_POINTS = 100;
const TIME_BONUS_PER_SECOND = 10;
const STREAK_BONUS = 10;
const HINT_COST = 15;

// ---- deterministic random (mulberry32) so ?seed= deals the same words ----
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deal: 3 easy, 4 medium, 3 hard, shuffled inside each tier.
function dealWords(seed) {
  const rand = mulberry32(seed);
  const byTier = (t) => WORD_BANK.filter((w) => w.tier === t);
  return [
    ...shuffled(byTier(1), rand).slice(0, 3),
    ...shuffled(byTier(2), rand).slice(0, 4),
    ...shuffled(byTier(3), rand).slice(0, 3),
  ];
}

function rankFor(score) {
  for (const r of RANKS) if (score >= r.min) return r.title;
  return RANKS[RANKS.length - 1].title;
}

// ---- screens ----
const $ = (id) => document.getElementById(id);
const screens = { menu: $("screen-menu"), play: $("screen-play"), end: $("screen-end") };
function show(name) {
  for (const key of Object.keys(screens)) screens[key].classList.toggle("hidden", key !== name);
}

// ---- state ----
let deal = [];
let roundIndex = 0;
let score = 0;
let streak = 0;
let bestStreak = 0;
let solved = 0;
let missed = [];
let secondsLeft = ROUND_SECONDS;
let timerId = null;
let locked = false;
let revealed = []; // boolean per letter of the current blend
let staged = false;

function current() { return deal[roundIndex]; }

function renderHint() {
  const blend = current().blend;
  const el = $("letter-hint");
  el.innerHTML = "";
  for (let i = 0; i < blend.length; i++) {
    const s = document.createElement("span");
    s.textContent = revealed[i] ? blend[i] : "_";
    if (revealed[i]) s.className = "revealed";
    el.appendChild(s);
  }
}

function setFeedback(text, kind) {
  const el = $("feedback");
  el.textContent = text;
  el.className = "feedback " + (kind || "");
}

function renderHud() {
  $("hud-round").textContent = (roundIndex + 1) + " / " + ROUNDS;
  $("hud-score").textContent = score;
  $("hud-streak").textContent = streak;
  $("hud-time").textContent = Math.ceil(secondsLeft);
  $("hud-time").classList.toggle("low", secondsLeft <= 5);
  $("timer-fill").style.width = (secondsLeft / ROUND_SECONDS * 100) + "%";
  $("timer-fill").classList.toggle("low", secondsLeft <= 5);
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    secondsLeft = Math.max(0, secondsLeft - 0.1);
    renderHud();
    if (secondsLeft <= 0) {
      stopTimer();
      onTimeout();
    }
  }, 100);
}

function stopTimer() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

function startRound() {
  const w = current();
  locked = false;
  secondsLeft = ROUND_SECONDS;
  revealed = w.blend.split("").map(() => false);
  $("word-a").textContent = w.a;
  $("word-b").textContent = w.b;
  $("clue").textContent = '"' + w.clue + '"';
  const input = $("answer");
  input.value = "";
  input.classList.remove("correct", "wrong");
  input.disabled = false;
  $("btn-submit").disabled = false;
  $("btn-hint").disabled = false;
  $("btn-skip").disabled = false;
  renderHint();
  setFeedback("\u00a0", "");
  document.querySelector(".forge").classList.remove("melt");
  renderHud();
  if (!staged) {
    input.focus();
    startTimer();
  }
}

function revealNextLetter() {
  const blend = current().blend;
  for (let i = 0; i < blend.length; i++) {
    if (!revealed[i]) { revealed[i] = true; return true; }
  }
  return false;
}

function allRevealed() { return revealed.every(Boolean); }

function finishRound() {
  stopTimer();
  locked = true;
  $("answer").disabled = true;
  $("btn-submit").disabled = true;
  $("btn-hint").disabled = true;
  $("btn-skip").disabled = true;
  setTimeout(() => {
    roundIndex++;
    if (roundIndex >= ROUNDS) endGame();
    else startRound();
  }, 1400);
}

function submitAnswer() {
  if (locked) return;
  const input = $("answer");
  const guess = input.value.trim().toUpperCase();
  if (!guess) return;
  const w = current();
  if (guess === w.blend) {
    const gained = BASE_POINTS + TIME_BONUS_PER_SECOND * Math.ceil(secondsLeft) + STREAK_BONUS * streak;
    score += gained;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    solved++;
    input.classList.add("correct");
    document.querySelector(".forge").classList.add("melt");
    setFeedback("Forged! +" + gained + " points", "good");
    SoundFX.correct();
    renderHud();
    finishRound();
  } else {
    streak = 0;
    input.classList.remove("wrong");
    void input.offsetWidth; // restart the shake animation
    input.classList.add("wrong");
    SoundFX.wrong();
    const gave = revealNextLetter();
    renderHint();
    renderHud();
    if (gave && !allRevealed()) {
      setFeedback("Not quite — a letter was revealed. Try again!", "bad");
    } else if (gave) {
      setFeedback("Not quite — the full blend is showing now. Type it!", "bad");
    } else {
      setFeedback("Not quite — try again!", "bad");
    }
    input.select();
  }
}

function useHint() {
  if (locked) return;
  if (score < HINT_COST) {
    setFeedback("Not enough points for a hint (" + HINT_COST + " pts).", "info");
    return;
  }
  if (!revealNextLetter()) {
    setFeedback("Every letter is already showing.", "info");
    return;
  }
  score -= HINT_COST;
  SoundFX.hint();
  renderHint();
  renderHud();
  setFeedback("Hint revealed for " + HINT_COST + " points.", "info");
}

function skipRound() {
  if (locked) return;
  const w = current();
  streak = 0;
  missed.push(w);
  renderHud();
  setFeedback("Skipped — the blend was " + w.blend + ".", "info");
  finishRound();
}

function onTimeout() {
  const w = current();
  streak = 0;
  missed.push(w);
  renderHud();
  setFeedback("Time's up — the blend was " + w.blend + ".", "bad");
  finishRound();
}

function endGame() {
  stopTimer();
  $("end-score").textContent = score;
  $("end-solved").textContent = solved + " / " + ROUNDS;
  $("end-streak").textContent = bestStreak;
  $("end-rank").textContent = rankFor(score);
  $("end-title").textContent = solved === ROUNDS ? "Perfect forge!" : solved >= 7 ? "Well forged!" : "Round complete";
  const box = $("missed");
  if (missed.length === 0) {
    box.innerHTML = "<h3>Missed blends</h3><p class=\"miss-none\">None — every word was forged. Flawless.</p>";
  } else {
    const items = missed.map((w) =>
      "<li>" + w.a + " + " + w.b + " = <span class=\"miss-answer\">" + w.blend + "</span> <span class=\"miss-none\">(" + w.clue + ")</span></li>"
    ).join("");
    box.innerHTML = "<h3>Missed blends — learn them for next time</h3><ul>" + items + "</ul>";
  }
  show("end");
  SoundFX.fanfare();
}

function newGame(seed) {
  deal = dealWords(seed);
  roundIndex = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  solved = 0;
  missed = [];
  show("play");
  startRound();
}

// ---- wiring ----
$("btn-start").addEventListener("click", () => {
  SoundFX.click();
  newGame((Date.now() % 2147483647) || 1);
});
$("btn-again").addEventListener("click", () => {
  SoundFX.click();
  newGame((Date.now() % 2147483647) || 1);
});
$("btn-submit").addEventListener("click", submitAnswer);
$("btn-hint").addEventListener("click", useHint);
$("btn-skip").addEventListener("click", skipRound);
$("answer").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); submitAnswer(); }
});
$("btn-mute").addEventListener("click", () => {
  const off = SoundFX.toggleMuted();
  $("btn-mute").firstChild.textContent = off ? "Sound: off " : "Sound: on ";
});
// Single-key shortcuts work when the answer box is not focused
// (H, S and M are also letters a blend can contain).
document.addEventListener("keydown", (e) => {
  if (document.activeElement === $("answer")) return;
  if (screens.play.classList.contains("hidden")) return;
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "s") skipRound();
  else if (k === "m") $("btn-mute").click();
  else if (k === "enter") { $("answer").focus(); }
});

// ---- screenshot staging: ?shot=start|play|end&seed=N renders a fixed screen ----
(function stageFromQuery() {
  const q = new URLSearchParams(location.search);
  const shot = q.get("shot");
  const seed = Number(q.get("seed") || "1") || 1;
  if (!shot) return;
  staged = true;
  if (shot === "play") {
    // A fixed mid-game frame: round 4, a real blend in progress.
    deal = dealWords(seed);
    deal[3] = { a: "CHUCKLE", b: "SNORT", blend: "CHORTLE", clue: "A joyful, snorting laugh", tier: 2 };
    roundIndex = 3;
    score = 320;
    streak = 2;
    bestStreak = 2;
    solved = 3;
    show("play");
    startRound();
    stopTimer();
    secondsLeft = 14;
    revealed = [true, false, false, false, false, false, false];
    $("answer").value = "CHOR";
    renderHint();
    renderHud();
    setFeedback("Good start — keep forging!", "info");
  } else if (shot === "end") {
    score = 1240;
    solved = 8;
    bestStreak = 5;
    missed = [
      { a: "BREAKFAST", b: "LUNCH", blend: "BRUNCH", clue: "A late-morning meal", tier: 1 },
      { a: "PICTURE", b: "ELEMENT", blend: "PIXEL", clue: "The tiniest dot on a screen", tier: 3 },
    ];
    show("end");
    $("end-score").textContent = score;
    $("end-solved").textContent = solved + " / " + ROUNDS;
    $("end-streak").textContent = bestStreak;
    $("end-rank").textContent = rankFor(score);
    $("end-title").textContent = "Well forged!";
    $("missed").innerHTML = "<h3>Missed blends — learn them for next time</h3><ul>" +
      missed.map((w) => "<li>" + w.a + " + " + w.b + " = <span class=\"miss-answer\">" + w.blend + "</span> <span class=\"miss-none\">(" + w.clue + ")</span></li>").join("") +
      "</ul>";
  }
  // shot=start (or anything else) leaves the menu screen as it is.
})();
