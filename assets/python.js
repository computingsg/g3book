/* Python for the page: py.run(job) gives a promise. After 5 seconds the program is stopped and Python starts again. */
const PYBASE = new URL('./py/', document.currentScript.src).href;
const py = {
  w: null, n: 0, open: {}, state: 'off', onstate() {},
  start() {
    if (this.w) return;
    this.set('loading'); this.w = new Worker(PYBASE + 'worker.js', { type: 'module' });
    this.w.onmessage = e => {
      const { id, result, start, error } = e.data;
      if (id === 0) return this.set('ready'); if (id === -1) return this.set('failed');
      const j = this.open[id]; if (!j) return;
      if (start) j.timer = setTimeout(() => { this.w.terminate(); this.w = null; delete this.open[id]; j.ok({ state: 'slow', screen: '', printed: '', calls: [], files: {}, error: '' }); this.start(); }, 5000);
      else { clearTimeout(j.timer); delete this.open[id]; j.ok(result); }
    };
    this.w.onerror = () => this.set('failed');
  },
  set(s) { this.state = s; this.onstate(s); },
  run(job) { this.start(); return new Promise(ok => { const id = ++this.n; this.open[id] = { ok }; this.w.postMessage({ id, job: { inputs: [], files: {}, calls: [], seed: 1, ...job } }); }); },
};
const HELP = [
  [/IndentationError|TabError/, 'Check the spaces at the beginning of the line. Lines after a colon move 4 spaces to the right.'],
  [/never closed/, 'A bracket is open and never closed.'], [/unterminated string/, 'A quotation mark is missing.'], [/expected ':'/, 'A colon is missing at the end of the line.'],
  [/invalid syntax. Maybe you meant '=='/, 'A comparison needs two equal signs.'], [/SyntaxError/, 'Python cannot read this line. Look at the line before it, too.'],
  [/NameError/, 'Python does not know this name. Check the spelling and the capital letters, and quotation marks for text.'],
  [/can only concatenate str|unsupported operand/, 'Text and numbers are mixed. Do you need int(), float() or str()?'], [/TypeError/, 'A value has the wrong type, or a function gets the wrong number of arguments.'],
  [/invalid literal|could not convert/, 'This text cannot become a number.'], [/IndexError/, 'The position does not exist. The last position is the length minus 1.'], [/KeyError/, 'This key is not in the dictionary. Test it with in first.'],
  [/ZeroDivisionError/, 'The program divides by 0. Can the list be empty?'], [/FileNotFoundError/, 'There is no file with this name. Check the spelling.'], [/AttributeError/, 'This type of value does not have that method.'],
];
const helpFor = e => (HELP.find(([r]) => r.test(e)) || [0, ''])[1];
/* what the user saw: typed values are yellow */
function screen(node, r) {
  node.replaceChildren(...r.screen.split(/(\x01[^\x02]*\x02)/).map(p => p[0] === '\x01' ? el('u', '', p.slice(1, -1)) : document.createTextNode(p)));
  if (r.state === 'error') node.append(el('span', 'er', (r.screen && !r.screen.endsWith('\n') ? '\n' : '') + r.error + (r.line ? `  (line ${r.line})` : '')));
  if (r.state === 'slow') node.append(el('span', 'er', 'Stopped after 5 seconds. Does the loop ever end?'));
  if (r.state === 'long') node.append(el('span', 'er', '\nStopped: too much output. Does the loop ever end?'));
}
/* Tab moves the code; Enter keeps the indentation; Esc and then Tab leaves the box */
function editor(t) {
  let esc = false;
  t.addEventListener('keydown', e => {
    if (e.key === 'Escape') { esc = true; return; }
    const a = t.selectionStart, b = t.selectionEnd, v = t.value, ls = v.lastIndexOf('\n', a - 1) + 1;
    if (e.key === 'Tab' && !esc) {
      e.preventDefault();
      if (a !== b || e.shiftKey) { const end = v.indexOf('\n', Math.max(a, b - 1)), q = end < 0 ? v.length : end, x = v.slice(ls, q).split('\n').map(l => e.shiftKey ? l.replace(/^ {1,4}/, '') : l && '    ' + l).join('\n'); t.setRangeText(x, ls, q, 'preserve'); if (a !== b) t.setSelectionRange(ls, ls + x.length); }
      else t.setRangeText(' '.repeat(4 - (a - ls) % 4), a, b, 'end');
      t.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); const l = v.slice(ls, a), pad = l.match(/^ */)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : ''); t.setRangeText('\n' + pad, a, b, 'end'); t.blur(); t.focus(); t.dispatchEvent(new Event('input'));
    } else if (e.key === 'Backspace' && a === b && a > ls && /^ +$/.test(v.slice(ls, a)) && (a - ls) % 4 === 0) { e.preventDefault(); t.setRangeText('', a - 4, a, 'end'); t.dispatchEvent(new Event('input')); }
    esc = false;
  });
}
