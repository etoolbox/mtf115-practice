/* MTF115 course app. Shared code of the pages in the folder "pilot" (the folder keeps its first name, so that old links go on working).
   Rules of the app:
   - The saved answers of the existing quiz and practice pages are only READ here (function peek). This file never writes under their names.
   - Everything the app saves starts with "mtf115-app-".
   - Nothing is sent anywhere. No login. No points. */
'use strict';
const APP='mtf115-app-';
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- saving (own names only) ---------- */
const store={
  get(k,d){try{const v=JSON.parse(localStorage.getItem(APP+k));return v&&typeof v==='object'?v:d}catch{return d}},
  set(k,v){try{localStorage.setItem(APP+k,JSON.stringify(v));return true}catch{return false}},
  del(k){try{localStorage.removeItem(APP+k)}catch{}},
  ok(){try{localStorage.setItem(APP+'test','1');localStorage.removeItem(APP+'test');return true}catch{return false}}
};
/* read only: the saved answers of an existing page */
const peek=name=>{try{const v=JSON.parse(localStorage.getItem(name));return v&&typeof v==='object'?v:null}catch{return null}};

/* ---------- the existing pages: where they are, how they save, which questions count ---------- */
const QUIZ={
  intro:{cls:0,key:'mtf115-intro',need:['learn','parts','plan','project','book','find','app','ask','lang','points','own','person','away','due','late','ai','exam','steps4','six','units','check','help','new','where','form'],extra:[]},
  lec1:{cls:2,key:'mtf115-lec1',need:['thermos','rods','sat','pane','both','glass','flat','longer','across','pieces'],extra:['sauna','layers','wind','twice']},
  lec2:{cls:4,key:'mtf115-lec2',need:['suit','corner','ball','plate','minus','small','toaster','hours','pipe','insul','heater','paste','pan','edge'],extra:['coffee','steps','shapes','still','nusselt']},
  lec3:{cls:4,key:'mtf115-lec3',need:['blade','heaters','short','duct','scale','slopeT','rod','twoflows','twofluids','film','avg','cyl','bank','pipeprof','yplus'],extra:['truck','guess','stagger','heatpipe','model']},
  'lec4-1':{cls:2,key:'mtf115-lec4-1',need:['oil','foul','cross','shiny','ucoef'],extra:['steam','narrow']},
  'lec4-2':{cls:2,key:'mtf115-lec4-2',need:['fire','short','space','bous','room','high','gap','door'],extra:['coldwin','flat','speed']},
  lec5:{cls:2,key:'mtf115-lec5',need:['solar','shield','kelvin','radios','planck','grey','viewf','hall','sheets','frost'],extra:['leslie','dark','camera','hole']}
};
const HC={hc1:'hc1fin',hc2:'hc2',hc3:'hc3',hc4:'hc4'};
/* state: 0 not started, 1 started, 2 done */
function quizProgress(id){
  const p=QUIZ[id],o=peek(p.key),all=p.need.length;
  if(!o||!o.how||typeof o.how!=='object')return {state:0,done:0,all,label:'Not started'};
  /* the same rule as in the quiz pages: a question for the class counts when its last step is done, another question when it has an answer */
  const done=p.need.filter((x,i)=>i<p.cls?o.c&&o.c[x]&&o.c[x].st===4:['first','later','shown'].includes(o.how[x])).length;
  const touched=done>0||p.extra.some(x=>o.how[x])||Object.values(o.c||{}).some(c=>c&&c.st>0)||Object.keys(o.pick||{}).length>0;
  return {state:done>=all?2:touched?1:0,done,all,label:done>=all?`Done: ${all} of ${all}`:touched?`${done} of ${all}`:'Not started'};
}
function hcProgress(id){
  const o=peek(HC[id]);
  if(!o||!Array.isArray(o.got)||!Array.isArray(o.done))return {state:0,done:0,all:15,label:'Not started'};
  const tried=o.got.reduce((a,g)=>a+(Array.isArray(g)?Math.min(5,g.length):0),0);
  const seen=o.done.reduce((a,d)=>a+(Number.isFinite(d)?Math.max(0,Math.min(5,d)):0),0);
  if(tried>=15)return {state:2,done:15,all:15,label:'Done: 15 of 15'};
  if(tried>0)return {state:1,done:tried,all:15,label:`Try it: ${tried} of 15`};
  if(seen>3)return {state:1,done:0,all:15,label:`Watched ${seen} of 15`};
  return {state:0,done:0,all:15,label:'Not started'};
}
/* the pages of the app itself (folder "pilot") */
/* the questions of the question library: Part I (theory) and Part II (problems) of each lecture. Made by the build script from the LaTeX files. */
const LIBQ={'1':{'t':['1.1','1.2','1.3','1.4','1.5','1.11','1.13','1.14','1.15','1.16','1.17'],'p':['1.6','1.7','1.8','1.9','1.10','1.12','1.18','1.19']},'2':{'t':['2.1','2.2','2.3','2.4','2.5','2.11','2.12','2.13','2.15','2.16','2.17','2.18','2.19','2.20'],'p':['2.6','2.7','2.8','2.9','2.10','2.14','2.21','2.22','2.23']},'3':{'t':['3.1','3.2','3.3','3.4','3.5','3.6','3.12','3.13','3.14','3.15','3.19','3.20','3.21','3.22'],'p':['3.7','3.8','3.9','3.10','3.11','3.16','3.17','3.18','3.23','3.24','3.25']},'4':{'t':['4.1','4.2','4.3','4.4','4.5','4.12','4.16','4.17','4.18','4.19','4.20','4.21'],'p':['4.6','4.7','4.8','4.9','4.10','4.11','4.13','4.14','4.15','4.22','4.23','4.24']},'5':{'t':['5.1','5.2','5.3','5.4','5.11','5.14','5.15','5.16'],'p':['5.5','5.6','5.7','5.8','5.9','5.10','5.12','5.13','5.17']}};
const HLN={2:10,3:11,4:9,5:8};   /* theory highlights: number of texts in Lectures 2 to 5 */
const cnt=o=>Object.values(o||{}).filter(Boolean).length;
const times=n=>n===1?'once':n+' times';
const NEW={
  learn1:{all:8,get:()=>cnt(store.get('learn1',{}).read)},
  ce1a:{all:10,get:()=>cnt(store.get('ce1a',{}).how)},
  ce1b:{all:10,get:()=>cnt(store.get('ce1b',{}).how)},
  ce2:{all:10,get:()=>cnt(store.get('ce2',{}).how)},
  ce3:{all:10,get:()=>cnt(store.get('ce3',{}).how)},
  project:{all:12,get:()=>cnt(store.get('project',{}).how)},
  train1:{all:11,get(){const o=store.get('train1',{});return Object.values(o.q||{}).filter(x=>x&&x.seen).length}},
  prob1:{all:5,get(){const o=store.get('prob1',{});return Math.min(5,(o.sets||0)>0?5:(o.parts||[]).filter(Boolean).length)},sets:()=>store.get('prob1',{}).sets||0,said:n=>'Solved '+times(n)},
  hc5:{all:3,get(){const o=store.get('hc5',{}).P;return o&&typeof o==='object'?Object.values(o).filter(x=>x&&x.sets>0).length:0},
       started(){const o=store.get('hc5',{}).P;return !!o&&typeof o==='object'&&Object.values(o).some(x=>x&&cnt(x.got)>0)}},
  derive:{all:7,get(){const o=store.get('derive',{}).at;return o&&typeof o==='object'?[['cond',5],['fin',6],['cool',5],['lmtd',5],['free',5],['repr',5],['pipe',5]].filter(([k,n])=>o[k]>=n).length:0},started:()=>cnt(store.get('derive',{}).at)>0},
  probs:{all:7,get(){const o=store.get('probs',{}).P;return o&&typeof o==='object'?Object.values(o).filter(x=>x&&x.sets>0).length:0},
       started(){const o=store.get('probs',{}).P;return !!o&&typeof o==='object'&&Object.values(o).some(x=>x&&cnt(x.got)>0)}},
  ready:{all:1,get:()=>0,sets:()=>store.get('ready',{}).runs||0,said:n=>n===1?'One test done':n+' tests done',started:()=>!!store.get('ready',{}).set}
};
for(const n of [2,3,4,5])NEW['learn'+n]={all:HLN[n],get:()=>cnt(store.get('learn'+n,{}).read)};
/* the step pages of the computer exercises: the steps of each part. Made by make_steps.py from the sources of the files “CEn instructions and report”. */
const MANS={"1":{"a":[1,43],"b":[44,75]},"2":{"a":[1,51]},"3":{"a":[1,35]},"4":{"a":[1,22]}};
for(const n in MANS)for(const p in MANS[n]){const [lo,hi]=MANS[n][p];NEW['man'+n+p]={all:hi-lo+1,get(){const d=store.get('man'+n,{}).done;let c=0;if(d&&typeof d==='object')for(let i=lo;i<=hi;i++)if(d[i])c++;return c}}}
/* a question of the library counts when the student has looked at the solution and said how it went */
const libDone=(n,k)=>{const r=store.get('lib'+n,{}).rate;return r&&typeof r==='object'?LIBQ[n][k].filter(q=>r[q]!==undefined).length:0};
for(const n of [1,2,3,4,5]){if(n>1)NEW['theory'+n]={all:LIBQ[n].t.length,get:()=>libDone(n,'t')};NEW['probs'+n]={all:LIBQ[n].p.length,get:()=>libDone(n,'p')}}
function newProgress(id){
  const p=NEW[id],done=Math.min(p.all,p.get()),all=p.all;
  if(p.sets&&p.sets()>0)return {state:2,done:all,all,label:p.said(p.sets())};
  if(done===0&&p.started&&p.started())return {state:1,done,all,label:'Started'};
  return {state:done>=all?2:done>0?1:0,done,all,label:done>=all?`Done: ${all} of ${all}`:done>0?`${done} of ${all}`:'Not started'};
}
const progress=id=>QUIZ[id]?quizProgress(id):HC[id]?hcProgress(id):NEW[id]?newProgress(id):null;

/* ---------- formulas: a small TeX-like text to HTML ---------- */
function M(s){
  let i=0;
  const GR={eps:'ε',sigma:'σ',theta:'θ',eta:'η',Delta:'Δ',rho:'ρ',pi:'π',infty:'∞',cdot:'·',approx:'≈',le:'≤',ge:'≥',ll:'≪',gg:'≫',to:'→',alpha:'α',times:'×',pm:'±',quad:'\u2003',deg:'°',sum:'Σ',ne:'≠',nu:'ν',beta:'β',mu:'μ',lambda:'λ',tau:'τ',partial:'∂',left:'',right:''};
  const FN=['cosh','sinh','tanh','ln','exp'];
  const group=()=>{if(s[i]==='{'){i++;const r=seq('}');i++;return r}return atom()};
  function atom(){
    const c=s[i];
    if(c==='\\'){
      const m=/^\\([A-Za-z]+|,)/.exec(s.slice(i));if(!m){i++;return ''}
      i+=m[0].length;const n=m[1];
      if(n===',')return '\u2009';
      if(n==='frac'){const a=group(),b=group();return `<span class="fr"><span>${a}</span><span>${b}</span></span>`}
      if(n==='sqrt')return `<span class="rt"><span>${group()}</span></span>`;
      if(n==='t'){i++;const j=s.indexOf('}',i),r=esc(s.slice(i,j));i=j+1;return r}
      if(n==='dot'){const g=group();return g.replace(/(<i>)(.)/,'$1$2\u0307')}
      if(n==='b'){return `<b>${group()}</b>`}
      if(n==='overline')return `<span style="text-decoration:overline">${group()}</span>`;
      if(FN.includes(n))return n;
      return GR[n]??n;
    }
    if(/[A-Za-z]/.test(c)){i++;return `<i>${c}</i>`}
    if(c==="'"){let n=0;while(s[i]==="'"){n++;i++}return n===2?'″':'′'.repeat(n)}
    if(c==='-'){i++;return '−'}
    if(c==='*'){i++;return '·'}
    if(c==='~'){i++;return '\u00a0'}
    i++;return esc(c);
  }
  function seq(end){let o='';while(i<s.length&&s[i]!==end){const c=s[i];if(c==='_'||c==='^'){i++;const g=group();o+=c==='_'?`<sub>${g}</sub>`:`<sup>${g}</sup>`}else o+=atom()}return o}
  return `<span class="m">${seq()}</span>`;
}
/* text with formulas: $$...$$ is a formula on its own line, $...$ a formula in the text */
const T=t=>String(t).replace(/\$\$([^$]+)\$\$/g,(_,f)=>`<span class="eq">${M(f)}</span>`).replace(/\$([^$]+)\$/g,(_,f)=>M(f));

/* ---------- numbers ---------- */
const SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'};
function parseNum(t){
  t=String(t).trim().replace(/\s+/g,'').replace(/,/g,'.').replace(/−/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g,m=>'^'+[...m].map(c=>SUP[c]).join(''));
  t=t.replace(/^10\^\(?([-+]?\d+)\)?$/,'1e$1').replace(/[·×*xX]10\^?\(?([-+]?\d+)\)?$/,'e$1');
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)?parseFloat(t):NaN;
}
/* n significant digits, as text (plain, or with a power of ten in HTML) */
function sig(v,n=3){
  if(!Number.isFinite(v))return '?';if(v===0)return '0';
  const e=Math.floor(Math.log10(Math.abs(v)));
  if(e>=-3&&e<6){const d=Math.max(0,n-1-e);return (+v.toFixed(d)).toFixed(d)}
  const m=v/10**e;return `${m.toFixed(n-1)}·10<sup>${String(e).replace('-','−')}</sup>`;
}
/* the same for use inside a formula ($...$) */
const tex=(v,n=3)=>sig(v,n).replace(/·10<sup>(.*?)<\/sup>/,(_,e)=>`*10^{${e.replace('−','-')}}`);
const sigPlain=(v,n=3)=>sig(v,n).replace(/<sup>(.*?)<\/sup>/,'^$1').replace('−','-');
/* judge a number: a field has v (right value), tol (default 1.5 %), d = [[wrong value, what went wrong, tol?], ...] */
function judge(f,x){
  const rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(b),1e-300),tol=f.tol??.015;
  if(rel(x,f.v)<=tol)return {ok:true,msg:'Right.'};
  for(const [w,why,t] of f.d||[])if(Number.isFinite(w)&&rel(x,w)<=(t??.012)&&Math.abs(x-w)<Math.abs(x-f.v))return {ok:false,msg:why};
  if(Math.sign(x)!==Math.sign(f.v)&&rel(-x,f.v)<=tol)return {ok:false,msg:'The size is right, but the sign is wrong.'};
  const r=x/f.v,p=Math.log10(Math.abs(r));
  if(r>0&&Math.abs(p-Math.round(p))<.01&&Math.round(p)!==0)return {ok:false,msg:'The digits are right, but the power of ten is wrong. Check the units, for example mm and m.'};
  if(rel(x,f.v)<.08)return {ok:false,msg:'Close, but not right. Keep four digits in the steps before, and round only at the end.'};
  return {ok:false,msg:f.miss||'Not right. Look at the formula again, and check the units.'};
}
/* a block of number fields. F: [{id,l,u,v,tol,d,miss}], st: {got:{id:'own'|'shown'},tries:{id:n}}, done(id) is called for each right answer */
function fieldsHtml(F,st,pfx){
  return `<div class="num">${F.map(f=>{const g=st.got[f.id];return `<div class="f${g?' good':''}" data-f="${f.id}"><label for="${pfx}-${f.id}">${T(f.l)}</label><div class="in2"><input id="${pfx}-${f.id}" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" ${g?`value="${sigPlain(f.v,f.n||3)}" disabled`:''}><span class="u">${T(f.u||'')}</span>${g?'':'<button class="chk">Check</button>'}</div><p class="msg" role="status">${g?(g==='own'?'Right.':'Shown. Try this step again with new numbers.'):''}</p></div>`}).join('')}</div>`;
}
function fieldsWire(root,F,st,done){
  for(const box of $$('.f',root)){
    const f=F.find(x=>x.id===box.dataset.f),inp=$('input',box),msg=$('.msg',box),btn=$('.chk',box);if(!f||!btn)continue;
    const good=how=>{st.got[f.id]=how;box.className='f good';inp.value=sigPlain(f.v,f.n||3);inp.disabled=true;btn.remove();$('.show',box)?.remove();msg.textContent=how==='own'?'Right.':'Shown. Try this step again with new numbers.';done(f.id,how)};
    const go=()=>{
      const x=parseNum(inp.value);
      if(Number.isNaN(x)){box.className='f bad';msg.textContent='Write a number, for example 0.012 or 1.2·10^-2.';return}
      const j=judge(f,x);
      if(j.ok)return good('own');
      st.tries[f.id]=(st.tries[f.id]||0)+1;box.className='f bad';msg.innerHTML=T(j.msg);
      if(st.tries[f.id]>=3&&!$('.show',box)){const b=document.createElement('button');b.className='link show';b.textContent='Show the number';b.onclick=()=>good('shown');$('.in2',box).append(b)}
      done(null);
    };
    btn.onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()};
  }
}

/* ---------- small things for all pages ---------- */
/* a shuffled order that stays the same for one student and one question */
function order(n,seed){const a=[...Array(n).keys()];let s=seed>>>0||1;for(let i=n-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const hash=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
/* the app works without network: a service worker that covers only this folder */
function offline(){
  if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{}));
}
const noSave=()=>store.ok()?'':'<p class="box" style="border-color:var(--red)"><b>This browser does not save anything now</b> (for example in a private window). You can use the page, but what you mark or answer is lost when you close it.</p>';
const CHECK='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';

/* ---------- drawing ---------- */
const f1=v=>(+v).toFixed(1);
/* a straight arrow */
function arr(x1,y1,x2,y2,c='var(--ink)',w=2.4){
  const a=Math.atan2(y2-y1,x2-x1),p=d=>`${f1(x2+10*Math.cos(a+d))},${f1(y2+10*Math.sin(a+d))}`;
  return `<path d="M${f1(x1)},${f1(y1)}L${f1(x2-6*Math.cos(a))},${f1(y2-6*Math.sin(a))}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><polygon points="${f1(x2)},${f1(y2)} ${p(Math.PI-.42)} ${p(Math.PI+.42)}" fill="${c}"/>`;
}
/* a wavy arrow, for radiation */
function wavy(x1,y1,x2,y2,c='var(--red)',w=2.2){
  const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),n=Math.max(2,Math.round((L-12)/12)),ux=Math.cos(a),uy=Math.sin(a);
  let d=`M${f1(x1)},${f1(y1)}`;
  for(let i=0;i<n;i++){const t0=(L-12)*i/n,t1=(L-12)*(i+1)/n,tm=(t0+t1)/2,s=i%2?-5:5;d+=`Q${f1(x1+ux*tm-uy*s*2)},${f1(y1+uy*tm+ux*s*2)} ${f1(x1+ux*t1)},${f1(y1+uy*t1)}`}
  const p=q=>`${f1(x2+10*Math.cos(a+q))},${f1(y2+10*Math.sin(a+q))}`;
  return `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><polygon points="${f1(x2)},${f1(y2)} ${p(Math.PI-.42)} ${p(Math.PI+.42)}" fill="${c}"/>`;
}
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
/* the fin that the new pages of section 1 use (not the fin of HC1 and CE1) */
const FIN={k:60,L:.08,H:.008,Tb:370,Ta:295,h:30};
/* a wide fin divided into N pieces, as in HC1: node 0 is the base, the end surface is cooled too. Returns the N+1 temperatures. */
function finPieces({k,L,H,Tb,Ta,h},N){
  const dx=L/N,G=k*H/dx,a=[],b=[],c=[],d=[];
  for(let i=1;i<=N;i++){const hA=i<N?h*2*dx:h*(dx+H);a.push(i>1?-G:0);b.push((i<N?2*G:G)+hA);c.push(i<N?-G:0);d.push(hA*Ta+(i===1?G*Tb:0))}
  for(let i=1;i<N;i++){const m=a[i]/b[i-1];b[i]-=m*c[i-1];d[i]-=m*d[i-1]}
  const T=Array(N);T[N-1]=d[N-1]/b[N-1];for(let i=N-2;i>=0;i--)T[i]=(d[i]-c[i]*T[i+1])/b[i];
  return [Tb,...T];
}
/* the exact 1D solution for the same fin (cooled end) */
function finExact({k,L,H,Tb,Ta,h},x){const m=Math.sqrt(2*h/(k*H)),a=h/(m*k);return Ta+(Tb-Ta)*(Math.cosh(m*(L-x))+a*Math.sinh(m*(L-x)))/(Math.cosh(m*L)+a*Math.sinh(m*L))}

/* make long formula lines smaller until they fit in the width (as the quiz pages do with their handwritten lines) */
function fit(root=document){
  for(const e of $$('.eq',root)){
    e.style.fontSize='';const W=e.clientWidth,w=e.scrollWidth;
    if(W>60&&w>W)e.style.fontSize=Math.max(11,parseFloat(getComputedStyle(e).fontSize)*(W-4)/w-.1)+'px';
  }
}
addEventListener('resize',()=>fit());
document.fonts?.ready?.then(()=>fit());
