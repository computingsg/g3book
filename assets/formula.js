/* A small spreadsheet engine: the 42 Excel functions of the G3 Computing syllabus, operators, ranges, $ references.
   Dates are serial numbers, as in Excel. Works in the browser (window.Formula) and in Node (module.exports). */
(function (root) {
'use strict';
class XlError { constructor(c) { this.code = c; } toString() { return this.code; } }
const E = c => new XlError(c), isE = v => v instanceof XlError;
const NA = E('#N/A'), VAL = E('#VALUE!'), REF = E('#REF!'), DIV = E('#DIV/0!'), NUM = E('#NUM!'), NAME = E('#NAME?');
const colNo = s => [...s.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
const colName = n => { let s = ''; while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const serial = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 25569;
const dateText = n => { const d = new Date((Math.floor(n) - 25569) * 864e5); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const now = () => { const d = new Date(); return serial(d.getFullYear(), d.getMonth() + 1, d.getDate()) + (d.getHours() * 60 + d.getMinutes()) / 1440; };

/* what a person types into a cell, as a value */
function parseInput(s) {
  if (s === null || s === undefined) return { v: null };
  if (typeof s !== 'string') return { v: s };
  const t = s.trim(); if (t === '') return { v: null };
  if (t[0] === "'") return { v: t.slice(1) };
  if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { v: Number(t) };
  if (/^[-+]?(\d+\.?\d*|\.\d+)%$/.test(t)) return { v: Number((parseFloat(t) / 100).toPrecision(12)), f: '%' };
  const m = t.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
  if (m) { const k = MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); if (k >= 0) return { v: serial(+m[3], k + 1, +m[1]), f: 'date' }; }
  if (/^true$/i.test(t)) return { v: true }; if (/^false$/i.test(t)) return { v: false };
  return { v: s };
}

/* ---------- reading a formula ---------- */
const TOK = /\s*(?:("(?:[^"]|"")*")|((?:'[^']+'|[A-Za-z_][\w]*)!)?(\$?[A-Za-z]{1,3}\$?\d+)(?![\w(.])|(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-z_][\w.]*)|(<=|>=|<>|[-+*/^&=<>%(),:]))/y;
class FormulaError extends Error {}
function tokens(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    if (/^\s*$/.test(src.slice(i))) break;
    TOK.lastIndex = i; const m = TOK.exec(src);
    if (!m) {
      const c = src.slice(i).trim()[0];
      if (c === '“' || c === '”') throw new FormulaError('Use straight quotation marks: "');
      if (c === '"') throw new FormulaError('A quotation mark is missing.');
      if (c === ';') throw new FormulaError('Separate the arguments with commas.');
      throw new FormulaError(`Excel does not understand ${c} here.`);
    }
    if (m[1]) out.push({ t: 's', v: m[1].slice(1, -1).replace(/""/g, '"') });
    else if (m[3]) out.push({ t: 'r', v: m[3].toUpperCase(), sh: m[2] ? m[2].slice(0, -1).replace(/'/g, '') : null });
    else if (m[4]) out.push({ t: 'n', v: Number(m[4]) });
    else if (m[5]) out.push({ t: 'w', v: m[5].toUpperCase() });
    else out.push({ t: 'o', v: m[6] });
    i = TOK.lastIndex;
  }
  return out;
}
function parse(src) {
  const T = tokens(src); let p = 0;
  const is = (...v) => T[p] && T[p].t === 'o' && v.includes(T[p].v);
  const need = v => { if (!is(v)) throw new FormulaError(v === ')' ? 'A closing bracket is missing, or a comma.' : `${v} is missing.`); p++; };
  const bin = (next, ...ops) => () => { let a = next(); while (is(...ops)) { const o = T[p++].v; a = { k: 'bin', o, a, b: next() }; } return a; };
  const cell = r => { const m = r.v.match(/^(\$?)([A-Z]+)(\$?)(\d+)$/); return { c: colNo(m[2]), r: +m[4], sh: r.sh }; };
  const atom = () => {
    const t = T[p];
    if (!t) throw new FormulaError('The formula stops too early.');
    if (t.t === 'n') { p++; return { k: 'n', v: t.v }; }
    if (t.t === 's') { p++; return { k: 's', v: t.v }; }
    if (t.t === 'r') {
      p++; const a = cell(t);
      if (is(':')) { p++; if (!T[p] || T[p].t !== 'r') throw new FormulaError('A range needs a cell on both sides of the colon.'); const b = cell(T[p++]); return { k: 'rng', sh: a.sh, c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) }; }
      return { k: 'ref', sh: a.sh, c1: a.c, c2: a.c, r1: a.r, r2: a.r };
    }
    if (t.t === 'w') {
      p++; const n = t.v.replace(/^_XLFN\./, '');
      if (is('(')) {
        p++; const a = [];
        if (is(')')) { p++; return { k: 'fn', n, a }; }
        for (;;) { a.push(is(',') || is(')') ? { k: 'blank' } : cmp()); if (is(',')) { p++; continue; } need(')'); break; }
        return { k: 'fn', n, a };
      }
      if (n === 'TRUE' || n === 'FALSE') return { k: 'b', v: n === 'TRUE' };
      return { k: 'name', n };
    }
    if (is('(')) { p++; const a = cmp(); need(')'); return a; }
    throw new FormulaError(`Something is missing before ${t.v}`);
  };
  const pct = () => { let a = atom(); while (is('%')) { p++; a = { k: 'pct', a }; } return a; };
  const neg = () => { if (is('-', '+')) { const o = T[p++].v; const a = neg(); return o === '-' ? { k: 'neg', a } : a; } return pct(); };
  const pow = bin(neg, '^'), mul = bin(pow, '*', '/'), add = bin(mul, '+', '-'), cat = bin(add, '&'), cmp = bin(cat, '=', '<', '>', '<=', '>=', '<>');
  const a = cmp();
  if (p < T.length) throw new FormulaError(is(')') ? 'There is one closing bracket too many.' : 'A comma, an operator or & is missing.');
  return a;
}

/* ---------- values ---------- */
const num = v => { if (isE(v)) return v; if (v === null) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; const q = parseInput(v).v; return typeof q === 'number' ? q : VAL; };
const text = v => isE(v) ? v : v === null ? '' : typeof v === 'boolean' ? String(v).toUpperCase() : typeof v === 'number' ? String(+v.toPrecision(15)) : v;
const bool = v => isE(v) ? v : v === null ? false : typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 : /^true$/i.test(v) ? true : /^false$/i.test(v) ? false : VAL;
const rank = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function compare(a, b) {
  if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
  if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  if (typeof a === 'string') { a = a.toLowerCase(); b = b.toLowerCase(); }
  if (typeof a === 'number') { a = +a.toPrecision(15); b = +b.toPrecision(15); }
  return a < b ? -1 : a > b ? 1 : 0;
}
/* ? is one character, * any number, and ~ makes the next sign an ordinary one; SEARCH looks anywhere in the text */
const wild = (p, whole = true) => new RegExp((whole ? '^' : '') + p.replace(/~([*?~])|([*?])|([.+^${}()|[\]\\])/g, (m, a, b, c) => a ? '\\' + a : b ? (b === '*' ? '[\\s\\S]*' : '[\\s\\S]') : '\\' + c) + (whole ? '$' : ''), 'i');
function criterion(c) {
  if (isE(c)) return () => false;
  if (typeof c !== 'string') return v => v !== null && rank(v) === rank(c === null ? 0 : c) && compare(v, c === null ? 0 : c) === 0;
  const m = c.match(/^(<=|>=|<>|=|<|>)?([\s\S]*)$/), op = m[1] || '=', q = parseInput(m[2]).v;
  if (op === '=' || op === '<>') {
    let same;
    if (m[2] === '') same = v => v === null || (!m[1] && v === '');
    else if (typeof q === 'number') same = v => typeof v === 'number' ? v === q : typeof v === 'string' && parseInput(v).v === q;
    else if (typeof q === 'boolean') same = v => v === q;
    else { const w = wild(m[2]); same = v => typeof v === 'string' && w.test(v); }
    return op === '=' ? same : v => !same(v);
  }
  return v => v !== null && !isE(v) && q !== null && rank(v) === rank(q) && (d => op === '<' ? d < 0 : op === '>' ? d > 0 : op === '<=' ? d <= 0 : d >= 0)(compare(v, q));
}
const round = (x, n, how) => { const f = 10 ** n, y = +(Math.abs(x) * f).toPrecision(15); return Math.sign(x) * (how ? how(y) : Math.floor(y + 0.5)) / f; };
const clean = x => Number.isFinite(x) ? x : NUM;

/* ---------- the functions ---------- */
/* each entry: [fewest arguments, most arguments, function]. A range arrives as an Area. */
class Area { constructor(sheet, d) { this.s = sheet; this.d = d; } get h() { return this.d.r2 - this.d.r1 + 1; } get w() { return this.d.c2 - this.d.c1 + 1; } at(r, c) { return this.s.value(this.d.c1 + c, this.d.r1 + r); } all() { const o = []; for (let r = 0; r < this.h; r++) for (let c = 0; c < this.w; c++) o.push(this.at(r, c)); return o; } }
const one = v => v instanceof Area ? (v.h === 1 && v.w === 1 ? v.at(0, 0) : VAL) : v;
const nums = args => { const o = []; for (const a of args) { if (a instanceof Area) { for (const v of a.all()) { if (isE(v)) return v; if (typeof v === 'number') o.push(v); } } else { const v = num(a); if (isE(v)) return v; o.push(v); } } return o; };
const agg = f => (...a) => { const n = nums(a); return isE(n) ? n : f(n); };
const N = f => (...a) => { const v = a.map(x => num(one(x))), e = v.find(isE); return e || f(...v); };
const sorted = n => [...n].sort((a, b) => a - b);
const logic = f => (...a) => { const o = []; for (const x of a) for (const v of x instanceof Area ? x.all().filter(v => v !== null && typeof v !== 'string') : [x]) { const b = bool(v); if (isE(b)) return b; o.push(b); } return o.length ? f(o) : VAL; };
const cut = f => (a, ...n) => { const s = text(one(a)), v = n.map(x => num(one(x))), e = [s, ...v].find(isE); return e || f(s, ...v.map(Math.trunc)); };
const find = (cs, wildcards) => (a, b, n = 1) => { let s = text(one(a)), t = text(one(b)); n = num(one(n)); const e = [s, t, n].find(isE); if (e) return e; if (n < 1 || n > t.length + 1) return VAL; if (!cs) { s = s.toLowerCase(); t = t.toLowerCase(); } if (wildcards && /[*?~]/.test(s)) { const m = t.slice(n - 1).search(wild(s, false)); return m < 0 ? VAL : m + n; } const i = t.indexOf(s, n - 1); return i < 0 ? VAL : i + 1; };
/* position in a list; type 0 exact, 1 largest that is not larger, -1 smallest that is not smaller */
function position(x, list, type) {
  if (isE(x)) return x; if (x === null) x = 0;
  if (type === 0) { const w = typeof x === 'string' && /[*?~]/.test(x) ? wild(x) : null; const i = list.findIndex(v => v !== null && !isE(v) && rank(v) === rank(x) && (w ? w.test(v) : compare(v, x) === 0)); return i < 0 ? NA : i; }
  if (type > 0) { /* binary search, as Excel does, so a list that is not sorted gives the same kind of wrong result */
    let lo = 0, hi = list.length - 1, best = -1;
    while (lo <= hi) { let m = (lo + hi) >> 1, k = m; while (k >= lo && (list[k] === null || isE(list[k]) || rank(list[k]) !== rank(x))) k--; if (k < lo) { lo = m + 1; continue; } if (compare(list[k], x) <= 0) { best = k; lo = m + 1; } else hi = k - 1; }
    return best < 0 ? NA : best;
  }
  let best = -1; for (let i = 0; i < list.length; i++) { if (list[i] === null || rank(list[i]) !== rank(x)) continue; if (compare(list[i], x) >= 0) best = i; else break; } return best < 0 ? NA : best;
}
const lookup = vertical => (x, t, k, approx = true) => {
  x = one(x); k = num(one(k)); approx = bool(one(approx)); if (!(t instanceof Area)) return VAL; const e = [x, k, approx].find(isE); if (e) return e;
  k = Math.trunc(k); if (k < 1) return VAL; if (k > (vertical ? t.w : t.h)) return REF;
  const list = []; for (let i = 0; i < (vertical ? t.h : t.w); i++) list.push(vertical ? t.at(i, 0) : t.at(0, i));
  const i = position(x, list, approx ? 1 : 0); return isE(i) ? i : vertical ? t.at(i, k - 1) : t.at(k - 1, i);
};
const condAgg = f => (r, c, s = r) => { if (!(r instanceof Area) || !(s instanceof Area)) return VAL; const ok = criterion(one(c)), o = []; for (let i = 0; i < r.h; i++) for (let j = 0; j < r.w; j++) if (ok(r.at(i, j))) { const v = s.at(i, j); if (isE(v)) return v; if (typeof v === 'number') o.push(v); } return f(o); };
const total = n => +n.reduce((a, b) => a + b, 0).toPrecision(15);
const mean = n => n.length ? n.reduce((a, b) => a + b, 0) / n.length : DIV;
const step = how => N((x, m = 1, mode = 0) => { m = Math.abs(m); if (m === 0) return 0; const q = +(x / m).toPrecision(14); return +((mode && x < 0 ? -(how === Math.ceil ? Math.ceil : Math.floor)(-q) : how(q)) * m).toPrecision(14); });
const FN = {
  SUM: [1, 255, agg(total)], AVERAGE: [1, 255, agg(mean)], MIN: [1, 255, agg(n => n.length ? Math.min(...n) : 0)], MAX: [1, 255, agg(n => n.length ? Math.max(...n) : 0)],
  MEDIAN: [1, 255, agg(n => { if (!n.length) return NUM; const s = sorted(n), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; })],
  'MODE.SNGL': [1, 255, agg(n => { let best = NA, k = 1; for (const x of n) { const c = n.filter(y => y === x).length; if (c > k) { k = c; best = x; } } return best; })],
  COUNT: [1, 255, (...a) => a.reduce((n, x) => n + (x instanceof Area ? x.all().filter(v => typeof v === 'number').length : +!isE(num(x))), 0)],
  COUNTA: [1, 255, (...a) => a.reduce((n, x) => n + (x instanceof Area ? x.all().filter(v => v !== null).length : 1), 0)],
  COUNTBLANK: [1, 1, a => a instanceof Area ? a.all().filter(v => v === null || v === '').length : VAL],
  COUNTIF: [2, 2, (r, c) => { if (!(r instanceof Area)) return VAL; const ok = criterion(one(c)); return r.all().filter(ok).length; }],
  SUMIF: [2, 3, condAgg(total)], AVERAGEIF: [2, 3, condAgg(mean)],
  LARGE: [2, 2, (r, k) => { const n = nums([r]); k = num(one(k)); if (isE(n)) return n; if (isE(k)) return k; k = Math.ceil(k); return k < 1 || k > n.length ? NUM : sorted(n)[n.length - k]; }],
  SMALL: [2, 2, (r, k) => { const n = nums([r]); k = num(one(k)); if (isE(n)) return n; if (isE(k)) return k; k = Math.ceil(k); return k < 1 || k > n.length ? NUM : sorted(n)[k - 1]; }],
  'RANK.EQ': [2, 3, (x, r, o = 0) => { x = num(one(x)); o = num(one(o)); if (!(r instanceof Area)) return VAL; const n = nums([r]); const e = [x, o, n].find(isE); if (e) return e; return n.includes(x) ? 1 + n.filter(y => o ? y < x : y > x).length : NA; }],
  ROUND: [2, 2, N((x, n) => round(x, Math.trunc(n)))], 'CEILING.MATH': [1, 3, step(Math.ceil)], 'FLOOR.MATH': [1, 3, step(Math.floor)],
  QUOTIENT: [2, 2, N((a, b) => b === 0 ? DIV : Math.trunc(+(a / b).toPrecision(15)))], MOD: [2, 2, N((a, b) => b === 0 ? DIV : +(a - b * Math.floor(+(a / b).toPrecision(15))).toPrecision(12))],
  POWER: [2, 2, N((a, b) => a === 0 && b < 0 ? DIV : clean(a ** b))], SQRT: [1, 1, N(x => x < 0 ? NUM : Math.sqrt(x))],
  RAND: [0, 0, () => Math.random()], RANDBETWEEN: [2, 2, N((a, b) => { a = Math.ceil(a); b = Math.floor(b); return b < a ? NUM : a + Math.floor(Math.random() * (b - a + 1)); })],
  AND: [1, 255, logic(b => b.every(x => x))], OR: [1, 255, logic(b => b.some(x => x))], NOT: [1, 1, a => { const b = bool(one(a)); return isE(b) ? b : !b; }],
  LEFT: [1, 2, cut((s, n = 1) => n < 0 ? VAL : s.slice(0, n))], RIGHT: [1, 2, cut((s, n = 1) => n < 0 ? VAL : n === 0 ? '' : s.slice(-n))],
  MID: [3, 3, cut((s, a, n) => a < 1 || n < 0 ? VAL : s.slice(a - 1, a - 1 + n))], LEN: [1, 1, cut(s => s.length)],
  FIND: [2, 3, find(true)], SEARCH: [2, 3, find(false, true)],
  CONCAT: [1, 255, (...a) => { let o = ''; for (const x of a) for (const v of x instanceof Area ? x.all() : [x]) { const t = text(v); if (isE(t)) return t; o += t; } return o; }],
  TODAY: [0, 0, () => Math.floor(now())], NOW: [0, 0, now], DAYS: [2, 2, N((b, a) => Math.floor(b) - Math.floor(a))],
  VLOOKUP: [3, 4, lookup(true)], HLOOKUP: [3, 4, lookup(false)],
  MATCH: [2, 3, (x, r, t = 1) => { t = num(one(t)); if (isE(t)) return t; if (!(r instanceof Area) || (r.h > 1 && r.w > 1)) return NA; const i = position(one(x), r.all(), Math.sign(t)); return isE(i) ? i : i + 1; }],
  INDEX: [2, 3, (r, a, b) => { if (!(r instanceof Area)) return VAL; a = num(one(a)); b = b === undefined ? undefined : num(one(b)); if (isE(a)) return a; if (isE(b)) return b; if (b === undefined) { if (r.h === 1) { b = a; a = 1; } else b = 1; } if (a < 1 || b < 1) return VAL; return a > r.h || b > r.w ? REF : r.at(Math.trunc(a) - 1, Math.trunc(b) - 1); }],
  IF: [2, 3, null],
};
const DATE_FN = ['TODAY', 'NOW'];

/* ---------- a sheet ---------- */
class Sheet {
  /* cells: object such as {A1: 'Name', B2: '=SUM(A1:A3)'} ; book: other sheets by name */
  constructor(cells = {}, book = null) { this.raw = {}; this.book = book; this.clear(); for (const k in cells) this.set(k, cells[k]); }
  clear() { this.memo = {}; this.busy = new Set(); }
  set(a1, x) { a1 = a1.replace(/\$/g, '').toUpperCase(); if (x === '' || x === null || x === undefined) delete this.raw[a1]; else this.raw[a1] = x; this.clear(); }
  value(c, r) {
    if (typeof c === 'string') { const m = c.replace(/\$/g, '').toUpperCase().match(/^([A-Z]+)(\d+)$/); return this.value(colNo(m[1]), +m[2]); }
    const k = colName(c) + r; if (k in this.memo) return this.memo[k];
    const x = this.raw[k]; let v;
    if (typeof x === 'string' && x.trim()[0] === '=') { if (this.busy.has(k)) return 0; this.busy.add(k); v = this.eval(x); if (v === null) v = 0; this.busy.delete(k); }
    else v = parseInput(x === undefined ? null : x).v;
    return this.memo[k] = v;
  }
  eval(f) { let ast; try { ast = parse(f.trim().replace(/^=/, '')); } catch (e) { if (e instanceof FormulaError) return NAME; throw e; } return one(this.run(ast)); }
  run(a) {
    switch (a.k) {
      case 'n': case 's': case 'b': return a.v;
      case 'blank': return null;
      case 'ref': case 'rng': { const s = a.sh ? this.book && Object.entries(this.book).find(([k]) => k.toLowerCase() === a.sh.toLowerCase())?.[1] : this; if (!s) return REF; return a.k === 'ref' ? new Area(s, a) : new Area(s, a); }
      case 'name': return NAME;
      case 'neg': { const v = num(one(this.run(a.a))); return isE(v) ? v : -v; }
      case 'pct': { const v = num(one(this.run(a.a))); return isE(v) ? v : v / 100; }
      case 'bin': {
        const x = one(this.run(a.a)), y = one(this.run(a.b)); if (isE(x)) return x; if (isE(y)) return y;
        if (a.o === '&') return text(x) + text(y);
        if ('=<>=<='.includes(a.o)) { const d = compare(x, y); return a.o === '=' ? d === 0 : a.o === '<>' ? d !== 0 : a.o === '<' ? d < 0 : a.o === '>' ? d > 0 : a.o === '<=' ? d <= 0 : d >= 0; }
        const p = num(x), q = num(y); if (isE(p)) return p; if (isE(q)) return q;
        if (a.o === '/') return q === 0 ? DIV : p / q; if (a.o === '^') return clean(p ** q);
        const z = a.o === '+' ? p + q : a.o === '-' ? p - q : p * q; return (a.o !== '*' && Math.abs(z) < 1e-13 * Math.max(Math.abs(p), Math.abs(q))) ? 0 : z;
      }
      case 'fn': {
        const f = FN[a.n]; if (!f) return NAME;
        if (a.n === 'IF') { const c = bool(one(this.run(a.a[0]))); if (isE(c)) return c; const b = c ? a.a[1] : a.a[2]; if (!b) return false; const v = one(this.run(b)); return v === null ? 0 : v; }
        return f[2](...a.a.map(x => { const v = this.run(x); if (x.k === 'blank') return 0; return v; }).map((v, i) => v));
      }
    }
  }
}
/* a message for formulas that Excel would not accept at all */
function complain(f) {
  if (f.trim()[0] !== '=') return null;
  let ast; try { ast = parse(f.trim().slice(1)); } catch (e) { return e.message; }
  let msg = null; const walk = a => { if (!a || typeof a !== 'object' || msg) return; if (a.k === 'fn') { const g = FN[a.n]; if (!g) msg = `${a.n} is not one of the functions in the syllabus. Check the spelling.`; else if (a.a.length < g[0]) msg = `${a.n} needs at least ${g[0]} argument${g[0] > 1 ? 's' : ''}.`; else if (a.a.length > g[1]) msg = g[1] ? `${a.n} has too many arguments. Is a bracket in the wrong place?` : `${a.n} has empty brackets.`; (a.a).forEach(walk); } else if (a.k === 'name') msg = `Excel does not know ${a.n}. Text needs quotation marks: "${a.n}"`; else { walk(a.a); walk(a.b); } };
  walk(ast); return msg;
}
/* the formula after it is copied: relative parts move, parts with $ stay */
function copyFormula(f, dc, dr) {
  if (typeof f !== 'string' || f.trim()[0] !== '=') return f;
  return f.replace(/("(?:[^"]|"")*")|(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\w(.])/g, (m, s, a, c, b, r, at) => {
    if (s || /[\w.]/.test(f[at - 1] || '')) return m;
    const c2 = a ? colNo(c) : colNo(c) + dc, r2 = b ? +r : +r + dr;
    return c2 < 1 || r2 < 1 ? '#REF!' : a + (a ? c.toUpperCase() : colName(c2)) + b + r2;
  });
}
function show(v, f) {
  if (v === null || v === undefined) return ''; if (isE(v)) return v.code; if (typeof v === 'boolean') return String(v).toUpperCase();
  if (typeof v === 'number') {
    if (f === 'date') return v < 0 ? '#####' : dateText(v); if (f === '%') return +(v * 100).toFixed(1) + '%'; if (/^0\.0+$/.test(f || '')) return round(v, f.length - 2).toFixed(f.length - 2);
    return String(+v.toPrecision(10));
  }
  return v;
}
const same = (a, b) => isE(a) || isE(b) ? isE(a) && isE(b) && a.code === b.code : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : (a === null ? '' : a) === (b === null ? '' : b);
const api = { Sheet, FN, parse, complain, copyFormula, parseInput, show, same, colName, colNo, serial, dateText, isError: isE };
if (typeof module !== 'undefined') module.exports = api; else root.Formula = api;
})(this);
