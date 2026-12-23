// 우리 반 기록: 구글 시트(Apps Script 웹 앱) 연결
// 선생님이 배포한 웹 앱 주소를 아래 따옴표 안에 넣으면 기록 기능이 켜집니다.
const RECORD_URL = "https://script.google.com/macros/s/AKfycbwz_h6hbELP0Mdekn7cAwiA8I8qG6GsslmoVfYM-Wn_Lh4xEJFeIsHjXoibXstpSsjQ/exec";

const recordReady = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(RECORD_URL);
async function saveScore(rec){
  // rec = {cls, test, name, total, solved, correct, sec}
  // Apps Script는 다른 사이트의 응답 읽기를 막으므로 보내기만 합니다.
  await fetch(RECORD_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(rec)});
}
async function loadScores(){
  const r = await fetch(RECORD_URL+"?t="+Date.now());
  const j = await r.json();
  if(!j.ok) throw new Error(j.error||"load");
  return j.rows.map(r=>({...r,cls:fixCls(r.cls)}));
}
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// 사이트에 보이는 이름은 가운데 글자를 가림 (시트의 mask_와 같은 규칙)
const maskName = n => {const c=Array.from(String(n));return c.length<=1?n:c.length===2?c[0]+"*":c[0]+"*".repeat(c.length-2)+c[c.length-1]};
const CLASSES = ["A반","B반","C반"];
// 예전 이름(1·2·3반)으로 저장된 기록은 A·B·C반으로 바꿔 보여 줌
const OLD_CLS = {"1반":"A반","2반":"B반","3반":"C반"};
const fixCls = c => OLD_CLS[c] || c;
const memo = { get(k){try{const v=localStorage.getItem(k)||"";return k==="gsat-cls"?fixCls(v):v}catch(e){return ""}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}} };

// 결과 화면에 붙이는 '내 점수 기록하기' 상자 (모든 페이지 공용)
// rec = {test, total, solved, correct, sec}
function mountSave(box, rec){
  if(!box) return;
  if(!recordReady()){box.innerHTML="";return}
  const wrong=rec.solved-rec.correct, score=Math.round(rec.correct/rec.total*100);
  const m=Math.floor(rec.sec/60), s=rec.sec%60;
  box.innerHTML=`<div style="border:3px solid #ff8a3d;border-radius:20px;padding:16px 18px;margin:14px 0;background:rgba(255,138,61,.06)">
    <div style="font-size:19px;margin-bottom:10px">📈 내 점수 기록하기 <span style="font-size:14px;opacity:.7">· ${esc(rec.test)}</span></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:12px;text-align:center">
      ${[["시간 안에 푼 문제",rec.solved+" / "+rec.total],["맞은 문제",rec.correct],["틀린 문제",wrong],["점수",score+"점"],["걸린 시간",`${m}분 ${s}초`]]
        .map(([k,v])=>`<div style="border:2px solid rgba(127,127,127,.25);border-radius:14px;padding:8px 6px"><div style="font-size:13px;opacity:.75">${k}</div><div style="font-size:22px;font-weight:700">${v}</div></div>`).join("")}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <select class="sv-cls" style="font:inherit;font-size:18px;padding:8px 10px;border-radius:12px;border:2px solid rgba(127,127,127,.4);background:transparent;color:inherit">
        <option value="">반 선택</option>${CLASSES.map(c=>`<option value="${c}">${c}</option>`).join("")}
      </select>
      <input class="sv-who" maxlength="20" placeholder="이름" style="font:inherit;font-size:18px;padding:8px 12px;border-radius:12px;border:2px solid rgba(127,127,127,.4);flex:1;min-width:170px;background:transparent;color:inherit">
      <button class="sv-btn" type="button" style="font:inherit;font-size:18px;border:0;border-radius:12px;padding:8px 20px;background:#ff8a3d;color:#fff;cursor:pointer">기록하기</button>
    </div>
    <div class="sv-msg" style="margin-top:8px;font-size:15px;opacity:.8"></div>
    <div style="margin-top:4px;font-size:13px;opacity:.7">우리 반 기록 페이지에는 이름 가운데 글자가 가려져 보입니다 (예: 김*수).</div>
    <div style="margin-top:6px;font-size:14px"><a href="record.html" style="color:#c45a12">우리 반 기록 보러 가기 →</a></div>
  </div>`;
  const cls=box.querySelector(".sv-cls"),who=box.querySelector(".sv-who"),btn=box.querySelector(".sv-btn"),msg=box.querySelector(".sv-msg");
  who.value=memo.get("gsat-who");
  if(CLASSES.includes(memo.get("gsat-cls")))cls.value=memo.get("gsat-cls");
  btn.onclick=async()=>{
    const n=who.value.trim(),c=cls.value;
    if(!c){msg.textContent="반을 선택하세요.";cls.focus();return}
    if(!n){msg.textContent="이름을 입력하세요.";who.focus();return}
    btn.disabled=true;btn.textContent="저장 중…";memo.set("gsat-who",n);memo.set("gsat-cls",c);cls.disabled=true;
    try{
      await saveScore({cls:c,test:rec.test,name:n,total:rec.total,solved:rec.solved,correct:rec.correct,sec:rec.sec});
      btn.textContent="저장됨 ✅";msg.textContent=`${c} ${n} · ${rec.test} · ${score}점 기록했습니다.`;
    }catch(e){btn.disabled=false;cls.disabled=false;btn.textContent="다시 시도";msg.textContent="인터넷 연결을 확인하고 다시 눌러 주세요."}
  };
}
