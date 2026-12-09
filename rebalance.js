// 정답 위치가 한쪽(②·③)으로 몰리지 않도록, 숫자 선지 문항의 선지 값을 다시 배치한다.
// 선지는 작은 수부터 큰 수 순서를 유지하고, 정답 값과 풀이는 바꾸지 않는다.
(function(){
  const NUMRE=/^(−|-)?([\d,]+(?:\.\d+)?)(\D*)$/;
  const parse=s=>{const m=String(s).match(NUMRE);if(!m)return null;return{v:(m[1]?-1:1)*parseFloat(m[2].replace(/,/g,"")),dec:(m[2].split(".")[1]||"").length,comma:m[2].includes(","),suf:m[3]}};
  const fmtN=(v,dec,comma,suf)=>{let s=Math.abs(v).toFixed(dec);if(comma||Math.abs(v)>=1000){const [a,b]=s.split(".");s=Number(a).toLocaleString("ko-KR")+(b?"."+b:"")}return (v<0?"−":"")+s+suf};
  // 선지 간격이 고른 경우만 (0.36 / 3.6 / 36처럼 자릿수 함정 선지는 그대로 둔다)
  const evenGaps=ps=>{const g=ps.slice(1).map((p,j)=>p.v-ps[j].v);return Math.max(...g)<=2*Math.min(...g)};
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  MOCKS.forEach(m=>{
    const cnt=[0,0,0,0],elig=[];
    m.qs.forEach((q,i)=>{
      const ps=q.ch.map(parse);
      const ok=ps.every(p=>p)&&ps.every(p=>p.suf===ps[0].suf)&&!/[①②③④]|함정|선지/.test(q.sol)&&!/년/.test(ps[0].suf)&&(ps.every(p=>p.v>0)||ps.every(p=>p.v<0))&&ps.every((p,j)=>j===0||p.v>ps[j-1].v)&&evenGaps(ps);
      if(ok)elig.push([i,ps]);else cnt[q.ans]++;
    });
    elig.forEach(([i,ps])=>{
      const q=m.qs[i],a=ps[q.ans];
      const gaps=ps.slice(1).map((p,j)=>+(p.v-ps[j].v).toFixed(6));
      const d=Math.min(...gaps.filter(g=>g>0));
      const min=Math.min(...cnt);const cands=[0,1,2,3].filter(t=>cnt[t]===min&&(a.v-t*d>0||ps[0].v<=0));
      const t=cands.length?cands[Math.floor(rnd()*cands.length)]:q.ans;
      if(t!==q.ans){
        const dec=Math.max(...ps.map(p=>p.dec));
        q.ch=[0,1,2,3].map(k=>k===t?q.ch[q.ans]:fmtN(a.v+(k-t)*d,dec,a.comma,a.suf));
        q.ans=t;
      }
      cnt[q.ans]++;
    });
  });
})();
