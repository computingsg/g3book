/* Spreadsheet Lab: shows a task, copies the student's formula like Excel, and compares it with a correct one on two sets of data */
const F = Formula;
const split = a => { const m = a.match(/^([A-Z]+)(\d+)$/); return [F.colNo(m[1]), +m[2]]; };
const area = (a, b = a) => { const [c1, r1] = split(a), [c2, r2] = split(b), o = []; for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) o.push([c, r, F.colName(c) + r]); return o; };
const sheetOf = (t, more = {}) => { const s = new F.Sheet(); t.g.forEach((row, i) => row.forEach((x, j) => s.set(F.colName(j + 1) + (i + 1), x))); for (const k in more) s.set(k, more[k]); return s; };
const target = t => t.kind === 'cf' ? area(...t.rng.split(':')) : t.at ? area(t.at, t.to) : [];
const copies = (t, f) => { const o = target(t), [c0, r0] = o[0]; return o.map(([c, r, k]) => [k, F.copyFormula(f, c - c0, r - r0)]); };
function results(t, f, more) {
  const s = sheetOf(t, more), cs = copies(t, f);
  if (t.kind === 'cf') return cs.map(([, g]) => { const v = s.eval(g); return v === true || (typeof v === 'number' && v !== 0); });
  cs.forEach(([k, g]) => s.set(k, g)); return cs.map(([k]) => s.value(k));
}
const fmtOf = (t, k, raw) => { const p = typeof raw === 'string' && raw[0] !== '=' ? F.parseInput(raw).f : null; if (p) return p; const m = typeof raw === 'string' && raw.match(/^-?\d+\.(\d+)$/); return m ? '0.' + '0'.repeat(m[1].length) : (t.fmtc || {})[k]; };

let T = TASKS[0], tries = 0; const drafts = {};   /* what was typed stays when you change the task */
function draw(id, t, o = {}) {
  const s = o.sheet || sheetOf(t), w = Math.max(...t.g.map(r => r.length), ...target(t).map(x => x[0])), h = Math.max(t.g.length, ...target(t).map(x => x[1])), tb = $(id), tg = target(t).map(x => x[2]);
  const head = el('tr'); head.append(el('th')); for (let c = 1; c <= w; c++) head.append(el('th', '', F.colName(c)));
  tb.replaceChildren(head);
  for (let r = 1; r <= h; r++) {
    const tr = el('tr', (t.head || []).includes(r) ? 'h' : ''); tr.append(el('th', '', r));
    for (let c = 1; c <= w; c++) {
      const k = F.colName(c) + r, v = s.value(k), raw = s.raw[k], isT = tg.includes(k) && t.kind !== 'cf';
      const td = el('td', 'pk', F.show(v, isT ? t.fmt : fmtOf(t, k, raw))); td.dataset.k = k;
      if (typeof v === 'number') td.classList.add('r');
      if (isT) td.classList.add(k === t.at ? 'tg' : 'cp');
      if (t.kind === 'cf' && tg.includes(k)) td.classList.add('cp');
      if (o.hit && o.hit.includes(k)) td.classList.add('hit'); if (o.bad === k) td.classList.add('bad');
      if (raw && raw[0] === '=') td.title = raw;
      tr.append(td);
    }
    tb.append(tr);
  }
}
const tid = t => t.ch + ':' + t.t;
function list() {
  chips('chs', [1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, String(n)]), T.ch, n => start(TASKS.find(t => t.ch === n)));
  const d = store.all('xl'); chips('list', TASKS.filter(t => t.ch === T.ch).map(t => [t, t.t]), T, start, t => d[tid(t)]);
}
function start(t) {
  T = t; tries = 0; list(); $('title').textContent = t.t; rich($('ask'), t.ask); say('msg', null, ''); $('sol').hidden = true;
  $('gs').hidden = t.kind !== 'gs'; $('fbar').hidden = $('dollar').hidden = $('tip').hidden = t.kind === 'gs';
  const w = drafts[tid(t)] || []; $('f').value = w[0] || ''; $('cell').textContent = t.kind === 'cf' ? 'Rule' : t.at || ''; ['g1', 'g2', 'g3'].forEach((x, i) => $(x).value = w[i + 1] || ''); draw('grid', t);
  history.replaceState(null, '', '#ch' + t.ch);
}
const done = why => { store.set('xl', tid(T)); list(); rich($('msg'), why); $('msg').prepend(el('span', 'good', 'Correct. ')); };
const wrong = s => { tries++; if (tries >= 2) $('sol').hidden = false; rich($('msg'), s); $('msg').firstChild && $('msg').prepend(el('span', 'no', 'Not yet. ')); };
const showV = (v, t) => { const x = F.show(v, t.fmt); return v === null || x === '' ? 'nothing' : typeof v === 'string' ? `"${x}"` : x; };
function check() {
  const t = T; if (t.kind === 'gs') return goal();
  let f = $('f').value.trim(); if (!f) return wrong('Type a formula first.');
  if (f[0] !== '=') return wrong('A formula begins with =');
  const c = F.complain(f); if (c) { draw('grid', t); return wrong(c); }
  const cs = copies(t, f), mine = results(t, f), right = results(t, t.f), s = sheetOf(t);
  if (t.kind !== 'cf') cs.forEach(([k, g]) => s.set(k, g));
  const i = mine.findIndex((v, n) => !F.same(v, right[n]));
  const hit = t.kind === 'cf' ? cs.filter((x, n) => mine[n]).map(x => x[0]) : [];
  draw('grid', t, { sheet: s, hit, bad: i < 0 ? null : cs[i][0] });
  if (i >= 0) {
    const k = cs[i][0];
    if (t.kind === 'cf') return wrong(`The rule for \`${k}\` is \`${cs[i][1]}\`. The cell is ${mine[i] ? 'coloured, but it should not be' : 'not coloured, but it should be'}.`);
    const v = mine[i], e = right[i], kinds = typeof v !== typeof e && !F.isError(v) && String(v) === String(e) ? ' One is text and the other is a number.' : '';
    if (i === 0) return wrong(`\`${k}\` shows ${showV(v, t)}, but it should show ${showV(e, t)}.${kinds}${F.show(v, t.fmt) === F.show(e, t.fmt) && !kinds ? ' They look the same, but the value behind the format is different.' : ''}`);
    return wrong(`\`${cs[0][0]}\` is right, but the copy in \`${k}\` is \`${cs[i][1]}\`. It shows ${showV(v, t)}, not ${showV(e, t)}. Look at the references: which ones should have moved, and which should have stayed?`);
  }
  const m2 = results(t, f, t.change), r2 = results(t, t.f, t.change), j = m2.findIndex((v, n) => !F.same(v, r2[n]));
  if (j >= 0) {
    const ch = Object.entries(t.change).map(([k, v]) => `\`${k}\` to ${v === '' ? 'nothing' : v}`).join(' and ');
    return wrong(`It is right for this data. But if somebody changes ${ch}, \`${cs[j][0]}\` ${t.kind === 'cf' ? 'gets the wrong colour' : `shows ${showV(m2[j], t)}, not ${showV(r2[j], t)}`}. Did you type a value instead of a reference, or forget a case?`);
  }
  done('It also works with other data. ' + t.why);
}
function goal() {
  const [a, v, b] = ['g1', 'g2', 'g3'].map(x => $(x).value.trim().replace(/\$/g, '').toUpperCase()), t = T, s = sheetOf(t);
  if (!/^[A-Z]\d+$/.test(a) || !/^[A-Z]\d+$/.test(b)) return wrong('The first and the last box need a cell such as `B2`.');
  if (!s.raw[a] || s.raw[a][0] !== '=') return wrong('The set cell must contain a formula.');
  if (s.raw[b] && s.raw[b][0] === '=') return wrong('The changing cell must contain a value, not a formula.');
  if (!/^-?\d+(\.\d+)?$/.test(v)) return wrong('To value: type a plain number, not a cell, a formula or a $ sign.');
  const y = x => { s.set(b, x); return s.value(a) - Number(v); }, x0 = Number(t.g[split(b)[1] - 1]?.[split(b)[0] - 1]) || 0, y0 = y(x0), y1 = y(x0 + 1);
  if (typeof y0 !== 'number' || y0 === y1 || Number.isNaN(y0 - y1)) return wrong(`\`${a}\` does not depend on \`${b}\`, so Goal Seek finds no solution.`);
  let p = x0, q = x0 + 1, yp = y0, yq = y1; for (let i = 0; i < 60 && Math.abs(yq) > 1e-9 && yq !== yp; i++) { const n = q - yq * (q - p) / (yq - yp); p = q; yp = yq; q = n; yq = y(q); }
  q = +q.toFixed(6); s.set(b, q); draw('grid', t, { sheet: s, hit: [a, b] });
  if (a !== t.set || Number(v) !== t.val || b !== t.by) return wrong(`Goal Seek changed \`${b}\` to ${+q.toFixed(4)}. That is not what the task asks for.`);
  done(`Goal Seek changed \`${b}\` to ${+q.toFixed(4)}. ${t.why}`);
}
const keep = () => drafts[tid(T)] = ['f', 'g1', 'g2', 'g3'].map(x => $(x).value); ['f', 'g1', 'g2', 'g3'].forEach(x => $(x).addEventListener('input', keep));
$('check').onclick = check;
$('f').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } else if (e.key === 'F4') { e.preventDefault(); dollars(); } };
['g1', 'g2', 'g3'].forEach(x => $(x).onkeydown = e => { if (e.key === 'Enter') check(); });
$('hint').onclick = () => rich($('msg'), T.hint);
$('sol').onclick = () => { if (T.kind === 'gs') rich($('msg'), `Set cell \`${T.set}\`, to value ${T.val}, by changing cell \`${T.by}\`. ${T.why}`); else rich($('msg'), `One solution: \`${T.f}\`. ${T.why}`); };
$('next').onclick = () => start(TASKS[(TASKS.indexOf(T) + 1) % TASKS.length]);
/* click a cell to put its reference into the formula */
function pick(input, table) {
  let from = null;
  const put = k => { const v = input.value, a = input.selectionStart ?? v.length, b = input.selectionEnd ?? a; input.setRangeText(k, a, b, 'end'); keep(); input.focus(); };
  table.addEventListener('pointerdown', e => { const td = e.target.closest('td'); if (!td || input.value.trim()[0] !== '=') return; e.preventDefault(); from = td.dataset.k; });
  table.addEventListener('pointerup', e => { const td = document.elementFromPoint(e.clientX, e.clientY)?.closest('td'); if (!from || !td || !table.contains(td)) { from = null; return; } put(from === td.dataset.k ? from : from + ':' + td.dataset.k); from = null; });
}
/* F4: B2, $B$2, B$2, $B2, B2 */
function dollars() {
  const i = $('f'), v = i.value, p = i.selectionStart ?? v.length;
  for (const m of v.matchAll(/(\$?)([A-Za-z]{1,2})(\$?)(\d+)/g)) if (m.index <= p && p <= m.index + m[0].length) {
    const n = { '': '$$', '$$': '.$', '.$': '$.', '$.': '' }[m[1] && m[3] ? '$$' : m[3] ? '.$' : m[1] ? '$.' : ''], x = (n[0] === '$' ? '$' : '') + m[2].toUpperCase() + (n[1] === '$' ? '$' : '') + m[4];
    i.setRangeText(x, m.index, m.index + m[0].length, 'end'); keep(); i.focus(); return;
  }
  say('msg', null, 'Put the cursor in a cell reference first.'); i.focus();
}
$('dollar').onpointerdown = e => e.preventDefault(); $('dollar').onclick = dollars;
pick($('f'), $('grid'));

/* ---------- free sheet ---------- */
const Y = { g: Array.from({ length: 8 }, (_, i) => Array(6).fill('')) }, ys = new F.Sheet({ A1: 'Item', B1: 'Price', C1: 'Qty', D1: 'Cost', A2: 'Tea', B2: '1.60', C2: '3', D2: '=B2*C2', A3: 'Toast', B3: '2.20', C3: '2', D3: '=B3*C3' }); let yc = 'A1', ydirty = false;
$('yf').oninput = () => ydirty = true;
function ydraw() { draw('ygrid', Y, { sheet: ys }); $('ygrid').querySelectorAll('td').forEach(td => { td.tabIndex = -1; td.setAttribute('aria-label', td.dataset.k + ': ' + (td.textContent || 'empty')); if (td.dataset.k === yc) { td.classList.add('tg'); td.tabIndex = 0; } }); $('ycell').textContent = yc; }
const ysel = k => { ydirty = false; yc = k; ydraw(); $('yf').value = ys.raw[k] || ''; say('ymsg', null, ''); };
function yput(d) { const x = $('yf').value, c = F.complain(x); if (c) { say('ymsg', false, c); return; } ys.set(yc, x); say('ymsg', null, ''); const [a, b] = split(yc); ysel(F.colName(Math.min(6, a + (d === 'r'))) + Math.min(8, b + (d === 'd'))); }
$('yf').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); yput('d'); } };
/* keyboard: the arrows move, Enter goes to the box, and typing replaces the content */
$('ygrid').onkeydown = e => {
  const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], [c, r] = split(yc);
  if (m) { e.preventDefault(); ysel(F.colName(Math.min(6, Math.max(1, c + m[0]))) + Math.min(8, Math.max(1, r + m[1]))); $('ygrid').querySelector('td[tabindex="0"]').focus(); }
  else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); $('yf').focus(); }
  else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $('yf').value = e.key; ydirty = true; $('yf').focus(); }
};
let yfrom = null;
$('ygrid').addEventListener('pointerdown', e => { const td = e.target.closest('td'); if (!td) return; e.preventDefault(); yfrom = td.dataset.k; });
$('ygrid').addEventListener('pointerup', e => { const td = document.elementFromPoint(e.clientX, e.clientY)?.closest('#ygrid td'); if (!td || !yfrom) return; const i = $('yf'), k = td.dataset.k; if (ydirty && i.value.trim()[0] === '=' && k !== yc) { i.setRangeText(yfrom === k ? k : yfrom + ':' + k, i.selectionStart, i.selectionEnd, 'end'); } else { ysel(k); $('yf').focus(); $('yf').select(); } yfrom = null; });
$('fns').textContent = Object.keys(F.FN).sort().join('  ');
ysel('D4');
const go = () => { const n = +(location.hash.match(/^#ch(\d)$/) || [])[1]; start(TASKS.find(t => t.ch === (n || 1))); };
addEventListener('hashchange', () => { if (location.hash !== '#ch' + T.ch) go(); }); go();
