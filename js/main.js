// hamzahossain.me: the theme toggle, the Highlights/Everything switch and the image viewer.

const root = document.documentElement;

// Theme: follows the system until the toggle is used, then remembers the choice.
const isDark = () =>
  root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;

document.getElementById("theme").addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (_) {}
});

// Highlights / Everything.
const achievements = document.getElementById("achievements");
achievements.querySelectorAll("[data-set-view]").forEach((button) => {
  button.addEventListener("click", () => {
    achievements.dataset.view = button.dataset.setView;
    const hint = achievements.querySelector(".hint");
    hint.textContent = button.dataset.setView === "everything" ? "Everything, as a tracklist. Yes, chef. Click a cover for the proof." : "Click a certificate to open it. Arrow keys flip through them.";
    if (button.dataset.setView === "everything") window.unlock?.("Completionist", "Yes, chef. Everything.");
    achievements.querySelectorAll("[data-set-view]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === button)));
  });
});

// Viewer: every picture with data-full opens here. Arrow keys move through the pictures
// that are visible now, in page order; Esc closes (native <dialog>), and focus goes back.
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewer-img");
const viewerCap = document.getElementById("viewer-cap");
const viewerCount = document.getElementById("viewer-count");
let shots = [];
let index = 0;
let opener = null;

function show(i) {
  index = (i + shots.length) % shots.length;
  const shot = shots[index];
  viewerImg.src = shot.dataset.full;
  viewerImg.alt = shot.querySelector("img").alt;
  viewerCap.textContent = shot.dataset.caption;
  viewerCount.textContent = `${index + 1} / ${shots.length}`;
}

document.addEventListener("click", (event) => {
  const shot = event.target.closest("[data-full]");
  if (!shot) return;
  shots = [...document.querySelectorAll("[data-full]")].filter((s) => s.offsetParent !== null);
  opener = shot;
  show(shots.indexOf(shot));
  viewer.showModal();
});

document.getElementById("viewer-prev").addEventListener("click", () => show(index - 1));
document.getElementById("viewer-next").addEventListener("click", () => show(index + 1));
document.getElementById("viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") show(index - 1);
  if (event.key === "ArrowRight") show(index + 1);
});
// A click on the dark backdrop (outside the picture and buttons) closes it.
viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener("close", () => { viewerImg.removeAttribute("src"); opener?.focus(); });

// Devil May Cry style meter: the rank climbs as you read further down the page.
const ranks = [["D", "Dismal"], ["C", "Chandu"], ["B", "Badass"], ["A", "Apocalyptic"], ["S", "Savage!"], ["SS", "Sick Skills!!"], ["SSS", "So Sleep Deprived!!!"]];
// Each rank carries a nod to something he loves.
const refs = ["Buy it, use it, break it, fix it.", "It's over 9000!", "Jesse, we need to build.", "We gon' be alright.", "Is that a JoJo reference?", "Jackpot."];
const meter = document.querySelector(".style-meter");
const rank = document.getElementById("rank");
const rankWord = document.getElementById("rank-word");
let current = 0;
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const f = (max > 0 ? scrollY / max : 1) * ranks.length;
  const next = Math.min(ranks.length - 1, Math.floor(f));
  document.getElementById("gauge").style.width = `${next === ranks.length - 1 ? 100 : (f - next) * 100}%`;
  if (next === current) return;
  meter.dataset.rank = next;
  current = next;
  [rank.textContent, rankWord.textContent] = ranks[next];
  document.getElementById("rank-ref").textContent = refs[next];
  meter.classList.remove("bump"); void meter.offsetWidth; meter.classList.add("bump");
}, { passive: true });

// Champions get the belt.
document.querySelectorAll(".result.win").forEach((r) => { if (r.textContent.startsWith("Champion")) r.classList.add("belt"); });

// On repeat while building.
const np = document.getElementById("np");
const artists = ["Daft Punk", "Kendrick Lamar", "Kanye West", "The Weeknd", "Bruno Mars", "Travis Scott", "Joji", "Kenshi Yonezu", "Tame Impala", "Eminem", "Dua Lipa", "The Notorious B.I.G.", "Laufey"];
let a = 0;
if (np) setInterval(() => { a = (a + 1) % artists.length; np.textContent = artists[a] === "Laufey" ? "Laufey (performative male alert)" : artists[a]; }, 2600);

// Comic panels pop in as they scroll into view (skipped when motion is reduced).
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const items = document.querySelectorAll(".project, .entry, .bench li, .elements li, .hero-panel");
  items.forEach((el) => el.classList.add("reveal"));
  document.body.classList.add("reveal-ready");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  items.forEach((el) => io.observe(el));
}

// ---- Easter eggs ----
// Up, up, down, down, left, right, left, right, B, A: Devil Trigger.
const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
const sw = (cls, ms) => { document.body.classList.remove(cls); void document.body.offsetWidth; document.body.classList.add(cls); if (ms) setTimeout(() => document.body.classList.remove(cls), ms); };
const eggs = {
  jackpot: () => flash("JACKPOT!"), yeschef: () => flash("YES, CHEF!"), "9000": () => flash("IT'S OVER 9000!"), batman: () => scare("bat"), ohh: () => flash("OOOOOHHHHHHH!"),
  math: () => flash("MATHEMATICAL!"), zawarudo: () => zaWarudo(), cena: () => { sw("cena", 2200); flash("YOU CAN'T SEE ME!"); }, barrelroll: () => sw("roll"),
  gitgud: () => scare("youdied"), lupus: () => flash("IT'S NEVER LUPUS. DID YOU TRY THE MEDICINE DRUG?"), "67": () => sixSeven(), sixseven: () => sixSeven(),
  carl: () => flash("CORAL!"), sahur: () => scare("sahur"), thinkmark: () => flash("THINK, MARK!"), meow: () => flash("MEOW. (IT MEANS FEED ME.)"), spooky: () => dance(),
  dramatic: () => { sw("dramatic"); flash("DUN DUN DUNNN"); }, thebuildneverends: () => argEnd(), oraora: () => flash("ORA ORA ORA ORA!"),
};
let k = 0, typed = "";
addEventListener("keydown", (e) => {
  if (e.target.closest?.("input, textarea")) return;
  k = e.key === konami[k] ? k + 1 : (e.key === konami[0] ? 1 : 0);
  if (k === konami.length) { k = 0; document.body.classList.toggle("devil-trigger"); }
  typed = (typed + e.key).slice(-20).toLowerCase();
  for (const [w, fn] of Object.entries(eggs)) if (typed.endsWith(w)) { fn(); break; }
});
function flash(text) {
  const f = document.createElement("div"); f.className = "flash"; f.textContent = text; f.setAttribute("aria-hidden", "true");
  document.body.append(f); setTimeout(() => f.remove(), 1400);
}
// The cube: click it to scramble it; it solves itself.
document.querySelector(".cube3d")?.addEventListener("click", (e) => {
  const c = e.currentTarget; c.classList.add("scramble"); flash("Solved. Muscle memory never left.");
  setTimeout(() => c.classList.remove("scramble"), 1200);
});
// Leave the tab and the page calls you back.
const title = document.title;
document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Hey! Listen! Come back…" : title; });
// Continue? countdown, once the contact section is on screen.
const cd = document.getElementById("countdown");
if (cd && "IntersectionObserver" in window) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect(); let n = 10;
  const t = setInterval(() => { n -= 1; cd.textContent = n; if (n === 0) { clearInterval(t); cd.textContent = "0. Insert coin: say hello"; } }, 900);
}).observe(cd);
// For the ones who open the console.
console.log("%cCLAUDE MAY CRY", "font: 900 28px serif; color: #d0101b;");
console.log("When you gaze long into the console, the console gazes also into you.");
console.log("2/4", "QlVJTEQ=");
console.log("Press ` (backtick) for a terminal. Looking for bugs? Me too. Try the Konami code, press U, or type batman, zawarudo, oraora, cena, barrelroll, gitgud, lupus, carl, sahur, thinkmark, jackpot, yeschef, 9000, ohh or math. hamzahossainphone@gmail.com");

// ---- The multiverse: same page, different universes (button or the U key) ----
const tickerSets = ["BUILD IT ● BREAK IT ● FIX IT ● SHIP IT", "SKETCH IT ● PLAN IT ● BUILD IT ● TEST IT", "WIRE IT ● SOLDER IT ● FLASH IT ● BOOT IT", "CODE IT ● COMPILE IT ● RUN IT ● BREAK IT", "TRACE IT ● LOG IT ● PATCH IT ● FIX IT", "DESIGN IT ● PRINT IT ● CUT IT ● DRILL IT", "MEASURE IT ● MODEL IT ● MILL IT ● FIT IT", "ROUTE IT ● CRIMP IT ● PLUG IT ● POWER IT", "SMOKE IT ● PANIC ● DEBUG IT ● REWIRE IT", "FORK IT ● CLONE IT ● COMMIT IT ● PUSH IT", "MERGE IT ● BRANCH IT ● REBASE IT ● SHIP IT", "HACK IT ● SCRIPT IT ● AUTOMATE IT ● SCALE IT", "OPTIMIZE IT ● REFACTOR IT ● REWRITE IT ● SCRAP IT", "MAKE IT ● BREAK IT ● LEARN IT ● REPEAT IT", "OVERCLOCK IT ● UNDERVOLT IT ● STRESS TEST IT ● SAVE IT", "ONE MORE BUILD ● ONE MORE FIX ● ONE MORE COMMIT ● DROP IT"];
const verses = [["work", "Suit & Tie"], ["", "Earth-20%"], ["spider", "Spider-Verse"], ["gotham", "Gotham"], ["lumon", "Lumon"], ["discovery", "Discovery"], ["saiyan", "Saiyan"], ["kaiju", "Kaiju"], ["inception", "Inception"], ["southpark", "South Park"], ["odyssey", "Odyssey"]];
const verseName = document.getElementById("verse-name");
let saved = "work"; try { const s = localStorage.getItem("verse2"); if (s !== null) saved = s; } catch (_) {}
let v = Math.max(0, verses.findIndex(([id]) => id === saved));
function setVerse(i, jump) {
  v = (i + verses.length) % verses.length;
  const [id, name] = verses[v];
  if (id) root.dataset.verse = id; else delete root.dataset.verse;
  verseName.textContent = name;
  try { localStorage.setItem("verse2", id); } catch (_) {}
  if (jump) verseCard(name, places[v]);
}
setVerse(v, false);
// Each universe has a designation, like the Spider-Verse.
const places = ["Professional Mode", "Earth-20%", "Earth-1610", "Earth-27", "The severed floor", "Year 2001, Discovery", "Planet Vegeta", "Monster Island", "Limbo, level 3", "South Park, Colorado", "Ithaca, 20 years later"];
function verseCard(name, place) {
  const c = document.createElement("div"); c.className = "verse-card"; c.setAttribute("aria-hidden", "true");
  c.innerHTML = `<small>Now entering</small><b>${name}</b><span>${place}</span>`;
  document.body.append(c); setTimeout(() => c.remove(), 1700);
}
// The jump: the old universe glitches out and the new one opens as a portal from where you clicked.
function jumpTo(i, x, y) {
  root.style.setProperty("--vx", `${x}px`); root.style.setProperty("--vy", `${y}px`);
  const go = () => setVerse(i, true);
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(go); else go();
}
document.getElementById("verse").addEventListener("click", (e) => jumpTo(v + 1, e.clientX, e.clientY));
addEventListener("keydown", (e) => { if (e.key === "u" && !e.target.closest("input, textarea")) jumpTo(v + 1, innerWidth / 2, innerHeight / 2); });

// Godzilla takes a walk now and then (and whenever you enter the Kaiju universe).
const kaiju = document.querySelector(".kaiju-walk");
function stomp() { kaiju.classList.remove("go"); void kaiju.offsetWidth; kaiju.classList.add("go"); }
setTimeout(stomp, 6000); setInterval(stomp, 45000);
document.getElementById("verse").addEventListener("click", () => { if (root.dataset.verse === "kaiju") stomp(); });
// Scroll fast enough and Sonic spin-dashes across.
const sonic = document.querySelector(".sonic");
let sy = scrollY, st = performance.now(), cool = 0;
addEventListener("scroll", () => {
  const now = performance.now(), speed = Math.abs(scrollY - sy) / Math.max(1, now - st);
  sy = scrollY; st = now;
  if (speed > 6 && now > cool) { cool = now + 8000; sonic.classList.remove("go"); void sonic.offsetWidth; sonic.classList.add("go"); }
}, { passive: true });

// ===================== CHAOS (the wacky universes only; Work mode stays calm) =====================
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wacky = () => !calm.matches && root.dataset.verse !== "work";
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// The opening caption keeps changing the show it thinks it is.
const captions = ["Coming soon to a LAN near you", "In a world where side projects never end…", "Based on a true story. The tests are real.",
  "Last time, on Dragon Build Z…", "Rated SSS: So Sleep Deprived", "Narrated by Morgan Freeman (pending)", "Yo, Mr. White, he's building again",
  "Now with 75% humor (TARS approved)", "This episode: Mordecai and Rigby skip work",
  "Told non-linearly, like a Nolan film", "Starring one ThinkPad and hopes and prayers", "No gremlins were harmed. One was let loose.",
  "The work is mysterious and important", "Yes, chef.", "Respect my authoritah", "Literally me (stares at breadboard)",
  "Previously: it worked on my machine", "Insert coin to continue", "Is that a JoJo reference?", "You thought it was a portfolio, but it was me, Opus!", "Rated: kino", "Shot entirely on a ThinkPad", "Contains scenes of mild soldering", "Viewer discretion: may contain TypeScript", "Directed by a sleep schedule", "Who let him cook?", "Chat, is this real?", "Main character energy, side-quest stamina", "Elite ball knowledge required past this point", "Task failed successfully", "POV: you opened the source and found a flag", "They don't know I solder in my free time", "Average framework fan vs average plain-HTML enjoyer", "99 little bugs in the code. Fix one, 117 bugs in the code.", "With great power comes a great electricity bill",
  "Performative male starter pack: wired earphones, a tote bag, Laufey, a ThinkPad", "i miss her", "Kratos voice: BOY. Read the docs.", "The thugs think it's probably nothing",
  "Here lies my sleep schedule. It was a good one.", "It's 3:33 a.m. Do you know where your semicolons are?", "This site has sovl", "To be continued ↗",
  "It's not lupus. It's never lupus.", "Everybody lies. That's why every trophy has a receipt.", "Look what they need to mimic a fraction of our power",
  "Carl ate 112 ounces of pudding. CampusJai has 415 tests.", "Think, Mark!", "Godzilla had a stroke trying to read this and died", "Let them fight",
  "I did it for me. I liked it. I was good at it.", "Yeah, science!", "It's giving full stack", "Not me crying over a test matrix", "Aura: +1000",
  "It's dangerous to go alone. Take this portfolio.", "Bury the light deep within", "Record ts", "I'm going live", "Total Aura Death", "Word to bro 🤌"];
const cap = document.getElementById("caption");
let ci = 0;
setInterval(() => { if (!wacky()) return; ci = (ci + 1) % captions.length; cap.classList.remove("flip"); void cap.offsetWidth; cap.textContent = captions[ci]; cap.classList.add("flip"); }, 3200);

// The name dances, letter by letter.
const h1 = document.querySelector(".hero h1");
h1.setAttribute("aria-label", h1.textContent);
let li = 0; // letters are grouped per word so the name never breaks mid-word ("HOSS / AIN")
h1.innerHTML = h1.textContent.split(" ").map((w) => `<span class="word">${[...w].map((ch) => `<span class="ltr" aria-hidden="true" style="--i:${li++}">${ch}</span>`).join("")}</span>`).join(" ");

// Debris from every universe drifts behind the page, at its own speed.
const junk = ["BOY!", "i miss her", "NaN", "🐈", "PIZZA TIME", "LEEROY", "MATCHA", "67", "LET HIM COOK", "NO CAP", "LET THEM FIGHT", "+1000 AURA", "SIGMA", "AW DUDE", "CORAL", "IT'S NOT LUPUS", "THINK, MARK", "MOTHER", "▲ CREEPER", "GIT GUD", "ゴゴゴ", "ゴゴゴゴ", "ORA ORA", "ZA WARUDO", ">mfw", "SOVL", "125 WPM", "CTRL+Z", "BENSON: GET BACK TO WORK", "TARS 75%", "MACRODATA", "LEAP OF FAITH", "FACE METER", "KAIJU", "SSS", "★", "ゴジラ", "OHH!", "◉", "⚡", "Ω", "#1", "SMOKIN'", "BAM!", "RESPECT MY AUTHORITAH", "MATHEMATICAL!", "WALTER", "LIMBO", "TECHNOLOGIC", "ΟΔΥΣΣΕΙΑ"];
const debris = document.createElement("div"); debris.className = "debris"; debris.setAttribute("aria-hidden", "true");
const bits = junk.map((w, i) => {
  const b = document.createElement("span"); b.className = "bit"; b.innerHTML = `<i>${w}</i>`;
  b.style.left = `${(i * 53) % 96}%`; b.style.top = "0"; b.dataset.y0 = ((i * 37) % 97) / 100; b.dataset.s = (0.15 + (i % 5) * 0.12).toFixed(2);
  b.style.setProperty("--d", `${6 + (i % 7)}s`); b.style.setProperty("--c", pick(["#ff2b4a", "#ffd400", "#2fe3ff", "#9b5cff", "#3ddc84", "#ff8a1f"]));
  debris.append(b); return b;
});
document.body.prepend(debris);
// The debris wraps around: what drifts off the top comes back at the bottom, so the whole page stays alive.
function placeBits() {
  const h = innerHeight + 160;
  for (const b of bits) { const y = (((+b.dataset.y0 * h) - scrollY * b.dataset.s) % h + h) % h - 80; b.style.transform = `translateY(${y}px)`; }
}
placeBits(); addEventListener("resize", placeBits);
let bitsQueued = false;
addEventListener("scroll", () => { if (!wacky() || bitsQueued) return; bitsQueued = true; requestAnimationFrame(() => { bitsQueued = false; placeBits(); }); }, { passive: true });

// The cursor throws sparks, like a sword on stone.
let last = 0;
addEventListener("pointermove", (e) => {
  if (calm.matches || root.dataset.verse !== "saiyan" || e.timeStamp - last < 35) return; last = e.timeStamp;
  const s = document.createElement("i"); s.className = "spark"; s.setAttribute("aria-hidden", "true");
  s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`;
  s.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`); s.style.setProperty("--dy", `${Math.random() * 50 + 10}px`);
  document.body.append(s); setTimeout(() => s.remove(), 600);
});

// Click anywhere empty: a comic hit, and the combo counts up.
const hits = ["BAM!", "POW!", "SMOKIN'!", "KAMEHAMEHA!", "OHH!", "MATHEMATICAL!", "SAY MY NAME", "OBJECTION!", "NOTHING IS TRUE", "I AM THE ONE WHO KNOCKS", "HADOUKEN!", "YAHOO!", "WITNESS ME!", "WHY SO SERIOUS?", "BOOYAH!", "SPLENDID!", "SHOWTIME!", "ORA ORA ORA!", "MUDA MUDA MUDA!", "YARE YARE DAZE", "NANI?!", "BASED.", "WE'RE SO BACK", "KINO.",
  "AW DUDE", "YOU CAN'T SEE ME", "BAH GAWD!", "WOOOOO!", "YES! YES! YES!", "AND THAT'S THE BOTTOM LINE",
  "THINK, MARK!", "IT'S NOT LUPUS", "EVERYBODY LIES", "YEAH, SCIENCE!", "THEY'RE MINERALS, MARIE!", "CORAL!", "CARL, GET IN THE HOUSE",
  "LET THEM FIGHT", "NOW I'M MOTIVATED", "BURY THE LIGHT", "LET'S ROCK!", "SKREEEONK!",
  "+1000 AURA", "SIGMA", "MOGGED", "TUNG TUNG TUNG SAHUR", "BALLERINA CAPPUCCINA", "FANUM TAX", "MOTHER", "SLAY", "ATE AND LEFT NO CRUMBS",
  "THE WAY I SCREAMED", "BE SO FR", "SCREAMING CRYING THROWING UP", "haha jonathan", "*goofy hitting bricks*",
  "AW MAN", "GIT GUD", "THE CAKE IS A LIE", "PRESS F", "WOULD YOU KINDLY", "HEY! LISTEN!", "DO A BARREL ROLL!", "WAR NEVER CHANGES", "ow my bones", "LET HIM COOK", "W", "NO CAP", "CHAT, IS THIS REAL?", "SHEEESH", "THIS VEXES ME", "DID YOU TRY THE MEDICINE DRUG?", "ELITE BALL KNOWLEDGE", "6 7", "KID NAMED FINGER:", "STONKS", "EMOTIONAL DAMAGE!", "OH NO. ANYWAY.", "IT'S FREE REAL ESTATE", "GIGACHAD", "RETURN TO MONKE",
  "SEGMENTATION FAULT (CORE DUMPED)", "UNDEFINED IS NOT A FUNCTION", "NaN", "IT COMPILES. SHIP IT.", "BOY!", "DO NOT BE SORRY. BE BETTER.",
  "DID YOU HEAR THAT?", "PROBABLY NOTHING.", "i miss her", "OH YEAAAH!", "CAN YOU SMELL WHAT HE'S COOKING?", "DING DING DING!", "WHAT A MANEUVER!", "BY GOD, HE'S BROKEN IN HALF!",
  "LEEROY JENKINS!", "CHARLIE BIT MY FINGER", "PEANUT BUTTER JELLY TIME", "PIZZA TIME!", "HE HE HE HA", "ERM, WHAT THE SIGMA", "me when the", "MEOW", "MATCHA LATTE"];
let combo = 0, comboT = 0;
addEventListener("pointerdown", (e) => {
  if (!wacky() || e.target.closest("a, button, input, textarea, dialog, summary, .shot")) return;
  combo = e.timeStamp - comboT < 1500 ? combo + 1 : 1; comboT = e.timeStamp;
  const w = document.createElement("b"); w.className = "hit"; w.setAttribute("aria-hidden", "true");
  w.textContent = combo > 1 ? `${pick(hits)} x${combo}` : pick(hits);
  w.style.left = `${e.clientX}px`; w.style.top = `${e.clientY}px`; w.style.setProperty("--r", `${(Math.random() - 0.5) * 30}deg`);
  document.body.append(w); setTimeout(() => w.remove(), 900);
});

// Go idle and the screensaver starts bouncing, DVD style.
const dvd = document.createElement("div"); dvd.className = "dvd"; dvd.setAttribute("aria-hidden", "true"); dvd.textContent = "IDLE HANDS? BUILD SOMETHING.";
document.body.append(dvd);
let idle = 0, x = 40, y = 80, dx = 2.2, dy = 1.8, raf = 0;
function bounce() {
  x += dx; y += dy; const w = innerWidth - dvd.offsetWidth, h = innerHeight - dvd.offsetHeight;
  if ((x <= 0 && dx < 0) || (x >= w && dx > 0)) { dx = -dx; wall(); }
  if ((y <= 0 && dy < 0) || (y >= h && dy > 0)) { dy = -dy; wall(); }
  dvd.style.transform = `translate(${x}px, ${y}px)`; raf = requestAnimationFrame(bounce);
}
function wake() { clearTimeout(idle); if (raf) { cancelAnimationFrame(raf); raf = 0; dvd.classList.remove("on"); } idle = setTimeout(() => { if (wacky()) { dvd.classList.add("on"); bounce(); } }, 20000); }
["pointermove", "keydown", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, wake, { passive: true })); wake();

// The screensaver changes its line every time it hits a wall.
const idleLines = ["IDLE HANDS? BUILD SOMETHING.", "ARE YOU STILL WATCHING?", "THE WORK IS MYSTERIOUS AND IMPORTANT.", "MORDECAI! RIGBY! GET BACK TO WORK!",
  "WHAT TIME IS IT? BUILD TIME!", "NOTHING EVER HAPPENS.", "EVERY MINUTE HERE IS 7 YEARS ON EARTH.", "YOU MUSTN'T BE AFRAID TO DREAM A LITTLE BIGGER, DARLING.",
  "YARE YARE DAZE.", "OH? YOU'RE APPROACHING ME?", "IT'S OVER. JUST KIDDING, WE'RE SO BACK.", "SSS: SO SLEEP DEPRIVED.", "I DRIVE. (THE CURSOR, PLEASE.)", "BETTER CALL… ME.", "LET THEM FIGHT.", "EVERYBODY LIES. EXCEPT THE TEST MATRIX.", "CARL. CARL. CORAL.",
  "THINK, MARK!", "AW DUDE.", "YOU CAN'T SEE ME (YOU'RE IDLE).", "HEY! LISTEN!", "THE PRINCESS IS IN ANOTHER SECTION.", "+1000 AURA FOR WAITING.", "TUNG TUNG TUNG SAHUR.",
  "BE SO FR. SCROLL.", "THE CAKE IS A LIE. THE TESTS ARE NOT.", "WAR. WAR NEVER CHANGES. NEITHER DOES THIS SCREEN.", "TOUCH GRASS. THEN COME BACK.", "CHAT, IS HE STILL IDLE?", "WE'RE COOKED. (WE'RE NOT.)", "SIX SEVEN.", "IGHT, IMMA HEAD OUT.", "SIR, THIS IS A PORTFOLIO.", "BROTHER, MAY I HAVE SOME OATS?", "THE TIME HAS COME AND SO HAVE I", "I MISS HER.", "SOME STAY DRY AND OTHERS FEEL THE PAIN. CHOCOLATE RAIN.",
  "BOY. WE ARE LEAVING.", "rm -rf node_modules. FEEL BETTER?", "THE SKELETON IS STILL WAITING. SO AM I.", "SPIDER-MAN, SPIDER-MAN, DOES WHATEVER A SPIDER… IDLES."];
let il = 0;
function wall() { dvd.style.setProperty("--h", `${Math.random() * 360}deg`); il = (il + 1) % idleLines.length; dvd.textContent = idleLines[il]; }

const saiyan = () => !calm.matches && root.dataset.verse === "saiyan";
// Super Saiyan cursor: a golden aura that flares when you move fast; hold to charge, release to fire.
const aura = document.createElement("div"); aura.className = "ssj"; aura.setAttribute("aria-hidden", "true"); document.body.append(aura);
let px = 0, py = 0, flareT = 0, charge = 0, charged = false;
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || !saiyan()) { aura.classList.remove("on"); return; }
  const fast = Math.hypot(e.clientX - px, e.clientY - py) > 45; px = e.clientX; py = e.clientY;
  aura.classList.add("on"); aura.style.transform = `translate(${px}px, ${py}px)`;
  if (fast) { aura.classList.add("ssj2"); clearTimeout(flareT); flareT = setTimeout(() => aura.classList.remove("ssj2"), 450); }
});
document.documentElement.addEventListener("pointerleave", () => aura.classList.remove("on"));
addEventListener("pointerdown", (e) => {
  if (!saiyan() || e.target.closest("a, button, input, textarea, dialog, .shot")) return;
  charged = false; aura.classList.add("charging");
  charge = setTimeout(() => { charged = true; aura.classList.add("charged"); }, 650);
});
addEventListener("pointerup", (e) => {
  clearTimeout(charge); aura.classList.remove("charging", "charged");
  if (!charged || !saiyan()) return; charged = false;
  const beam = document.createElement("div"); beam.className = "beam"; beam.setAttribute("aria-hidden", "true");
  beam.style.left = `${e.clientX}px`; beam.style.top = `${e.clientY}px`;
  document.body.append(beam); flash("KA-ME-HA-ME-HA!"); setTimeout(() => beam.remove(), 1100);
});

// Achievements, the Xbox kind: unlocked as you explore.
const unlocked = new Set();
window.unlock = (title, line) => {
  if (unlocked.has(title) || !wacky()) return; unlocked.add(title);
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  t.innerHTML = `<span class="toast-ico" aria-hidden="true">★</span><span><small>Achievement unlocked</small><b>${title}</b><em>${line}</em></span><span class="toast-g">20G</span>`;
  document.body.append(t); setTimeout(() => t.remove(), 4200);
};
const goals = { projects: ["The One Who Scrolls", "Found the projects. Say my name."], achievements: ["Proof of Concept", "Entered the trophy room."],
  bench: ["Side Quest Hoarder", "Found the workbench. Mind the hot iron."], skills: ["Over 9000", "Inspected the arsenal."], contact: ["Final Boss: The Inbox", "Continue? Insert coin."] };
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const g = goals[e.target.id]; if (g) unlock(...g); else unlock("Leap of Faith", "Read the credits. Nolan would sit through them too."); io.unobserve(e.target); } }), { threshold: 0.25 });
  Object.keys(goals).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  const foot = document.querySelector(".footer"); if (foot) io.observe(foot);
}
document.querySelector(".cmc-sticker")?.addEventListener("click", () => unlock("Opus from the Claude May Cry series", "has joined the party."));
let jumps = 0; document.getElementById("verse").addEventListener("click", () => { if (++jumps === 5) unlock("Multiverse Tourist", "Five universes. Miles would be proud."); });
// Mark the year tag, so the tracklist can show it like a track length.
document.querySelectorAll(".tags li").forEach((li) => { if (/^\d{4}$/.test(li.textContent.trim())) li.classList.add("yr"); });

// ===================== WPM, live from Monkeytype =====================
// The big number is his best 15-second test (English, no punctuation or numbers), fetched live and cached for 6 hours.
// If Monkeytype is slow or down, the stored number stays: 125 wpm, 98.7%, as of 17 Dec 2026.
const wpm = document.getElementById("wpm"), box = document.getElementById("typebox");
let W = 125;
function applyWpm(w, acc, live) {
  W = w;
  document.querySelectorAll(".wv").forEach((el) => { el.textContent = w; });
  document.getElementById("wpm-acc").textContent = `${acc}%`;
  if (live) document.getElementById("wpm-src").textContent = "live";
  if (box.classList.contains("maxed")) wpm.textContent = w;
  bits.forEach((b) => { if (/WPM/.test(b.textContent)) b.querySelector("i").textContent = `${w} WPM`; });
}
(async () => {
  try {
    const c = JSON.parse(localStorage.getItem("mt") || "null");
    if (c && Date.now() - c.t < 6 * 3600e3) { applyWpm(c.w, c.acc, true); return; }
    const r = await fetch("https://api.monkeytype.com/users/hamzahossain/profile", { signal: AbortSignal.timeout(6000) });
    const runs = (await r.json()).data.personalBests.time["15"].filter((x) => x.language === "english" && !x.punctuation && !x.numbers);
    const best = runs.reduce((a, b) => (b.wpm > a.wpm ? b : a));
    const w = Math.round(best.wpm), acc = Math.round(best.acc * 10) / 10;
    localStorage.setItem("mt", JSON.stringify({ w, acc, t: Date.now() })); applyWpm(w, acc, true);
  } catch (_) { /* keep the stored number */ }
})();

// The jokes type themselves at his real speed: W wpm = W × 5 characters a minute (125 wpm is about 96 ms a character).
const typeJokes = ["{w} wpm. Faster than she left.", "My backspace key has seen things.", "Growing abs on my pinky.", "Typing at {w} wpm. Accuracy at 99.99999 MFW.", "Is it ergonomic though?", "Return to monke(type)."];
const tbText = document.getElementById("tb-text");
let tj = 0;
function typeLine() {
  const line = typeJokes[tj].replace("{w}", W); tj = (tj + 1) % typeJokes.length; let n = 0;
  if (calm.matches) { tbText.textContent = line; setTimeout(typeLine, 4000); return; }
  const step = () => { tbText.textContent = line.slice(0, ++n); if (n < line.length) setTimeout(step, 60000 / (W * 5)); else setTimeout(eraseLine, 2200); };
  const eraseLine = () => { tbText.textContent = tbText.textContent.slice(0, -1); if (tbText.textContent) setTimeout(eraseLine, 18); else setTimeout(typeLine, 300); };
  step();
}
// The number counts up when it comes into view, then the typing starts.
if ("IntersectionObserver" in window && !calm.matches) {
  wpm.textContent = "0";
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); let w = 0;
    const up = setInterval(() => { w = Math.min(W, w + 3); wpm.textContent = w; if (w === W) { clearInterval(up); box.classList.add("maxed"); } }, 22);
    typeLine(); unlock("Speed Demon", `${W} words a minute. The keyboard asked for a break.`);
  }, { threshold: 0.4 }).observe(box);
} else typeLine();

// Race him.
const races = ["what time is it build time", "the work is mysterious and important",
  "it works on my machine and now it works on yours", "say my name", "yes chef the tests are passing", "one mouse and keyboard across every machine on the lan"];
const target = document.getElementById("tb-target"), input = document.getElementById("tb-input"), result = document.getElementById("tb-result");
let goal = "", t0 = 0;
function newRace() { goal = races[Math.floor(Math.random() * races.length)]; target.innerHTML = [...goal].map((c) => `<span>${c}</span>`).join(""); input.value = ""; t0 = 0; }
newRace();
input.addEventListener("input", () => {
  if (!t0) t0 = performance.now();
  const v = input.value, spans = target.children;
  if (v.length && v[v.length - 1] !== goal[v.length - 1]) { const n = (+result.dataset.vexed || 0) + 1; result.dataset.vexed = n; if (n === 1) result.textContent = "This vexes me."; else if (n === 3) result.textContent = "I too am in this episode."; }
  for (let i = 0; i < spans.length; i++) spans[i].className = i < v.length ? (v[i] === goal[i] ? "ok" : "bad") : "";
  if (v === goal) {
    const you = Math.round((goal.length / 5) / ((performance.now() - t0) / 60000));
    delete result.dataset.vexed;
    result.textContent = you === 67 ? "67 wpm. SIX SEVEN. 🤷" : you >= W ? `${you} wpm. You beat ${W}. He's buying a mechanical keyboard as we speak. Email him, he wants a rematch.`
      : you >= 90 ? `${you} wpm. Fast! Still ${W - you} behind. A ThinkPad might help.`
      : you >= 50 ? `${you} wpm. Solid. In that time he'd have soldered two boards.`
      : `${you} wpm. Do not be sorry. Be better.`;
    if (you >= W) flash("SSS!"); newRace();
  }
});

// ===================== JUMPSCARES (wacky universes, rare, silent, never while you type or view a picture) =====================
const scares = {
  bat: ['<svg viewBox="0 0 120 70"><ellipse cx="60" cy="35" rx="57" ry="32" fill="#ffd400" stroke="#000" stroke-width="4"/><path transform="translate(10 10)" fill="#000" d="M50 12l4-8 3 9c8-3 18-2 26 4-6 0-9 4-9 9 5-1 10 1 13 5-8-2-15 1-20 8-3-5-9-7-17-6-8-1-14 1-17 6-5-7-12-10-20-8 3-4 8-6 13-5 0-5-3-9-9-9 8-6 18-7 26-4l3-9z"/></svg>', ["BAM!", "KAPOW!", "ZLONK!", "HOLY JUMPSCARE, BATMAN!"]],
  gremlin: ['<svg viewBox="0 0 200 170"><path d="M8 30l66 34-14 30zM192 30l-66 34 14 30z" fill="#3f6b30" stroke="#000" stroke-width="4" stroke-linejoin="round"/><path d="M30 40l30 24-8 14zM170 40l-30 24 8 14z" fill="#d98a8a"/><ellipse cx="100" cy="96" rx="62" ry="58" fill="#4a7a3a" stroke="#000" stroke-width="4"/><ellipse cx="74" cy="84" rx="17" ry="13" fill="#ffd400" stroke="#000" stroke-width="3"/><ellipse cx="126" cy="84" rx="17" ry="13" fill="#ffd400" stroke="#000" stroke-width="3"/><ellipse cx="74" cy="84" rx="3" ry="11"/><ellipse cx="126" cy="84" rx="3" ry="11"/><path d="M56 116q44 40 88 0q-44 16-88 0z" fill="#2a0a0a" stroke="#000" stroke-width="3"/><path d="M62 118l6 12 6-10 6 12 6-10 6 12 6-10 6 12 6-10 6 12 6-10 6 10" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>', ["A GREMLIN IN YOUR LAN!", "DON'T FEED IT AFTER MIDNIGHT", "IT'S IN THE CLIPBOARD NOW"]],
  kaiju: ['<svg viewBox="0 0 200 160"><path d="M18 110l-14-6 16-8zM26 84l-16-14h22zM40 62l-10-20 22 8zM62 46V24l16 16zM88 38l6-20 10 18z" fill="#cfd6e6" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M0 160l22-64q18-52 88-60l62 8q18 6 14 20l-56 10-18 12 66 18q10 10-4 16l-64 20-12 20z" fill="#16181c" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M116 86L200 66v40z" fill="#7fe3ff" opacity=".9"/><path d="M178 66l3 9 4-10M162 69l3 9 4-10M146 72l3 9 4-10M150 92l4-9 4 10M166 97l4-9 4 10" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="130" cy="52" r="5" fill="#ff2a1a"/></svg>', ["SKREEEONK!", "GOJIRAAA!", "KING OF THE MONSTERS (AND MERGE CONFLICTS)"]],
  creeper: ['<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#5fb54a"/><rect x="0" y="0" width="2" height="1" fill="#7ccf62"/><rect x="5" y="6" width="3" height="2" fill="#4a9a3a"/><rect x="6" y="1" width="2" height="1" fill="#7ccf62"/><rect x="1" y="2" width="2" height="2"/><rect x="5" y="2" width="2" height="2"/><rect x="3" y="4" width="2" height="3"/><rect x="2" y="5" width="1" height="3"/><rect x="5" y="5" width="1" height="3"/></svg>', ["SSSSSS… AW MAN", "CREEPER? AW MAN", "SO WE BACK IN THE MINE"]],
  sahur: ['<svg viewBox="0 0 130 200"><path d="M104 88L124 8" stroke="#6b4423" stroke-width="11" stroke-linecap="round"/><rect x="30" y="22" width="62" height="150" rx="28" fill="#b07a43" stroke="#000" stroke-width="4"/><path d="M40 40q20-8 42 0M40 150q20 8 42 0" stroke="#8a5a2b" stroke-width="3" fill="none"/><circle cx="50" cy="72" r="10" fill="#fff" stroke="#000" stroke-width="3"/><circle cx="74" cy="72" r="10" fill="#fff" stroke="#000" stroke-width="3"/><circle cx="52" cy="74" r="4"/><circle cx="72" cy="74" r="4"/><path d="M48 100q14 10 28 0" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 104l14-14M30 110l-14 18M48 172l-6 22M76 172l6 22" stroke="#000" stroke-width="5" stroke-linecap="round"/></svg>', ["TUNG TUNG TUNG TUNG SAHUR", "TUNG. TUNG. TUNG.", "SAHUR!"]],
  invincible: ['<div class="inv-title">INVINCIBLE</div>', ["(results may vary)", "THINK, MARK!", "(mostly)"]],
  youdied: ['', ["YOU DIED"]],
  pasta: ['<div class="pasta"><p>it is 3:33 a.m.</p><p>the build finished.</p><p>nobody started it.</p><p>the logs say you were watching.</p><p>4 pieces. find them.</p><svg class="pasta-face" viewBox="0 0 100 130"><defs><radialGradient id="pf" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#d8d3c8"/><stop offset="1" stop-color="#8f8a80"/></radialGradient></defs><path d="M50 6C24 6 12 30 12 60c0 34 16 62 38 64 22-2 38-30 38-64C88 30 76 6 50 6z" fill="url(#pf)"/><ellipse cx="34" cy="54" rx="11" ry="17" fill="#000"/><ellipse cx="67" cy="52" rx="11" ry="18" fill="#000"/><circle cx="36" cy="58" r="1.4" fill="#fff"/><circle cx="65" cy="56" r="1.4" fill="#fff"/><path d="M8 82q42 40 86-4" stroke="#000" stroke-width="2" fill="none"/><path d="M14 84q36 28 74-4" stroke="#2a0000" stroke-width="5" fill="none" opacity=".8"/><path d="M26 70q8 4 16 0M58 68q8 4 16 0" stroke="#5a5550" stroke-width="2" fill="none"/></svg></div>', [""]]
};
function scare(kind) {
  if (calm.matches || document.querySelector(".scare")) return;
  const [svg, words] = scares[kind] || scares.bat;
  const s = document.createElement("div"); s.className = `scare scare-${kind}`; s.setAttribute("aria-hidden", "true");
  s.innerHTML = `${svg}<b>${words[Math.floor(Math.random() * words.length)]}</b>`;
  document.body.append(s); setTimeout(() => s.remove(), kind === "pasta" ? 8200 : kind === "bat" || kind === "youdied" || kind === "invincible" ? 2200 : 1100);
  if (kind === "pasta") { sessionStorage.setItem("pasta", "1"); return; }
  unlock("Jump Scared", "It was only an SVG. Probably.");
}
function scheduleScare(first) {
  setTimeout(() => {
    const busy = document.hidden || document.body.classList.contains("touring") || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea");
    if (wacky() && !busy) scare(!sessionStorage.getItem("pasta") && Math.random() < 0.2 ? "pasta" : pick(["bat", "gremlin", "kaiju", "creeper", "sahur", "invincible", "youdied"]));
    scheduleScare(false);
  }, first ? 45000 + Math.random() * 45000 : 120000 + Math.random() * 120000);
}
scheduleScare(true);
// Entering Gotham: the bat logo spins up, 1966 style.
const toGotham = () => setTimeout(() => { if (root.dataset.verse === "gotham") scare("bat"); }, 900);
document.getElementById("verse").addEventListener("click", toGotham);
addEventListener("keydown", (e) => { if (e.key === "u" && !e.target.closest("input, textarea")) toGotham(); });

// ===================== THE JOURNEY: press start and the page plays like a film =====================
// Each stage: a title scene (a reference), a cut to the section, a slow camera pan, and Opus narrating at Hamza's live wpm.
const stages = [
  { sel: ".hero", kind: "boot", title: "Hello", line: "Hi, I'm Opus. Hamza asked me to show you around. Space or → skips ahead, Esc lets you roam free." },
  { sel: "#projects", kind: "bb", title: "Projects", line: "Chapter one. Things built and actually made public. gremLAN alone has 470 passing tests." },
  { sel: "#achievements", kind: "dmc", title: "Achievements", line: "Mission two: Achievements" },
  { sel: "#bench", kind: "at", title: "Hardware", line: "What time is it? Side-quest time. Everything on this bench is half-built and fully loved." },
  { sel: "#skills", kind: "scouter", title: "Skills", line: "Scanning his arsenal. Every sticker names the project it was used in. Power level: over 9000." },
  { sel: "#typebox", kind: "race", title: "Typing", line: "{w} words a minute, live from Monkeytype." },
  { sel: "#contact", kind: "bat", title: "Contact", line: "Gotham has the Bat-Signal. I have an email address. Both work." },
  { sel: ".footer", kind: "jojo", title: "Fin.", line: "And that's the tour. To be continued… by you. Roundabout not included." }
];
const scenes = {
  boot: () => `<div class="sc-boot"><b>PLAYER 1</b><i>READY</i><span class="bar"><span></span></span><small class="pct"></small></div>`,
  bb: () => `<div class="sc-bb"><p><span class="el"><sup>59</sup>Pr</span>ojects</p><small>Chapter 1</small></div>`,
  dmc: () => `<div class="sc-dmc"><i class="slash"></i><small>Mission 02</small><b>Proof of Concept</b></div>`,
  at: () => `<div class="sc-at"><small>What time is it?</small><b>Side-quest time!</b></div>`,
  scouter: () => `<div class="sc-scouter"><i class="lens"></i><small>Scanning arsenal…</small><b class="pl">0</b><em>IT'S OVER 9000!</em></div>`,
  race: () => `<div class="sc-race"><b class="cd">3</b></div>`,
  bat: () => `<div class="sc-bat"><i class="beam-light"></i><svg viewBox="0 0 120 70"><ellipse cx="60" cy="35" rx="57" ry="32" fill="#ffe680"/><path transform="translate(10 10)" fill="#0b1020" d="M50 12l4-8 3 9c8-3 18-2 26 4-6 0-9 4-9 9 5-1 10 1 13 5-8-2-15 1-20 8-3-5-9-7-17-6-8-1-14 1-17 6-5-7-12-10-20-8 3-4 8-6 13-5 0-5-3-9-9-9 8-6 18-7 26-4l3-9z"/></svg><b>Gotham needs a hero.<br>Mail the batcave</b></div>`,
  jojo: () => ``,
  plain: (s, i) => `<div class="sc-plain"><small>${String(i).padStart(2, "0")} / ${String(stages.length - 1).padStart(2, "0")}</small><b>${s.title}</b></div>`
};
let tour = null;
function startTour() {
  if (tour) return;
  document.body.classList.add("touring");
  const lb = ["lb-top", "lb-bot"].map((c) => { const d = document.createElement("div"); d.className = `lb ${c}`; d.setAttribute("aria-hidden", "true"); document.body.append(d); return d; });
  const boxEl = document.createElement("div"); boxEl.className = "jn-box"; boxEl.setAttribute("role", "region"); boxEl.setAttribute("aria-label", "Guided tour");
  const face = document.querySelector(".cmc-sticker svg")?.cloneNode(true);
  boxEl.innerHTML = `<div class="jn-face" aria-hidden="true"></div><div class="jn-talk"><b>Opus <small>from the Claude May Cry series</small></b><p class="jn-line" aria-live="polite"></p></div>
    <div class="jn-ctl"><span class="jn-step"></span><button type="button" class="jn-back" aria-label="Previous stop">◂</button><button type="button" class="jn-next">Next ▸</button><button type="button" class="jn-exit" aria-label="Leave the tour">✕</button></div><i class="jn-prog"></i>`;
  if (face) boxEl.querySelector(".jn-face").append(face);
  document.body.append(boxEl);
  tour = { i: -1, lb, boxEl, timers: [], raf: 0, user: false };
  boxEl.querySelector(".jn-next").addEventListener("click", () => advance(1));
  boxEl.querySelector(".jn-line").addEventListener("click", () => advance(1));
  boxEl.querySelector(".jn-back").addEventListener("click", () => go(Math.max(0, tour.i - 1)));
  boxEl.querySelector(".jn-exit").addEventListener("click", endTour);
  boxEl.querySelector(".jn-next").focus({ preventScroll: true });
  go(0);
}
function clearStage() {
  if (!tour) return;
  tour.timers.forEach(clearTimeout); tour.timers = []; cancelAnimationFrame(tour.raf); tour.typing = false;
  document.querySelector(".jn-card")?.remove(); document.querySelector(".tbc")?.remove(); document.body.classList.remove("jojo");
}
const later = (ms, f) => tour.timers.push(setTimeout(f, ms));
function go(i) {
  if (!tour) return;
  if (i >= stages.length) { endTour(); unlock("The Whole Journey", "Saw it all. Nolan would want a second viewing."); return; }
  clearStage(); tour.i = i; tour.user = false;
  const s = stages[i], el = document.querySelector(s.sel), still = calm.matches;
  const kind = root.dataset.verse === "work" ? "plain" : s.kind;
  tour.boxEl.querySelector(".jn-step").textContent = `${i + 1} / ${stages.length}`;
  tour.boxEl.querySelector(".jn-next").textContent = i === stages.length - 1 ? "Finish ▸" : "Next ▸";
  tour.boxEl.querySelector(".jn-line").textContent = "";
  tour.boxEl.querySelector(".jn-prog").style.setProperty("--p", `${(i + 1) / stages.length * 100}%`);
  // The scene card covers the cut.
  let hold = 0;
  if (kind !== "jojo") {
    const card = document.createElement("div"); card.className = `jn-card jn-${kind}`; card.setAttribute("aria-hidden", "true");
    card.innerHTML = scenes[kind](s, i); document.body.append(card); hold = still ? 700 : 1700;
    sceneScript(kind, card);
    later(hold - 300, () => card.classList.add("out")); later(hold, () => card.remove());
  }
  later(still ? 0 : 280, () => { const y = el.getBoundingClientRect().top + scrollY - 84; window.scrollTo({ top: Math.max(0, y), behavior: "instant" }); });
  if (kind === "jojo") later(200, () => { document.body.classList.add("jojo"); const a = document.createElement("div"); a.className = "tbc"; a.setAttribute("aria-hidden", "true"); a.textContent = "To Be Continued"; document.body.append(a); });
  later(hold + 100, () => { say(s.line.replace("{w}", W)); if (!still && kind !== "jojo") pan(el); });
}
function sceneScript(kind, card) {
  if (kind === "boot") { const p = card.querySelector(".pct"); [[0, "Loading… 97%"], [350, "Loading… 99%"], [750, "Loading… 99%"], [1050, "Loading… 100%. Somehow."]].forEach(([t, x]) => later(t, () => { p.textContent = x; })); }
  if (kind === "race") { const c = card.querySelector(".cd"); [[350, "2"], [700, "1"], [1050, "GO!"]].forEach(([t, x]) => later(t, () => { c.textContent = x; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); })); }
  if (kind === "scouter") { const n = card.querySelector(".pl"); let v = 0; const tick = () => { v = Math.min(9001, v + 377 + Math.floor(Math.random() * 300)); n.textContent = v.toLocaleString("en"); if (v < 9001) later(30, tick); }; tick(); }
}
// Opus types at Hamza's live speed.
// Opus narrates quickly (about 18 ms a character); pressing Next while he types finishes the line first.
function say(text) {
  const p = tour.boxEl.querySelector(".jn-line"); let n = 0;
  tour.full = () => { tour.typing = false; p.textContent = text; afterLine(); };
  if (calm.matches) return tour.full();
  tour.typing = true;
  const step = () => { if (!tour || !tour.typing) return; n += 2; p.textContent = text.slice(0, n); if (n < text.length) later(18, step); else tour.full(); };
  step();
}
const advance = (d) => { if (!tour) return; if (d > 0 && tour.typing) { tour.full(); return; } go(d > 0 ? tour.i + 1 : Math.max(0, tour.i - 1)); };
function afterLine() { later(3000, () => { if (tour && !tour.user && !document.querySelector("dialog[open]")) go(tour.i + 1); }); }
// The camera dollies slowly down the section; any manual scroll hands the camera back to you.
function pan(el) {
  const start = scrollY, end = Math.max(start, el.getBoundingClientRect().bottom + scrollY - innerHeight * 0.75);
  const dist = Math.min(end - start, 2600), dur = Math.max(1, dist / 170) * 1000, t0 = performance.now();
  const f = (now) => { if (!tour || tour.user) return; const k = Math.min(1, (now - t0) / dur); window.scrollTo({ top: start + dist * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2), behavior: "instant" }); if (k < 1) tour.raf = requestAnimationFrame(f); };
  tour.raf = requestAnimationFrame(f);
}
function endTour() {
  if (!tour) return; clearStage(); tour.lb.forEach((d) => d.remove()); tour.boxEl.remove(); tour = null;
  document.body.classList.remove("touring");
}
["wheel", "touchmove"].forEach((ev) => addEventListener(ev, () => { if (tour) tour.user = true; }, { passive: true }));
addEventListener("keydown", (e) => {
  if (!tour || e.target.closest("input, textarea, dialog")) return;
  if (e.key === "Escape") { e.preventDefault(); endTour(); }
  else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); advance(1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(0, tour.i - 1)); }
  else if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "PageDown" || e.key === "PageUp") tour.user = true;
});
document.querySelector(".press-start")?.addEventListener("click", (e) => { e.preventDefault(); startTour(); });
document.querySelector(".tour-btn")?.addEventListener("click", startTour);

// ZA WARUDO: time stops for five seconds (type "zawarudo").
function zaWarudo() {
  if (document.body.classList.contains("zawarudo")) return;
  flash("ZA WARUDO! TOKI WO TOMARE!");
  const orb = document.createElement("div"); orb.className = "zw-orb"; orb.setAttribute("aria-hidden", "true"); document.body.append(orb);
  setTimeout(() => document.body.classList.add("zawarudo"), 500);
  setTimeout(() => { document.body.classList.remove("zawarudo"); orb.remove(); flash("…and time resumes."); }, 5500);
  unlock("Za Warudo", "You stopped time. The bugs did not notice.");
}
// Menacing ゴゴゴ around the hero, as one does.
document.querySelectorAll(".hero-panel").forEach((p) => ["mg1", "mg2", "mg3"].forEach((c) => { const m = document.createElement("span"); m.className = `menacing ${c}`; m.setAttribute("aria-hidden", "true"); m.textContent = "ゴ"; p.append(m); }));

// ===================== More moving parts =====================
// Random Kamehameha waves cross the screen now and then (wacky universes only).
function randomBeam() {
  const busy = document.hidden || document.body.classList.contains("touring") || document.querySelector("dialog[open]");
  if (wacky() && !busy) {
    const y = innerHeight * (0.15 + Math.random() * 0.7), b = document.createElement("div"); b.className = "beam"; b.setAttribute("aria-hidden", "true");
    b.style.left = "-4vw"; b.style.top = `${y}px`; document.body.append(b); setTimeout(() => b.remove(), 1100);
    const w = document.createElement("b"); w.className = "hit"; w.setAttribute("aria-hidden", "true"); w.textContent = "KA-ME-HA-ME-HA!";
    w.style.left = "18vw"; w.style.top = `${y - 40}px`; w.style.setProperty("--r", "-4deg"); document.body.append(w); setTimeout(() => w.remove(), 900);
  }
  setTimeout(randomBeam, 20000 + Math.random() * 25000);
}
setTimeout(randomBeam, 15000);
// Literal humor: a bug crawls across the screen. Debug it (literally).
function releaseBug() {
  if (wacky() && !document.hidden && !document.body.classList.contains("touring") && !document.querySelector(".crawler")) {
    const bug = document.createElement("button"); bug.type = "button"; bug.className = "crawler"; bug.textContent = "🐛"; bug.setAttribute("aria-label", "A bug. Click it to debug it."); bug.title = "Is this a feature?";
    bug.style.top = `${20 + Math.random() * 60}vh`;
    bug.addEventListener("click", () => { bug.remove(); flash("DEBUGGED. (LITERALLY)"); unlock("Literal Debugger", "You removed a bug by hand. Ow my bones."); });
    bug.addEventListener("animationend", () => bug.remove());
    document.body.append(bug);
  }
  setTimeout(releaseBug, 50000 + Math.random() * 40000);
}
setTimeout(releaseBug, 25000);
// Literal tooltips on the nav, in the wacky universes.
const literal = { "#projects": "Things I threw forward", "#achievements": "Things I achieved (receipts attached)", "#bench": "Ware that is hard", "#skills": "Skillets not included", "#contact": "No touching. Email only." };
document.querySelectorAll(".topbar nav a").forEach((a) => a.addEventListener("mouseenter", () => { a.title = wacky() ? literal[a.getAttribute("href")] || "" : ""; }));

// Ambient life behind the page: slow colour glows and signal pulses racing along circuit lines.
const amb = document.createElement("div"); amb.className = "ambient"; amb.setAttribute("aria-hidden", "true");
amb.innerHTML = '<i class="glow g1"></i><i class="glow g2"></i><i class="glow g3"></i>' +
  Array.from({ length: 7 }, (_, i) => `<i class="trace" style="top:${8 + i * 13}%;--d:${5 + (i % 4) * 2}s;--w:${-(i * 1.7)}s;--c:${["#ff2b4a", "#2fe3ff", "#ffd400", "#3ddc84"][i % 4]}"><b></b></i>`).join("");
document.body.prepend(amb);

// ===================== Section identities =====================
// Hackathon clock: always a day away from the deadline.
const hk = document.querySelector(".hk-clock");
if (hk) { let s = 86399; setInterval(() => { s = s > 0 ? s - 1 : 86399; hk.textContent = [s / 3600, (s % 3600) / 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, "0")).join(":"); }, 1000); }
// The capacitor that was wired backwards.
document.querySelector(".cap")?.addEventListener("click", (e) => {
  const c = e.currentTarget; if (c.classList.contains("popped")) { flash("It's already dead, Jim."); return; }
  c.classList.add("popped"); flash("POP. Polarity matters.");
  unlock("Magic Smoke Released", "Electronics run on it. That one doesn't anymore.");
  setTimeout(() => c.classList.remove("popped"), 9000);
});

// ===================== 67 =====================
function sixSeven() {
  if (calm.matches || document.querySelector(".ss67")) return;
  const s = document.createElement("div"); s.className = "ss67"; s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<span>6</span><span>7</span><small>SIX SEVEN</small>'; document.body.append(s); setTimeout(() => s.remove(), 2400);
  unlock("Six Seven", "You know why. Nobody knows why.");
}
// Scroll exactly past 67% of the page and the page notices.
let sixtySevenSeen = false;
addEventListener("scroll", () => {
  if (sixtySevenSeen || !wacky()) return;
  const f = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  if (f >= 0.67 && f < 0.69) { sixtySevenSeen = true; sixSeven(); }
}, { passive: true });
// Find the hidden gem: elite ball knowledge.
document.querySelector(".hidden-gem")?.addEventListener("mouseenter", () => unlock("Elite Ball Knowledge", "You found the hidden gem. Kid named Finger approves."));

// Brother, may I have some oats?
const oatLines = ["Brother, may I have some oats?", "Brother, there are no oats.", "…", "Brother.", "Brother, the oats were inside you all along."];
let oat = 0;
document.querySelector(".oats")?.addEventListener("click", () => {
  document.querySelector(".oats-say").textContent = oatLines[oat]; oat = (oat + 1) % oatLines.length;
  if (oat === 0) unlock("Brother", "The oats were inside you all along.");
});

// ===================== Day and night, each with its own world (Earth-20%) =====================
// The effective mode (saved choice, or the system's) goes on <html data-mode> for the CSS.
const sysDark = matchMedia("(prefers-color-scheme: dark)");
const setMode = () => { root.dataset.mode = root.dataset.theme || (sysDark.matches ? "dark" : "light"); };
setMode(); sysDark.addEventListener?.("change", setMode);
new MutationObserver(setMode).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
const scenery = document.createElement("div"); scenery.className = "scenery"; scenery.setAttribute("aria-hidden", "true");
scenery.innerHTML = `<div class="scn-day"><i class="sunbeam"></i><i class="tool t0"><svg viewBox="0 0 30 140"><path fill="#3a3a3c" fill-rule="evenodd" d="M15 0a14 14 0 0 1 9 25l-3 110a6 6 0 0 1-12 0L6 25A14 14 0 0 1 15 0zm-4 4h8v12h-8z"/></svg></i><i class="tool t1"><svg viewBox="0 0 24 150"><rect fill="#3a3a3c" x="2" y="0" width="20" height="58" rx="8"/><rect fill="#e01b24" x="2" y="8" width="20" height="6"/><rect fill="#8d9096" x="9" y="58" width="6" height="80"/><path fill="#8d9096" d="M9 138h6l-3 12z"/></svg></i><i class="tool t2"><svg viewBox="0 0 60 150"><path fill="#3a3a3c" d="M22 0h6l4 50-4 100h-9l3-100zM32 0h6l2 50 8 100h-9L31 50z"/><circle fill="#8d9096" cx="30" cy="50" r="5"/></svg></i><i class="tool t3"><svg viewBox="0 0 70 150"><rect fill="#3a3a3c" x="0" y="0" width="70" height="22" rx="4"/><rect fill="#a0703a" x="29" y="22" width="12" height="128" rx="4"/></svg></i><i class="tool t4"><svg viewBox="0 0 40 160"><rect fill="#8d9096" x="18" y="0" width="4" height="40"/><rect fill="#3a3a3c" x="12" y="40" width="16" height="70" rx="6"/><rect fill="#e01b24" x="12" y="64" width="16" height="5"/><path d="M20 110q0 30 18 48" stroke="#3a3a3c" stroke-width="4" fill="none"/></svg></i><i class="tool t5"><svg viewBox="0 0 24 150"><rect fill="#3a3a3c" x="2" y="0" width="20" height="58" rx="8"/><rect fill="#e01b24" x="2" y="8" width="20" height="6"/><rect fill="#8d9096" x="9" y="58" width="6" height="80"/><path fill="#8d9096" d="M9 138h6l-3 12z"/></svg></i></div><div class="scn-night"><i class="stars"></i><i class="stars s2"></i><i class="moon"><svg viewBox="0 0 100 50"><path d="M50 12l4-8 3 9c8-3 18-2 26 4-6 0-9 4-9 9 5-1 10 1 13 5-8-2-15 1-20 8-3-5-9-7-17-6-8-1-14 1-17 6-5-7-12-10-20-8 3-4 8-6 13-5 0-5-3-9-9-9 8-6 18-7 26-4l3-9z"/></svg></i><svg class="skyline" viewBox="0 0 1440 300" preserveAspectRatio="none"><g fill="#05070f"><rect x="0" y="172" width="91" height="128"/><rect fill="#ffd36b" class="win" x="8" y="184" width="6" height="8"/><rect fill="#ffd36b" class="win" x="36" y="184" width="6" height="8"/><rect fill="#ffd36b" class="win" x="78" y="184" width="6" height="8"/><rect fill="#ffd36b" class="win" x="8" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="36" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="64" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="50" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="78" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="8" y="232" width="6" height="8"/><rect fill="#ffd36b" class="win" x="36" y="232" width="6" height="8"/><rect fill="#ffd36b" class="win" x="36" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="64" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="78" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="50" y="280" width="6" height="8"/><rect fill="#ffd36b" class="win" x="64" y="280" width="6" height="8"/><rect x="91" y="76" width="88" height="224"/><rect fill="#ffd36b" class="win" x="141" y="88" width="6" height="8"/><rect fill="#ffd36b" class="win" x="99" y="104" width="6" height="8"/><rect fill="#ffd36b" class="win" x="99" y="120" width="6" height="8"/><rect fill="#ffd36b" class="win" x="141" y="136" width="6" height="8"/><rect fill="#ffd36b" class="win" x="155" y="136" width="6" height="8"/><rect fill="#ffd36b" class="win" x="99" y="152" width="6" height="8"/><rect fill="#ffd36b" class="win" x="127" y="152" width="6" height="8"/><rect fill="#ffd36b" class="win" x="99" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="113" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="141" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="155" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="113" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="127" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="141" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="99" y="264" width="6" height="8"/><rect fill="#ffd36b" class="win" x="127" y="264" width="6" height="8"/><rect fill="#ffd36b" class="win" x="155" y="264" width="6" height="8"/><rect fill="#ffd36b" class="win" x="141" y="280" width="6" height="8"/><rect x="183" y="94" width="56" height="206"/><rect fill="#ffd36b" class="win" x="219" y="122" width="6" height="8"/><rect fill="#ffd36b" class="win" x="205" y="138" width="6" height="8"/><rect fill="#ffd36b" class="win" x="219" y="138" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="154" width="6" height="8"/><rect fill="#ffd36b" class="win" x="205" y="154" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="170" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="205" y="170" width="6" height="8"/><rect fill="#ffd36b" class="win" x="219" y="170" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="186" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="219" y="186" width="6" height="8"/><rect fill="#ffd36b" class="win" x="219" y="202" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="218" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="234" width="6" height="8"/><rect fill="#ffd36b" class="win" x="219" y="250" width="6" height="8"/><rect fill="#ffd36b" class="win" x="191" y="266" width="6" height="8"/><rect fill="#ffd36b" class="win" x="219" y="266" width="6" height="8"/><rect fill="#ffd36b" class="win" x="205" y="282" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="219" y="282" width="6" height="8"/><rect x="243" y="173" width="96" height="127"/><rect fill="#ffd36b" class="win" x="307" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="293" y="201" width="6" height="8"/><rect fill="#ffd36b" class="win" x="307" y="217" width="6" height="8"/><rect fill="#ffd36b" class="win" x="321" y="217" width="6" height="8"/><rect fill="#ffd36b" class="win" x="279" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win" x="279" y="249" width="6" height="8"/><rect fill="#ffd36b" class="win" x="293" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win" x="307" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="307" y="281" width="6" height="8"/><rect x="341" y="41" width="60" height="259"/><rect x="368" y="17" width="6" height="24"/><rect fill="#ffd36b" class="win" x="377" y="53" width="6" height="8"/><rect fill="#ffd36b" class="win" x="349" y="85" width="6" height="8"/><rect fill="#ffd36b" class="win" x="377" y="101" width="6" height="8"/><rect fill="#ffd36b" class="win" x="349" y="117" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="377" y="117" width="6" height="8"/><rect fill="#ffd36b" class="win" x="363" y="165" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="349" y="181" width="6" height="8"/><rect fill="#ffd36b" class="win" x="349" y="197" width="6" height="8"/><rect fill="#ffd36b" class="win" x="377" y="197" width="6" height="8"/><rect fill="#ffd36b" class="win" x="363" y="213" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="349" y="229" width="6" height="8"/><rect fill="#ffd36b" class="win" x="363" y="229" width="6" height="8"/><rect fill="#ffd36b" class="win" x="363" y="261" width="6" height="8"/><rect x="405" y="82" width="103" height="218"/><rect x="453" y="58" width="6" height="24"/><rect fill="#ffd36b" class="win" x="413" y="94" width="6" height="8"/><rect fill="#ffd36b" class="win" x="497" y="94" width="6" height="8"/><rect fill="#ffd36b" class="win" x="413" y="110" width="6" height="8"/><rect fill="#ffd36b" class="win" x="441" y="110" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="110" width="6" height="8"/><rect fill="#ffd36b" class="win" x="441" y="126" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="126" width="6" height="8"/><rect fill="#ffd36b" class="win" x="469" y="126" width="6" height="8"/><rect fill="#ffd36b" class="win" x="483" y="126" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="413" y="142" width="6" height="8"/><rect fill="#ffd36b" class="win" x="441" y="142" width="6" height="8"/><rect fill="#ffd36b" class="win" x="497" y="142" width="6" height="8"/><rect fill="#ffd36b" class="win" x="413" y="158" width="6" height="8"/><rect fill="#ffd36b" class="win" x="469" y="158" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="174" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="190" width="6" height="8"/><rect fill="#ffd36b" class="win" x="483" y="190" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="206" width="6" height="8"/><rect fill="#ffd36b" class="win" x="469" y="206" width="6" height="8"/><rect fill="#ffd36b" class="win" x="413" y="222" width="6" height="8"/><rect fill="#ffd36b" class="win" x="441" y="222" width="6" height="8"/><rect fill="#ffd36b" class="win" x="469" y="222" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="238" width="6" height="8"/><rect fill="#ffd36b" class="win" x="483" y="254" width="6" height="8"/><rect fill="#ffd36b" class="win" x="413" y="270" width="6" height="8"/><rect fill="#ffd36b" class="win" x="441" y="270" width="6" height="8"/><rect fill="#ffd36b" class="win" x="455" y="270" width="6" height="8"/><rect fill="#ffd36b" class="win" x="483" y="270" width="6" height="8"/><rect x="511" y="188" width="91" height="112"/><rect x="553" y="164" width="6" height="24"/><rect fill="#ffd36b" class="win" x="533" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="561" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="575" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="589" y="200" width="6" height="8"/><rect fill="#ffd36b" class="win" x="519" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="547" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="561" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="575" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="589" y="216" width="6" height="8"/><rect fill="#ffd36b" class="win" x="575" y="232" width="6" height="8"/><rect fill="#ffd36b" class="win" x="547" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="561" y="248" width="6" height="8"/><rect fill="#ffd36b" class="win" x="533" y="264" width="6" height="8"/><rect fill="#ffd36b" class="win" x="575" y="264" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="533" y="280" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="547" y="280" width="6" height="8"/><rect x="603" y="183" width="107" height="117"/><rect fill="#ffd36b" class="win" x="695" y="195" width="6" height="8"/><rect fill="#ffd36b" class="win" x="611" y="211" width="6" height="8"/><rect fill="#ffd36b" class="win" x="625" y="211" width="6" height="8"/><rect fill="#ffd36b" class="win" x="667" y="211" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="625" y="227" width="6" height="8"/><rect fill="#ffd36b" class="win" x="681" y="227" width="6" height="8"/><rect fill="#ffd36b" class="win" x="681" y="243" width="6" height="8"/><rect fill="#ffd36b" class="win" x="695" y="243" width="6" height="8"/><rect fill="#ffd36b" class="win" x="611" y="259" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="625" y="259" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="695" y="259" width="6" height="8"/><rect fill="#ffd36b" class="win" x="625" y="275" width="6" height="8"/><rect fill="#ffd36b" class="win" x="639" y="275" width="6" height="8"/><rect fill="#ffd36b" class="win" x="667" y="275" width="6" height="8"/><rect fill="#ffd36b" class="win" x="681" y="275" width="6" height="8"/><rect fill="#ffd36b" class="win" x="611" y="291" width="6" height="8"/><rect fill="#ffd36b" class="win" x="639" y="291" width="6" height="8"/><rect fill="#ffd36b" class="win" x="667" y="291" width="6" height="8"/><rect x="712" y="49" width="88" height="251"/><rect x="753" y="25" width="6" height="24"/><rect fill="#ffd36b" class="win" x="776" y="77" width="6" height="8"/><rect fill="#ffd36b" class="win" x="748" y="93" width="6" height="8"/><rect fill="#ffd36b" class="win" x="762" y="109" width="6" height="8"/><rect fill="#ffd36b" class="win" x="762" y="141" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="776" y="141" width="6" height="8"/><rect fill="#ffd36b" class="win" x="720" y="157" width="6" height="8"/><rect fill="#ffd36b" class="win" x="748" y="157" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="776" y="173" width="6" height="8"/><rect fill="#ffd36b" class="win" x="720" y="205" width="6" height="8"/><rect fill="#ffd36b" class="win" x="748" y="205" width="6" height="8"/><rect fill="#ffd36b" class="win" x="762" y="205" width="6" height="8"/><rect fill="#ffd36b" class="win" x="776" y="205" width="6" height="8"/><rect fill="#ffd36b" class="win" x="734" y="221" width="6" height="8"/><rect fill="#ffd36b" class="win" x="734" y="253" width="6" height="8"/><rect fill="#ffd36b" class="win" x="748" y="253" width="6" height="8"/><rect fill="#ffd36b" class="win" x="762" y="253" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="748" y="269" width="6" height="8"/><rect fill="#ffd36b" class="win" x="762" y="269" width="6" height="8"/><rect fill="#ffd36b" class="win" x="776" y="269" width="6" height="8"/><rect x="803" y="91" width="109" height="209"/><rect fill="#ffd36b" class="win" x="853" y="103" width="6" height="8"/><rect fill="#ffd36b" class="win" x="895" y="103" width="6" height="8"/><rect fill="#ffd36b" class="win" x="895" y="119" width="6" height="8"/><rect fill="#ffd36b" class="win" x="811" y="135" width="6" height="8"/><rect fill="#ffd36b" class="win" x="839" y="135" width="6" height="8"/><rect fill="#ffd36b" class="win" x="895" y="135" width="6" height="8"/><rect fill="#ffd36b" class="win" x="811" y="151" width="6" height="8"/><rect fill="#ffd36b" class="win" x="881" y="151" width="6" height="8"/><rect fill="#ffd36b" class="win" x="881" y="167" width="6" height="8"/><rect fill="#ffd36b" class="win" x="867" y="183" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="881" y="183" width="6" height="8"/><rect fill="#ffd36b" class="win" x="811" y="199" width="6" height="8"/><rect fill="#ffd36b" class="win" x="825" y="199" width="6" height="8"/><rect fill="#ffd36b" class="win" x="867" y="199" width="6" height="8"/><rect fill="#ffd36b" class="win" x="839" y="215" width="6" height="8"/><rect fill="#ffd36b" class="win" x="881" y="215" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="881" y="231" width="6" height="8"/><rect fill="#ffd36b" class="win" x="853" y="247" width="6" height="8"/><rect fill="#ffd36b" class="win" x="867" y="247" width="6" height="8"/><rect fill="#ffd36b" class="win" x="825" y="263" width="6" height="8"/><rect fill="#ffd36b" class="win" x="895" y="263" width="6" height="8"/><rect fill="#ffd36b" class="win" x="839" y="279" width="6" height="8"/><rect fill="#ffd36b" class="win" x="895" y="279" width="6" height="8"/><rect x="915" y="180" width="100" height="120"/><rect x="962" y="156" width="6" height="24"/><rect fill="#ffd36b" class="win" x="923" y="192" width="6" height="8"/><rect fill="#ffd36b" class="win" x="937" y="192" width="6" height="8"/><rect fill="#ffd36b" class="win" x="979" y="192" width="6" height="8"/><rect fill="#ffd36b" class="win" x="951" y="208" width="6" height="8"/><rect fill="#ffd36b" class="win" x="965" y="208" width="6" height="8"/><rect fill="#ffd36b" class="win" x="979" y="208" width="6" height="8"/><rect fill="#ffd36b" class="win" x="923" y="224" width="6" height="8"/><rect fill="#ffd36b" class="win" x="937" y="224" width="6" height="8"/><rect fill="#ffd36b" class="win" x="951" y="224" width="6" height="8"/><rect fill="#ffd36b" class="win" x="993" y="240" width="6" height="8"/><rect fill="#ffd36b" class="win" x="923" y="256" width="6" height="8"/><rect fill="#ffd36b" class="win" x="951" y="256" width="6" height="8"/><rect fill="#ffd36b" class="win" x="923" y="272" width="6" height="8"/><rect fill="#ffd36b" class="win" x="937" y="272" width="6" height="8"/><rect fill="#ffd36b" class="win" x="951" y="272" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="951" y="288" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="965" y="288" width="6" height="8"/><rect x="1018" y="210" width="112" height="90"/><rect x="1071" y="186" width="6" height="24"/><rect fill="#ffd36b" class="win" x="1110" y="222" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1026" y="238" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1054" y="238" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1026" y="254" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1054" y="254" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1068" y="254" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1096" y="254" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1096" y="270" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1040" y="286" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1054" y="286" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1082" y="286" width="6" height="8"/><rect x="1132" y="45" width="90" height="255"/><rect fill="#ffd36b" class="win" x="1140" y="57" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1182" y="57" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="73" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1154" y="73" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1196" y="73" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1210" y="73" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1154" y="105" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1196" y="105" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="121" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="121" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1196" y="121" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="137" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="153" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1182" y="153" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1196" y="153" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="169" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1154" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1182" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1140" y="217" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1154" y="217" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="217" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1210" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1154" y="249" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1168" y="281" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1182" y="281" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1196" y="281" width="6" height="8"/><rect x="1224" y="125" width="84" height="175"/><rect fill="#ffd36b" class="win" x="1246" y="137" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1288" y="137" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1232" y="153" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1232" y="169" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1246" y="169" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1246" y="185" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1232" y="201" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1232" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1246" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1274" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1288" y="233" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1232" y="249" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1246" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1260" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1274" y="265" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1260" y="281" width="6" height="8"/><rect x="1313" y="73" width="80" height="227"/><rect fill="#ffd36b" class="win" x="1335" y="85" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1349" y="101" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1363" y="101" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="101" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1321" y="117" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1349" y="133" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1335" y="149" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1335" y="165" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1363" y="165" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="165" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1335" y="197" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="197" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1349" y="213" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="213" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1321" y="229" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1335" y="229" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="229" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1321" y="245" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1363" y="245" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1321" y="261" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1363" y="261" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="261" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1363" y="277" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1377" y="277" width="6" height="8"/><rect x="1398" y="106" width="84" height="194"/><rect fill="#ffd36b" class="win" x="1434" y="118" width="6" height="8"/><rect fill="#ffd36b" class="win fl" x="1420" y="134" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1462" y="150" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1406" y="166" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1420" y="166" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1406" y="182" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1420" y="182" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1434" y="182" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1448" y="198" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1406" y="214" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1420" y="214" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1434" y="214" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1462" y="230" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1462" y="246" width="6" height="8"/><rect fill="#ffd36b" class="win" x="1434" y="278" width="6" height="8"/></g></svg></div>`;
document.body.prepend(scenery);

// ===================== ARG: four pieces, one phrase =====================
// 1/4 in an HTML comment by the footer, 2/4 in the console (base64), 3/4 at the top of style.css,
// 4/4 blinked in Morse by the dot of the i on the ThinkPad lid. Type the whole phrase to finish it.
const morse = document.querySelector(".morse");
if (morse && !calm.matches) {
  const code = "E N D S".split(" ").map((ch) => ({ E: ".", N: "-.", D: "-..", S: "..." })[ch]);
  const seq = []; code.forEach((l) => { [...l].forEach((s) => seq.push(s === "." ? 220 : 660, 220)); seq.push(600); }); seq.push(2400);
  let mi = 0; const blink = () => { const on = mi % 2 === 0 && seq[mi] !== 600 && seq[mi] !== 2400; morse.classList.toggle("lit", on); const d = seq[mi]; mi = (mi + 1) % seq.length; setTimeout(blink, d); };
  blink();
}
function argEnd() {
  if (document.querySelector(".arg-end")) return;
  const e = document.createElement("div"); e.className = "arg-end"; e.setAttribute("role", "dialog"); e.setAttribute("aria-label", "Secret ending");
  e.innerHTML = '<p>you found all four.</p><p>the build never ends.</p><p>it only pauses.</p><p class="arg-mail">Tell me you got here: <a href="mailto:hamzahossainphone@gmail.com?subject=the%20build%20never%20ends">hamzahossainphone@gmail.com</a></p><button type="button">close the terminal</button>';
  e.querySelector("button").addEventListener("click", () => e.remove()); document.body.append(e);
  unlock("The Build Never Ends", "You solved the ARG. Welcome to the 0.1%.");
}

// ===================== Arkham: the counter indicator =====================
function counterCue() {
  if (wacky() && !document.hidden && !document.body.classList.contains("touring")) {
    const cards = [...document.querySelectorAll(".project, .entry, .bench li")].filter((c) => { const r = c.getBoundingClientRect(); return r.top > 80 && r.bottom < innerHeight; });
    if (cards.length) {
      const card = pick(cards), r = card.getBoundingClientRect(), cue = document.createElement("button");
      cue.type = "button"; cue.className = "counter-cue"; cue.textContent = "⚡"; cue.setAttribute("aria-label", "Counter!");
      cue.style.left = `${r.left + r.width / 2}px`; cue.style.top = `${r.top - 10}px`;
      cue.addEventListener("click", () => { cue.remove(); flash("COUNTER!"); unlock("Freeflow Combat", "Perfect counter. The thugs said it was probably nothing."); });
      document.body.append(cue); setTimeout(() => cue.remove(), 1400);
    }
  }
  setTimeout(counterCue, 30000 + Math.random() * 30000);
}
setTimeout(counterCue, 20000);

// ===================== Cats =====================
// A rainbow pixel cat flies by now and then; the cat on the typing box has opinions.
function catFly() {
  if (wacky() && !document.hidden && !document.body.classList.contains("touring")) {
    const c = document.createElement("div"); c.className = "rainbow-cat"; c.setAttribute("aria-hidden", "true"); c.innerHTML = "<i></i><b>🐈</b>";
    c.style.top = `${15 + Math.random() * 55}vh`; document.body.append(c); setTimeout(() => c.remove(), 6200);
    const tb = document.getElementById("tb-text");
    if (tb) setTimeout(() => { tb.textContent = "jjjjjjjkkkkkkkk;;;;;;;; (sorry, the cat walked on the keyboard)"; }, 3000);
  }
  setTimeout(catFly, 70000 + Math.random() * 50000);
}
setTimeout(catFly, 40000);
document.querySelector(".tb-cat")?.addEventListener("click", () => { flash("MEOW. (THIS SEAT IS TAKEN.)"); unlock("Cat Person", "You asked the cat to move. It did not."); });

// ===================== Spider-Man: a spider drops in on a thread =====================
function spiderDrop() {
  if (wacky() && !document.hidden && !document.body.classList.contains("touring")) {
    const s = document.createElement("button"); s.type = "button"; s.className = "spider-drop"; s.setAttribute("aria-label", "A friendly neighbourhood spider");
    s.innerHTML = "<i></i><b>🕷️</b>"; s.style.left = `${10 + Math.random() * 80}vw`;
    s.addEventListener("click", () => { flash("PIZZA TIME!"); s.remove(); });
    document.body.append(s); setTimeout(() => s.remove(), 7000);
  }
  setTimeout(spiderDrop, 45000 + Math.random() * 40000);
}
setTimeout(spiderDrop, 30000);

// ===================== The footer gang =====================
const guessLines = ["Guess what?", "Chicken butt.", "Guess why?", "Chicken thigh.", "Guess when?", "Chicken hen.", "Guess who?", "Chicken poo."];
let gi = 0;
document.querySelector(".guess")?.addEventListener("click", (e) => { gi = (gi + 1) % guessLines.length; e.currentTarget.textContent = guessLines[gi]; });
function dance() {
  const sk = document.querySelector(".skeleton"); if (!sk || calm.matches) return;
  sk.classList.remove("dancing"); void sk.offsetWidth; sk.classList.add("dancing"); flash("SPOOKY SCARY SKELETONS");
  setTimeout(() => sk.classList.remove("dancing"), 4000);
}
document.querySelector(".skeleton")?.addEventListener("click", () => { dance(); unlock("Send Shivers Down Your Spine", "He was waiting for npm install. He still is."); });

// The top ticker swaps its verbs every lap, always ending on the Daft Punk line.
const tTrack = document.querySelector(".ticker:not(.ticker-alt) .ticker-track");
if (tTrack) { let ti = 0; const fill = () => { const s = `${tickerSets[ti]} ● TECHNOLOGIC ● `.repeat(2); tTrack.querySelectorAll("span").forEach((sp) => { sp.textContent = s; }); };
  fill(); tTrack.addEventListener("animationiteration", () => { ti = (ti + 1) % tickerSets.length; fill(); }); }

// ===================== Command palette: a terminal that runs the hidden stuff =====================
const pal = document.createElement("div"); pal.className = "palette"; pal.hidden = true; pal.setAttribute("role", "dialog"); pal.setAttribute("aria-label", "Terminal");
pal.innerHTML = '<div class="pal-out" aria-live="polite"></div><label class="pal-row"><span>hamza@site:~$</span><input class="pal-in" autocomplete="off" spellcheck="false" aria-label="Command"></label>';
document.body.append(pal);
const pOut = pal.querySelector(".pal-out"), pIn = pal.querySelector(".pal-in"); let pHist = [], pH = 0;
const say2 = (t) => { const p = document.createElement("p"); p.textContent = t; pOut.append(p); pOut.scrollTop = 1e9; };
const sections = { projects: "#projects", achievements: "#achievements", hardware: "#bench", skills: "#skills", contact: "#contact" };
const hide = ["thebuildneverends"];
const cmds = {
  help: () => say2("help · eggs · <any egg> · universe · theme · tour · cd <projects|achievements|hardware|skills|contact> · whoami · sudo · cat flag · email · rm -rf / · clear · exit"),
  eggs: () => say2("try: " + [...Object.keys(eggs).filter((e) => !hide.includes(e) && e !== "sixseven"), "konami"].join(", ")),
  konami: () => { document.body.classList.toggle("devil-trigger"); say2("Devil Trigger."); },
  universe: () => { jumpTo(v + 1, innerWidth / 2, innerHeight / 2); say2("jumping."); }, u: () => cmds.universe(),
  theme: () => { document.getElementById("theme").click(); say2("done."); },
  tour: () => { closePal(); startTour(); },
  whoami: () => say2("hamza. builder, tinkerer, test-writer."),
  sudo: () => say2("[sudo] password for hamza: hunter2 (it shows as stars for you, right?)"),
  "cat flag": () => say2("nice try. view the page source."),
  email: () => say2("hamzahossainphone@gmail.com"),
  "rm -rf /": () => say2("there is no backend to delete. this is a static site. nice try."),
  clear: () => { pOut.textContent = ""; }, exit: () => closePal(),
};
function runCmd(raw) {
  const c = raw.trim().toLowerCase().replace(/\s+/g, " "); if (!c) return;
  say2("$ " + raw); pHist.push(raw); pH = pHist.length;
  if (c.startsWith("cd ")) { const s = sections[c.slice(3)]; if (s) { closePal(); document.querySelector(s)?.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); } else say2("no such section."); return; }
  if (cmds[c]) cmds[c](); else if (eggs[c]) { if (c !== "thebuildneverends" || true) eggs[c](); say2("ok."); } else say2(`command not found: ${c}. try "help".`);
}
function openPal() { pal.hidden = false; if (!pOut.children.length) { say2("Hidden stuff lives here. Type a word, any word. Try: help, eggs, jackpot, 9000."); } pIn.focus(); }
function closePal() { pal.hidden = true; pIn.blur(); }
pIn.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { runCmd(pIn.value); pIn.value = ""; }
  else if (e.key === "Escape") closePal();
  else if (e.key === "ArrowUp") { pH = Math.max(0, pH - 1); pIn.value = pHist[pH] || ""; e.preventDefault(); }
  else if (e.key === "ArrowDown") { pH = Math.min(pHist.length, pH + 1); pIn.value = pHist[pH] || ""; }
  e.stopPropagation();
});
addEventListener("keydown", (e) => { if (e.key === "`" && !e.target.closest?.("input, textarea")) { e.preventDefault(); pal.hidden ? openPal() : closePal(); } });
document.getElementById("terminal-btn")?.addEventListener("click", () => (pal.hidden ? openPal() : closePal()));
