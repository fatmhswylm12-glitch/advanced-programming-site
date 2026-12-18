/* תכנות מתקדם: מדריך לימוד — script.js */

/* labels for stacked tables on narrow screens */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
document.querySelectorAll(".stack td:not([data-l])").forEach(c=>{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""});

{
document.documentElement.classList.add("js");
const KEY = "ap-progress-v1", LAST = "ap-last-v1";
let done = {};
try { done = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { done = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };
const secs = [...document.querySelectorAll("section.lec")];
const ids = secs.map((s) => s.id);
const topicsOf = (sid) => [...document.querySelectorAll(`#${sid} .topic`)];
const allTopics = [...document.querySelectorAll(".topic")];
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
  try { localStorage.setItem(LAST, sid); } catch (e) {}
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
  save(); refresh();
  const sid = id.split("-")[0], ts = topicsOf(sid);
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
  clearTimeout(rt); armed = false; done = {}; save(); refresh();
  rb.textContent = "איפוס התקדמות"; rb.classList.remove("danger"); say("ההתקדמות אופסה");
});
refresh();
if (!location.hash) { let last = null; try { last = localStorage.getItem(LAST); } catch (e) {} if (last && ids.includes(last)) { show(last, null, true); } else route(true); }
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
  el.innerHTML = list.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${p.name}</button>`).join("");
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    onPick(+b.dataset.i);
  });
}

/* ---------- 1. Specificity ---------- */
const rules = [
  { css: "p { color: royalblue; }", sel: "p", color: "royalblue", score: "0-0-0-1", rank: 1, on: true },
  { css: ".price { color: seagreen; }", sel: ".price", color: "seagreen", score: "0-0-1-0", rank: 2, on: true },
  { css: "#main-price { color: crimson; }", sel: "#main-price", color: "crimson", score: "0-1-0-0", rank: 3, on: true },
  { css: 'style="color: darkorange"', inline: true, color: "darkorange", score: "1-0-0-0", rank: 4, on: true },
  { css: ".price { color: purple !important; }", sel: ".price", color: "purple", imp: true, score: "!important", rank: 5, on: true },
];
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
    `<label data-i="${i}"><input type="checkbox" ${r.on ? "checked" : ""}><span>${r.css.replace(/</g, "&lt;")}</span><span class="sc">${r.score}</span></label>`).join("");
  applySpec();
}
function applySpec() {
  specStyle.textContent = rules.filter((r) => r.on && !r.inline)
    .map((r) => `#specbox ${r.sel} { color: ${r.color}${r.imp ? " !important" : ""}; }`).join("\n");
  const inl = rules.find((r) => r.inline);
  $("main-price").style.color = inl.on ? inl.color : "";
  const active = rules.filter((r) => r.on);
  const win = active.length ? active.reduce((a, b) => (b.rank > a.rank ? b : a)) : null;
  document.querySelectorAll("#specRules label").forEach((l) => l.classList.toggle("win", win && rules[l.dataset.i] === win));
  $("specWhy").textContent = why[win ? win.rank : 0];
}
$("specRules").addEventListener("change", (e) => {
  const l = e.target.closest("label"); rules[l.dataset.i].on = e.target.checked; applySpec();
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
["fx-dir", "fx-jc", "fx-ai", "fx-wr", "fx-gap", "fx-n"].forEach((id) => $(id).addEventListener("input", drawFlex));
drawFlex();

/* ---------- 3. HTML editor ---------- */
const htmlPresets = [
  { name: "מבנה סמנטי + Grid", id: "h-semantic" },
  { name: "DOM ואירועים", id: "h-dom" },
  { name: "Box model", id: "h-box" },
];
let htmlCur = 0;
const htmlTa = $("htmlCode");
const runHtml = () => { $("htmlFrame").srcdoc = htmlTa.value; };
function loadHtml(i) { htmlCur = i; htmlTa.value = txt(htmlPresets[i].id); runHtml(); }
presetBar($("htmlPresets"), htmlPresets, loadHtml);
htmlTa.addEventListener("input", debounce(runHtml, 350));
$("htmlReset").addEventListener("click", () => loadHtml(htmlCur));
tabKeys(htmlTa);
loadHtml(0);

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
let reactCur = 0, root = null;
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
function loadReact(i) { reactCur = i; reactTa.value = txt(reactPresets[i].id); $("reactTask").textContent = reactPresets[i].task; runReact(); }
presetBar($("reactPresets"), reactPresets, loadReact);
reactTa.addEventListener("input", debounce(runReact, 500));
$("reactReset").addEventListener("click", () => loadReact(reactCur));
$("logClear").addEventListener("click", () => { logEl.textContent = ""; });
tabKeys(reactTa);
loadReact(0);
}
