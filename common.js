// 공통 머리말·메뉴
function mountHeader(active, title, sub){
  const pages=[["index.html","🏠 시간표"],["warmup.html","⚡ 워밍업 계산"],["practice.html","📘 유형별 연습"],["mock.html","⏱️ 모의고사"]];
  const h=document.createElement("header");
  h.innerHTML=`<div class="sky"><div class="hero">
    <div class="sign"><h1>${title}</h1></div>
    <p>${sub}</p><div class="crowd">🐰🦊🐘🦥🐑🦁</div></div>
    <div class="city"><div class="b"></div><div class="b"></div><div class="b"></div><div class="b"></div><div class="b"></div><div class="b"></div></div></div>
    <div class="grass"></div>
    <nav class="nav">${pages.map(([u,t])=>`<a href="${u}" class="${u===active?"on":""}">${t}</a>`).join("")}</nav>`;
  document.body.prepend(h);
}
const NUM=["①","②","③","④","⑤"];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fmt(n){return Number.isInteger(n)?n.toLocaleString("ko-KR"):String(+n.toFixed(2))}
