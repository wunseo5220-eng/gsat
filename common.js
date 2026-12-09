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

// 분수·제곱근 표기
function F(n,d,neg){return `${neg?"−":""}<span class="fr"><i>${n}</i><i>${d}</i></span>`}
function R(x,k){return `${k||""}√<span class="rt">${x}</span>`}
// 묶음 막대그래프 (SVG)
function bars(o){
  const W=560,H=300,L=46,B=44,T=40,plotW=W-L-14,plotH=H-T-B;
  const raw=Math.max(...o.series.flatMap(s=>s.v))*1.1,mag=Math.pow(10,Math.floor(Math.log10(raw/4))),st=[1,2,2.5,5,10].map(k=>k*mag).find(k=>k*4>=raw),max=o.max||st*4;
  const n=o.labels.length,g=plotW/n,bw=Math.min(34,(g*0.7)/o.series.length);
  const col=["#ffb27a","#7fc6f5","#8fd8b0","#b9a6f5"];
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}"><text x="${W/2}" y="22" text-anchor="middle" font-size="16">${o.title}</text><text x="8" y="${T-6}" font-size="12">(${o.unit})</text>`;
  for(let k=0;k<=4;k++){const y=T+plotH-plotH*k/4;s+=`<line x1="${L}" x2="${W-14}" y1="${y}" y2="${y}" stroke="#cfe2ee" stroke-width="1"/><text x="${L-6}" y="${y+4}" font-size="11" text-anchor="end">${Math.round(max*k/4)}</text>`}
  o.labels.forEach((lb,i)=>{const x0=L+g*i+(g-bw*o.series.length)/2;
    o.series.forEach((se,j)=>{const h=plotH*se.v[i]/max,x=x0+j*bw,y=T+plotH-h;
      s+=`<rect x="${x}" y="${y}" width="${bw-3}" height="${h}" fill="${col[j]}" rx="3"/><text x="${x+(bw-3)/2}" y="${y-4}" font-size="11" text-anchor="middle">${se.v[i].toLocaleString("ko-KR")}</text>`});
    s+=`<text x="${L+g*i+g/2}" y="${T+plotH+18}" font-size="12" text-anchor="middle">${lb}</text>`});
  s+=o.series.map((se,j)=>`<rect x="${L+j*110}" y="${H-16}" width="12" height="12" fill="${col[j]}" rx="2"/><text x="${L+j*110+16}" y="${H-6}" font-size="12">${se.name}</text>`).join("");
  return s+"</svg>";
}
