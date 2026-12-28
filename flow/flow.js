/* flowcharts: data.js holds every path and every output, made by running them in Python */
let F = FLOW[0], step = 0, run2 = 1, order = [], done = {};
const box = id => $('chart').querySelector(`[data-b="${id}"]`);
const list = xs => xs.length === 1 ? `the input ${xs[0]}` : `the inputs ${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;

function start(f) {
  F = f; done = {}; run2 = 1; const d = store.all('flow');
  chips('list', FLOW.map(x => [x, x.t]), F, start, x => d[x.t]);
  $('chart').innerHTML = F.svg;
  const pic = $('chart').firstChild, w = +pic.getAttribute('width');   // readable on a phone, too: scroll before the text gets small
  pic.style.cssText = `width:${w * 1.15}px;max-width:100%;min-width:${w * 0.9}px`;
  $('chart').querySelectorAll('.bx').forEach(b => { b.onclick = () => press(b.dataset.b); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(b.dataset.b); } }; });
  begin(); second();
  order = shuffle([F.right, ...F.wrong]);
  $('progs').replaceChildren(...order.map((p, i) => { const b = el('button', 'prog'); b.type = 'button'; b.append(el('b', '', `Program ${'ABC'[i]}`), el('pre', '', p)); b.onclick = () => choose(b, p, i); return b; }));
  say('msg3', null, '');
}

/* part 1: press the boxes in the order in which they run */
function begin() {
  step = 0; $('ask').textContent = `Use ${list(F.runs[0].in)}. Press the boxes in the order in which they run. The first one is START.`;
  $('show').disabled = false; mark(null); state(); say('msg', null, 'Press START.');
}
function mark(id) { $('chart').querySelectorAll('.bx').forEach(b => b.classList.remove('now', 'bad')); if (id) box(id).classList.add('now'); }
function state() {
  const s = step ? F.runs[0].path[step - 1] : [null, {}, '', ''], names = Object.keys(F.runs[0].path.at(-1)[1]);
  $('vars').tBodies[0].replaceChildren(...names.map(n => { const r = el('tr'); r.append(el('td', '', n), el('td', '', n in s[1] ? String(s[1][n]) : '')); return r; }));
  $('scr').textContent = s[3];
}
function press(id, shown = false) {
  const path = F.runs[0].path; if (step === path.length) return;
  if (id !== path[step][0]) {
    mark(step ? path[step - 1][0] : null); box(id).classList.add('bad');
    if (!step) return say('msg', false, 'Every flowchart begins at START.');
    const [last, vars] = path[step - 1], [kind, text] = F.text[last];
    if (kind !== 'D') return say('msg', false, 'Not this one. Follow the arrow that leaves the yellow box.');
    const known = Object.entries(vars).filter(([n]) => new RegExp(`\\b${n}\\b`).test(text)).map(([n, v]) => `${n} is ${v}`).join(' and ');
    return say('msg', false, `Not this one. Now ${known}. Is the condition true?`);
  }
  step++; mark(id); state();
  if (step < path.length) return say('msg', shown ? null : true, F.text[id][0] === 'D' ? 'Yes or No? Press the box that comes next.' : 'Right. What comes next?');
  $('show').disabled = true; say('msg', true, 'You are at the end. Now try part 2 without the table.'); 
}
$('show').onclick = () => { const p = F.runs[0].path; if (step < p.length) press(p[step][0], true); };
$('again').onclick = begin;

/* part 2: only the output */
function second() { $('ask2').textContent = `Now use ${list(F.runs[run2].in)}. What is on the screen at the end? Write each output on its own line.`; $('out').value = ''; say('msg2', null, ''); }
$('other').onclick = () => { run2 = run2 === 1 ? 2 : 1; second(); };
$('check').onclick = () => {
  const lines = s => s.trim().split(/\n+/).map(x => x.trim().replace(/^"(.*)"$/, '$1')), a = lines($('out').value), w = lines(F.runs[run2].out);
  if (a.join('\n') === '') return say('msg2', null, 'Write the output first.');
  if (a.join('\n') === w.join('\n')) { done.out = true; say('msg2', true, 'Correct.'); return finish(); }
  if (a.join(' ').replace(/[,\s]+/g, ' ') === w.join(' ')) return say('msg2', false, 'The values are right. Write each output on its own line.');
  if (a.join('\n').toLowerCase() === w.join('\n').toLowerCase()) return say('msg2', false, 'Almost. Look at capital and small letters.');
  say('msg2', false, 'Not yet. Write a small table with one column for each variable, and follow the arrows again.');
};

/* part 3: the program that always gives the same output */
function choose(b, p, i) {
  $('progs').querySelectorAll('.prog').forEach(x => x.classList.remove('wrong'));
  if (p === F.right) { b.classList.add('right'); done.prog = true; rich($('msg3'), `Yes, program ${'ABC'[i]}. ${F.why}`); return finish(); }
  b.classList.add('wrong'); say('msg3', false, `Program ${'ABC'[i]} gives another output for some inputs. Follow it with ${list(F.runs.find(r => r.other[F.wrong.indexOf(p)] !== r.out).in)}.`);
}
function finish() { if (done.out && done.prog) { store.set('flow', F.t); const d = store.all('flow'); chips('list', FLOW.map(x => [x, x.t]), F, start, x => d[x.t]); } }
$('next').onclick = () => { start(FLOW[(FLOW.indexOf(F) + 1) % FLOW.length]); $('list').scrollIntoView({ block: 'start' }); $('list').querySelector('[aria-current=true]')?.focus({ preventScroll: true }); };
start(F);
