/* practice clock for one paper: 150 minutes for 70 marks. It survives a reload. */
const TASKS = [['Task 1, spreadsheet', 15], ['Task 2, change a program', 10], ['Task 3, data and dictionaries', 10], ['Task 4, find the errors', 10], ['Task 5, write a program', 25]], ALL = 150, CHECK = 10;
let s = (() => { try { return JSON.parse(localStorage.getItem('g3-exam')); } catch { return null; } })() || { t0: null, used: 0, now: 0, per: [0, 0, 0, 0, 0] };
const plan = m => Math.round((ALL - CHECK) * m / 70), keep = () => { try { localStorage.setItem('g3-exam', JSON.stringify(s)); } catch { /* not saved */ } };
const mm = x => { const a = Math.abs(Math.floor(x)); return (x < 0 ? '-' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); };
let last = null;
function pass() { if (s.t0) { const n = Date.now(), d = (n - s.t0) / 1000; s.used += d; s.per[s.now] += d; s.t0 = n; } }
function draw() {
  pass(); const left = ALL * 60 - s.used; $('clock').textContent = left > 0 ? mm(left) : 'Time is up'; $('go').textContent = s.t0 ? 'Pause' : s.used ? 'Continue' : 'Start';
  if (left <= 0 && s.t0) { s.t0 = null; }
  $('rows').replaceChildren(...TASKS.map(([n, m], i) => { const tr = el('tr'), b = el('button', '', n); if (i === s.now) b.setAttribute('aria-current', 'true'); b.onclick = () => { pass(); s.now = i; keep(); draw(); $('rows').querySelectorAll('button')[i].focus(); }; const td = el('td'); td.append(b); const over = s.per[i] / 60 > plan(m); const u = el('td', over ? 'no' : '', mm(s.per[i]) + (over ? ', over the plan' : '')); tr.append(td, el('td', '', m), el('td', '', plan(m) + ' min'), u); return tr; }));
}
$('go').onclick = () => { if (s.t0) { pass(); s.t0 = null; } else if (s.used < ALL * 60) s.t0 = Date.now(); keep(); draw(); };
$('zero').onclick = () => { s = { t0: null, used: 0, now: 0, per: [0, 0, 0, 0, 0] }; keep(); draw(); };
setInterval(() => { if (!s.t0) return; pass(); keep(); const left = ALL * 60 - s.used; $('clock').textContent = left > 0 ? mm(left) : 'Time is up'; const tds = $('rows').rows[s.now].cells[3], over = s.per[s.now] / 60 > plan(TASKS[s.now][1]); tds.textContent = mm(s.per[s.now]) + (over ? ', over the plan' : ''); tds.className = over ? 'no' : ''; if (left <= 0) draw(); }, 1000);
draw();
