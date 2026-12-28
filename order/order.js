/* put the lines in order: drag, tap, or use the arrows. data.js has every order that works. */
let P={k:0};
function pStart(k){P={k:k??P.k,put:[]};const n=ORDER[P.k].lines.length,o=[...Array(n).keys()];do{for(let i=n-1;i>0;i--){const j=rnd(i+1);[o[i],o[j]]=[o[j],o[i]]}}while(o.every((v,i)=>v===i));P.mix=o;say('pmsg',null,'');pShow()}
function pShow(bad=[]){
  const z=ORDER[P.k];chips('ptog',ORDER.map((v,k)=>[k,v.t]),P.k,pStart,k=>store.all('order')[ORDER[k].t]);$('pask').textContent=z.ask;
  const text=(t,i)=>{const e=el(t,'',z.lines[i].trim());e.style.paddingLeft=z.lines[i].search(/\S/)+'ch';return e};
  const grip=()=>{const g=el('span','grip','\u2807');g.setAttribute('aria-hidden','true');return g};
  $('pleft').replaceChildren(...P.mix.filter(i=>!P.put.includes(i)).map(i=>{
    const b=el('button','line');b.dataset.i=i;b.append(grip(),text('span',i));b.onclick=()=>{if(!dragged)place(i,P.put.length)};return b}));
  $('pright').replaceChildren(...P.put.map((i,n)=>{
    const d=el('div','placed'+(bad.includes(i)?' bad':''));d.dataset.i=i;d.append(grip(),text('code',i));
    [['\u25B2','up','Move up',n===0,()=>place(i,n-1)],['\u25BC','down','Move down',n===P.put.length-1,()=>place(i,n+1)],['\u2715','out','Take out',false,()=>place(i,-1)]].forEach(([x,k,l,off,f])=>{
      const b=el('button',k,x);b.setAttribute('aria-label',`${l}: ${z.lines[i].trim()}`);b.disabled=off;
      b.onclick=()=>{f();const m=document.querySelector(`.placed[data-i="${i}"]`);if(m){const same=m.querySelector('.'+k);(same.disabled?m.querySelector(k==='up'?'.down':'.up'):same).focus()}};d.append(b)});
    return d}));
}
/* put step i at position n of the program; -1 takes it out */
function place(i,n){P.put=P.put.filter(x=>x!==i);if(n>=0)P.put.splice(n,0,i);say('pmsg',null,'');pShow()}
/* drag with a mouse, or with the handle on a touch screen */
let G=null,dragged=false;
const boxOf=id=>$(id).getBoundingClientRect(),inside=(r,x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
$('order').addEventListener('pointerdown',e=>{
  const d=e.target.closest('.placed,.line');dragged=false;
  if(!d||e.button||(e.target.closest('.placed')&&e.target.closest('button'))||(e.pointerType!=='mouse'&&!e.target.closest('.grip')))return;
  const q=d.getBoundingClientRect();G={d,i:+d.dataset.i,x:e.clientX,y:e.clientY,dx:e.clientX-q.left,dy:e.clientY-q.top,w:q.width,id:e.pointerId};
});
addEventListener('pointermove',e=>{
  if(!G||e.pointerId!==G.id)return;
  if(!G.ghost){
    if(Math.hypot(e.clientX-G.x,e.clientY-G.y)<6)return;
    dragged=true;G.ghost=G.d.cloneNode(true);G.ghost.classList.add('ghost');G.ghost.style.width=G.w+'px';G.ghost.setAttribute('aria-hidden','true');document.body.append(G.ghost);G.d.classList.add('moving');G.mark=el('div','mark');
  }
  G.ghost.style.left=e.clientX-G.dx+'px';G.ghost.style.top=e.clientY-G.dy+'px';
  const over=inside(boxOf('pright'),e.clientX,e.clientY);$('pright').classList.toggle('over',over);
  if(over){const rows=[...$('pright').querySelectorAll('.placed:not(.moving)')];
    const k=rows.findIndex(x=>{const q=x.getBoundingClientRect();return e.clientY<q.top+q.height/2});
    G.n=k<0?rows.length:k;if(k<0)$('pright').append(G.mark);else rows[k].before(G.mark)}
  else{G.mark.remove();G.n=inside(boxOf('pbank'),e.clientX,e.clientY)?-1:null}
  if(e.clientY<60)scrollBy(0,-12);else if(e.clientY>innerHeight-60)scrollBy(0,12);
});
function drop(e){
  if(!G||e.pointerId!==G.id)return;const g=G;G=null;
  if(!g.ghost)return;
  g.ghost.remove();g.mark.remove();g.d.classList.remove('moving');$('pright').classList.remove('over');
  if(e.type==='pointerup'&&g.n!==null&&g.n!==undefined)place(g.i,g.n);
  setTimeout(()=>dragged=false,0);
}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
$('preset').onclick=()=>pStart();
$('pcheck').onclick=()=>{
  const z=ORDER[P.k],n=z.lines.length;
  if(P.put.length<n){const l=n-P.put.length;say('pmsg',false,`Use all the lines first. ${l} ${l>1?'lines':'line'} left.`);return}
  /* equal lines are interchangeable, so compare the text */
  const T=o=>o.map(i=>z.lines[i]),mine=T(P.put);let best=-1;
  for(const g of z.good){const t=T(g);let k=0;while(k<n&&t[k]===mine[k])k++;best=Math.max(best,k)}
  if(best<n){pShow([P.put[best]]);say('pmsg',false,best?`The first ${best} ${best>1?'lines are':'line is'} right. The marked line does not belong there. `+z.why:'The marked line cannot be the first one. '+z.why);return}
  store.set('order',z.t);pShow();say('pmsg',true,'Correct. '+(z.good.length>1?'Another order works, too. ':'')+z.why);
};
pStart();
