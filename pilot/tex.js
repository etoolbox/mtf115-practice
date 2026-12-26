/* MTF115 course app. Formulas of the question library and the theory highlights, drawn with KaTeX (katex.min.js, in this folder).
   The texts come from the LaTeX files of the course. A formula is a <span class="tex"> with the LaTeX text inside. */
'use strict';
const TEXMACROS={'\\e':'\\cdot 10^{#1}','\\Nu':'\\mathit{Nu}','\\Rey':'\\mathit{Re}','\\Pra':'\\mathit{Pr}','\\Ra':'\\mathit{Ra}','\\Gr':'\\mathit{Gr}','\\Bi':'\\mathit{Bi}','\\qf':"q''",'\\hm':'\\overline{h}','\\Tair':'T_\\infty','\\eps':'\\varepsilon','\\dd':'\\mathrm{d}',
 '\\degC':'\\,{}^\\circ\\text{C}','\\WmK':'\\text{W/(m\\,K)}','\\WmmK':'\\text{W/(m}^2\\,\\text{K)}','\\Wmm':'\\text{W/m}^2','\\Wmmm':'\\text{W/m}^3','\\mmKW':'\\text{m}^2\\,\\text{K/W}','\\JkgK':'\\text{J/(kg\\,K)}','\\kgmmm':'\\text{kg/m}^3','\\mms':'\\text{m}^2\\text{/s}','\\unit':'\\,\\text{#1}','\\xspace':''};
const texDraw=(e,t,display,more)=>{try{katex.render(t,e,{displayMode:display,macros:{...TEXMACROS,...more},throwOnError:false,strict:false,trust:false,output:'html'})}catch{e.textContent=t}};
function texify(root=document){
  for(const e of $$('.tex:not([data-ok])',root)){
    const t=e.textContent;e.dataset.ok='1';
    if(typeof katex==='undefined')continue;                       /* without KaTeX the LaTeX text stays readable */
    if(e.dataset.d==='1')e._t=t;
    texDraw(e,t,e.dataset.d==='1');
  }
  fitTex(root);
}
/* A formula on its own line that is wider than the page (on a phone):
   1. a little too wide: make it a little smaller;
   2. much too wide: draw it as a formula in the text, which may break into several lines after =, + and −;
   3. if a part is still too wide (a long fraction): make it smaller, and at last let the reader scroll it. */
function fitTex(root=document){
  if(typeof katex==='undefined')return;
  for(const e of $$('.tex[data-d="1"]',root)){
    if(!e._t)continue;
    if(e.classList.contains('wrap')){e.classList.remove('wrap');texDraw(e,e._t,true)}
    e.style.fontSize='';
    const W=e.clientWidth;let w=e.scrollWidth;
    if(!(W>60&&w>W+1))continue;
    if((W-3)/w>=.84){e.style.fontSize=(W-3)/w+'em';continue}
    if(!/\\begin\{/.test(e._t)){e.classList.add('wrap');texDraw(e,e._t,false,{'\\frac':'\\dfrac'});w=e.scrollWidth}
    if(w>W+1)e.style.fontSize=Math.max(.62,(W-3)/w)+'em';
  }
}
let texW=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==texW){texW=innerWidth;fitTex()}});
document.fonts?.ready?.then(()=>fitTex());
/* a page that reads a data file of its own: load it, then start */
function loadData(files,then){
  let left=files.length,bad=false;
  if(!left)return then();
  for(const f of files){const s=document.createElement('script');s.src=f;s.onload=()=>{if(--left===0&&!bad)then()};s.onerror=()=>{if(!bad){bad=true;const m=$('main .in');if(m)m.innerHTML='<p class="box" style="border-color:var(--red)"><b>The page could not load its texts.</b> Check the network and open the page again. <a href="./">All parts of the course</a></p>'}};document.head.append(s)}
}
