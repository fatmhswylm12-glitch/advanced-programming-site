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
