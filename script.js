/* תכנות מתקדם: מדריך לימוד — script.js */

/* labels for stacked tables on narrow screens */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
document.querySelectorAll(".stack td:not([data-l])").forEach(c=>{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""});

const KEY = "ap-progress-v1", LEGACY_LAST = "ap-last-v1";
function readStoredState() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (e) { return {}; }
}
let stored = readStoredState();
let done = {};
for (const [id, value] of Object.entries(stored)) {
  if (!id.startsWith("$") && (value === 1 || value === true)) done[id] = 1;
}
let labs = stored.$labs && typeof stored.$labs === "object" && !Array.isArray(stored.$labs) ? { ...stored.$labs } : {};
let last = typeof stored.$last === "string" ? stored.$last : null;
let theme = stored.$theme === "dark" || stored.$theme === "light" ? stored.$theme : null;
function persist() {
  const next = { ...stored };
  for (const topic of document.querySelectorAll(".topic")) {
    const id = topic.dataset.t;
    if (done[id]) next[id] = 1; else delete next[id];
  }
  next.$last = last;
  next.$labs = labs;
  if (theme) next.$theme = theme; else delete next.$theme;
  stored = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    localStorage.removeItem(LEGACY_LAST);
  } catch (e) {}
}
function persistLab(id, value) {
  labs[id] = value;
  persist();
}
function applyTheme(nextTheme, save) {
  const active = nextTheme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = active;
  document.querySelectorAll("[data-theme-set]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeSet === active));
  });
  if (save) {
    theme = active;
    persist();
  }
}
applyTheme(theme || document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), false);
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme-set]");
  if (!btn) return;
  applyTheme(btn.dataset.themeSet, true);
});

{
document.documentElement.classList.add("js");
const secs = [...document.querySelectorAll("section.lec")];
const ids = secs.map((s) => s.id);
const topicsOf = (sid) => [...document.querySelectorAll(`#${sid} .topic`)];
const allTopics = [...document.querySelectorAll(".topic")];
if (!last) { try { last = localStorage.getItem(LEGACY_LAST); } catch (e) {} }
const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
let tt; const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2200); };

function refresh() {
  let all = 0;
  for (const sid of ids) {
    const ts = topicsOf(sid), n = ts.filter((t) => done[t.dataset.t]).length, pct = ts.length ? Math.round(100 * n / ts.length) : 0;
    all += n;
    document.querySelectorAll(`[data-bar="${sid}"],[data-sbar="${sid}"]`).forEach((b) => (b.style.width = pct + "%"));
    const c = document.querySelector(`[data-cnt="${sid}"]`); if (c) c.textContent = `${n} מתוך ${ts.length} נושאים`;
    const sc = document.querySelector(`[data-scnt="${sid}"]`); if (sc) sc.textContent = `${n}/${ts.length}`;
    const a = document.querySelector(`.side a[data-sec="${sid}"]`); if (a) a.classList.toggle("done", n === ts.length && n > 0);
  }
  allTopics.forEach((t) => {
    const ok = !!done[t.dataset.t];
    t.classList.toggle("done", ok);
    const cb = t.querySelector(".chk input"); if (cb) cb.checked = ok;
    const l = document.querySelector(`.ltoc a[data-j="${t.dataset.t}"]`); if (l) l.classList.toggle("ok", ok);
  });
  const pct = Math.round(100 * all / allTopics.length);
  document.getElementById("allPct").textContent = pct + "%";
  document.getElementById("allCnt").textContent = `${all} מתוך ${allTopics.length} נושאים`;
  document.getElementById("allBar").style.width = pct + "%";
}

function show(sid, focusId, quiet) {
  if (!ids.includes(sid)) sid = ids[0];
  secs.forEach((s) => s.classList.toggle("on", s.id === sid));
  document.querySelectorAll(".side a").forEach((a) => (a.dataset.sec === sid ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  const cur = document.querySelector(`.side a[data-sec="${sid}"]`); if (cur) cur.scrollIntoView({ block: "nearest", inline: "nearest" });
  last = sid;
  persist();
  const target = focusId && document.getElementById(focusId);
  if (target) target.scrollIntoView({ block: "start" });
  else if (!quiet) document.getElementById("main").scrollIntoView({ block: "start" });
}
function route(quiet) {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { show(ids[0], null, quiet); return; }
  if (ids.includes(h)) { show(h); return; }
  const el = document.getElementById(h);
  const sec = el && el.closest("section.lec");
  if (sec) show(sec.id, h); else show(ids[0]);
}
addEventListener("hashchange", () => route(false));

document.addEventListener("change", (e) => {
  const cb = e.target.closest(".chk input"); if (!cb) return;
  const id = cb.dataset.t;
  if (cb.checked) done[id] = 1; else delete done[id];
  persist(); refresh();
  const sid = cb.closest("section.lec")?.id, ts = sid ? topicsOf(sid) : [];
  if (cb.checked && ts.every((t) => done[t.dataset.t])) say("כל הכבוד! סיימת את כל הנושאים בהרצאה הזו 🎉");
});
document.addEventListener("click", (e) => {
  const m = e.target.closest(".more");
  if (m) {
    const d = document.getElementById(m.getAttribute("aria-controls"));
    const open = m.getAttribute("aria-expanded") !== "true";
    m.setAttribute("aria-expanded", open); d.hidden = !open;
    m.textContent = open ? "סגירת ההסבר" : "הסבר מפורט";
    return;
  }
  const oa = e.target.closest("[data-openall]");
  if (oa) {
    const sid = oa.dataset.openall, btns = [...document.querySelectorAll(`#${sid} .more`)];
    const open = btns.some((b) => b.getAttribute("aria-expanded") !== "true");
    btns.forEach((b) => { b.setAttribute("aria-expanded", open); document.getElementById(b.getAttribute("aria-controls")).hidden = !open; b.textContent = open ? "סגירת ההסבר" : "הסבר מפורט"; });
    oa.textContent = open ? "סגור את כל ההסברים" : "פתח את כל ההסברים";
  }
});
document.getElementById("contBtn").addEventListener("click", () => {
  const next = allTopics.find((t) => !done[t.dataset.t]);
  if (!next) { say("סיימת את כל הנושאים בכל ההרצאות!"); return; }
  location.hash = next.id;
});
const rb = document.getElementById("resetBtn"); let armed = false, rt;
rb.addEventListener("click", () => {
  if (!armed) { armed = true; rb.textContent = "בטוח? לחצי שוב לאיפוס"; rb.classList.add("danger"); rt = setTimeout(() => { armed = false; rb.textContent = "איפוס התקדמות"; rb.classList.remove("danger"); }, 4000); return; }
  clearTimeout(rt); armed = false; done = {}; persist(); refresh();
  rb.textContent = "איפוס התקדמות"; rb.classList.remove("danger"); say("ההתקדמות אופסה");
});
refresh();
if (!location.hash) { if (last && ids.includes(last)) { show(last, null, true); } else route(true); }
else route(false);
}

{
const $ = (id) => document.getElementById(id);
const txt = (id) => $(id).textContent.replace(/<\\\/script>/g, "</" + "script>").replace(/^\n/, "");
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function tabKeys(ta) {
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(en);
      ta.selectionStart = ta.selectionEnd = s + 2;
      ta.dispatchEvent(new Event("input"));
    }
  });
}
function presetBar(el, list, onPick) {
  el.innerHTML = list.map((p, i) => `<button type="button" data-preset="${p.id}" aria-pressed="${i === 0}">${p.name}</button>`).join("");
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    onPick(b.dataset.preset);
  });
}

/* ---------- 1. Specificity ---------- */
const rules = [
  { id: "type-p", css: "p { color: royalblue; }", sel: "p", color: "royalblue", score: "0-0-0-1", rank: 1, on: true },
  { id: "class-price", css: ".price { color: seagreen; }", sel: ".price", color: "seagreen", score: "0-0-1-0", rank: 2, on: true },
  { id: "id-main-price", css: "#main-price { color: crimson; }", sel: "#main-price", color: "crimson", score: "0-1-0-0", rank: 3, on: true },
  { id: "inline-main-price", css: 'style="color: darkorange"', inline: true, color: "darkorange", score: "1-0-0-0", rank: 4, on: true },
  { id: "important-price", css: ".price { color: purple !important; }", sel: ".price", color: "purple", imp: true, score: "!important", rank: 5, on: true },
];
const savedRules = labs.specRules && typeof labs.specRules === "object" ? labs.specRules : {};
rules.forEach((rule) => { if (typeof savedRules[rule.id] === "boolean") rule.on = savedRules[rule.id]; });
const why = {
  0: "אין אף כלל: הטקסט מקבל את צבע ברירת המחדל.",
  1: "רק selector של תגית (p) פעיל, אז הוא מנצח.",
  2: "class גובר על תגית: 0-0-1-0 > 0-0-0-1.",
  3: "id גובר על class ועל תגית: 0-1-0-0.",
  4: "style בתוך התגית (inline) גובר על כל selector בקובץ CSS.",
  5: "!important גובר על הכול, גם על inline. השתמשו בו רק כמוצא אחרון.",
};
const specStyle = document.createElement("style"); document.head.appendChild(specStyle);
function drawSpec() {
  $("specRules").innerHTML = rules.map((r, i) =>
    `<label data-rule="${r.id}"><input type="checkbox" ${r.on ? "checked" : ""}><span>${r.css.replace(/</g, "&lt;")}</span><span class="sc">${r.score}</span></label>`).join("");
  applySpec();
}
function applySpec() {
  specStyle.textContent = rules.filter((r) => r.on && !r.inline)
    .map((r) => `#specbox ${r.sel} { color: ${r.color}${r.imp ? " !important" : ""}; }`).join("\n");
  const inl = rules.find((r) => r.inline);
  $("main-price").style.color = inl.on ? inl.color : "";
  const active = rules.filter((r) => r.on);
  const win = active.length ? active.reduce((a, b) => (b.rank > a.rank ? b : a)) : null;
  document.querySelectorAll("#specRules label").forEach((label) => label.classList.toggle("win", win && rules.find((rule) => rule.id === label.dataset.rule) === win));
  $("specWhy").textContent = why[win ? win.rank : 0];
}
$("specRules").addEventListener("change", (e) => {
  const label = e.target.closest("label[data-rule]"); if (!label) return;
  const rule = rules.find((item) => item.id === label.dataset.rule); if (!rule) return;
  rule.on = e.target.checked;
  labs.specRules = { ...savedRules, ...Object.fromEntries(rules.map((item) => [item.id, item.on])) };
  persist(); applySpec();
});
drawSpec();

/* ---------- 2. Flexbox ---------- */
function drawFlex() {
  const d = $("fx-dir").value, jc = $("fx-jc").value, ai = $("fx-ai").value, wr = $("fx-wr").value;
  const g = $("fx-gap").value, n = +$("fx-n").value;
  $("fx-gv").textContent = g; $("fx-nv").textContent = n;
  const st = $("fxStage");
  Object.assign(st.style, { display: "flex", flexDirection: d, justifyContent: jc, alignItems: ai, flexWrap: wr, gap: g + "px" });
  st.innerHTML = Array.from({ length: n }, (_, i) => `<div>${i + 1}</div>`).join("");
  $("fxCss").textContent = `.container {\n  display: flex;\n  flex-direction: ${d};\n  justify-content: ${jc};   /* main axis */\n  align-items: ${ai};       /* cross axis */\n  flex-wrap: ${wr};\n  gap: ${g}px;\n}`;
}
["fx-dir", "fx-jc", "fx-ai", "fx-wr", "fx-gap", "fx-n"].forEach((id) => {
  const control = $(id), savedValue = labs[id];
  if (typeof savedValue === "string") {
    if (control.tagName === "SELECT" && [...control.options].some((option) => option.value === savedValue)) control.value = savedValue;
    if (control.type === "range" && Number.isFinite(Number(savedValue))) control.value = savedValue;
  }
  const eventName = control.type === "range" ? "input" : "change";
  control.addEventListener(eventName, () => { drawFlex(); persistLab(id, control.value); });
});
drawFlex();

/* ---------- 3. HTML editor ---------- */
const htmlPresets = [
  { name: "מבנה סמנטי + Grid", id: "h-semantic" },
  { name: "DOM ואירועים", id: "h-dom" },
  { name: "Box model", id: "h-box" },
];
let htmlCur = htmlPresets.some((preset) => preset.id === labs.htmlPreset) ? labs.htmlPreset : htmlPresets[0].id;
const htmlTa = $("htmlCode");
const runHtml = () => { $("htmlFrame").srcdoc = htmlTa.value; };
function loadHtml(presetId, restore = false) {
  const preset = htmlPresets.find((item) => item.id === presetId) || htmlPresets[0];
  htmlCur = preset.id;
  if (!restore) {
    labs.htmlPreset = preset.id;
    delete labs.htmlCode;
    persist();
  }
  $("htmlPresets").querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", button.dataset.preset === preset.id));
  htmlTa.value = restore && labs.htmlPreset === preset.id && typeof labs.htmlCode === "string" ? labs.htmlCode : txt(preset.id);
  runHtml();
}
presetBar($("htmlPresets"), htmlPresets, (presetId) => loadHtml(presetId));
htmlTa.addEventListener("input", () => { persistLab("htmlCode", htmlTa.value); debounce(runHtml, 350)(); });
$("htmlReset").addEventListener("click", () => loadHtml(htmlCur));
tabKeys(htmlTa);
loadHtml(htmlCur, true);

/* ---------- 4. React ---------- */
const reactPresets = [
  { name: "Props", id: "r-props", task: "נסו: לשנות את color ל-\"crimson\", להוסיף Thumbnail שלישי, או למחוק את duration ולראות שהתווית נעלמת." },
  { name: "map + key", id: "r-map", task: "נסו: להוסיף סרטון למערך, למיין עם [...videos].sort((a,b)=>b.views-a.views).map." },
  { name: "useState", id: "r-state", task: "לחצו +1 וצפו ב-console: כל לחיצה מריצה את App מחדש. נסו לשנות את התנאי count >= 5." },
  { name: "חיפוש (state אצל ההורה)", id: "r-search", task: "הקלידו 'css' וצפו ב-console: כל הקשה = render. נסו לחפש לפי אות ראשונה בלבד עם startsWith." },
  { name: "useEffect + cleanup", id: "r-effect", task: "לחצו Hide: ה-cleanup רץ. נסו למחוק את שורת clearInterval: אחרי Hide/Show כמה פעמים, יהיו כמה טיימרים במקביל." },
  { name: "מערך תלויות", id: "r-deps", task: "לחצו על קטגוריות ועל הלייק, והשוו את ה-console. נסו לשנות ל-[category, likes] ואז ל-[]." },
  { name: "רינדור מותנה", id: "r-cond", task: "התחברו, סמנו לייק אחד, ואז התנתקו והתחברו שוב: ה-state של הכפתורים התאפס, כי הם עברו unmount." },
];
let reactCur = reactPresets.some((preset) => preset.id === labs.reactPreset) ? labs.reactPreset : reactPresets[0].id, root = null;
const reactTa = $("reactCode"), logEl = $("reactLog");
function log(...a) {
  logEl.textContent += a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ") + "\n";
  logEl.scrollTop = logEl.scrollHeight;
}
const fakeConsole = { log, info: log, warn: (...a) => log("⚠", ...a), error: (...a) => log("✗", ...a) };
function runReact() {
  if (!window.React || !window.ReactDOM || !window.Babel) { $("reactStatus").textContent = "React לא נטען (בדקו חיבור לאינטרנט)"; return; }
  $("reactStatus").textContent = "תצוגה";
  const h = React.createElement;
  class Boundary extends React.Component {
    constructor(p) { super(p); this.state = { e: null }; }
    static getDerivedStateFromError(e) { return { e }; }
    render() { return this.state.e ? h("pre", { className: "err" }, "שגיאה בזמן ריצה:\n" + this.state.e.message) : this.props.children; }
  }
  if (root) root.unmount();
  root = ReactDOM.createRoot($("reactStage"));
  logEl.textContent = "";
  try {
    const code = Babel.transform(reactTa.value, { presets: ["react"] }).code;
    const App = new Function("React", "useState", "useEffect", "useRef", "console",
      code + "\n;return typeof App !== 'undefined' ? App : null;")(React, React.useState, React.useEffect, React.useRef, fakeConsole);
    if (!App) throw new Error("לא נמצאה פונקציה בשם App");
    root.render(h(Boundary, null, h(App)));
  } catch (e) {
    root.render(h("pre", { className: "err" }, "שגיאה:\n" + e.message));
  }
}
function loadReact(presetId, restore = false) {
  const preset = reactPresets.find((item) => item.id === presetId) || reactPresets[0];
  reactCur = preset.id;
  if (!restore) {
    labs.reactPreset = preset.id;
    delete labs.reactCode;
    persist();
  }
  $("reactPresets").querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", button.dataset.preset === preset.id));
  reactTa.value = restore && labs.reactPreset === preset.id && typeof labs.reactCode === "string" ? labs.reactCode : txt(preset.id);
  $("reactTask").textContent = preset.task;
  runReact();
}
presetBar($("reactPresets"), reactPresets, (presetId) => loadReact(presetId));
reactTa.addEventListener("input", () => { persistLab("reactCode", reactTa.value); debounce(runReact, 500)(); });
$("reactReset").addEventListener("click", () => loadReact(reactCur));
$("logClear").addEventListener("click", () => { logEl.textContent = ""; });
tabKeys(reactTa);
loadReact(reactCur, true);
}

/* ---------- Git lab: a small in-page Git simulator ---------- */
{
const box = document.getElementById("lab-git");
if (box) {
const g$ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fresh = () => {
  const files = { "README.md": "# FooTube", "app.js": "const MAX_MB = 100;" };
  return { n: 1, commits: { a1b2c3d: { id: "a1b2c3d", n: 1, msg: "Initial commit", parents: [], files } },
    known: ["a1b2c3d"], heads: { main: "a1b2c3d" }, head: "main", origin: { main: "a1b2c3d" },
    remote: { main: "a1b2c3d" }, index: { ...files }, work: { ...files }, merging: null, bob: 0, edits: 0 };
};
const WELCOME = { t: "he", s: "ברוכים הבאים! זה Git מדומה: אפשר ללחוץ על הכפתורים או להקליד פקודות (help מציג את כולן). התחילו כך: ערכו את app.js ← git add app.js ← git commit ← git push, וצפו איך השינוי עובר בין האזורים." };
let S, log;
try {
  const saved = labs.gitLab;
  S = saved && saved.S; log = saved && Array.isArray(saved.log) ? saved.log : [WELCOME];
  if (!S || !S.commits || !S.heads || !S.work || !S.index || !S.remote || !Array.isArray(S.known) || !S.heads[S.head]) throw 0;
} catch (e) { S = fresh(); log = [WELCOME]; }

/* ----- helpers ----- */
const C = (id) => S.commits[id];
const headId = () => S.heads[S.head];
const snap = (id) => (id && C(id) ? C(id).files : {});
const ancestors = (id) => { const seen = new Set(), st = id ? [id] : []; while (st.length) { const x = st.pop(); if (seen.has(x) || !C(x)) continue; seen.add(x); st.push(...C(x).parents); } return seen; };
const isAnc = (a, b) => ancestors(b).has(a);
const mergeBase = (a, b) => { const A = ancestors(a); let best = null; for (const x of ancestors(b)) if (A.has(x) && (!best || C(x).n > C(best).n)) best = x; return best; };
const newId = () => { let id; do { id = Math.floor(Math.random() * 0xfffffff).toString(16).padStart(7, "0"); } while (S.commits[id]); return id; };
const mk = (msg, parents, files, local = true) => { const id = newId(); S.n++; const fs = {}; for (const [k, v] of Object.entries(files)) if (v !== undefined) fs[k] = v; S.commits[id] = { id, n: S.n, msg, parents, files: fs }; if (local) S.known.push(id); return id; };
const fail = (s) => { throw new Error(s); };
const out = (s) => log.push({ t: "out", s });
const bad = (s) => log.push({ t: "err", s });
const he = (s) => log.push({ t: "he", s });
function rev(ref) {
  if (!ref) return null;
  const m = /^(.*?)(?:~(\d*))?$/.exec(ref); const base = m[1]; let k = m[2] === undefined ? 0 : (m[2] === "" ? 1 : +m[2]);
  if (ref.includes("~") && m[2] === undefined) return null;
  let id = base === "HEAD" ? headId() : S.heads[base] || (base.startsWith("origin/") ? S.origin[base.slice(7)] : null);
  if (!id && base.length >= 4) id = S.known.find((x) => x.startsWith(base)) || null;
  for (; id && k > 0; k--) id = C(id).parents[0] || null;
  return id;
}
const allFiles = () => [...new Set([...Object.keys(S.work), ...Object.keys(S.index), ...Object.keys(snap(headId()))])].sort();
function st(f) {
  const h = snap(headId())[f], i = S.index[f], w = S.work[f];
  const conflict = !!(S.merging && S.merging.unresolved.includes(f));
  return { conflict, untracked: !conflict && w !== undefined && i === undefined, staged: !conflict && i !== h,
    modified: !conflict && i !== undefined && w !== i, isNew: h === undefined, deleted: i === undefined && h !== undefined };
}
const dirtyTracked = () => allFiles().some((f) => { const s = st(f); return s.conflict || s.modified || s.staged; });
function checkoutTree(id) {
  const t = snap(id);
  for (const f of Object.keys(S.index)) if (!(f in t)) delete S.work[f];
  S.index = { ...t }; Object.assign(S.work, t);
}
const toks = (line) => (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((t) => t.replace(/^["']|["']$/g, ""));
const reach = (ids) => { const all = new Set(); for (const id of ids) for (const x of ancestors(id)) all.add(x); return all; };
const pushed = () => reach(Object.values(S.remote));

/* ----- commands ----- */
function edit(f) {
  if (S.work[f] === undefined) fail(`edit: ${f}: No such file (לקובץ חדש: touch ${f})`);
  if (S.merging && S.merging.unresolved.includes(f)) fail(`ב-${f} יש קונפליקט: בחרו "שלי" או "שלהם" ליד הקובץ, ואז git add ${f}.`);
  const cur = S.work[f]; S.edits++;
  if (/const MAX_MB = \d+;/.test(cur)) {
    const vals = [150, 200, 300, 120, 80, 500]; let v = vals[S.edits % vals.length];
    if (cur.includes(`= ${v};`)) v = vals[(S.edits + 1) % vals.length];
    S.work[f] = cur.replace(/const MAX_MB = \d+;/, `const MAX_MB = ${v};`);
  } else S.work[f] = (cur ? cur + "\n" : "") + `line ${S.edits}`;
  const s = st(f);
  he(s.untracked ? `ערכתם את ${f}. הוא עדיין untracked: Git לא עוקב אחריו עד git add.` : `ערכתם את ${f} בתיקיית העבודה בלבד. Git מסמן אותו modified, אבל שום דבר עוד לא נשמר: צריך git add ואז git commit.`);
}
function touch(f) {
  if (!f) fail("usage: touch <file>");
  if (S.work[f] !== undefined) { out(""); return; }
  S.work[f] = "";
  he(`נוצר קובץ חדש ${f}. הוא untracked: Git רואה אותו, אבל לא עוקב אחריו עד git add ${f}.`);
}
function status() {
  const L = [`On branch ${S.head}`], h = headId(), o = S.origin[S.head];
  if (o) {
    const A = ancestors(h), B = ancestors(o);
    const ahead = [...A].filter((x) => !B.has(x)).length, behind = [...B].filter((x) => !A.has(x)).length;
    L.push(ahead && behind ? `Your branch and 'origin/${S.head}' have diverged,\nand have ${ahead} and ${behind} different commits each.`
      : ahead ? `Your branch is ahead of 'origin/${S.head}' by ${ahead} commit(s).\n  (use "git push" to publish your local commits)`
      : behind ? `Your branch is behind 'origin/${S.head}' by ${behind} commit(s).\n  (use "git pull" to update your local branch)`
      : `Your branch is up to date with 'origin/${S.head}'.`);
  }
  const fs = allFiles().map((f) => [f, st(f)]);
  const conf = fs.filter(([, s]) => s.conflict), stg = fs.filter(([, s]) => s.staged), mod = fs.filter(([, s]) => s.modified), un = fs.filter(([, s]) => s.untracked);
  if (conf.length) L.push("\nYou have unmerged paths.\n  (fix conflicts and run \"git commit\")\nUnmerged paths:\n" + conf.map(([f]) => `\tboth modified:   ${f}`).join("\n"));
  if (stg.length) L.push("\nChanges to be committed:\n  (use \"git restore --staged <file>...\" to unstage)\n" + stg.map(([f, s]) => `\t${s.isNew ? "new file" : s.deleted ? "deleted" : "modified"}:   ${f}`).join("\n"));
  if (mod.length) L.push("\nChanges not staged for commit:\n  (use \"git add <file>...\" to update what will be committed)\n" + mod.map(([f, s]) => `\t${S.work[f] === undefined ? "deleted" : "modified"}:   ${f}`).join("\n"));
  if (un.length) L.push("\nUntracked files:\n  (use \"git add <file>...\" to include in what will be committed)\n" + un.map(([f]) => `\t${f}`).join("\n"));
  if (!conf.length && !stg.length && !mod.length) L.push(un.length ? "\nnothing added to commit but untracked files present" : "\nnothing to commit, working tree clean");
  out(L.join("\n"));
  he("git status מראה באיזה מצב כל קובץ: staged (ייכנס ל-commit), modified (השתנה ועוד לא ב-staging) או untracked. ההשוואה ל-origin מבוססת רק על מה שהורדתם ב-fetch האחרון.");
}
function add(rest) {
  const all = rest.some((x) => x === "." || x === "-A" || x === "--all");
  const fs = all ? allFiles() : rest.filter((x) => !x.startsWith("-"));
  if (!fs.length) fail("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?");
  const moved = [];
  for (const f of fs) {
    if (S.work[f] === undefined && S.index[f] === undefined) fail(`fatal: pathspec '${f}' did not match any files`);
    const before = S.index[f];
    if (S.work[f] === undefined) delete S.index[f]; else S.index[f] = S.work[f];
    if (S.merging && S.merging.unresolved.includes(f)) {
      S.merging.unresolved = S.merging.unresolved.filter((x) => x !== f); moved.push(f);
      if ((S.work[f] || "").includes("<<<<<<<")) he(`שימו לב: ב-${f} עדיין יש סימוני קונפליקט (<<<<<<<). Git מסמן את הקונפליקט כפתור, אבל הסימונים ייכנסו ל-commit!`);
    } else if (before !== S.index[f]) moved.push(f);
  }
  out("");
  if (!moved.length) he("לא היה מה להוסיף: הקבצים כבר זהים למה שב-staging.");
  else if (S.merging) he(`${moved.join(", ")} סומן כפתור. ${S.merging.unresolved.length ? "נשארו עוד קבצים בקונפליקט." : "כל הקונפליקטים נפתרו: עכשיו git commit כדי לסיים את המיזוג."}`);
  else he(`${moved.join(", ")} עבר מ-Working directory ל-Staging area. הוא ייכנס ל-commit הבא. (ביטול: git restore --staged ${moved[0]})`);
}
function commit(rest) {
  let msg = null;
  const mi = rest.findIndex((x) => x === "-m" || x === "-am");
  if (mi >= 0) msg = rest[mi + 1] || null;
  if (rest.includes("-a") || rest.includes("-am")) for (const f of allFiles()) if (st(f).modified) { if (S.work[f] === undefined) delete S.index[f]; else S.index[f] = S.work[f]; }
  const h = headId(); let id;
  if (S.merging) {
    if (S.merging.unresolved.length) fail("error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add <file>'");
    msg = msg || `Merge ${S.merging.name} into ${S.head}`;
    id = mk(msg, [h, S.merging.theirs], S.index); S.merging = null;
    S.heads[S.head] = id;
    out(`[${S.head} ${id}] ${msg}`);
    he("נוצר merge commit עם שני הורים, והמיזוג הסתיים. כדי שהצוות יראה אותו: git push.");
    return;
  }
  if (mi >= 0 && !msg) fail("error: switch `m' requires a value");
  const changed = allFiles().filter((f) => st(f).staged);
  if (!changed.length) fail("nothing to commit (use \"git add\" to track)\n(ה-staging ריק: קודם git add)");
  if (!msg) fail('Aborting commit due to empty commit message.\n(בסימולטור כותבים: git commit -m "מה ולמה")');
  id = mk(msg, [h], S.index); S.heads[S.head] = id;
  out(`[${S.head} ${id}] ${msg}\n ${changed.length} file${changed.length > 1 ? "s" : ""} changed`);
  he(`מה שהיה ב-Staging נשמר כ-commit ${id} ב-Local repo, ו-${S.head} זז אליו. ה-remote עוד לא יודע עליו: צריך git push.`);
}
function restore(rest) {
  const staged = rest.includes("--staged") || rest.includes("-S"), wt = rest.includes("--worktree") || rest.includes("-W");
  const srcArg = (rest.find((x) => x.startsWith("--source=")) || "").slice(9) || null;
  const fs = rest.filter((x) => !x.startsWith("-"));
  if (!fs.length) fail("fatal: you must specify path(s) to restore");
  const srcId = srcArg ? rev(srcArg) : staged ? headId() : null;
  if (srcArg && !srcId) fail(`fatal: could not resolve ${srcArg}`);
  const toIdx = staged, toWt = wt || !staged;
  for (const f of fs) {
    if (srcArg && snap(srcId)[f] === undefined) fail(`error: pathspec '${f}' did not match any file(s) known to git (בגרסה ${srcArg})`);
    if (!srcArg && S.index[f] === undefined && snap(headId())[f] === undefined) fail(`error: pathspec '${f}' did not match any file(s) known to git`);
    if (toIdx) { const v = snap(srcId)[f]; if (v === undefined) delete S.index[f]; else S.index[f] = v; }
    if (toWt) { const v = srcId ? snap(srcId)[f] : S.index[f]; if (v !== undefined) S.work[f] = v; }
    if (S.merging) S.merging.unresolved = S.merging.unresolved.filter((x) => x !== f);
  }
  out("");
  const list = fs.join(", ");
  if (srcArg) he(`הגרסה של ${list} מ-${srcArg} נכנסה ${toIdx && toWt ? "ל-Staging ולתיקיית העבודה" : toIdx ? "ל-Staging בלבד" : "לתיקיית העבודה בלבד"}. ${toIdx ? "עכשיו היא מוכנה ל-commit, בלי למזג את כל הענף." : ""}`);
  else if (toIdx && !toWt) he(`${list} יצא מה-Staging (unstage) וחזר להיות modified. השינוי עצמו לא נמחק: הוא עדיין בקובץ שבתיקיית העבודה.`);
  else if (toIdx && toWt) he(`${list} חזר לגרסה של ה-commit האחרון, גם ב-Staging וגם בתיקיית העבודה. השינויים נמחקו.`);
  else he(`השינויים ב-${list} שלא היו ב-Staging נזרקו, והקובץ חזר לגרסה שב-Staging. זהירות: את זה אי אפשר לשחזר!`);
}
function checkout(rest) {
  const dd = rest.indexOf("--");
  if (dd >= 0) {
    const ref = dd > 0 ? rest[0] : null, fs = rest.slice(dd + 1);
    if (!fs.length) fail("fatal: you must specify path(s)");
    const srcId = ref ? rev(ref) : null;
    if (ref && !srcId) fail(`fatal: invalid reference: ${ref}`);
    for (const f of fs) {
      const v = srcId ? snap(srcId)[f] : S.index[f];
      if (v === undefined) fail(`error: pathspec '${f}' did not match any file(s) known to git`);
      if (srcId) S.index[f] = v; S.work[f] = v;
    }
    out(`Updated ${fs.length} path${fs.length > 1 ? "s" : ""} from ${ref ? "the tree of " + ref : "the index"}`);
    he(ref ? `${fs.join(", ")} נלקח מ-${ref} ונכנס גם ל-Staging וגם לתיקיית העבודה. (הפקודה החדשה לזה: git restore --source=${ref} --staged --worktree)` : "הקובץ חזר לגרסה שב-Staging. השינויים שלא היו ב-Staging נמחקו.");
    return;
  }
  if (rest[0] === "-b") return sw(["-c", ...rest.slice(1)]);
  return sw(rest);
}
function sw(rest) {
  const create = rest[0] === "-c" || rest[0] === "-b", name = create ? rest[1] : rest[0];
  if (!name) fail("fatal: missing branch name");
  if (S.merging) fail("error: you need to resolve your current merge first (או git merge --abort)");
  if (create) {
    if (S.heads[name]) fail(`fatal: a branch named '${name}' already exists`);
    S.heads[name] = headId(); S.head = name;
    out(`Switched to a new branch '${name}'`);
    he(`נוצר ענף ${name} שמצביע על אותו commit, ו-HEAD עבר אליו. אף קובץ לא השתנה: ענף הוא רק מצביע.`);
    return;
  }
  if (!S.heads[name]) {
    if (S.origin[name]) { S.heads[name] = S.origin[name]; out(`branch '${name}' set up to track 'origin/${name}'.`); }
    else fail(`fatal: invalid reference: ${name}`);
  }
  if (name === S.head) { out(`Already on '${name}'`); return; }
  if (S.heads[name] !== headId() && dirtyTracked()) fail("error: Your local changes to the following files would be overwritten by checkout.\nPlease commit your changes or stash them before you switch branches.");
  S.head = name; checkoutTree(S.heads[name]);
  out(`Switched to branch '${name}'`);
  he(`HEAD עבר לענף ${name}, והקבצים בתיקיית העבודה וב-Staging התעדכנו לגרסה שלו. קבצים untracked נשארים כמו שהם.`);
}
function branch(rest) {
  if (!rest.length) { out(Object.keys(S.heads).map((b) => (b === S.head ? "* " : "  ") + b).join("\n")); he("הכוכבית מסמנת את הענף שאתם עליו (HEAD)."); return; }
  if (rest[0] === "-d" || rest[0] === "-D") {
    const name = rest[1];
    if (!S.heads[name]) fail(`error: branch '${name}' not found`);
    if (name === S.head) fail(`error: Cannot delete branch '${name}' checked out`);
    if (rest[0] === "-d" && !isAnc(S.heads[name], headId())) fail(`error: The branch '${name}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${name}'.`);
    const was = S.heads[name]; delete S.heads[name];
    out(`Deleted branch ${name} (was ${was}).`);
    he("הענף נמחק. ה-commits שלו נשארים אם הם כבר ממוזגים לענף אחר.");
    return;
  }
  if (S.heads[rest[0]]) fail(`fatal: a branch named '${rest[0]}' already exists`);
  S.heads[rest[0]] = headId(); out("");
  he(`נוצר ענף ${rest[0]}, אבל עדיין לא עברתם אליו: HEAD נשאר על ${S.head}. לעבור: git switch ${rest[0]}`);
}
function merge(rest) {
  if (rest[0] === "--abort") {
    if (!S.merging) fail("fatal: There is no merge to abort (MERGE_HEAD missing).");
    S.merging = null; checkoutTree(headId()); out("");
    he("המיזוג בוטל: הכול חזר למצב שלפני git merge.");
    return;
  }
  if (S.merging) fail("error: Merging is not possible because you have unmerged files.");
  const ref = rest[0]; if (!ref) fail("fatal: No remote for the current branch.");
  const t = rev(ref); if (!t) fail(`merge: ${ref} - not something we can merge`);
  const h = headId();
  if (isAnc(t, h)) { out("Already up to date."); he("אין מה למזג: כל ה-commits של " + ref + " כבר אצלכם."); return; }
  if (dirtyTracked()) fail("error: Your local changes to the following files would be overwritten by merge.\nPlease commit your changes or stash them before you merge.");
  if (isAnc(h, t)) {
    S.heads[S.head] = t; checkoutTree(t);
    out(`Updating ${h}..${t}\nFast-forward`);
    he(`Fast-forward: ${S.head} פשוט זז קדימה ל-${t}, כי לא היו אצלכם commits חדשים מאז הפיצול. אין merge commit. הקבצים בתיקיית העבודה התעדכנו.`);
    return;
  }
  const B = snap(mergeBase(h, t)), O = snap(h), T = snap(t), res = {}, conf = {};
  for (const f of new Set([...Object.keys(B), ...Object.keys(O), ...Object.keys(T)])) {
    const b = B[f], o = O[f], tv = T[f];
    if (o === tv) res[f] = o; else if (o === b) res[f] = tv; else if (tv === b) res[f] = o; else conf[f] = { o, t: tv };
  }
  const cf = Object.keys(conf);
  if (!cf.length) {
    const id = mk(`Merge ${ref} into ${S.head}`, [h, t], res); S.heads[S.head] = id; checkoutTree(id);
    out("Merge made by the 'ort' strategy.");
    he(`Three-way merge: גם אצלכם וגם ב-${ref} היו commits חדשים, אבל בקבצים שונים. Git שילב אותם לבד ויצר merge commit ${id} עם שני הורים.`);
    return;
  }
  for (const f of Object.keys(O)) if (!(f in res) && !(f in conf)) delete S.work[f];
  S.index = {}; for (const [f, v] of Object.entries(res)) if (v !== undefined) { S.index[f] = v; S.work[f] = v; }
  for (const [f, c] of Object.entries(conf)) {
    if (c.o !== undefined) S.index[f] = c.o;
    S.work[f] = `<<<<<<< HEAD\n${c.o ?? ""}\n=======\n${c.t ?? ""}\n>>>>>>> ${ref}`;
  }
  S.merging = { theirs: t, name: ref, files: conf, unresolved: cf };
  bad(cf.map((f) => `Auto-merging ${f}\nCONFLICT (content): Merge conflict in ${f}`).join("\n") + "\nAutomatic merge failed; fix conflicts and then commit the result.");
  he(`קונפליקט! אתם ו-${ref} שיניתם את אותה שורה ב-${cf.join(", ")}. ליד הקובץ בחרו "שלי" או "שלהם" (או ערכו), ואז git add ${cf[0]} ו-git commit. לביטול: git merge --abort.`);
}
function fetch() {
  const changed = [];
  for (const [b, id] of Object.entries(S.remote)) {
    for (const x of ancestors(id)) if (!S.known.includes(x)) S.known.push(x);
    if (S.origin[b] !== id) { changed.push(`   ${S.origin[b] ? S.origin[b] + ".." + id : " * [new branch]     "}  ${b} -> origin/${b}`); S.origin[b] = id; }
  }
  if (!changed.length) { out(""); he("fetch לא מצא שום דבר חדש ב-remote."); return false; }
  out("From github.com:footube/app\n" + changed.join("\n"));
  he("fetch הוריד את ה-commits החדשים מה-Remote ועדכן את origin/main. ה-main שלכם, ה-Staging וקבצי העבודה לא השתנו! כדי לשלב: git merge origin/main (או git pull, שעושה את שניהם).");
  return true;
}
function pull() {
  fetch();
  if (!S.origin[S.head]) fail(`There is no tracking information for the current branch.\n(לענף ${S.head} אין ענף ב-remote. קודם git push -u origin ${S.head})`);
  he("ועכשיו החלק השני של pull: merge של origin/" + S.head + " לתוך " + S.head + ".");
  merge(["origin/" + S.head]);
}
function push(rest) {
  const b = rest.filter((x) => !x.startsWith("-") && x !== "origin")[0] || S.head;
  const id = S.heads[b]; if (!id) fail(`error: src refspec ${b} does not match any`);
  const r = S.remote[b];
  if (r === id) { out("Everything up-to-date"); he("אין commits חדשים לדחוף: ה-Remote כבר מעודכן."); return; }
  if (r && !isAnc(r, id)) {
    bad(`To github.com:footube/app.git\n ! [rejected]        ${b} -> ${b} (fetch first)\nerror: failed to push some refs to 'github.com:footube/app.git'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. You may want to first integrate the remote changes\nhint: (e.g., 'git pull ...') before pushing again.`);
    he("ה-push נדחה: ב-Remote יש commits שאין אצלכם (למשל של Bob, או commit שביטלתם עם reset). קודם git pull, פותרים קונפליקטים אם יש, ואז git push.");
    return;
  }
  S.remote[b] = id; S.origin[b] = id;
  out(`To github.com:footube/app.git\n   ${r ? r + ".." + id : " * [new branch]     "}  ${b} -> ${b}`);
  he(`ה-commits עברו מה-Local repo ל-Remote. עכשיו גם origin/${b} מצביע על ${id}, וכל הצוות יכול למשוך אותם.`);
}
function reset(rest) {
  const mode = rest.includes("--soft") ? "soft" : rest.includes("--hard") ? "hard" : "mixed";
  const ref = rest.find((x) => !x.startsWith("-")) || "HEAD";
  const id = rev(ref); if (!id) fail(`fatal: ambiguous argument '${ref}': unknown revision`);
  const old = headId(), wasPushed = old !== id && reach(Object.values(S.origin)).has(old);
  S.heads[S.head] = id; S.merging = null;
  if (mode === "mixed") S.index = { ...snap(id) };
  if (mode === "hard") checkoutTree(id);
  if (mode === "hard") out(`HEAD is now at ${id} ${C(id).msg}`);
  else if (mode === "mixed") { const m = allFiles().filter((f) => st(f).modified); out(m.length ? "Unstaged changes after reset:\n" + m.map((f) => `M\t${f}`).join("\n") : ""); }
  else out("");
  if (old === id) he(mode === "mixed" ? "reset בלי commit: כל מה שהיה ב-Staging יצא ממנו, והשינויים נשארו בתיקיית העבודה." : mode === "hard" ? "כל השינויים שלא נשמרו ב-commit נמחקו." : "לא השתנה כלום.");
  else he({ soft: `${S.head} זז אחורה ל-${id}. ה-commit בוטל, אבל השינויים שלו חזרו ל-Staging area: מוכנים ל-commit מחדש (למשל עם הודעה טובה יותר).`,
    mixed: `${S.head} זז אחורה ל-${id}. ה-commit בוטל, והשינויים שלו חזרו לתיקיית העבודה כ-modified (לא staged).`,
    hard: `${S.head} זז אחורה ל-${id}, והשינויים של ה-commit נמחקו לגמרי גם מה-Staging וגם מתיקיית העבודה. זהירות!` }[mode]);
  if (wasPushed) he("שימו לב: ה-commit שביטלתם כבר היה ב-Remote. עכשיו git push יידחה. על commit שכבר נדחף, עדיף git revert, שמבטל בעזרת commit חדש.");
}
function revert(rest) {
  if (S.merging) fail("error: you need to resolve your current merge first");
  if (dirtyTracked()) fail("error: your local changes would be overwritten by revert.\nhint: commit your changes or stash them to proceed.");
  const id = rev(rest[0] || "HEAD"); if (!id) fail(`fatal: bad revision '${rest[0]}'`);
  const X = snap(id), P = snap(C(id).parents[0]), cur = { ...snap(headId()) };
  if (C(id).parents.length > 1) fail("error: commit is a merge (בסימולטור אפשר לבטל רק commit רגיל)");
  for (const f of new Set([...Object.keys(X), ...Object.keys(P)])) {
    if (X[f] === P[f]) continue;
    if (cur[f] !== X[f]) fail(`error: could not revert ${id} (הקובץ ${f} השתנה מאז, ובסימולטור אין פתרון קונפליקטים ל-revert)`);
    if (P[f] === undefined) delete cur[f]; else cur[f] = P[f];
  }
  const nid = mk(`Revert "${C(id).msg}"`, [headId()], cur); S.heads[S.head] = nid; checkoutTree(nid);
  out(`[${S.head} ${nid}] Revert "${C(id).msg}"`);
  he(`נוצר commit חדש ${nid} שמבטל את השינויים של ${id}. ההיסטוריה לא נמחקת, ולכן זה בטוח גם אחרי push.`);
}
function gitLog(rest) {
  const ids = [...(rest.includes("--all") ? reach([...Object.values(S.heads), ...Object.values(S.origin)]) : ancestors(headId()))].sort((a, b) => C(b).n - C(a).n);
  out(ids.map((id) => { const r = refs(id); return `${id} ${r.length ? "(" + r.join(", ") + ") " : ""}${C(id).msg}`; }).join("\n"));
  he("כל שורה היא commit: ה-hash הקצר, המצביעים שעליו (HEAD, ענפים, origin/...) וההודעה. החדש למעלה.");
}
function refs(id) {
  const r = [];
  for (const [b, x] of Object.entries(S.heads)) if (x === id) r.push(b === S.head ? `HEAD -> ${b}` : b);
  for (const [b, x] of Object.entries(S.origin)) if (x === id) r.push(`origin/${b}`);
  return r;
}
function diff(rest) {
  const staged = rest.includes("--staged") || rest.includes("--cached"), hs = snap(headId()), L = [];
  for (const f of allFiles()) {
    if (!staged && S.index[f] === undefined) continue;
    const a = staged ? hs[f] : S.index[f], b = staged ? S.index[f] : S.work[f];
    if (a === b) continue;
    const A = a === undefined ? [] : a.split("\n"), Bv = b === undefined ? [] : b.split("\n");
    L.push(`diff --git a/${f} b/${f}`, ...A.filter((x) => !Bv.includes(x)).map((x) => "- " + x), ...Bv.filter((x) => !A.includes(x)).map((x) => "+ " + x));
  }
  out(L.length ? L.join("\n") : "");
  he(staged ? "git diff --staged משווה את ה-Staging ל-commit האחרון: זה מה שייכנס ל-commit הבא." + (L.length ? "" : " (אין הבדלים)") : "git diff משווה את תיקיית העבודה ל-Staging: אלה השינויים שעוד לא עשיתם להם add." + (L.length ? "" : " (אין הבדלים)"));
}
function bob(file) {
  const r = S.remote.main, files = { ...snap(r) }; S.bob++;
  if (file === "app.js") { const cur = files["app.js"] || ""; const v = cur.includes("= 250;") ? 250 + S.bob * 10 : 250; files["app.js"] = /const MAX_MB = \d+;/.test(cur) ? cur.replace(/const MAX_MB = \d+;/, `const MAX_MB = ${v};`) : `const MAX_MB = ${v};`; }
  else files["README.md"] = (files["README.md"] ?? "# FooTube") + `\nBob's note ${S.bob}`;
  const id = mk(`Bob: update ${file}`, [r], files, false); S.remote.main = id;
  log.push({ t: "bob", s: `[Bob, במחשב שלו] git push  →  ${id} "Bob: update ${file}"` });
  he("Bob דחף commit חדש ל-Remote. אצלכם עוד לא רואים אותו, וגם origin/main לא זז. להוריד אותו: git fetch (רק מוריד), או git pull (מוריד וממזג)." + (file === "app.js" ? " אם גם אתם שיניתם את השורה ב-app.js ועשיתם commit, יהיה קונפליקט." : ""));
}
const HELP = `פקודות שהסימולטור מכיר:
  edit <file> | touch <file>          לשנות קובץ / ליצור קובץ חדש
  git status | git log [--all] | git diff [--staged]
  git add <file> | git add .
  git commit -m "msg"   (גם -am)
  git restore <file>                  לזרוק שינויים בתיקיית העבודה
  git restore --staged <file>         להוציא מה-Staging
  git restore --source=origin/main --staged --worktree <file>
  git checkout <ref> -- <file>
  git reset [--soft|--mixed|--hard] HEAD~1
  git revert HEAD
  git branch [name] | git branch -d <name>
  git switch <name> | git switch -c <name> | git checkout -b <name>
  git merge <branch|origin/main> | git merge --abort
  git fetch | git pull | git push [-u origin <branch>]
  clear`;
function exec(a) {
  const [c0, cmd] = a, rest = a.slice(2);
  if (c0 === "clear") { log = []; return; }
  if (c0 === "help") { out(HELP); return; }
  if (c0 === "edit") return edit(a[1]);
  if (c0 === "touch") return touch(a[1]);
  if (c0 !== "git") fail(`command not found: ${c0}  (נסו help)`);
  switch (cmd) {
    case "status": return status();
    case "add": return add(rest);
    case "commit": return commit(rest);
    case "restore": return restore(rest);
    case "checkout": return checkout(rest);
    case "switch": return sw(rest);
    case "branch": return branch(rest);
    case "merge": return merge(rest);
    case "fetch": return void fetch();
    case "pull": return pull();
    case "push": return push(rest);
    case "reset": return reset(rest);
    case "revert": return revert(rest);
    case "log": return gitLog(rest);
    case "diff": return diff(rest);
    case undefined: case "help": out(HELP); return;
    default: fail(`git: '${cmd}' is not a git command (או שהסימולטור לא מכיר אותה). נסו help`);
  }
}

/* ----- rendering ----- */
const zones = () => ({
  w: JSON.stringify([S.work, S.merging && S.merging.unresolved]),
  i: JSON.stringify(allFiles().filter((f) => st(f).staged || st(f).conflict).map((f) => [f, S.index[f]])),
  l: JSON.stringify([S.heads, S.head, S.origin, S.known.length]),
  r: JSON.stringify(S.remote),
});
function commitRows(ids, kind) {
  const pub = pushed();
  return ids.sort((a, b) => C(b).n - C(a).n).slice(0, 10).map((id) => {
    const r = kind === "l" ? refs(id) : Object.entries(S.remote).filter(([, x]) => x === id).map(([b]) => b);
    const cls = kind === "l" ? (pub.has(id) ? "" : " unpushed") : (S.known.includes(id) ? "" : " fresh");
    const note = kind === "l" ? (pub.has(id) ? "" : '<span class="gl-note">עוד לא ב-remote</span>') : (S.known.includes(id) ? "" : '<span class="gl-note">עוד לא אצלכם</span>');
    return `<div class="gl-c${cls}"><code>${id}</code> <span class="gl-m">${esc(C(id).msg)}</span>${r.map((x) => `<span class="gl-ref${x.startsWith("origin/") ? " o" : x.startsWith("HEAD") ? " h" : ""}">${esc(x)}</span>`).join("")}${note}</div>`;
  }).join("");
}
function render(flash) {
  const wf = Object.keys(S.work).sort();
  g$("glWork").innerHTML = wf.map((f) => {
    const s = st(f), [cls, lab] = s.conflict ? ["conflict", "קונפליקט"] : s.untracked ? ["untracked", "untracked"] : s.modified ? ["modified", "modified"] : s.staged ? ["staged", "ב-staging"] : ["clean", "נקי"];
    const res = s.conflict ? `<button type="button" class="gl-mini" data-glres="${esc(f)}|o">שלי</button><button type="button" class="gl-mini" data-glres="${esc(f)}|t">שלהם</button>` : `<button type="button" class="gl-mini" data-gl="edit ${esc(f)}" title="לערוך את הקובץ">✎ ערכו</button>`;
    return `<div class="gl-f"><div class="gl-fh"><b>${esc(f)}</b><span class="gl-b ${cls}">${lab}</span>${res}</div><pre class="gl-fc">${esc(S.work[f].split("\n").slice(-5).join("\n")) || " "}</pre></div>`;
  }).join("") || '<p class="gl-empty">אין קבצים</p>';
  const sf = allFiles().filter((f) => st(f).staged || st(f).conflict);
  g$("glIdx").innerHTML = (sf.map((f) => {
    const s = st(f), [cls, lab] = s.conflict ? ["conflict", "לא נפתר"] : s.isNew ? ["staged", "new file"] : s.deleted ? ["staged", "deleted"] : ["staged", "modified"];
    return `<div class="gl-f"><div class="gl-fh"><b>${esc(f)}</b><span class="gl-b ${cls}">${lab}</span></div>${S.index[f] !== undefined ? `<pre class="gl-fc">${esc(S.index[f].split("\n").slice(-5).join("\n")) || " "}</pre>` : ""}</div>`;
  }).join("") || '<p class="gl-empty">ריק: אין שינויים שמחכים ל-commit</p>') + (S.merging ? `<p class="gl-empty">באמצע merge של ${esc(S.merging.name)}</p>` : "");
  const lids = [...reach([...Object.values(S.heads), ...Object.values(S.origin)])];
  g$("glLoc").innerHTML = `<p class="gl-head">HEAD → <b>${esc(S.head)}</b></p>` + commitRows(lids, "l");
  g$("glRem").innerHTML = commitRows([...reach(Object.values(S.remote))], "r");
  const sel = g$("glFile"), cur = sel.value, fs = allFiles();
  sel.innerHTML = fs.map((f) => `<option${f === cur ? " selected" : ""}>${esc(f)}</option>`).join("");
  if (!fs.includes(cur) && fs.includes("app.js")) sel.value = "app.js";
  const f = sel.value || "app.js";
  box.querySelectorAll("[data-glt]").forEach((b) => { b.textContent = b.dataset.glt.replace("{f}", f); });
  const term = g$("glTerm");
  term.innerHTML = log.slice(-80).map((e) => e.t === "cmd" ? `<div class="cmd"><span>$</span> ${esc(e.s)}</div>` : e.t === "he" ? `<div class="he" dir="rtl">${esc(e.s)}</div>` : e.s ? `<div class="${e.t}">${esc(e.s)}</div>` : "").join("");
  term.scrollTop = term.scrollHeight;
  if (flash) for (const k of flash) { const z = g$({ w: "glZw", i: "glZi", l: "glZl", r: "glZr" }[k]); z.classList.remove("flash"); void z.offsetWidth; z.classList.add("flash"); }
}
const save = () => persistLab("gitLab", { S, log: log.slice(-80) });
function run(line, echo = true) {
  line = line.trim(); if (!line) return;
  const before = zones();
  if (echo) log.push({ t: "cmd", s: line });
  try { exec(toks(line)); } catch (e) { bad(String(e.message || e)); }
  const after = zones();
  render(Object.keys(before).filter((k) => before[k] !== after[k]));
  save();
}

/* ----- events ----- */
const hist = []; let hi = 0;
g$("glForm").addEventListener("submit", (e) => {
  e.preventDefault(); const inp = g$("glInput"), v = inp.value;
  if (v.trim()) { hist.push(v); hi = hist.length; }
  inp.value = ""; run(v);
});
g$("glInput").addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && hi > 0) { hi--; e.target.value = hist[hi]; e.preventDefault(); }
  else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); e.target.value = hist[hi] || ""; e.preventDefault(); }
});
g$("glFile").addEventListener("change", () => render());
box.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || !box.contains(b)) return;
  const f = g$("glFile").value || "app.js";
  if (b.dataset.glt) run(b.dataset.glt.replace("{f}", f));
  else if (b.dataset.gl) run(b.dataset.gl);
  else if (b.hasAttribute("data-gl-commit")) {
    if (S.merging) run("git commit");
    else { const sf = allFiles().filter((x) => st(x).staged); run(`git commit -m "${sf.length ? "Update " + sf.join(", ") : "Update"}"`); }
  } else if (b.hasAttribute("data-gl-new")) { let i = 1; while (S.work[`notes-${i}.md`] !== undefined || S.index[`notes-${i}.md`] !== undefined) i++; run(`touch notes-${i}.md`); }
  else if (b.dataset.glBob) { const before = zones(); bob(b.dataset.glBob); const after = zones(); render(Object.keys(before).filter((k) => before[k] !== after[k])); save(); }
  else if (b.dataset.glres) {
    const [file, side] = b.dataset.glres.split("|"), c = S.merging && S.merging.files[file]; if (!c) return;
    const v = side === "o" ? c.o : c.t; if (v === undefined) delete S.work[file]; else S.work[file] = v;
    log.push({ t: "he", s: `ב-${file} השארתם את הגרסה ${side === "o" ? "שלכם (HEAD)" : `של ${S.merging.name}`} ומחקתם את סימוני הקונפליקט. עכשיו: git add ${file}, ואז git commit.` });
    render(["w"]); save();
  } else if (b.hasAttribute("data-gl-reset")) {
    if (!confirm("לאפס את המעבדה למצב ההתחלתי?")) return;
    S = fresh(); log = [WELCOME]; render(["w", "i", "l", "r"]); save();
  }
});
render();
}
}
