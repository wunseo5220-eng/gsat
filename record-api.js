// 우리 반 기록: 구글 시트(Apps Script 웹 앱) 연결
// 선생님이 배포한 웹 앱 주소를 아래 따옴표 안에 넣으면 기록 기능이 켜집니다.
const RECORD_URL = "";

const recordReady = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(RECORD_URL);
async function saveScore(name, score, sec){
  // Apps Script는 다른 사이트의 응답 읽기를 막으므로 보내기만 합니다.
  await fetch(RECORD_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({name,score,sec})});
}
async function loadScores(){
  const r = await fetch(RECORD_URL+"?t="+Date.now());
  const j = await r.json();
  if(!j.ok) throw new Error(j.error||"load");
  return j.rows;
}
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const memo = { get(k){try{return localStorage.getItem(k)||""}catch(e){return ""}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}} };
