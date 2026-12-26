/* MTF115 course app. The engine of the pages with problems that get new numbers each time (HC5 practice).
   A problem gives: id, tab (short name), title, from (one line: where it belongs), fresh() -> numbers p, ok(p), calc(p) -> values c,
   lead(p,c) -> HTML of the text and the data, fig(p,c) -> picture (or nothing), parts(p,c) -> [{t,q,hint,f:[number fields],sol:()=>[lines],say:()=>text}]. */
'use strict';
function runProb({name,problems}){
  let S={cur:0,P:{},...store.get(name,{})};if(!S.P||typeof S.P!=='object')S.P={};
  const st=x=>{let s=S.P[x.id];if(!s||typeof s!=='object')s=S.P[x.id]={};for(const k of ['got','tries','hint'])if(!s[k]||typeof s[k]!=='object')s[k]={};
    if(!x.ok(s.p)){s.p=x.fresh();s.got={};s.tries={};s.hint={};s.counted=0}return s};
  problems.forEach(st);
  if(!(S.cur>=0&&S.cur<problems.length))S.cur=0;
  const h=location.hash.slice(1),hi=problems.findIndex(x=>x.id===h);if(hi>=0)S.cur=hi;
  const save=()=>store.set(name,S);
  const many=problems.length>4;
  function tabs(){$('#tabs').classList.toggle('many',many);$('#tabs').innerHTML=problems.map((x,i)=>{const n=st(x).sets||0;return `<button role="tab" data-tab="${i}" aria-selected="${i===S.cur}">${n&&many?CHECK+' ':''}${esc(x.tab)}${many?'':`<span>${n?`solved ${n===1?'once':n+' times'}`:'new numbers each time'}</span>`}</button>`}).join('')}
  function view(){
    const x=problems[S.cur],s=st(x),p=s.p,c=x.calc(p),Z=x.parts(p,c),all=Z.flatMap(z=>z.f),nOwn=all.filter(f=>s.got[f.id]==='own').length,nGot=all.filter(f=>s.got[f.id]).length;
    tabs();
    let o=`<section class="ask"><p class="n">${esc(x.from)}</p><h2>${esc(x.title)}</h2>${T(x.lead(p,c))}<p class="small soft" style="margin:8px 0 0">Give three digits. The page accepts answers within 1.5 %, if nothing else is said.</p></section>`;
    const fg=x.fig&&x.fig(p,c);if(fg)o+=`<figure>${fg}</figure>`;
    Z.forEach((z,i)=>{const ok=z.f.every(f=>s.got[f.id]);
      o+=`<section class="part${ok?' ok':''}" data-part="${i}"><h3>${i+1}. ${esc(z.t)} ${ok?`<span class="okm">${CHECK}</span>`:''}</h3><p>${T(z.q)}</p>${fieldsHtml(z.f,s,'p')}
       ${ok?`<div class="sol hand">${z.sol().map(l=>`<div>${T(l)}</div>`).join('')}</div>${z.say&&z.say()?`<p style="margin-top:10px">${T(z.say())}</p>`:''}`:s.hint[i]?`<p class="ex">${T(z.hint)}</p>`:`<button class="link" data-hint="${i}">Show a hint</button>`}</section>`});
    if(nGot===all.length)o+=`<div class="sum"><h2>${nOwn===all.length?`All ${all.length} numbers are right`:`${nOwn} of ${all.length} numbers are your own`}</h2><p>${nOwn>=all.length-2?'This problem counts as solved. Try one more set, or go to the next problem.':'You needed the shown number in several steps. Try again with new numbers.'}</p><div class="row"><button class="go" id="new">New numbers</button>${S.cur<problems.length-1?`<button id="nextp">Next problem</button>`:''}<a class="btn" href="./">All parts of the course</a></div></div>`;
    else o+=`<div class="row"><button id="new">New numbers</button><span class="soft small">Your numbers stay until you press this button.</span></div>`;
    $('#view').innerHTML=o;
    for(const sec of $$('.part'))fieldsWire(sec,Z[+sec.dataset.part].f,s,id=>{
      if(id&&all.every(f=>s.got[f.id])&&!s.counted){s.counted=1;if(all.filter(f=>s.got[f.id]==='own').length>=all.length-2)s.sets=(s.sets||0)+1}
      save();
      if(id&&(Z[+sec.dataset.part].f.every(f=>s.got[f.id]))){const y=scrollY,keep=$$('.num input:not(:disabled)').map(i=>[i.id,i.value]);view();for(const [k,v] of keep){const i=document.getElementById(k);if(i&&!i.disabled)i.value=v}scrollTo({top:y})}});
    fit();
  }
  $('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.cur=+b.dataset.tab;save();history.replaceState(null,'',location.pathname+'#'+problems[S.cur].id);view()};
  $('#view').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const x=problems[S.cur],s=st(x);
    if(b.dataset.hint!==undefined){s.hint[b.dataset.hint]=1;save();const y=scrollY;view();scrollTo({top:y});return}
    if(b.id==='new'){s.p=x.fresh();s.got={};s.tries={};s.hint={};s.counted=0;save();view();scrollTo({top:0});return}
    if(b.id==='nextp'){S.cur++;save();view();scrollTo({top:0});return}
  };
  $('#warn').innerHTML=noSave();
  save();view();
}
