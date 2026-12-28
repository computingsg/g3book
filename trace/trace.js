/* trace tables: the correct rows come from data.js, which Python made */
let T = TRACE[0], V = 0, tries = 0, shown = false;
const eq = (a, b) => { a = a.trim(); b = String(b); return a !== '' && (a.toLowerCase() === b.toLowerCase() ? a === b || !/[a-z]/i.test(b) : !Number.isNaN(+a) && !Number.isNaN(+b) && +a === +b) || a === b; };
function start(t, v = 0) {
  T = t; V = v; tries = 0; shown = false; const x = t.v[v], d = store.all('trace');
  chips('list', TRACE.map(t => [t, t.t]), T, t => start(t), t => d[t.t]); $('code').textContent = x.code; $('note').textContent = t.note; say('msg', null, ''); $('sol').hidden = true;
  const h = el('tr'); h.append(...t.cols.map(c => { const e = el('th'); e.append(el('code', '', c)); return e; })); $('tab').replaceChildren(h, ...x.rows.map((r, i) => { const tr = el('tr'); tr.append(...r.map((_, j) => { const td = el('td'), n = el('input'); n.setAttribute('aria-label', `${t.cols[j]}, row ${i + 1}`); n.autocomplete = 'off'; n.autocapitalize = 'off'; n.dataset.p = i + ',' + j; n.oninput = () => clean(n); td.append(n); return td; })); return tr; }));
  $('out').value = '';
}
const clean = n => { n.style.borderColor = ''; n.removeAttribute('aria-invalid'); };
const inputs = () => [...$('tab').querySelectorAll('input')];
$('check').onclick = () => {
  const x = T.v[V]; let bad = null, n = 0;
  inputs().forEach(i => { const [r, c] = i.dataset.p.split(',').map(Number), ok = eq(i.value, x.rows[r][c]); i.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; if (ok) i.removeAttribute('aria-invalid'); else i.setAttribute('aria-invalid', 'true'); if (!ok) { n++; bad = bad || [r, c, i.value]; } });
  const o = eq($('out').value.replace(/\s+/g, ' '), x.out);
  if (bad) { tries++; if (tries > 1) $('sol').hidden = false; return rich($('msg'), `${n} ${n > 1 ? 'cells are' : 'cell is'} not right yet. Begin with \`${T.cols[bad[1]]}\` in row ${bad[0] + 1}. One mistake changes everything after it.`); }
  if (!o) { tries++; if (tries > 1) $('sol').hidden = false; return say('msg', false, 'The table is right. Now look at the output again: what does print show at the end?'); }
  if (shown) return say('msg', null, 'This is the solution that you looked at, so it gets no tick. Now try the same program with other values.');
  store.set('trace', T.t); const d = store.all('trace'); chips('list', TRACE.map(t => [t, t.t]), T, t => start(t), t => d[t.t]); say('msg', true, 'Correct, the table and the output.');
};
$('sol').onclick = () => { const x = T.v[V]; inputs().forEach(i => { const [r, c] = i.dataset.p.split(',').map(Number); i.value = x.rows[r][c]; clean(i); }); shown = true; $('out').value = x.out; say('msg', null, 'This is the solution. Try the same program with other values.'); };
$('other').onclick = () => start(T, (V + 1) % T.v.length);
start(T);
