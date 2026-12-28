/* Python Lab: run the program with typed input, or check it with hidden tests */
let T = TASKS[0], tries = 0, typed = [], seed = 1, busy = false;
const tid = t => t.ch + ':' + t.t, code = $('code'), con = $('con');
const lines = s => s.split('\n').map(x => x.trim().replace(/\s+/g, ' ')).filter((x, i, a) => x || i < a.length - 1).join('\n').replace(/\n+$/, '');
py.onstate = s => { $('load').textContent = { loading: 'Python is loading (about 13 MB the first time) ...', ready: 'Python is ready.', failed: 'Python could not load. Check the connection, or use another browser.' }[s] || ''; };
/* a task can come with a flowchart */
function picture(t) { const p = $('pic'); p.hidden = !t.pic; p.replaceChildren(); if (!t.pic) return; const i = el('img'); i.src = t.pic; i.alt = t.alt; i.style.cssText = 'max-width:100%;background:#fff;border-radius:6px;padding:8px;box-sizing:border-box'; p.append(i); }
function list() {
  chips('chs', [...new Set(TASKS.map(t => t.ch))].map(n => [n, String(n)]), T.ch, n => start(TASKS.find(t => t.ch === n)));
  const d = store.all('py'); chips('list', TASKS.filter(t => t.ch === T.ch).map(t => [t, t.t]), T, start, t => d[tid(t)]);
}
const drafts = {};
function example(t) {
  const x = t.tests[0]; if (x.call) return `>>> ${x.call}\n${x.is}`;
  return (x.in ? 'Typed: ' + x.in.join(', ') + '\n' : '') + (x.made ? Object.entries(x.made).map(([f, s]) => `File ${f}:\n${s}`).join('') : 'Printed:\n' + x.out);
}
function start(t) {
  T = t; tries = 0; list(); $('title').textContent = t.t; rich($('ask'), t.ask); picture(t); $('ex').textContent = example(t); code.value = drafts[tid(t)] ?? t.start; con.replaceChildren(); say('msg', null, ''); $('sol').hidden = true; $('inrow').hidden = true;
  $('files').hidden = !t.files; if (t.files) $('files').textContent = Object.entries(t.files).map(([f, s]) => `File ${f}:\n${s}`).join('\n');
  history.replaceState(null, '', '#ch' + t.ch);
}
code.oninput = () => drafts[tid(T)] = code.value;
async function run() {
  if (busy) return; busy = true; const r = await py.run({ code: code.value, inputs: typed, files: T.files || {}, seed }); busy = false;
  screen(con, r); $('inrow').hidden = r.state !== 'input'; if (r.state === 'input') { $('in').value = ''; $('in').focus({ preventScroll: true }); }
  const made = Object.entries(r.files).filter(([f, s]) => (T.files || {})[f] !== s); made.forEach(([f, s]) => con.append(`\n[File ${f}]\n${s}`));
  if (r.state === 'error') say('msg', null, helpFor(r.error)); else if (r.state === 'ok' && !r.screen && !made.length) say('msg', null, /def /.test(code.value) ? 'Nothing was printed. A function only runs when it is called. Add a line such as print(' + (T.tests[0].call || 'my_function()') + ').' : 'Nothing was printed.'); else say('msg', null, '');
}
$('run').onclick = () => { typed = []; seed = rnd(1e6); run(); };
const send = () => { typed.push($('in').value); run(); };
$('send').onclick = send; $('in').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
code.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('run').click(); } });
const no = s => { tries++; if (tries >= 2) $('sol').hidden = false; rich($('msg'), s); $('msg').prepend(el('span', 'no', 'Not yet. ')); };
/* one test: null if it passes, or a sentence about what went wrong */
async function test(t, src, x) {
  const files = x.alt ? t.alt : t.files || {}, r = await py.run({ code: src, inputs: x.call ? ['1', '1', '1'] : x.in || [], files, calls: x.call ? [x.call] : [] });
  const when = x.call ? `The call \`${x.call}\`` : x.in ? `With the input ${x.in.map(v => '`' + v + '`').join(', ')}, your program` : x.alt ? 'With another file, your program' : 'Your program';
  if (r.state !== 'ok') screen(con, r);
  if (r.state === 'error') return `${when} stops with \`${r.error}\`${r.line ? ` in line ${r.line}` : ''}. ${helpFor(r.error)}`;
  if (r.state === 'slow' || r.state === 'long') return `${when} does not end. Does something in the loop change its condition?`;
  if (r.state === 'input') return x.call ? 'Remove the input from your program. The function gets its values as arguments.' : `${when} asks for one more value than it should.`;
  if (x.call) { const [v, p] = r.calls[0]; if (v === x.is || (!Number.isNaN(+v) && !Number.isNaN(+x.is) && +v === +x.is && v !== 'True' && x.is !== 'True')) return null; return v === 'None' ? `${when} returns nothing.${p ? ' It prints a value. Use `return` instead.' : ' Is there a `return` for this case?'}` : `${when} returns \`${v}\`, but it should return \`${x.is}\`.`; }
  if (r.left) return `${when} ends too early. It does not read all the values.`;
  if (x.made) { for (const [f, s] of Object.entries(x.made)) { if (!(f in r.files)) return `${when} does not write the file \`${f}\`.`; if (r.files[f].trimEnd() !== s.trimEnd()) return `${when} writes the wrong text into \`${f}\`: \`${JSON.stringify(r.files[f])}\`. It should be \`${JSON.stringify(s)}\`.`; } return null; }
  if (lines(r.printed) === lines(x.out)) return null;
  const same = lines(r.printed).toLowerCase().replace(/[^a-z0-9.\-]/g, '') === lines(x.out).toLowerCase().replace(/[^a-z0-9.\-]/g, '');
  return `${when} prints \`${r.printed.trimEnd().replace(/\n/g, ' ⏎ ') || '(nothing)'}\`, but it should print \`${x.out.replace(/\n/g, ' ⏎ ')}\`.${same ? ' The value is right. Copy the spelling, the spaces and the capital letters of the example.' : ''}`;
}
/* a task can ask for your own loop, or for one function that uses the other */
const plain = s => s.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#.*/g, (m, a) => a ? '""' : '');
function rules(t, src) {
  const s = plain(src), b = (t.ban || []).find(w => new RegExp('\\b' + w + '\\s*\\(').test(s));
  if (b) return `This task asks for your own loop, so do not use \`${b}\`.`;
  if (t.twice && (s.match(new RegExp('\\b' + t.twice + '\\s*\\(', 'g')) || []).length < 2) return `Define \`${t.twice}\`, and call it in the other function.`;
  return null;
}
async function check() {
  if (busy) return; if (!code.value.trim()) return no('Write a program first.');
  const broken = rules(T, code.value); if (broken) return no(broken);
  busy = true; $('check').disabled = true; $('inrow').hidden = true; con.replaceChildren(); say('msg', null, py.state === 'ready' ? 'Testing ...' : 'Python is loading. The tests begin in a moment.');
  const t = T, src = code.value; let bad = null; for (const x of t.tests) { bad = await test(t, src, x); if (bad) break; }
  busy = false; $('check').disabled = false; if (t !== T) return;
  if (bad) return no(bad);
  store.set('py', tid(t)); list(); rich($('msg'), `All ${t.tests.length} tests pass. ${t.why}`); $('msg').prepend(el('span', 'good', 'Correct. '));
}
$('check').onclick = check;
$('hint').onclick = () => rich($('msg'), T.hint);
$('sol').onclick = () => { con.replaceChildren(document.createTextNode('# One solution\n' + T.sol)); };
$('again').onclick = () => { delete drafts[tid(T)]; start(T); };
$('next').onclick = () => start(TASKS[(TASKS.indexOf(T) + 1) % TASKS.length]);
editor(code);
const go = () => { const n = +(location.hash.match(/^#ch(\d+)$/) || [])[1]; start(TASKS.find(t => t.ch === n) || TASKS[0]); };
addEventListener('hashchange', () => { if (location.hash !== '#ch' + T.ch) go(); }); go(); py.start();
