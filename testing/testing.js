/* 1. sort test values ; 2. check digits */
const RULES = [
  { t: 'A lift ticket is for ages 13 to 17. The program reads the age.', v: [['15', 'n'], ['13', 'b'], ['17', 'b'], ['12', 'b'], ['18', 'b'], ['ten', 'e'], ['14.5', 'e'], ['', 'e']] },
  { t: 'A parcel may weigh at most 20 kg, and more than 0. The program reads whole kg.', v: [['8', 'n'], ['1', 'b'], ['20', 'b'], ['0', 'b'], ['21', 'b'], ['heavy', 'e'], ['2kg', 'e']] },
  { t: 'A user name has 4 to 10 characters.', v: [['orchid', 'n'], ['mrts', 'b'], ['bukitpanja', 'b'], ['bus', 'b'], ['bukitpanjan', 'b'], ['', 'e']] },
  { t: 'A mark is a whole number from 0 to 50.', v: [['31', 'n'], ['0', 'b'], ['50', 'b'], ['-1', 'b'], ['51', 'b'], ['A1', 'e'], ['4,5', 'e']] },
];
/* a value just outside a limit is boundary data and also data that the program must reject, so both answers count */
const OUT = { 0: ['12', '18'], 1: ['0', '21'], 2: ['bus', 'bukitpanjan'], 3: ['-1', '51'] };
const NAMES = { n: 'Normal', b: 'Boundary', e: 'Error' };
const WHY = { n: 'It is a usual value, well inside the limits.', b: 'It is on a limit, or just outside it.', e: 'It is the wrong kind of data, or nothing at all.' };
let cards = [], c = null, right = 0, seen = 0;
function next() { if (!cards.length) cards = shuffle(RULES.flatMap(r => r.v.map(([x, k]) => ({ r, x, k, out: OUT[RULES.indexOf(r)].includes(x) })))); c = { ...cards.pop(), done: false }; $('rule').textContent = c.r.t; $('val').textContent = c.x === '' ? '(only Enter)' : c.x; say('cmsg', null, ''); $('cnext').disabled = true; }
$('kinds').replaceChildren(...Object.entries(NAMES).map(([k, x]) => { const b = el('button', '', x); b.onclick = () => { if (c.done) return; c.done = true; seen++; const ok = k === c.k || (c.out && k === 'e'); right += ok; say('cmsg', ok, ok ? c.out ? 'Correct. This value is just outside a limit. It is a boundary test, and the program must reject it.' + (k === 'e' ? ' This book calls it boundary data, because it tests the limit.' : '') : 'Correct. ' + WHY[k] : `Not this time. It is ${NAMES[c.k].toLowerCase()} data. ${WHY[c.k]}`); $('score').textContent = `${right} of ${seen} right`; $('cnext').disabled = false; }; return b; }));
$('cnext').onclick = next; next();

/* ---------- check digits: weights 5, 4, 3, 2 and modulo 11, or a plain sum and modulo 10 ---------- */
let M = 'w', S = null; const W = [5, 4, 3, 2];
const calc = d => { const s = d.reduce((a, x, i) => a + x * (M === 'w' ? W[i] : 1), 0); if (M === 's') return [s, s % 10, String(s % 10)]; const r = s % 11, k = 11 - r; return [s, r, k === 10 ? 'X' : k === 11 ? '0' : String(k)]; };
function digits() {
  chips('cmode', [['w', 'With weights, modulo 11'], ['s', 'Plain sum, last digit'],], M, m => { M = m; digits(); });
  const v = $('num').value.trim(); if (!/^\d{4}$/.test(v)) { say('dmsg', false, 'Type exactly 4 digits.'); $('work').textContent = ''; S = null; $('send').disabled = $('send2').disabled = $('all').disabled = true; return; }
  $('send').disabled = $('send2').disabled = $('all').disabled = false;
  const d = [...v].map(Number), [s, r, k] = calc(d);
  $('work').textContent = M === 'w' ? `${d.map((x, i) => `${x} × ${W[i]}`).join(' + ')} = ${s}\n${s} ÷ 11 has the remainder ${r}\n11 - ${r} = ${11 - r}${11 - r === 10 ? ', written as X' : 11 - r === 11 ? ', written as 0' : ''}\nFull number: ${v}-${k}` : `${d.join(' + ')} = ${s}\nThe last digit is ${k}\nFull number: ${v}-${k}`;
  S = { d, k }; say('dmsg', null, 'Now make a typing mistake, and see if the check digit finds it.');
}
function mistake(e, name) {
  const k = calc(e)[2], a = S.d.join(''), b = e.join('');
  if (a === b) return say('dmsg', null, 'The two digits are equal, so nothing changed. Try again, or use another number.');
  say('dmsg', k !== S.k, `${name}: ${b}-${S.k}. The check digit should be ${k}. ` + (k !== S.k ? 'The mistake is found.' : 'It is the same, so the mistake is NOT found.'));
}
$('num').oninput = digits;
$('send').onclick = () => { const e = [...S.d], i = rnd(4); let n; do { n = rnd(10); } while (n === e[i]); e[i] = n; mistake(e, 'One wrong digit'); };
$('send2').onclick = () => { const e = [...S.d], i = rnd(3);[e[i], e[i + 1]] = [e[i + 1], e[i]]; mistake(e, 'Two digits exchanged'); };
$('all').onclick = () => {
  if (!S) return; let one = [0, 0], two = [0, 0]; const v = S.d;
  for (let i = 0; i < 4; i++) for (let n = 0; n < 10; n++) if (n !== v[i]) { const e = [...v]; e[i] = n; one[1]++; one[0] += calc(e)[2] !== S.k; }
  for (let i = 0; i < 3; i++) if (v[i] !== v[i + 1]) { const e = [...v];[e[i], e[i + 1]] = [e[i + 1], e[i]]; two[1]++; two[0] += calc(e)[2] !== S.k; }
  say('dmsg', null, `${one[0]} of ${one[1]} wrong single digits are found. ` + (two[1] ? `${two[0]} of ${two[1]} exchanges of neighbours are found.` : 'All neighbours are equal, so an exchange changes nothing.'));
};
digits();
