// 유형별 연습문제와 모의고사 문항 (자체 제작)
// ans: 정답 선지 번호(0부터)

const E2=x=>`<span class="expr">${x}</span>`;
const AB2=(a,b)=>`<span class="box">A : ${a}<br>B : ${b}</span>`;
const CMP2=["A &gt; B","A &lt; B","A = B","알 수 없음"];

const TYPES=[
  {id:"salt",name:"🧂 농도",tip:`<span class="hl">소금 = 소금물 × 농도</span> 이 한 줄만 기억합니다.<br><span class="star"></span>물을 넣거나 증발시켜도 <span class="ul">소금 양은 그대로</span>입니다.<br><span class="star"></span>섞는 문제는 소금물 · 농도 · 소금 3칸 표로 풉니다.`},
  {id:"price",name:"🏷️ 원가 · 할인",tip:`<span class="hl">정가 = 원가 × (1 + 이익률)</span>, <span class="hl">판매가 = 정가 × (1 − 할인율)</span><br><span class="star"></span>20% 이익 → ×1.2, 20% 할인 → ×0.8 처럼 <span class="ul">곱하기 한 번</span>으로 바꿉니다.`},
  {id:"speed",name:"🚗 거리 · 속력 · 시간",tip:`<span class="hl">거리 = 속력 × 시간</span> (거 · 속 · 시 3칸 표)<br><span class="star"></span>단위부터 맞춥니다: 분 ↔ 시간, m ↔ km<br><span class="star"></span>마주 보고 걸으면 속력을 <span class="ul">더하고</span>, 기차 통과는 <span class="ul">기차 길이도 더합니다</span>.`},
  {id:"work",name:"🛠️ 일의 양",tip:`<span class="hl">전체 일 = 1</span> 로 둡니다.<br><span class="star"></span>6일 걸리면 하루에 1/6, 12일 걸리면 하루에 1/12<br><span class="star"></span>함께 하면 하루 일한 양을 <span class="ul">더합니다</span>.`},
  {id:"case",name:"🎲 경우의 수 · 확률",tip:`<span class="star"></span>"그리고"(동시에) → <span class="hl">곱하기</span>, "또는" → <span class="hl">더하기</span><br><span class="star"></span>순서 있게(회장·부회장) 뽑기 → 5×4<br><span class="star"></span>순서 없이(대표 2명) 뽑기 → 5×4÷2`},
  {id:"avg",name:"📊 평균 · 나이",tip:`<span class="hl">합계 = 평균 × 개수</span> 로 바꿔서 풉니다.<br><span class="star"></span>나이 문제는 x년 후 <span class="ul">두 사람 모두 x살씩</span> 늘어납니다.`},
  {id:"data",name:"📈 자료해석",tip:`<span class="hl">증가율 = 증가량 ÷ 작년 값 × 100</span><br><span class="hl">비중 = 부분 ÷ 전체 × 100</span><br><span class="star"></span>"증가했다/감소했다"는 <span class="ul">눈으로만</span> 비교합니다. 계산은 마지막 수단.`},
];

const T=(rows)=>`<table class="t">${rows.map((r,i)=>`<tr>${r.map(c=>i===0?`<th>${c}</th>`:`<td${String(c).startsWith("*")?' class="key"':""}>${String(c).replace(/^\*/,"")}</td>`).join("")}</tr>`).join("")}</table>`;

const SALES=T([["제품","2024년","2025년"],["A","200","250"],["B","400","440"],["C","150","120"],["D","250","290"],["합계","1,000","1,100"]]);
const SALES_CAP=`<div style="font-size:16px;color:var(--sub)">[표] 제품별 판매량 (단위: 개)</div>`+SALES;

const PRACTICE=[
  // 농도
  {type:"salt",q:"10% 소금물 200g과 5% 소금물 300g을 섞으면 몇 %의 소금물이 되는가?",ch:["6%","7%","7.5%","8%"],ans:1,
   sol:T([["","소금물","농도","소금"],["A","200g","10%","20g"],["B","300g","5%","15g"],["합","*500g","?","*35g"]])+`35 ÷ 500 × 100 = <span class="hl">7%</span>`},
  {type:"salt",q:"12% 소금물 300g에 물 100g을 더 넣으면 몇 %가 되는가?",ch:["8%","9%","10%","11%"],ans:1,
   sol:`소금: 300 × 0.12 = 36g → <span class="ul">물을 넣어도 36g 그대로</span><br>소금물: 300 + 100 = 400g<br>36 ÷ 400 × 100 = <span class="hl">9%</span>`},
  {type:"salt",q:"8% 소금물 500g에서 물 100g을 증발시키면 몇 %가 되는가?",ch:["9%","10%","11%","12%"],ans:1,
   sol:`소금: 500 × 0.08 = 40g (그대로)<br>소금물: 500 − 100 = 400g<br>40 ÷ 400 × 100 = <span class="hl">10%</span>`},
  {type:"salt",q:"4% 소금물 300g에 소금을 몇 g 더 넣어야 20% 소금물이 되는가?",ch:["40g","50g","60g","75g"],ans:2,
   sol:`넣는 소금을 x g이라 하면<br>소금: 12 + x, 소금물: 300 + x<br>12 + x = 0.2 × (300 + x) → 12 + x = 60 + 0.2x → 0.8x = 48 → <span class="hl">x = 60</span><br><span class="star"></span>선지 대입이 더 빠릅니다: (12+60) ÷ 360 = 0.2 ✔`},
  // 원가
  {type:"price",q:"원가 8,000원인 물건에 25% 이익을 붙여 정가를 정했다. 정가에서 10% 할인하여 팔면 이익은 얼마인가?",ch:["800원","1,000원","1,200원","1,500원"],ans:1,
   sol:`정가: 8,000 × 1.25 = 10,000원<br>판매가: 10,000 × 0.9 = 9,000원<br>이익: 9,000 − 8,000 = <span class="hl">1,000원</span>`},
  {type:"price",q:"정가 20,000원인 상품을 15% 할인하면 판매가는 얼마인가?",ch:["15,000원","16,500원","17,000원","18,500원"],ans:2,
   sol:`20,000 × 0.85 = <span class="hl">17,000원</span><br><span class="star"></span>20,000의 10% = 2,000, 5% = 1,000 → 3,000원 할인`},
  {type:"price",q:"원가에 40% 이익을 붙여 정가를 정하고, 정가의 20%를 할인해 팔았더니 이익이 1,200원이었다. 원가는 얼마인가?",ch:["8,000원","10,000원","12,000원","15,000원"],ans:1,
   sol:`원가를 x라 하면 판매가 = x × 1.4 × 0.8 = 1.12x<br>이익 = 1.12x − x = 0.12x = 1,200 → <span class="hl">x = 10,000원</span>`},
  // 거속시
  {type:"speed",q:"시속 60km로 2시간 30분 동안 달린 거리는?",ch:["120km","130km","150km","165km"],ans:2,
   sol:`2시간 30분 = <span class="ul">2.5시간</span><br>60 × 2.5 = <span class="hl">150km</span>`},
  {type:"speed",q:"A에서 B까지 갈 때는 시속 6km, 올 때는 시속 4km로 걸어 모두 5시간이 걸렸다. A와 B 사이의 거리는?",ch:["10km","12km","14km","15km"],ans:1,
   sol:T([["","거리","속력","시간"],["갈 때","x","6","x/6"],["올 때","x","4","x/4"]])+`x/6 + x/4 = 5 → 양변 ×12 → 2x + 3x = 60 → <span class="hl">x = 12km</span>`},
  {type:"speed",q:"둘레 1.2km 트랙의 같은 지점에서 두 사람이 반대 방향으로 동시에 출발했다. 각각 분속 70m, 50m일 때 처음 만나는 것은 몇 분 후인가?",ch:["8분","10분","12분","15분"],ans:1,
   sol:`반대 방향 → 속력을 <span class="ul">더한다</span>: 70 + 50 = 120m/분<br>1.2km = 1,200m → 1,200 ÷ 120 = <span class="hl">10분</span>`},
  {type:"speed",q:"길이 200m인 기차가 초속 20m로 길이 600m인 터널을 완전히 통과하는 데 걸리는 시간은?",ch:["30초","35초","40초","45초"],ans:2,
   sol:`완전히 통과 → 터널 + <span class="ul">기차 길이</span> = 600 + 200 = 800m<br>800 ÷ 20 = <span class="hl">40초</span>`},
  // 일
  {type:"work",q:"A가 혼자 하면 6일, B가 혼자 하면 12일 걸리는 일을 둘이 함께 하면 며칠 걸리는가?",ch:["3일","4일","5일","6일"],ans:1,
   sol:`하루에 A: 1/6, B: 1/12<br>함께: 1/6 + 1/12 = 2/12 + 1/12 = 3/12 = 1/4 → <span class="hl">4일</span>`},
  {type:"work",q:"A관으로는 3시간, B관으로는 6시간 걸려 가득 차는 물탱크가 있다. 두 관을 함께 쓰면 몇 시간 걸리는가?",ch:["1시간","1.5시간","2시간","2.5시간"],ans:2,
   sol:`1/3 + 1/6 = 2/6 + 1/6 = 1/2 → <span class="hl">2시간</span>`},
  {type:"work",q:"A가 혼자 하면 12일 걸리는 일을 A가 4일 동안 하고, 나머지를 B가 6일 만에 끝냈다. B가 혼자 하면 며칠 걸리는가?",ch:["8일","9일","10일","12일"],ans:1,
   sol:`A가 4일 동안 한 일: 4 × 1/12 = 1/3<br>남은 일: 2/3 → B가 6일 → 하루에 2/3 ÷ 6 = 1/9 → <span class="hl">9일</span>`},
  // 경우의 수
  {type:"case",q:"서로 다른 셔츠 4벌과 바지 3벌이 있다. 셔츠와 바지를 하나씩 골라 입는 방법의 수는?",ch:["7가지","10가지","12가지","14가지"],ans:2,
   sol:`셔츠 <span class="ul">그리고</span> 바지 → 곱하기: 4 × 3 = <span class="hl">12가지</span>`},
  {type:"case",q:"5명 중에서 대표 1명과 부대표 1명을 뽑는 방법의 수는?",ch:["10가지","15가지","20가지","25가지"],ans:2,
   sol:`대표 5명 중 1명, 부대표 남은 4명 중 1명 → 5 × 4 = <span class="hl">20가지</span> (순서 있음)`},
  {type:"case",q:"5명 중에서 청소 당번 2명을 뽑는 방법의 수는?",ch:["10가지","15가지","20가지","25가지"],ans:0,
   sol:`순서 없음 → 5 × 4 ÷ 2 = <span class="hl">10가지</span><br><span class="star"></span>(철수, 영희)와 (영희, 철수)는 같은 경우라서 ÷2`},
  {type:"case",q:"주사위 2개를 동시에 던질 때 두 눈의 합이 7이 될 확률은?",ch:["1/12","1/9","1/6","1/4"],ans:2,
   sol:`전체: 6 × 6 = 36가지<br>합 7: (1,6)(2,5)(3,4)(4,3)(5,2)(6,1) = 6가지<br>6/36 = <span class="hl">1/6</span>`},
  // 평균·나이
  {type:"avg",q:"세 번의 시험 평균이 80점이다. 네 번째 시험에서 몇 점을 받아야 네 번의 평균이 82점이 되는가?",ch:["84점","86점","88점","90점"],ans:2,
   sol:`세 번 합계: 80 × 3 = 240<br>네 번 합계: 82 × 4 = 328<br>328 − 240 = <span class="hl">88점</span>`},
  {type:"avg",q:"현재 아버지는 45세, 아들은 15세이다. 몇 년 후에 아버지 나이가 아들 나이의 2배가 되는가?",ch:["10년","12년","15년","20년"],ans:2,
   sol:`45 + x = 2 × (15 + x) → 45 + x = 30 + 2x → <span class="hl">x = 15</span><br><span class="star"></span>확인: 60세, 30세 ✔`},
  // 자료해석
  {type:"data",q:SALES_CAP+"2024년 대비 2025년 판매량 증가율이 가장 높은 제품은?",ch:["A","B","C","D"],ans:0,
   sol:`A: 50 ÷ 200 = <span class="hl">25%</span><br>B: 40 ÷ 400 = 10%<br>C: 감소<br>D: 40 ÷ 250 = 16%<br><span class="star"></span>증가량은 A가 50, D가 40인데 A는 작년 값(분모)도 더 작아서 계산 없이 A가 크다는 걸 알 수 있습니다.`},
  {type:"data",q:SALES_CAP+"2025년 전체 판매량에서 B가 차지하는 비중은?",ch:["30%","35%","40%","44%"],ans:2,
   sol:`440 ÷ 1,100 × 100 = <span class="hl">40%</span><br><span class="star"></span>1,100의 40% = 440 처럼 선지를 거꾸로 곱해 보면 빠릅니다.`},
  {type:"data",q:SALES_CAP+"다음 설명 중 옳지 <b>않은</b> 것은?",ch:["전체 판매량은 10% 증가했다.","C의 판매량은 감소했다.","D의 증가량은 A보다 크다.","2024년 B의 비중은 40%이다."],ans:2,
   sol:`① 100 ÷ 1,000 = 10% ✔<br>② 150 → 120 ✔<br>③ D +40, A +50 → <span class="hl">D가 더 작다 ✘</span><br>④ 400 ÷ 1,000 = 40% ✔<br><span class="star"></span>쉬운 선지(②)부터 지우고, 계산은 마지막에.`},
];

// 문제집 구조에 맞춰 추가한 유형 (앞 19문항 대비)
TYPES.unshift(
  {id:"calc",name:"🧮 식의 값 (음수·√)",tip:`<span class="hl">곱셈·나눗셈 먼저, 덧셈·뺄셈은 나중</span><br><span class="star"></span>음수 × 음수 = 양수, (−2)<sup>3</sup>처럼 <span class="ul">홀수 번 곱하면 음수</span><br><span class="star"></span>√는 문자처럼: ${R(3,2)} + ${R(3,5)} = ${R(3,7)} (√ 안이 같을 때만)<br><span class="star"></span>${R(12)} = ${R(3,2)}, ${R(8)} = ${R(2,2)} (안에서 4를 빼내기)`},
  {id:"cmp",name:"⚖️ 대소 비교",tip:`<span class="hl">끝까지 계산하지 않습니다.</span><br><span class="star"></span>한쪽을 2배·반으로 바꿔 모양을 맞추기: 213×64 = 426×32<br><span class="star"></span>나눗셈은 B를 곱해서 비교: A÷601 vs 9 → 601×9와 비교<br><span class="star"></span>분수는 <span class="ul">엇갈려 곱하기</span>: ${F(13,20)} vs ${F(2,3)} → 13×3 vs 2×20`},
  {id:"sym",name:"🔣 기호 연산",tip:`<span class="hl">기호를 규칙대로 바꿔 쓰기만 하면 됩니다.</span><br><span class="star"></span>A 자리에 앞 숫자, B 자리에 뒤 숫자<br><span class="star"></span><span class="ul">괄호 안부터</span> 계산해서 숫자 하나로 만든 뒤 바깥 기호 적용`},
  {id:"hal",name:"📏 할·푼·리",tip:`<span class="hl">할 = 0.1 (10%) · 푼 = 0.01 (1%) · 리 = 0.001 (0.1%)</span><br><span class="star"></span>3할 6푼 5리 = 0.365 → 소수 셋째 자리까지 그대로 적기<br><span class="star"></span>단위 먼저: 1L = 1,000mL, 1km = 1,000m<br><span class="star"></span>성공률: 성공 ÷ 전체 → 0.45 = 4할 5푼`},
);
TYPES.splice(TYPES.findIndex(t=>t.id==="avg")+1,0,
  {id:"eq",name:"🐔 개수 맞히기 (연립)",tip:`<span class="hl">"모두 한쪽이라면?"</span> 으로 시작합니다.<br><span class="star"></span>닭·토끼 50마리, 다리 140개 → 모두 닭이면 100개, 40개 부족 → 토끼 한 마리당 +2 → 20마리<br><span class="star"></span>선지를 하나씩 대입해 보는 것도 빠른 방법`});

PRACTICE.push(
  {type:"calc",q:E2("(−3)<sup>2</sup> − 2<sup>3</sup> = ( )"),ch:["−17","−1","1","17"],ans:2,sol:`(−3)<sup>2</sup> = 9 (음수 두 번 → 양수), 2<sup>3</sup> = 8 → 9 − 8 = <span class="hl">1</span>`},
  {type:"calc",q:E2(`${R(3,2)} + ${R(12)} = ( )`),ch:[R(15),R(3,3),R(3,4),R(15,2)],ans:2,sol:`${R(12)} = ${R(3,2)} → ${R(3,2)} + ${R(3,2)} = <span class="hl">${R(3,4)}</span>`},
  {type:"calc",q:E2(`${F(1,2,1)} + ${F(2,3)} = ( )`),ch:[F(1,6,1),F(1,6),F(1,5),F(7,6)],ans:1,sol:`${F(3,6,1)} + ${F(4,6)} = <span class="hl">${F(1,6)}</span>`},
  {type:"cmp",q:AB2("213 × 64","426 × 31"),ch:CMP2,ans:0,sol:`213 × 64 = 426 × 32 &gt; 426 × 31 → <span class="hl">A &gt; B</span>`},
  {type:"cmp",q:AB2("5,412 ÷ 601","9"),ch:CMP2,ans:0,sol:`601 × 9 = 5,409 &lt; 5,412 → A는 9보다 조금 큼 → <span class="hl">A &gt; B</span>`},
  {type:"cmp",q:AB2(F(13,20),F(2,3)),ch:CMP2,ans:1,sol:`엇갈려 곱하기: 13 × 3 = 39, 2 × 20 = 40 → 39 &lt; 40 → <span class="hl">A &lt; B</span>`},
  {type:"sym",q:`<span class="box">A◇B = A×B+A<br>A☆B = A−B×2</span><br>${E2("4◇5")}`,ch:["20","24","25","29"],ans:1,sol:`4 × 5 + 4 = <span class="hl">24</span>`},
  {type:"sym",q:`<span class="box">A◇B = A×B+A<br>A☆B = A−B×2</span><br>${E2("10☆(2◇3)")}`,ch:["−6","4","6","16"],ans:0,sol:`괄호 먼저: 2◇3 = 6 + 2 = 8<br>10☆8 = 10 − 16 = <span class="hl">−6</span>`},
  {type:"sym",q:`<span class="box">A◇B = A×B+A<br>A☆B = A−B×2</span><br>${E2("(6☆1)◇2")}`,ch:["8","10","12","14"],ans:2,sol:`6☆1 = 6 − 2 = 4<br>4◇2 = 8 + 4 = <span class="hl">12</span>`},
  {type:"hal",q:"1,500의 2할 4푼은?",ch:["3.6","36","360","3,600"],ans:2,sol:`0.24 × 1,500 = <span class="hl">360</span>`},
  {type:"hal",q:"9L의 6푼은?",ch:["5.4mL","54mL","540mL","5,400mL"],ans:2,sol:`9L = 9,000mL → 9,000 × 0.06 = <span class="hl">540mL</span>`},
  {type:"hal",q:"30번 던져 12번 성공했을 때 성공률은?",ch:["4할","4푼","4리","4할 4푼"],ans:0,sol:`12 ÷ 30 = 0.4 → <span class="hl">4할</span>`},
  {type:"eq",q:"500원짜리와 100원짜리 동전이 모두 20개 있고, 합계는 4,400원이다. 500원짜리 동전은 몇 개인가?",ch:["4개","5개","6개","7개"],ans:2,sol:`모두 100원이면 2,000원 → 2,400원 부족<br>500원으로 한 개 바꿀 때마다 +400원 → 2,400 ÷ 400 = <span class="hl">6개</span>`},
  {type:"eq",q:"20문제 퀴즈에서 맞히면 5점, 틀리면 3점이 깎인다. 총점이 52점이면 맞힌 문제는?",ch:["12개","13개","14개","15개"],ans:2,sol:`모두 맞히면 100점 → 48점 모자람<br>한 문제 틀릴 때마다 8점(5 + 3)씩 줄어듦 → 48 ÷ 8 = 6개 틀림 → <span class="hl">14개</span>`},
  {type:"eq",q:"연속된 세 자연수의 합이 72일 때, 가장 큰 수는?",ch:["23","24","25","26"],ans:2,sol:`가운데 = 72 ÷ 3 = 24 → 23, 24, <span class="hl">25</span>`},
);
