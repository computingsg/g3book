/* find the wrong line, name the kind of error, choose the correction */
let B = BUGS[0], step = 0;
const KIND = { syntax: 'Syntax error', runtime: 'Run-time error', logic: 'Logic error' };
function list() { const d = store.all('bugs'); chips('list', BUGS.map(b => [b, b.t]), B, start, b => d[b.t]); }
function start(b) {
  B = b; step = 0; list(); $('ask').textContent = b.ask; say('msg', null, 'Which line is wrong? Choose it.'); $('opts').replaceChildren();
  $('run').textContent = (b.inp.length ? 'Typed: ' + b.inp.join(', ') + '\n' : '') + 'It should print:\n' + b.want + '\n\nThis happens:\n' + b.got;
  $('code').replaceChildren(...b.code.map((x, i) => { const e = el('button', 'ln'); e.append(el('span', 'nr', i + 1), el('code', '', x || ' ')); e.disabled = !x; e.onclick = () => { if (step) return; const also = (b.also || {})[i + 1]; if (also) return rich($('msg'), `You can repair the program here, too, with \`${also}\`. But the value goes wrong in an earlier line. Correct it there, and every later line can use it. Which line is that?`); if (i + 1 !== b.line) { say('msg', false, 'This line is fine. Follow the values, line by line.'); return; } e.classList.add('found'); step = 1; kind(); }; return e; }));
}
function opts(a, pick) { $('opts').replaceChildren(...a.map(([k, x, c]) => { const b = el('button', c || '', x); b.onclick = () => pick(k, b); return b; })); $('opts').firstChild.focus({ preventScroll: true }); }
function kind() {
  say('msg', true, `Yes, line ${B.line}. What kind of error is it?`);
  opts(Object.entries(KIND), k => { if (k !== B.kind) return say('msg', false, { syntax: 'A syntax error stops the program before it begins. Look at what happens here.', runtime: 'A run-time error stops the program with a message while it runs. Look at what happens here.', logic: 'A logic error gives no error message, but the result is wrong. Look at what happens here.' }[k]); step = 2; fix(); });
}
function fix() {
  say('msg', true, `${KIND[B.kind]}. Which line repairs the program?`);
  opts(shuffle([B.right, ...B.wrong]).map(x => [x, x, 'code opt']), x => { if (x !== B.right) return say('msg', false, 'Not yet. Imagine the program with this line, and follow the values.'); store.set('bugs', B.t); list(); $('code').children[B.line - 1].querySelector('code').textContent = x; $('opts').replaceChildren(); $('msg').replaceChildren(el('span', 'good', 'Repaired. '), document.createTextNode(B.why)); $('next').focus({ preventScroll: true }); });
}
$('next').onclick = () => start(BUGS[(BUGS.indexOf(B) + 1) % BUGS.length]);
start(B);
