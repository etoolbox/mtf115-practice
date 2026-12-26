/* MTF115 course app. The engine of the pages with short questions ("Before you simulate" for CE2 and CE3, and the page for the final project).
   A question has either answers to choose from (o: [answer, why it is wrong], the right answer has 0) or number fields (f, as in app.js).
   ex is shown after the right answer. g is the name of a group of questions. The page gives: name, Q, figs, end (HTML at the end), seed. */
'use strict';
function runAsk({name,Q,figs={},end,seed=4}){
  const blank=()=>({q:0,how:{},pick:{},got:{},tries:{}});
  let S={...blank(),...store.get(name,{})};for(const k of ['how','pick','got','tries'])if(!S[k]||typeof S[k]!=='object')S[k]={};
  const save=()=>store.set(name,S),done=x=>!!S.how[x.id],count=()=>Q.filter(done).length;
  function render(){
    const x=Q[S.q],i=S.q,d=done(x),ord=x.o?order(x.o.length,hash(x.id)+seed):[],bad=S.pick[x.id]||[],last=bad[bad.length-1];
    $('#cnt').textContent=`Done: ${count()} of ${Q.length}.`;
    $('#qs').innerHTML=Q.map((y,j)=>`${y.g&&(j===0||Q[j-1].g!==y.g)?`<span class="grp">${esc(y.g)}</span>`:''}<button data-q="${j}" class="${done(y)?'d':''}" aria-current="${j===i}" aria-label="Question ${j+1}${done(y)?', done':''}">${done(y)?CHECK:''}${j+1}</button>`).join('');
    let o=`<section class="ask"><p class="n">Question ${i+1} of ${Q.length}${x.g?' · '+esc(x.g):''}</p><h2>${esc(x.t)}</h2><p class="q">${T(x.q)}</p>${x.d?`<ul class="data">${x.d.map(v=>`<li>${T(v)}</li>`).join('')}</ul>`:''}</section>`;
    if(x.fig)o+=`<figure>${figs[x.fig]()}</figure>`;
    if(x.o){o+=`<div class="opts">${ord.map(k=>{const r=!x.o[k][1],c=d?(r?'o r':'o off'):bad.includes(k)?'o w':'o';return `<button class="${c}" data-k="${k}" ${d||bad.includes(k)?'aria-disabled="true"':''}>${T(x.o[k][0])}</button>`}).join('')}</div>`;
      if(!d&&last!==undefined)o+=`<p class="no" role="status">${T(x.o[last][1])} Try again.</p>`}
    else o+=fieldsHtml(x.f,S,'f');
    if(d)o+=`<p class="yes" role="status">${S.how[x.id]==='shown'?'The number is shown.':'Right.'}</p><div class="ex"><p>${T(x.ex)}</p></div>`+(count()===Q.length?`<div class="sum">${T(end)}<div class="row"><a class="btn go" href="./">All parts of the course</a><button id="again">Do the questions again</button></div></div>`:`<div class="row"><button class="go" id="next">Next question</button></div>`);
    $('#card').innerHTML=o;fit();
    if(x.f&&!d)fieldsWire($('#card'),x.f,S,(id,how)=>{if(id&&x.f.every(f=>S.got[f.id])){S.how[x.id]=x.f.some(f=>S.got[f.id]==='shown')?'shown':(x.f.some(f=>S.tries[f.id])?'later':'first')}save();if(id)render()});
  }
  $('#card').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const x=Q[S.q];
    if(b.id==='next'){const n=Q.findIndex((y,j)=>j>S.q&&!done(y));S.q=n<0?Q.findIndex(y=>!done(y)):n;if(S.q<0)S.q=0;save();render();scrollTo({top:$('#qs').offsetTop-12});return}
    if(b.id==='again'){if(b.dataset.sure){S=blank();save();render();scrollTo({top:0})}else{b.dataset.sure=1;b.textContent='Press again to delete your answers on this page'}return}
    if(b.dataset.k===undefined||done(x)||b.getAttribute('aria-disabled'))return;
    const k=+b.dataset.k;
    if(!x.o[k][1]){S.how[x.id]=(S.pick[x.id]||[]).length?'later':'first'}else (S.pick[x.id]||(S.pick[x.id]=[])).push(k);
    save();render();
  };
  $('#qs').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.q=+b.dataset.q;save();render()};
  if(!(S.q>=0&&S.q<Q.length))S.q=0;
  $('#warn').innerHTML=noSave();
  render();
}
