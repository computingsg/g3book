/* small helpers shared by all activities */
const $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const say = (id, good, text) => { const s = el('span', good === null ? '' : good ? 'good' : 'no', text); $(id).replaceChildren(s); };
/* text with `code` in it */
const rich = (node, s) => { node.replaceChildren(...s.split('`').map((p, i) => i % 2 ? el('code', '', p) : document.createTextNode(p))); return node; };
/* ticks for finished tasks stay in this browser only */
const store = { all(k) { try { return JSON.parse(localStorage.getItem('g3-' + k)) || {}; } catch { return {}; } }, set(k, id, v = 1) { try { const a = this.all(k); a[id] = v; localStorage.setItem('g3-' + k, JSON.stringify(a)); } catch { /* private window: no ticks */ } } };
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* a row of buttons, one per item; the current one is marked */
const chips = (id, items, now, pick, done = () => false) => $(id).replaceChildren(...items.map(([k, x]) => { const b = el('button', done(k) ? 'done' : '', x); b.type = 'button'; if (k === now) b.setAttribute('aria-current', 'true'); b.onclick = () => { pick(k); $(id).querySelector('[aria-current=true]')?.focus(); }; return b; }));
