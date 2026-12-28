/* 1. copy a formula with and without $ ; 2. how a lookup searches */
const F = Formula;
const REFS = ['B2', '$B2', 'B$2', '$B$2'];
let ref = 'B2', at = [4, 4];
function refs() {
  chips('rtype', REFS.map(r => [r, r]), ref, r => { ref = r; refs(); });
  const g = F.copyFormula('=' + ref, at[0] - 4, at[1] - 4), tb = $('rgrid'), hit = g.slice(1).replace(/\$/g, '');
  const h = el('tr'); h.append(el('th'), ...'ABCDEFG'.split('').map(c => el('th', '', c))); tb.replaceChildren(h);
  for (let r = 1; r <= 7; r++) { const tr = el('tr'); tr.append(el('th', '', r)); for (let c = 1; c <= 7; c++) { const k = F.colName(c) + r, here = c === at[0] && r === at[1], from = c === 4 && r === 4; const td = el('td', '', here ? g : from ? '=' + ref : ''); if (from) td.classList.add('cp'); if (here) td.classList.add('tg'); if (k === hit) td.classList.add('hit'); tr.append(td); } tb.append(tr); }
  const dc = at[0] - 4, dr = at[1] - 4, mv = [dr && `${Math.abs(dr)} ${Math.abs(dr) > 1 ? 'rows' : 'row'} ${dr > 0 ? 'down' : 'up'}`, dc && `${Math.abs(dc)} ${Math.abs(dc) > 1 ? 'columns' : 'column'} to the ${dc > 0 ? 'right' : 'left'}`].filter(Boolean).join(' and ');
  rich($('rmsg'), /REF/.test(g) ? 'The reference would leave the sheet, so Excel shows `#REF!`.' : mv ? `Copied ${mv}: \`=${ref}\` becomes \`${g}\`. ${{ B2: 'Both parts move.', $B2: 'The column stays, the row moves.', B$2: 'The row stays, the column moves.', $B$2: 'Nothing moves.' }[ref]}` : 'The formula is in D4. Copy it with the arrows.');
}
[['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]].forEach(([k, a, b]) => $(k).onclick = () => { at = [Math.min(7, Math.max(1, at[0] + a)), Math.min(7, Math.max(1, at[1] + b))]; refs(); });
$('home').onclick = () => { at = [4, 4]; refs(); };
/* quiz about references */
let q = null;
function quiz() {
  const a = REFS[rnd(4)].replace('B', 'ABCD'[rnd(4)]).replace('2', 2 + rnd(5)), dc = rnd(4), dr = dc ? rnd(4) : 1 + rnd(3), from = [5, 8], f = '=' + a, r = F.copyFormula(f, dc, dr);
  q = { r, f }; const w = new Set([r]); for (const x of shuffle([F.copyFormula(f.replace(/\$/g, ''), dc, dr), f, F.copyFormula(f, dr, dc), F.copyFormula(f, dc, 0), F.copyFormula(f, 0, dr), F.copyFormula(f, dc + 1, dr), F.copyFormula(f, dc, dr + 1), F.copyFormula('=' + f.slice(1).replace(/\$/g, ''), dc + 1, dr + 1)])) if (w.size < 4) w.add(x);
  rich($('qask'), `\`${F.colName(from[0])}${from[1]}\` contains \`${f}\`. You copy it to \`${F.colName(from[0] + dc)}${from[1] + dr}\`. What is the formula there?`); say('qmsg', null, '');
  $('qopt').replaceChildren(...shuffle([...w]).map(x => { const b = el('button', 'code', x); b.onclick = () => { say('qmsg', x === r, x === r ? 'Correct.' : 'Not yet. Count the columns and the rows, and see which part has a $.'); }; return b; }));
}
$('qnext').onclick = quiz;

/* ---------- lookups ---------- */
const TAB = { sorted: [[0, 'Bronze'], [100, 'Silver'], [250, 'Gold'], [500, 'Platinum'], [1000, 'Diamond']], mixed: [[250, 'Gold'], [0, 'Bronze'], [1000, 'Diamond'], [100, 'Silver'], [500, 'Platinum']] };
let L = { x: 260, exact: true, tab: 'sorted', n: -1 };
function steps() {
  const t = TAB[L.tab], o = [];
  if (L.exact) { for (let i = 0; i < t.length; i++) { const y = t[i][0] === L.x; o.push([i, `${t[i][0]} ${y ? 'equals' : 'is not'} ${L.x}.` + (y ? ` Found: "${t[i][1]}".` : ''), y ? t[i][1] : null]); if (y) return o; } o.push([-1, 'The table has ended, and nothing was equal. Excel shows #N/A.', '#N/A']); return o; }
  let best = -1; for (let i = 0; i < t.length; i++) { if (t[i][0] <= L.x) { best = i; o.push([i, `${t[i][0]} is not larger than ${L.x}. This row is the best so far.`, null]); } else { o.push([i, `${t[i][0]} is larger than ${L.x}. Stop, and go back to the best row.`, null]); break; } }
  o.push([best, best < 0 ? 'Even the first limit is too large. Excel shows #N/A.' : `The answer is "${t[best][1]}".` + (L.tab === 'mixed' ? ' But the table is not sorted, so do not trust it.' : ''), best < 0 ? '#N/A' : t[best][1]]); return o;
}
function look() {
  const none = L.x === null; $('lstep').disabled = $('lagain').disabled = none;
  chips('lmode', [[true, 'FALSE: exact match'], [false, 'TRUE: approximate match']], L.exact, v => { L.exact = v; L.n = -1; look(); });
  chips('ltab', [['sorted', 'Sorted table'], ['mixed', 'Not sorted']], L.tab, v => { L.tab = v; L.n = -1; look(); });
  const s = none ? [] : steps(), now = L.n >= 0 ? s[L.n] : null, tb = $('lgrid'); const h = el('tr', 'h'); h.append(el('th', '', 1), el('td', '', 'Points from'), el('td', '', 'Level')); const c = el('tr'); c.append(el('th'), el('th', '', 'A'), el('th', '', 'B')); tb.replaceChildren(c, h);
  TAB[L.tab].forEach(([a, b], i) => { const tr = el('tr'), x = el('td', 'r', a), y = el('td', '', b); if (now && now[0] === i) { x.classList.add('hit'); if (now[2]) y.classList.add('hit'); } tr.append(el('th', '', i + 2), x, y); tb.append(tr); });
  if (none) { $('lform').textContent = 'Type a number of points first.'; say('lmsg', null, ''); return; }
  $('lform').textContent = `=VLOOKUP(${L.x},A2:B6,2,${L.exact ? 'FALSE' : 'TRUE'})`; say('lmsg', null, now ? now[1] : 'Press Next step to follow the search.'); $('lstep').disabled = L.n >= s.length - 1;
}
$('lstep').onclick = () => { L.n++; look(); }; $('lagain').onclick = () => { L.n = -1; look(); };
$('lx').oninput = () => { const v = Number($('lx').value); L.x = $('lx').value !== '' && Number.isFinite(v) ? v : null; L.n = -1; look(); };
refs(); quiz(); look();
