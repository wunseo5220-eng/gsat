// 유형별 랜덤 문제 생성기 (누를 때마다 숫자가 바뀜)
// 수험서 기출유형 구성을 본떠 자체 제작. 정답과 풀이는 코드가 계산한다.
// 각 생성기는 {q, ch, ans, sol} 을 돌려준다. ans: 정답 선지 번호(0부터)

const GEN = (() => {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const c = n => Number.isInteger(n) ? n.toLocaleString("ko-KR") : String(+n.toFixed(6));
  const neg = n => (n < 0 ? "−" + c(-n) : c(n));
  const hl = s => `<span class="hl">${s}</span>`;
  const st = `<span class="star"></span>`;
  const r6 = x => Math.round(x * 1e6) / 1e6;
  // 받침 여부로 조사 고르기: jo("18", "와과") → "18과"
  const bat = w => { w = String(w).replace(/<[^>]+>/g, "").trim(); const ch = w[w.length - 1];
    if (/[0-9]/.test(ch)) { if (/0$/.test(w.replace(/[^0-9]/g, ""))) return true; return "13678".includes(ch); }
    if (/[A-Za-z]/.test(ch)) return "LMNR".includes(ch.toUpperCase());
    const code = ch.charCodeAt(0) - 0xac00; return code >= 0 && code <= 11171 && code % 28 !== 0; };
  const jo = (w, p) => w + (bat(w) ? p[1] : p[0]);
  const ro = w => { const t = String(w).replace(/[^0-9가-힣]/g, ""), ch = t[t.length - 1]; const rieul = /[178]/.test(ch) || (/[가-힣]/.test(ch) && (ch.charCodeAt(0) - 0xac00) % 28 === 8); return w + (bat(w) && !rieul ? "으로" : "로"); };

  // 숫자 선지: 정답 + 함정 후보 → 서로 다른 4개, 작은 수부터
  function numCh(v, cands, f = c, step) {
    v = r6(v);
    const set = [v];
    for (const x of cands.map(r6)) if (Number.isFinite(x) && x > 0 && !set.includes(x) && set.length < 4) set.push(x);
    step = step || Math.max(1, Math.round(Math.abs(v) / 10));
    let k = 1;
    while (set.length < 4) { for (const x of [r6(v + step * k), r6(v - step * k)]) if (x > 0 && !set.includes(x) && set.length < 4) set.push(x); k++; }
    set.sort((a, b) => a - b);
    return { ch: set.map(f), ans: set.indexOf(v) };
  }
  // 분수 선지: [분자, 분모] 쌍
  const red = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
  const fv = ([n, d]) => n / d;
  const FX = ([n, d]) => { [n, d] = red([n, d]); if (d === 1) return c(n); if (n > d) return `${Math.floor(n / d)}${F(n % d, d)}`; return F(n, d); };
  function frCh(v, cands) {
    v = red(v); const set = [v];
    for (const x of cands) { const y = red(x); if (y[0] > 0 && y[1] > 0 && !set.some(s => s[0] * y[1] === s[1] * y[0]) && set.length < 4) set.push(y); }
    let k = 1;
    while (set.length < 4) { const y = red([v[0] + k, v[1]]); if (!set.some(s => s[0] * y[1] === s[1] * y[0])) set.push(y); k++; }
    set.sort((a, b) => fv(a) - fv(b));
    return { ch: set.map(FX), ans: set.findIndex(s => s[0] === v[0] && s[1] === v[1]) };
  }
  const E = x => `<span class="expr">${x} = (　)</span>`;
  const out = (q, o, sol) => ({ q, ch: o.ch, ans: o.ans, sol });

  // ───────── 계산 (식의 값) ─────────
  const calc = [
    () => { // a − b × c
      const b = ri(12, 39), cc = ri(12, 39), a = b * cc + ri(50, 400);
      const v = a - b * cc, trap = (a - b) * cc;
      return out(E(`${c(a)} − ${b} × ${cc}`), numCh(v, [trap, v + 10, v - 10], c, 10),
        `곱셈 먼저: ${b} × ${cc} = ${c(b * cc)}<br>${c(a)} − ${c(b * cc)} = ${hl(c(v))}<br>${st}앞에서부터 빼면 (${c(a)} − ${b}) × ${cc} = ${c(trap)} → 함정 선지`);
    },
    () => { // a + b ÷ c − d
      const cc = ri(6, 19), q = ri(11, 48), b = cc * q, a = ri(20, 99), d = ri(10, a + q - 5);
      const v = a + q - d;
      return out(E(`${a} + ${c(b)} ÷ ${cc} − ${d}`), numCh(v, [v + 2, v - 2, v + 4], c, 2),
        `나눗셈 먼저: ${c(b)} ÷ ${cc} = ${q}<br>${a} + ${q} − ${d} = ${hl(c(v))}`);
    },
    () => { // 곱셈 쪼개기 n × (50±1) 또는 (100±k)
      const n = ri(13, 48), m = pick([49, 51, 99, 101, 98, 102]), base = m < 75 ? 50 : 100, dd = m - base, s = ri(10, 99);
      const v = n * m - s;
      return out(E(`${n} × ${m} − ${s}`), numCh(v, [n * base - s, v + 100, v - dd * n * 2, v + 10], c, 10),
        `${m} = ${base} ${dd > 0 ? "+" : "−"} ${Math.abs(dd)} 로 쪼개기<br>${n} × ${base} = ${c(n * base)}, ${n} × ${Math.abs(dd)} = ${c(n * Math.abs(dd))} → ${n} × ${m} = ${c(n * m)}<br>${c(n * m)} − ${s} = ${hl(c(v))}`);
    },
    () => { // 두 자리 곱셈: 앞앞·교차·뒤뒤
      const x = ri(21, 89), y = ri(21, 89), v = x * y, a1 = Math.floor(x / 10), b1 = x % 10, a2 = Math.floor(y / 10), b2 = y % 10;
      return out(E(`${x} × ${y}`), numCh(v, [v + 10, v - 10, v + 100, v - 100], c, 10),
        `앞앞 ${a1} × ${a2} = ${a1 * a2} → ${c(a1 * a2 * 100)}<br>교차 ${a1} × ${b2} + ${b1} × ${a2} = ${a1 * b2 + b1 * a2} → ${c((a1 * b2 + b1 * a2) * 10)}<br>뒤뒤 ${b1} × ${b2} = ${b1 * b2}<br>합 = ${hl(c(v))}<br>${st}앞앞 · 교차 · 뒤뒤`);
    },
    () => { // 100에 가까운 수 (90~99)
      const x = ri(90, 99), y = ri(90, 99), dx = 100 - x, dy = 100 - y, v = x * y, back = String(dx * dy).padStart(2, "0");
      return out(E(`${x} × ${y}`), numCh(v, [v + 100, v - 100, v + 10, v - 10], c, 10),
        `100까지 부족한 수: ${dx}, ${dy}<br>앞부분: ${x} − ${dy} = ${x - dy}<br>뒷부분: ${dx} × ${dy} = ${back} (두 자리로)<br>→ ${hl(c(v))}<br>${st}교차해서 빼고, 부족한 수끼리 곱한다`);
    },
    () => { // 50에 가까운 수 (45~55)
      const r50 = () => { let n; do { n = ri(45, 55); } while (n === 50); return n; }, x = r50(), y = r50(), dx = x - 50, dy = y - 50, v = x * y, sg = n => n < 0 ? `− ${c(-n)}` : `+ ${c(n)}`;
      return out(E(`${x} × ${y}`), numCh(v, [v + 100, v - 100, v + 50, v - 50], c, 10),
        `50과의 차이: ${dx > 0 ? "+" : ""}${dx}, ${dy > 0 ? "+" : ""}${dy}<br>(${x} ${dy < 0 ? "−" : "+"} ${Math.abs(dy)}) × 50 = ${x + dy} × 50 = ${c((x + dy) * 50)}<br>${c((x + dy) * 50)} ${sg(dx * dy)} = ${hl(c(v))}<br>${st}(한 수 + 다른 수의 차이) × 50에 차이의 곱을 더한다`);
    },
  ];
  const frac = [
    () => { // 소수 덧셈·곱셈 섞기
      const a = ri(12, 89) / 10, k = ri(3, 9), b = ri(11, 99) / 10;
      const v = r6(a * k + b);
      return out(E(`${a} × ${k} + ${b}`), numCh(v, [r6(v + 1), r6(v - 1), r6(v - 0.6), r6(v + 0.6)], c, 0.6),
        `${a} × ${k} = ${c(r6(a * k))}<br>${c(r6(a * k))} + ${b} = ${hl(c(v))}<br>${st}끝자리 먼저: 선지의 소수 첫째 자리로 거르기`);
    },
    () => { // 분수 덧셈·뺄셈
      const ds = pick([[4, 6], [3, 4], [6, 8], [4, 10], [6, 9], [5, 6], [8, 12], [3, 5]]);
      const [p, q] = ds; let a, b; do { a = ri(1, p - 1); b = ri(1, q - 1); } while (gcd(a, p) > 1 || gcd(b, q) > 1); const L = lcm(p, q), sub = Math.random() < 0.35 && a / p > b / q;
      const n = sub ? a * (L / p) - b * (L / q) : a * (L / p) + b * (L / q);
      const v = [n, L], op = sub ? "−" : "+";
      return out(E(`${F(a, p)} ${op} ${F(b, q)}`), frCh(v, [[sub ? Math.abs(a - b) || 1 : a + b, p + q], [n, p * q], [n + 1, L], [n, L * 2]]),
        `분모 ${p}, ${q}의 최소공배수 ${ro(L)} 통분<br>${F(a * L / p, L)} ${op} ${F(b * L / q, L)} = ${F(n, L)} = ${hl(FX(v))}<br>${st}분자끼리·분모끼리 ${op === "+" ? "더하면" : "빼면"} 함정`);
    },
    () => { // 대분수 × 분수 (대각선 약분)
      const w = ri(1, 4), d = pick([3, 4, 5, 6, 8]); let r; do r = ri(1, d - 1); while (gcd(r, d) > 1); const num = w * d + r;
      const g = pick([2, 3, 4, 6]);
      const a = [num, d], b = red([d * g, num * pick([1, 2, 3])]);
      const v = red([a[0] * b[0], a[1] * b[1]]);
      return out(E(`${w}${F(r, d)} × ${F(b[0], b[1])}`), frCh(v, [[(w * r) * b[0], d * b[1]], [w * b[0] + r, b[1]], [v[0] + v[1], v[1]], [v[0], v[1] + 1]]),
        `대분수 → 가분수: ${w}${F(r, d)} = ${F(num, d)}<br>${F(num, d)} × ${F(b[0], b[1])} → 대각선 약분 후 곱하기<br>= ${hl(FX(v))}`);
    },
    () => { // 분수 ÷ 분수
      let a, b; do { a = red([ri(1, 8), ri(2, 9)]); b = red([ri(1, 8), ri(2, 9)]); } while (a[1] === 1 || b[1] === 1 || a[0] * b[1] === a[1] * b[0]);
      const v = red([a[0] * b[1], a[1] * b[0]]);
      return out(E(`${F(a[0], a[1])} ÷ ${F(b[0], b[1])}`), frCh(v, [[a[0] * b[0], a[1] * b[1]], [a[1] * b[0], a[0] * b[1]], [v[0] + 1, v[1]]]),
        `뒤의 분수만 뒤집어 곱하기<br>${F(a[0], a[1])} × ${F(b[1], b[0])} = ${hl(FX(v))}<br>${st}뒤집지 않고 그냥 곱한 값 ${FX([a[0] * b[0], a[1] * b[1]])} 은 함정`);
    },
    () => { // 소수 곱셈
      const x = ri(2, 9), y = ri(11, 75), dx = ri(1, 2), dy = ri(2, 3);
      const A = x / 10 ** dx, B = y / 10 ** dy, v = r6(A * B);
      return out(E(`${c(A)} × ${c(B)}`), numCh(v, [v * 10, v / 10, v * 100, v / 100]),
        `점 빼고 곱하기: ${x} × ${y} = ${x * y}<br>소수점 아래 자리 수: ${dx} + ${dy} = ${dx + dy}자리<br>→ ${hl(c(v))}`);
    },
    () => { // 소수 나눗셈
      const q = pick([3, 4, 5, 6, 7, 8, 12, 15, 25]), m = ri(2, 9), A0 = q * m, sh = ri(3, 4), sh2 = sh - ri(1, 2);
      const A = A0 / 10 ** sh, B = m / 10 ** sh, v = r6(A / B); // = q
      const A2 = A0 / 10 ** sh2, v2 = r6(A2 / B);
      return out(E(`${c(A2)} ÷ ${c(B)}`), numCh(v2, [v2 * 10, v2 / 10, v2 * 100, v2 / 100]),
        `두 수에 똑같이 10<sup>${sh}</sup>을 곱해 나누는 수를 자연수로<br>${c(r6(A2 * 10 ** sh))} ÷ ${m} = ${hl(c(v2))}`);
    },
    () => { // % 계산
      const n = ri(12, 96) * 10, p = pick([15, 25, 35, 45, 12, 24, 36, 55, 65]), v = r6(n * p / 100);
      const tens = Math.floor(p / 10) * 10, rest = p - tens;
      return out(E(`${c(n)} × ${p}%`), numCh(v, [n * tens / 100, v * 10, n * (p + 10) / 100, v / 10]),
        `10% = ${c(n / 10)}<br>${tens}% = ${c(n * tens / 100)}, ${rest}% = ${c(r6(n * rest / 100))}<br>합: ${hl(c(v))}`);
    },
    () => { // 약분 (기약분수)
      let p, q; do { q = ri(3, 12); p = ri(1, q - 1); } while (gcd(p, q) > 1);
      const g = pick([6, 7, 8, 9, 12, 14, 15, 18]), n = p * g, d = q * g;
      return { q: `${F(n, d)}을 기약분수로 나타내면?`, ...(() => { const o = frCh([p, q], [[p + 1, q], [p, q + 1], [p + 1, q + 1], [Math.max(1, p - 1), q]]); return { ch: o.ch, ans: o.ans }; })(),
        sol: `${n}와 ${d}의 최대공약수 ${g}로 나누기<br>${n} ÷ ${g} = ${p}, ${d} ÷ ${g} = ${q} → ${hl(FX([p, q]))}<br>${st}한 번에 안 보이면 2, 3, 5, 7로 여러 번 나눠도 됩니다` };
    },
  ];

  // ───────── 대소 비교 ─────────
  const CMP = ["A &gt; B", "A &lt; B", "A = B", "알 수 없음"];
  const AB = (a, b) => `<span class="box">A : ${a}<br>B : ${b}</span>`;
  const cmpRes = (A, B) => (Math.abs(A - B) < 1e-9 ? 2 : A > B ? 0 : 1);
  const cmp = [
    () => { const a = ri(101, 499), b = ri(11, 49) * 2, dd = pick([-1, 1]), half = b / 2 + dd, A = a * b, B = 2 * a * half;
      return { q: AB(`${a} × ${b}`, `${c(2 * a)} × ${half}`), ch: CMP, ans: cmpRes(A, B),
        sol: `${a} × ${b} = ${c(2 * a)} × ${b / 2} 로 모양 맞추기<br>${jo(b / 2, "와과")} ${half} 비교 → ${hl(CMP[cmpRes(A, B)])}` };
    },
    () => { const m = ri(301, 1299), k = ri(5, 12), A = m * k + ri(-40, 40) || 1, B = k;
      return { q: AB(`${c(A)} ÷ ${c(m)}`, `${k}`), ch: CMP, ans: cmpRes(A / m, B),
        sol: `B에 ${c(m)}을 곱해 비교: ${c(m)} × ${k} = ${c(m * k)}<br>${c(A)} ${A > m * k ? "&gt;" : A < m * k ? "&lt;" : "="} ${c(m * k)} → ${hl(CMP[cmpRes(A / m, B)])}` };
    },
    () => { let p, q, r, s; do { q = ri(7, 29); p = ri(2, q - 1); s = ri(7, 29); r = ri(2, s - 1); } while (gcd(p, q) > 1 || gcd(r, s) > 1 || p * s === q * r || Math.abs(p / q - r / s) > 0.08);
      return { q: AB(F(p, q), F(r, s)), ch: CMP, ans: cmpRes(p / q, r / s),
        sol: `엇갈려 곱하기: ${p} × ${s} = ${p * s}, ${r} × ${q} = ${r * q}<br>→ ${hl(CMP[cmpRes(p / q, r / s)])}` };
    },
    () => { const a = ri(12, 48) * 100, b = ri(3, 9) / 10, B0 = ri(12, 48) * 100, b2 = ri(3, 9) / 10, A = a * b, B = B0 * b2;
      if (Math.abs(A - B) < 1) return cmp[0]();
      return { q: AB(`${c(a)} × ${b}`, `${c(B0)} × ${b2}`), ch: CMP, ans: cmpRes(A, B),
        sol: `A = ${c(r6(A))}, B = ${c(r6(B))}<br>${st}${jo(b, "는은")} ×${b * 10} ÷ 10<br>→ ${hl(CMP[cmpRes(A, B)])}` };
    },
    () => { const x = ri(21, 79), y = ri(21, 49), z = ri(10, 99), u = ri(21, 79), w = ri(21, 49), t = ri(10, 99);
      const A = x * y + z, B = u * w - t; if (A === B) return cmp[2]();
      return { q: AB(`${z} + ${x} × ${y}`, `${u} × ${w} − ${t}`), ch: CMP, ans: cmpRes(A, B),
        sol: `A = ${z} + ${c(x * y)} = ${c(A)}<br>B = ${c(u * w)} − ${t} = ${c(B)}<br>→ ${hl(CMP[cmpRes(A, B)])}` };
    },
  ];

  // ───────── 기호 연산 ─────────
  const RULES = [
    ["A×B+A", (a, b) => a * b + a], ["A−B×2", (a, b) => a - b * 2], ["(A+B)×2", (a, b) => (a + b) * 2],
    ["A×B−B", (a, b) => a * b - b], ["A×A−B", (a, b) => a * a - b], ["(A−B)×B", (a, b) => (a - b) * b],
    ["A+B×3", (a, b) => a + b * 3], ["A×2−B", (a, b) => a * 2 - b],
  ];
  const sym = [() => {
    const SY = ["◇", "☆"], [r1, r2] = (() => { let i = ri(0, RULES.length - 1), j; do j = ri(0, RULES.length - 1); while (j === i); return [RULES[i], RULES[j]]; })();
    const box = `<span class="box">A${SY[0]}B = ${r1[0]}<br>A${SY[1]}B = ${r2[0]}</span><br>`;
    const t = ri(0, 2), a = ri(2, 9), b = ri(2, 9), d = ri(2, 6);
    let expr, v, sol, traps = [];
    if (t === 0) { v = r1[1](a, b); expr = `${a}${SY[0]}${b}`; sol = `A = ${a}, B = ${b} 를 넣으면 ${r1[0].replace(/A/g, a).replace(/B/g, b)} = ${hl(neg(v))}`; traps = [r1[1](b, a), r2[1](a, b)]; }
    else if (t === 1) { const inn = r1[1](a, b); v = r2[1](d, inn); expr = `${d}${SY[1]}(${a}${SY[0]}${b})`;
      sol = `괄호 먼저: ${a}${SY[0]}${b} = ${neg(inn)}<br>${d}${SY[1]}${neg(inn)} = ${hl(neg(v))}`; traps = [r2[1](inn, d), r1[1](d, inn)]; }
    else { const inn = r2[1](a, b); v = r1[1](inn, d); expr = `(${a}${SY[1]}${b})${SY[0]}${d}`;
      sol = `괄호 먼저: ${a}${SY[1]}${b} = ${neg(inn)}<br>${neg(inn)}${SY[0]}${d} = ${hl(neg(v))}`; traps = [r1[1](d, inn), r2[1](inn, d)]; }
    const vals = [...new Set([v, ...traps, v + 2, v - 2, v + 4])].slice(0, 4).sort((x, y) => x - y);
    return { q: box + `<span class="expr">${expr}</span>`, ch: vals.map(neg), ans: vals.indexOf(v), sol };
  }];

  // ───────── 할·푼·리 ─────────
  const HPR = x => { // 0.xyz → "x할 y푼 z리"
    const n = Math.round(x * 1000), h = Math.floor(n / 100), p = Math.floor(n / 10) % 10, l = n % 10;
    return [h ? `${h}할` : "", p ? `${p}푼` : "", l ? `${l}리` : ""].filter(Boolean).join(" ") || "0";
  };
  const hal = [
    () => { const n = pick([250, 400, 500, 1000, 1500, 2000, 3250, 860, 45, 65]), h = ri(1, 6), p = ri(0, 9), l = pick([0, 0, ri(1, 9)]);
      const rate = (h * 100 + p * 10 + l) / 1000, v = r6(n * rate);
      return out(`${c(n)}의 ${jo(HPR(rate), "는은")}?`, numCh(v, [v * 10, v / 10, v * 100, v / 100]),
        `${HPR(rate)} = ${rate}<br>${c(n)} × ${rate} = ${hl(c(v))}<br>${st}할 = 0.1, 푼 = 0.01, 리 = 0.001`);
    },
    () => { const [u, big, small, f] = pick([["L", "L", "mL", 1000], ["km", "km", "m", 1000], ["kg", "kg", "g", 1000]]);
      const n = ri(2, 9), h = ri(0, 6), p = ri(1, 9), rate = (h * 10 + p) / 100, v = r6(n * f * rate);
      return out(`${n}${big}의 ${jo(HPR(rate), "는은")}?`, numCh(v, [v * 10, v / 10, v * 100], x => c(x) + small),
        `단위 먼저: ${n}${big} = ${c(n * f)}${small}<br>${c(n * f)} × ${rate} = ${hl(c(v) + small)}`);
    },
    () => { const total = pick([20, 25, 40, 50, 80]), k = ri(3, total - 2), rate = k / total;
      if (Math.round(rate * 1000) !== rate * 1000) return hal[2]();
      const n3 = Math.round(rate * 1000), h = Math.floor(n3 / 100), pp = Math.floor(n3 / 10) % 10, l = n3 % 10;
      const mis = h && pp && !l ? `${h}할 ${pp}리` : h && !pp && l ? `${h}할 ${l}푼` : !h && pp ? `${pp}할` : `${h}할 ${pp}푼 ${l}리 `.trim();
      const opts = [...new Set([HPR(rate), mis, n3 % 10 === 0 ? HPR(rate / 10) : HPR(rate + 0.01), HPR(rate + 0.005), HPR(rate - 0.01)])].filter(x => x && x !== "0").slice(0, 4);
      while (opts.length < 4) opts.push(HPR(rate + 0.02 * opts.length));
      const sorted = shuffle(opts.slice());
      return { q: `${pick(["과녁 맞히기 게임에서 ", "자유투를 ", ""])}${total}번 던져 ${k}번 성공했을 때 성공률은?`, ch: sorted, ans: sorted.indexOf(HPR(rate)),
        sol: `${k} ÷ ${total} = ${rate} → ${hl(HPR(rate))}<br>${st}소수 첫째 자리 = 할, 둘째 = 푼, 셋째 = 리` };
    },
  ];

  // ───────── 농도 ─────────
  const salt = [
    () => { // 섞고 → 덜고 → 소금(100%) 또는 물(0%) 넣기 · 시소법 응용
      for (let t = 0; t < 400; t++) {
        const a = pick([4, 5, 6, 8, 10]), b = pick([12, 15, 18, 20]), x = ri(2, 6) * 100, y = ri(1, 4) * 100;
        const m = (a * x + b * y) / (x + y); if (!Number.isInteger(m * 2)) continue;
        const out_ = ri(1, Math.max(1, Math.floor((x + y) / 200))) * 100, rest = x + y - out_, salt = rest * m / 100;
        const isSalt = Math.random() < .6, add = isSalt ? ri(1, 5) * 10 : ri(1, 4) * 50;
        const fin = (salt + (isSalt ? add : 0)) / (rest + add) * 100; if (!Number.isInteger(fin * 2) || fin <= 0) continue;
        const g = gcd(x, y), f2 = v => (Number.isInteger(v) ? v : v.toFixed(1)) + "%";
        return out(`농도 ${a}%인 소금물 ${x}g과 농도 ${b}%인 소금물 ${y}g을 섞었다. 섞은 소금물에서 ${out_}g을 덜어내고 ${isSalt ? "소금" : "물"} ${add}g을 넣었을 때, 만들어진 소금물의 농도는?`,
          numCh(fin, [m, fin + 0.5, fin - 0.5, fin + 1], f2, 0.5),
          `① 섞기 (시소법): 양 ${x / g} : ${y / g} → 거리는 뒤집어 ${y / g} : ${x / g} → ${f2(m)}<br>② 덜어내기: 농도 그대로 ${f2(m)}, 양 ${x + y} → ${rest}g (소금 ${c(salt)}g)<br>③ ${isSalt ? "소금 = 100%" : "물 = 0%"}: (${c(salt)}${isSalt ? " + " + add : ""}) ÷ ${rest + add} × 100 = ${hl(f2(fin))}<br>${st}${isSalt ? "소금" : "물"}도 농도 ${isSalt ? "100%" : "0%"}인 소금물이라고 보면 시소에 올릴 수 있습니다`);
      }
      return salt[1]();
    },
    () => { // 섞어서 만들기 (양 구하기) · 연립 / 시소법
      let a, b, t, T, x; do { a = pick([3, 4, 5, 6, 8]); b = pick([10, 12, 15, 20]); t = ri(a + 1, b - 1); T = ri(3, 12) * 100; x = T * (b - t) / (b - a); } while (!Number.isInteger(x) || x % 10 || t - a === b - t);
      const da = t - a, db = b - t, g = gcd(da, db);
      return out(`${a}% 소금물과 ${b}% 소금물을 섞어 ${t}% 소금물 ${c(T)}g을 만들었다. ${a}% 소금물은 몇 g 섞었는가?`, numCh(x, [T - x, x + 50, x - 50, x + 100], v => c(v) + "g", 50),
        `연립: ${a / 100}x + ${b / 100}(${c(T)} − x) = ${c(T * t / 100)} → x = ${hl(c(x) + "g")}<br>${st}시소법: ${t}%까지 거리 ${a}% → ${da}, ${b}% → ${db} → 양은 뒤집어 ${db / g} : ${da / g} → ${c(T)} × ${db / g}/${(da + db) / g} = ${c(x)}g<br>${st}${c(T - x)}g은 ${b}% 소금물의 양 (함정)`);
    },
    () => { let a, b, x, y, v; do { a = pick([5, 6, 8, 10, 12, 15, 20]); b = pick([4, 5, 6, 8, 10, 12]); x = ri(1, 6) * 100; y = ri(1, 6) * 100; v = (a * x + b * y) / (x + y); } while (a === b || !Number.isInteger(v * 10));
      return out(`${a}% 소금물 ${x}g과 ${b}% 소금물 ${y}g을 섞으면 몇 %의 소금물이 되는가?`, numCh(v, [(a + b) / 2, v + 1, v - 1, v + 0.5], x => c(x) + "%", 1),
        T([["", "소금물", "농도", "소금"], ["A", x + "g", a + "%", c(a * x / 100) + "g"], ["B", y + "g", b + "%", c(b * y / 100) + "g"], ["합", "*" + (x + y) + "g", "?", "*" + c((a * x + b * y) / 100) + "g"]]) +
        `${c((a * x + b * y) / 100)} ÷ ${x + y} × 100 = ${hl(c(v) + "%")}<br>${st}두 농도를 그냥 평균 내면 함정`);
    },
    () => { let a, x, w, v; do { a = pick([6, 8, 9, 10, 12, 15, 18, 20]); x = ri(2, 6) * 100; w = ri(1, 4) * 50; v = a * x / (x + w); } while (!Number.isInteger(v * 10));
      return out(`${a}% 소금물 ${x}g에 물 ${w}g을 더 넣으면 몇 %가 되는가?`, numCh(v, [a - w / 100 * a / 2, v + 1, v - 1, a * w / x], x => c(x) + "%", 1),
        `소금: ${x} × ${a / 100} = ${c(a * x / 100)}g (물을 넣어도 그대로)<br>소금물: ${x} + ${w} = ${x + w}g<br>${c(a * x / 100)} ÷ ${x + w} × 100 = ${hl(c(v) + "%")}`);
    },
    () => { let a, x, w, v; do { a = pick([4, 5, 6, 8, 10, 12]); x = ri(3, 8) * 100; w = ri(1, 4) * 50; v = a * x / (x - w); } while (w >= x || !Number.isInteger(v * 10));
      return out(`${a}% 소금물 ${x}g에서 물 ${w}g을 증발시키면 몇 %가 되는가?`, numCh(v, [v + 1, v - 1, a + w / 100, v + 2], x => c(x) + "%", 1),
        `소금: ${c(a * x / 100)}g (그대로)<br>소금물: ${x} − ${w} = ${x - w}g<br>${c(a * x / 100)} ÷ ${x - w} × 100 = ${hl(c(v) + "%")}`);
    },
    () => { let a, b, x, w; do { a = pick([6, 8, 9, 10, 12, 15]); b = pick([3, 4, 5, 6, 8]); x = ri(2, 6) * 100; w = a * x / b - x; } while (b >= a || !Number.isInteger(w) || w <= 0 || w % 10);
      return out(`${a}% 소금물 ${x}g에 물을 더 넣어 ${b}% 소금물을 만들려고 한다. 더 넣을 물의 양은?`, numCh(w, [w + 50, w - 50, x, w + 100], x => c(x) + "g", 50),
        `소금: ${c(a * x / 100)}g (그대로)<br>${b}%가 되려면 소금물 = ${c(a * x / 100)} ÷ ${b / 100} = ${c(a * x / b)}g<br>더 넣을 물: ${c(a * x / b)} − ${x} = ${hl(c(w) + "g")}`);
    },
    () => { let wt, p, s; do { p = pick([10, 15, 20, 25]); wt = ri(2, 8) * 85; s = wt * p / (100 - p); } while (!Number.isInteger(s));
      return out(`물 ${wt}g에 소금을 넣어 농도 ${p}%의 소금물을 만들려고 한다. 넣어야 하는 소금의 양은?`, numCh(s, [wt * p / 100, s + 5, s - 5], x => c(x) + "g", 5),
        `소금을 x g이라 하면 x ÷ (${wt} + x) = ${p / 100}<br>x = ${hl(c(s) + "g")}<br>${st}물 ${wt}g × ${p}% = ${c(wt * p / 100)}g 은 함정 (소금물이 아니라 물의 ${p}%)`);
    },
  ];

  // ───────── 원가 · 할인 ─────────
  const price = [
    () => { let co, up, dn, sp; do { co = ri(4, 30) * 1000; up = pick([20, 25, 30, 40, 50]); dn = pick([10, 15, 20, 25]); sp = co * (100 + up) * (100 - dn) / 10000; } while (!Number.isInteger(sp / 10) || sp <= co);
      const v = sp - co;
      return out(`원가 ${c(co)}원인 물건에 ${up}% 이익을 붙여 정가를 정했다. 정가에서 ${dn}% 할인하여 팔면 이익은 얼마인가?`, numCh(v, [co * (up - dn) / 100, v + 500, v - 500, v + 1000], x => c(x) + "원", 500),
        `정가: ${c(co)} × ${(100 + up) / 100} = ${c(co * (100 + up) / 100)}원<br>판매가: × ${(100 - dn) / 100} = ${c(sp)}원<br>이익: ${c(sp)} − ${c(co)} = ${hl(c(v) + "원")}<br>${st}${up}% − ${dn}% = ${up - dn}% 로 계산하면 함정`);
    },
    () => { const pr = ri(8, 60) * 1000, dn = pick([10, 15, 20, 25, 30, 35]), v = pr * (100 - dn) / 100;
      return out(`정가 ${c(pr)}원인 상품을 ${dn}% 할인하면 판매가는 얼마인가?`, numCh(v, [pr * dn / 100, v + 1000, v - 1000, v + 500], x => c(x) + "원", 500),
        `${c(pr)} × ${(100 - dn) / 100} = ${hl(c(v) + "원")}<br>${st}${c(pr)}의 10% = ${c(pr / 10)} → ${dn}% = ${c(pr * dn / 100)}원 할인`);
    },
    () => { let co, up, dn, sp; do { co = ri(3, 20) * 5000; up = pick([20, 25, 30, 40, 50]); dn = pick([10, 20, 25]); sp = co * (100 + up) * (100 - dn) / 10000; } while (!Number.isInteger(sp));
      return out(`원가에 ${up}%의 이익을 붙여 정가를 정하고, 정가에서 ${dn}% 할인해 ${c(sp)}원에 팔았다. 원가는 얼마인가?`, numCh(co, [co + 5000, co - 5000, sp * (100 - up + dn) / 100, co + 2500], x => c(x) + "원", 5000),
        `원가 x × ${(100 + up) / 100} × ${(100 - dn) / 100} = ${c(sp)}<br>${r6((100 + up) * (100 - dn) / 10000)}x = ${c(sp)} → x = ${hl(c(co) + "원")}<br>${st}선지를 거꾸로 넣어 확인하면 빠릅니다`);
    },
  ];

  // ───────── 비 · 비례배분 ─────────
  const ratio = [
    () => { const a = ri(1, 7), b = ri(1, 7); if (a === b || gcd(a, b) > 1) return ratio[0](); const u = ri(3, 25), tot = (a + b) * u, [nA, nB] = pick([["A", "B"], ["형", "동생"], ["1반", "2반"]]);
      return out(`${tot}개를 ${jo(nA, "와과")} ${jo(nB, "가이")} ${a} : ${b}의 비로 나누어 가질 때, ${jo(nB, "가이")} 받는 개수는?`, numCh(b * u, [a * u, (b + 1) * u, b * u - u], x => c(x) + "개", u),
        `한 몫 = ${tot} ÷ (${a} + ${b}) = ${u}<br>${nB}: ${u} × ${b} = ${hl(b * u + "개")}`);
    },
    () => { let a, b, b2, cc; do { a = ri(1, 5); b = ri(2, 6); b2 = ri(2, 6); cc = ri(1, 7); } while (b === b2 || a === b || gcd(a, b) > 1 || gcd(b2, cc) > 1 || b2 === cc);
      const L = lcm(b, b2), A = a * L / b, B = L, C = cc * L / b2, g = gcd(gcd(A, B), C), v = `${A / g} : ${B / g} : ${C / g}`;
      const opts = [...new Set([v, `${a} : ${b} : ${cc}`, `${a} : ${b2} : ${cc}`, `${A / g} : ${B / g} : ${cc}`, `${a * b2} : ${B / g} : ${C / g + 1}`])].slice(0, 4);
      while (opts.length < 4) opts.push(`${A / g + opts.length} : ${B / g} : ${C / g}`);
      const s = shuffle(opts.slice());
      return { q: `A : B = ${a} : ${b}, B : C = ${b2} : ${cc}일 때, A : B : C는?`, ch: s, ans: s.indexOf(v),
        sol: `B를 ${jo(b, "와과")} ${b2}의 최소공배수 ${ro(L)} 맞추기<br>A : B = ${A} : ${L}, B : C = ${L} : ${C}<br>→ ${hl(v)}` };
    },
    null,
  ];
  // 축척
  ratio[2] = () => { const sc = pick([10000, 25000, 50000, 100000]), cm = ri(2, 9), m = cm * sc / 100, v = m / 1000;
    return out(`축척 1 : ${c(sc)}인 지도에서 ${cm}cm는 실제로 몇 km인가?`, numCh(v, [v * 10, v / 10, v * 100], x => c(x) + "km"),
      `${cm}cm × ${c(sc)} = ${c(cm * sc)}cm = ${c(m)}m = ${hl(c(v) + "km")}<br>${st}cm → m ÷100, m → km ÷1,000`); };

  // ───────── 거리 · 속력 · 시간 ─────────
  const HM = m => (m % 60 ? `${Math.floor(m / 60) ? Math.floor(m / 60) + "시간 " : ""}${m % 60}분` : `${m / 60}시간`);
  const speed = [
    () => { const s = ri(4, 24) * 5, m = pick([30, 40, 45, 90, 100, 150, 105]), v = s * m / 60; if (!Number.isInteger(v * 10)) return speed[0]();
      return out(`시속 ${s}km로 ${HM(m)} 동안 달린 거리는?`, numCh(v, [s * Math.floor(m / 60) + m % 60, v + 10, v - 10, s * m / 100], x => c(x) + "km", 5),
        `${HM(m)} = ${m}/60 = ${c(r6(m / 60))}시간<br>${s} × ${c(r6(m / 60))} = ${hl(c(v) + "km")}<br>${st}분을 그대로 소수로 쓰면(1시간 30분 → 1.3) 함정`);
    },
    () => { let a, b, t, d; do { a = ri(3, 8); b = ri(2, 7); t = ri(2, 8); d = t * a * b / (a + b); } while (a <= b || !Number.isInteger(d));
      return out(`A에서 B까지 갈 때는 시속 ${a}km, 올 때는 시속 ${b}km로 걸어 모두 ${t}시간이 걸렸다. A와 B 사이의 거리는?`, numCh(d, [d + 2, d - 2, t * (a + b) / 2, d + 4], x => c(x) + "km", 2),
        T([["", "거리", "속력", "시간"], ["갈 때", "x", a, `x/${a}`], ["올 때", "x", b, `x/${b}`]]) + `x/${a} + x/${b} = ${t} → 양변 × ${a * b} → ${b}x + ${a}x = ${t * a * b} → ${hl("x = " + d + "km")}`);
    },
    () => { const p = ri(5, 9) * 10, q = ri(4, 8) * 10, m = ri(5, 15), L = (p + q) * m;
      return out(`둘레 ${c(L)}m인 호수의 같은 지점에서 두 사람이 반대 방향으로 동시에 출발했다. 각각 분속 ${p}m, ${q}m일 때 처음 만나는 것은 몇 분 후인가?`, numCh(m, [m * 2, m + 2, m - 2, m + 3], x => c(x) + "분", 1),
        `반대 방향 → 속력을 더한다: ${p} + ${q} = ${p + q}m/분<br>${c(L)} ÷ ${p + q} = ${hl(m + "분")}<br>${st}같은 방향이면 속력을 뺀다`);
    },
    () => { const tr = ri(2, 8) * 50, sp = pick([10, 15, 20, 25, 30]), sec = ri(15, 60), tu = sp * sec - tr; if (tu <= 100) return speed[3]();
      return out(`길이 ${tr}m인 기차가 초속 ${sp}m로 길이 ${c(tu)}m인 터널을 완전히 통과하는 데 걸리는 시간은?`, numCh(sec, [tu / sp, sec + 5, sec - 5, sec + 10], x => c(r6(x)) + "초", 5),
        `완전히 통과 → 터널 + 기차 길이 = ${c(tu)} + ${tr} = ${c(tu + tr)}m<br>${c(tu + tr)} ÷ ${sp} = ${hl(sec + "초")}`);
    },
    () => { let w, r, D, T0, x; do { w = ri(3, 5); r = w + ri(2, 4); T0 = pick([100, 120, 140, 150, 160, 180]); x = ri(1, 9) * 10; D = w * (T0 - x) / 60 + r * x / 60; } while (x >= T0 || !Number.isInteger(D));
      return out(`집에서 ${D}km 떨어진 곳까지 시속 ${w}km로 걷다가 시속 ${r}km로 뛰었더니 모두 ${HM(T0)}이 걸렸다. 뛴 시간은 몇 분인가? (단, 쉬지 않았다)`, numCh(x, [x + 10, x - 10, x + 20, T0 - x], v => c(v) + "분", 10),
        `뛴 시간을 x분이라 하면 걸은 시간은 (${T0} − x)분<br>${w} × (${T0} − x)/60 + ${r} × x/60 = ${D}<br>${w * T0} + ${r - w}x = ${D * 60} → ${hl("x = " + x + "분")}<br>${st}선지를 넣어 보는 것도 빠릅니다`);
    },
  ];

  // ───────── 일의 양 ─────────
  const work = [
    () => { const pairs = [[6, 12], [10, 15], [12, 24], [3, 6], [4, 12], [6, 9], [8, 12], [20, 30], [12, 6], [15, 10]], [a, b] = pick(pairs), v = a * b / (a + b), unit = pick(["일", "시간"]);
      const f = unit === "시간" ? (x => HM(Math.round(x * 60))) : (x => c(r6(x)) + "일");
      if (unit === "일" && !Number.isInteger(v)) return work[0]();
      return out(`어떤 일을 A가 혼자 하면 ${a}${unit}, B가 혼자 하면 ${b}${unit} 걸린다. 둘이 함께 하면 얼마나 걸리는가?`, numCh(v, [(a + b) / 2, v + 1, v - 1, Math.abs(a - b)], f, 1),
        `전체 일 = 1, 1${unit}에 A: ${F(1, a)}, B: ${F(1, b)}<br>함께: ${F(1, a)} + ${F(1, b)} = ${FX([a + b, a * b])}<br>1 ÷ ${FX([a + b, a * b])} = ${hl(f(v))}`);
    },
    () => { let a, k, m, b; do { a = pick([6, 8, 9, 10, 12, 15, 18]); k = ri(1, a - 1); m = ri(2, 12); b = m * a / (a - k); } while (!Number.isInteger(b));
      return out(`A가 혼자 하면 ${a}일 걸리는 일을 A가 ${k}일 동안 하고, 나머지를 B가 ${m}일 만에 끝냈다. B가 혼자 하면 며칠 걸리는가?`, numCh(b, [a - k + m, b + 2, b - 2, b + 3], x => c(x) + "일", 1),
        `A가 ${k}일 동안 한 일: ${k} × ${F(1, a)} = ${FX([k, a])}<br>남은 일: ${FX([a - k, a])} → B가 ${m}일<br>B의 하루 일: ${FX([a - k, a * m])} → ${hl(b + "일")}`);
    },
  ];

  // ───────── 배수 · 약수 ─────────
  const lcmG = [
    () => { const g = pick([2, 3, 4, 6, 8, 12]); let p, q; do { p = ri(2, 7); q = ri(2, 7); } while (p === q || gcd(p, q) > 1); const A = g * p, B = g * q;
      const s = [`${g}, ${g * p * q}`, `${g * p}, ${g * p * q}`, `${g}, ${A * B}`, `${g / (g % 2 ? 1 : 2) || 1}, ${g * p * q * 2}`];
      const u = [...new Set(s)]; while (u.length < 4) u.push(`${g * 2}, ${g * p * q}`); const sh = shuffle(u.slice(0, 4));
      return { q: `${jo(A, "와과")} ${B}의 최대공약수와 최소공배수를 차례로 쓴 것은?`, ch: sh, ans: sh.indexOf(s[0]),
        sol: `${A} = ${g} × ${p}, ${B} = ${g} × ${q}<br>최대공약수 ${hl(g)}, 최소공배수 ${g} × ${p} × ${q} = ${hl(g * p * q)}` };
    },
    () => { const pairs = [[12, 18], [15, 20], [8, 12], [10, 15], [16, 24], [20, 30], [9, 12]], [a, b] = pick(pairs), L = lcm(a, b), h = ri(8, 10);
      const tm = m => `${h + Math.floor(m / 60)}시 ${m % 60 ? m % 60 + "분" : "정각"}`.replace(" 정각", "시").replace("시시", "시");
      const ch = [L, a * b, L / 2 > Math.max(a, b) ? L / 2 : L + a, a + b], u = [...new Set(ch)].slice(0, 4).sort((x, y) => x - y);
      while (u.length < 4) u.push(L + 10 * u.length);
      return { q: `A 버스는 ${a}분마다, B 버스는 ${b}분마다 출발한다. 오전 ${h}시에 두 버스가 동시에 출발했다면, 다음에 다시 동시에 출발하는 시각은?`,
        ch: u.map(m => tm(m)), ans: u.indexOf(L), sol: `'다시 동시에' → 최소공배수: ${jo(a, "와과")} ${b}의 최소공배수 = ${L}분<br>${h}시 + ${L}분 = ${hl(tm(L))}` };
    },
    () => { const g = pick([4, 6, 8, 12]); let p, q; do { p = ri(2, 6); q = ri(2, 6); } while (p === q || gcd(p, q) > 1); const W = g * p, H = g * q, v = p * q;
      return out(`가로 ${W}cm, 세로 ${H}cm인 직사각형을 크기가 같은 정사각형 타일로 빈틈없이 덮으려고 한다. 가능한 한 큰 타일을 쓸 때 필요한 타일은 몇 장인가?`, numCh(v, [W * H / 4, v * 4, v + p, v * 2], x => c(x) + "장", 1),
        `'가장 큰 정사각형' → 최대공약수: ${jo(W, "와과")} ${H}의 최대공약수 = ${g}cm<br>가로 ${W} ÷ ${g} = ${p}장, 세로 ${H} ÷ ${g} = ${q}장 → ${hl(v + "장")}`);
    },
    () => { const g = pick([6, 8, 12, 14, 18]); let p, q; do { p = ri(3, 8); q = ri(3, 8); } while (p === q || gcd(p, q) > 1); const A = g * p, B = g * q;
      return out(`사과 ${A}개와 배 ${B}개를 최대한 많은 학생에게 남김없이 똑같이 나누어 주려고 한다. 몇 명에게 나누어 줄 수 있는가?`, numCh(g, [g / 2, g * 2, p + q, g + 2], x => c(x) + "명", 2),
        `'똑같이 나누기' → ${jo(A, "와과")} ${B}의 최대공약수 = ${hl(g + "명")}<br>${st}한 명이 사과 ${p}개, 배 ${q}개씩`);
    },
  ];

  // ───────── 경우의 수 · 확률 ─────────
  const NAMES = ["민수", "서연", "도윤", "하은", "지호", "수아", "준서", "예린"];
  const cas = [
    () => { const a = ri(3, 7), b = ri(2, 6), k = pick([0, 0, ri(2, 4)]);
      if (k) return out(`셔츠 ${a}벌, 바지 ${b}벌, 모자 ${k}개 중에서 하나씩 골라 입는 방법의 수는?`, numCh(a * b * k, [a + b + k, a * b + k, a * b * k + a], x => c(x) + "가지"), `셔츠 그리고 바지 그리고 모자 → 곱하기: ${a} × ${b} × ${k} = ${hl(a * b * k + "가지")}`);
      return out(`서로 다른 셔츠 ${a}벌과 바지 ${b}벌이 있다. 하나씩 골라 입는 방법의 수는?`, numCh(a * b, [a + b, a * b + 2, a * b - 2], x => c(x) + "가지"), `셔츠 그리고 바지 → 곱하기: ${a} × ${b} = ${hl(a * b + "가지")}<br>${st}"또는"이면 더하기`);
    },
    () => { const n = ri(4, 8), ord = Math.random() < .5, v = ord ? n * (n - 1) : n * (n - 1) / 2, nm = NAMES.slice(0, n).join(", ");
      return out(`${nm} 중에서 ${ord ? "회장 1명과 부회장 1명" : "대표 2명"}을 뽑는 방법의 수는?`, numCh(v, [ord ? v / 2 : v * 2, n * 2, n + n - 1, v + n], x => c(x) + "가지"),
        ord ? `순서 있음(회장 ≠ 부회장): ${n} × ${n - 1} = ${hl(v + "가지")}` : `순서 없음: ${n} × ${n - 1} ÷ 2 = ${hl(v + "가지")}<br>${st}(가, 나)와 (나, 가)는 같은 경우라서 ÷2`);
    },
    () => { const s = ri(3, 11), s2 = Math.random() < .4 ? ri(3, 11) : null; const cnt = x => 6 - Math.abs(7 - x);
      if (s2 && s2 !== s) { const v = cnt(s) + cnt(s2);
        return out(`서로 다른 주사위 2개를 동시에 던질 때, 나온 눈의 합이 ${Math.min(s, s2)} 또는 ${jo(Math.max(s, s2), "가이")} 되는 경우의 수는?`, numCh(v, [cnt(s) * cnt(s2), v + 1, v - 1, 36], x => c(x) + "가지"),
          `합 ${s}: ${cnt(s)}가지, 합 ${s2}: ${cnt(s2)}가지<br>"또는" → 더하기: ${hl(v + "가지")}`); }
      const v = [cnt(s), 36];
      return out(`주사위 2개를 동시에 던질 때 두 눈의 합이 ${jo(s, "가이")} 될 확률은?`, frCh(v, [[cnt(s) + 1, 36], [cnt(s), 12], [1, 6], [1, 12], [cnt(s) - 1 || 2, 36]]),
        `전체: 6 × 6 = 36가지<br>합 ${s}: ${cnt(s)}가지<br>${F(cnt(s), 36)} = ${hl(FX(v))}`);
    },
    () => { const n = ri(2, 5), v = [2 ** n - 1, 2 ** n];
      return out(`동전 ${n}개를 동시에 던질 때, 적어도 한 개가 앞면이 나올 확률은?`, frCh(v, [[1, 2 ** n], [1, 2], [n, 2 ** n], [2 ** n - 2, 2 ** n]]),
        `'적어도' → 1 − (모두 뒷면)<br>모두 뒷면: ${F(1, 2 ** n)}<br>1 − ${F(1, 2 ** n)} = ${hl(FX(v))}`);
    },
    () => { const r = ri(2, 6), b = ri(2, 6), t = r + b, v = [r * (r - 1), t * (t - 1)];
      return out(`빨간 공 ${r}개, 파란 공 ${b}개가 든 주머니에서 공 2개를 차례로 꺼낼 때, 2개 모두 빨간 공일 확률은? (단, 꺼낸 공은 다시 넣지 않는다)`, frCh(v, [[r * r, t * t], [r, t], [r - 1, t - 1], [r * (r - 1), t * t]]),
        `첫 번째 빨강: ${F(r, t)}, 두 번째 빨강: ${F(r - 1, t - 1)} (하나 줄었으니)<br>${F(r, t)} × ${F(r - 1, t - 1)} = ${hl(FX(v))}`);
    },
  ];

  // ───────── 평균 · 나이 ─────────
  const avg = [
    () => { const n = ri(2, 5), a = ri(14, 18) * 5, d = ri(1, 4), x = (a + d) * (n + 1) - a * n; if (x > 100) return avg[0]();
      return out(`${n}번의 시험 평균이 ${a}점이다. 다음 시험에서 몇 점을 받아야 ${n + 1}번의 평균이 ${a + d}점이 되는가?`, numCh(x, [a + d, a + 2 * d, x - 2, x + 2], v => c(v) + "점", 2),
        `${n}번 합계: ${a} × ${n} = ${a * n}<br>${n + 1}번 합계: ${a + d} × ${n + 1} = ${(a + d) * (n + 1)}<br>${(a + d) * (n + 1)} − ${a * n} = ${hl(x + "점")}`);
    },
    () => { let p, k, x, ch; do { ch = ri(6, 16); k = pick([2, 3]); x = ri(2, 15); p = k * (ch + x) - x; } while (p < 36 || p > 60 || p - ch < 24);
      return out(`현재 아버지는 ${p}세, 아들은 ${ch}세이다. 몇 년 후에 아버지 나이가 아들 나이의 ${k}배가 되는가?`, numCh(x, [x + 2, x - 2, x + 5, p - k * ch], v => c(v) + "년", 1),
        `${p} + x = ${k} × (${ch} + x)<br>${p} + x = ${k * ch} + ${k}x → ${k - 1}x = ${p - k * ch} → ${hl("x = " + x)}<br>${st}확인: ${p + x}세, ${ch + x}세 ✔`);
    },
    () => { let d, y, k, a; do { d = ri(18, 32); y = ri(2, 6); k = pick([2, 3]); a = (d - (k - 1) * y) / (k - 1); } while (!Number.isInteger(a) || a <= 3);
      return out(`현재 언니와 이모의 나이 차는 ${d}세이고, ${y}년 후에는 이모의 나이가 언니 나이의 ${k}배가 된다. 언니의 현재 나이는?`, numCh(a, [a + y, a + 2, a - 2, a + 4], v => c(v) + "세", 1),
        `언니 x세, 이모 x + ${d}세<br>${y}년 후: x + ${d + y} = ${k}(x + ${y})<br>→ ${hl("x = " + a)}세<br>${st}두 사람 모두 ${y}살씩 늘어납니다`);
    },
  ];

  // ───────── 개수 맞히기 (연립) ─────────
  const eq = [
    () => { // 작년 대비 증감 (남녀) · 연립 / 시소법
      let tot, k, gm, gf, m, f, d, r; do { tot = pick([400, 500, 600, 800, 1000]); k = ri(1, 4); gm = pick([5, 10, 15, 20]); gf = pick([-10, -5, 5]); m = tot * k / 5; f = tot - m; d = (m * gm + f * gf) / 100; r = d / tot * 100; } while (gf >= gm || !Number.isInteger(d) || d === 0 || !Number.isInteger(r * 10));
      const askM = Math.random() < .5, v = askM ? m * (100 + gm) / 100 : f * (100 + gf) / 100, trap = askM ? m : f;
      if (!Number.isInteger(v)) return eq[0]();
      const dm = +(gm - r).toFixed(1), df = +(r - gf).toFixed(1), sg = x => (x > 0 ? "+" : "") + x;
      const word = d > 0 ? `${d}명 늘었다` : `${-d}명 줄었다`;
      return out(`작년 직원은 ${c(tot)}명이었다. 올해 남자 직원은 ${gm}% 늘고, 여자 직원은 ${Math.abs(gf)}% ${gf < 0 ? "줄어" : "늘어"} 전체가 ${word}. 올해 ${askM ? "남자" : "여자"} 직원은 몇 명인가?`, numCh(v, [trap, askM ? f : m, v + 10, v - 10], x => c(x) + "명", 10),
        `연립: 작년 남자 x → ${gm / 100}x ${gf < 0 ? "−" : "+"} ${Math.abs(gf) / 100}(${c(tot)} − x) = ${neg(d)} → x = ${c(m)}<br>${st}시소법: 전체 ${neg(d)} ÷ ${c(tot)} = ${r}% → 거리 남 ${dm}, 여 ${df} → 인원은 뒤집어 남 : 여 = ${df} : ${dm} → 남 ${c(m)}명, 여 ${c(f)}명<br>올해 ${askM ? "남자" : "여자"}: ${c(trap)} × ${(100 + (askM ? gm : gf)) / 100} = ${hl(c(v) + "명")}<br>${st}${c(trap)}명은 작년 인원 (함정)`);
    },
    () => { const [n1, n2, l1, l2] = pick([["닭", "토끼", 2, 4], ["오리", "소", 2, 4], ["자전거", "세발자전거", 2, 3]]), tot = ri(12, 60), y = ri(2, tot - 2), legs = l1 * (tot - y) + l2 * y;
      return out(`${jo(n1, "와과")} ${jo(n2, "가이")} 모두 ${tot}${n1 === "자전거" ? "대" : "마리"} 있고, ${n1 === "자전거" ? "바퀴" : "다리"} 수의 합이 ${legs}개이다. ${jo(n2, "는은")} 몇 ${n1 === "자전거" ? "대" : "마리"}인가?`, numCh(y, [tot - y, y + 2, y - 2, y + 4], v => c(v) + (n1 === "자전거" ? "대" : "마리"), 1),
        `모두 ${n1}${bat(n1) ? "이라면" : "라면"} ${l1} × ${tot} = ${l1 * tot}개 → ${legs - l1 * tot}개 부족<br>${n2} 하나마다 ${l2 - l1}개씩 더 → ${legs - l1 * tot} ÷ ${l2 - l1} = ${hl(y)}<br>${st}선지 대입도 빠릅니다`);
    },
    () => { const [p, q] = pick([[800, 1200], [500, 100], [300, 500], [700, 1000], [1500, 2000]]), tot = ri(8, 20), x = ri(1, tot - 1), sum = p * x + q * (tot - x);
      return out(`한 개에 ${c(p)}원인 A와 한 개에 ${c(q)}원인 B를 합하여 ${tot}개를 사고 ${c(sum)}원을 냈다. A는 몇 개 샀는가?`, numCh(x, [tot - x, x + 1, x - 1, x + 2], v => c(v) + "개", 1),
        `모두 B라면 ${c(q * tot)}원 → 차이 ${c(Math.abs(sum - q * tot))}원<br>A 하나마다 ${c(Math.abs(p - q))}원씩 ${p > q ? "더" : "덜"} → ${c(Math.abs(sum - q * tot))} ÷ ${c(Math.abs(p - q))} = ${hl(x + "개")}`);
    },
    () => { const n = pick([20, 25]), o = pick([4, 5]), w = pick([1, 2, 3, 5]), k = ri(Math.ceil(n / 2), n - 1), sc = o * k - w * (n - k);
      return out(`${n}문제 퀴즈에서 맞히면 ${o}점, 틀리면 ${w}점이 깎인다. 총점이 ${sc}점이면 맞힌 문제는?`, numCh(k, [k + 2, k + 1, k - 1, n - k], v => c(r6(v)) + "개", 1),
        `모두 맞히면 ${o * n}점 → ${o * n - sc}점 모자람<br>한 문제 틀릴 때마다 ${o + w}점(${o} + ${w}) 줄어듦 → ${(o * n - sc)} ÷ ${o + w} = ${n - k}개 틀림<br>맞힌 문제: ${hl(k + "개")}`);
    },
    () => { const odd = Math.random() < .5, mid = odd ? ri(5, 40) * 2 + 1 : ri(10, 80), step = odd ? 2 : 1, s = 3 * mid;
      return out(`연속된 세 ${odd ? "홀수" : "자연수"}의 합이 ${s}일 때, 가장 큰 수는?`, numCh(mid + step, [mid, mid + step * 2, mid - step], c, 1),
        `가운데 = ${s} ÷ 3 = ${mid} → ${mid - step}, ${mid}, ${hl(mid + step)}`);
    },
  ];

  // ───────── 자료해석 ─────────
  const data = [() => {
    const names = ["A", "B", "C", "D"], y1 = names.map(() => ri(10, 50) * 10);
    let y2; do { y2 = y1.map(v => v + ri(-6, 12) * 10); } while (y2.some(v => v <= 0) || new Set(y2.map((v, i) => (v - y1[i]) / y1[i])).size < 4 || y2.reduce((a, b) => a + b) === y1.reduce((a, b) => a + b) || new Set(y2).size < 4);
    const s1 = y1.reduce((a, b) => a + b), s2 = y2.reduce((a, b) => a + b);
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 제품별 판매량 (단위: 개)</div>` + T([["제품", "2024년", "2025년"], ...names.map((n, i) => [n, c(y1[i]), c(y2[i])]), ["합계", c(s1), c(s2)]]);
    const t = ri(0, 2), gr = y1.map((v, i) => (y2[i] - v) / v);
    if (t === 0) { const best = gr.indexOf(Math.max(...gr));
      return { q: tbl + "2024년 대비 2025년 판매량 증가율이 가장 높은 제품은?", ch: names, ans: best,
        sol: names.map((n, i) => `${n}: ${neg(y2[i] - y1[i])} ÷ ${c(y1[i])} = ${i === best ? hl(c(+(gr[i] * 100).toFixed(1)) + "%") : c(+(gr[i] * 100).toFixed(1)) + "%"}`).join("<br>") + `<br>${st}증가량이 같으면 작년 값(분모)이 작은 쪽이 증가율이 크다` }; }
    if (t === 1) { const i = ri(0, 3), v = +(y2[i] / s2 * 100).toFixed(1);
      return out(tbl + `2025년 전체 판매량에서 ${jo(names[i], "가이")} 차지하는 비중은? (소수점 아래 둘째 자리에서 반올림)`, numCh(v, [+(y1[i] / s1 * 100).toFixed(1), +(v + 5).toFixed(1), +(v - 4).toFixed(1), +(y2[i] / s1 * 100).toFixed(1)], x => c(x) + "%", 3),
        `${c(y2[i])} ÷ ${c(s2)} × 100 = ${hl(c(v) + "%")}<br>${st}분모는 2025년 합계 (2024년 합계로 나누면 함정)`); }
    // t === 2 : 옳지 않은 설명
    const incAll = +( (s2 - s1) / s1 * 100).toFixed(1), dec = names.filter((n, i) => y2[i] < y1[i]);
    const up = names.map((n, i) => i).filter(i => y2[i] > y1[i]); if (up.length < 2) return data[0]();
    const i1 = pick(up), i2 = pick(up.filter(i => i !== i1)), d1 = y2[i1] - y1[i1], d2 = y2[i2] - y1[i2];
    const st1 = [`전체 판매량은 ${s2 >= s1 ? "증가" : "감소"}했다.`, true];
    const st2 = [`${names[i1]}의 증가량은 ${names[i2]}보다 ${d1 > d2 ? "작다" : "크다"}.`, false];
    if (d1 === d2) return data[0]();
    const st3 = [`2025년 판매량이 가장 많은 제품은 ${names[y2.indexOf(Math.max(...y2))]}이다.`, true];
    const st4 = [`2024년 ${names[i1]}의 판매량은 ${c(y1[i1])}개이다.`, true];
    const all = shuffle([st1, st2, st3, st4]);
    return { q: tbl + "다음 설명 중 옳지 <b>않은</b> 것은?", ch: all.map(s => s[0]), ans: all.findIndex(s => !s[1]),
      sol: `${names[i1]} 증가량 ${neg(d1)}, ${names[i2]} 증가량 ${neg(d2)} → "${st2[0]}" ${hl("✘")}<br>나머지: 전체 ${c(s1)} → ${c(s2)}, 2025년 최대 ${names[y2.indexOf(Math.max(...y2))]} (${c(Math.max(...y2))}개) ✔<br>${st}쉬운 선지부터 지우고, 계산은 마지막에` };
  },
  () => { // 기출형 ① 〈보기〉 ㄱ·ㄴ·ㄷ 옳은 것 모두
    const it = ["A", "B", "C", "D", "E"], Y = ["2022년", "2023년", "2024년"];
    const v = it.map(() => { const a = ri(20, 90) * 10; const b = a + ri(-8, 15) * 10; const d = b + ri(-8, 15) * 10; return [a, Math.max(60, b), Math.max(60, d)]; });
    const tot = [0, 1, 2].map(j => v.reduce((x, r) => x + r[j], 0));
    const pct = x => +(x * 100).toFixed(1);
    const pool = [];
    const upAll = v.filter(r => r[1] > r[0] && r[2] > r[1]).length;
    const kk = pick([upAll, upAll + 1, Math.max(0, upAll - 1)]);
    pool.push([`2022~2024년 동안 매년 증가한 항목은 ${kk}개이다.`, kk === upAll, `매년 증가: ${it.filter((n, i) => v[i][1] > v[i][0] && v[i][2] > v[i][1]).join(", ") || "없음"} → ${upAll}개`]);
    const i1 = ri(0, 4), g = (v[i1][2] - v[i1][1]) / v[i1][1] * 100, th = Math.floor(g / 5) * 5 + pick([0, 5]);
    pool.push([`2024년 ${it[i1]}의 전년 대비 증가율은 ${th}% 이상이다.`, g >= th, `${it[i1]}: (${c(v[i1][2])} − ${c(v[i1][1])}) ÷ ${c(v[i1][1])} ≒ ${pct(g / 100)}%`]);
    const i2 = ri(0, 4), s0 = v[i2][0] / tot[0], s2 = v[i2][2] / tot[2];
    if (Math.abs(s0 - s2) < 0.002) return data[1]();
    pool.push([`전체에서 ${it[i2]}가 차지하는 비중은 2022년보다 2024년이 높다.`, s2 > s0, `${it[i2]} 비중: ${pct(s0)}% → ${pct(s2)}%`]);
    const inc = v.map(r => r[2] - r[1]), mx = Math.max(...inc); if (inc.filter(x => x === mx).length > 1) return data[1]();
    const i3 = pick([inc.indexOf(mx), ri(0, 4)]);
    pool.push([`2023년 대비 2024년 증가량이 가장 큰 항목은 ${it[i3]}이다.`, inc[i3] === mx, `증가량 최대: ${it[inc.indexOf(mx)]} (${neg(mx)})`]);
    const S3 = shuffle(pool).slice(0, 3), L = ["ㄱ", "ㄴ", "ㄷ"], tr = L.filter((l, i) => S3[i][1]);
    if (!tr.length) return data[1]();
    const ansS = tr.join(", "), all = ["ㄱ", "ㄴ", "ㄷ", "ㄱ, ㄴ", "ㄱ, ㄷ", "ㄴ, ㄷ", "ㄱ, ㄴ, ㄷ"];
    const opts = [ansS, ...shuffle(all.filter(x => x !== ansS)).slice(0, 3)].sort((a, b) => all.indexOf(a) - all.indexOf(b));
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 항목별 실적 (단위: 건)</div>` + T([["구분", ...Y], ...it.map((n, i) => [n, ...v[i].map(c)]), ["합계", ...tot.map(c)]]);
    return { q: tbl + "위 자료에 대한 설명으로 〈보기〉에서 옳은 것을 모두 고르면?<br>" + S3.map((x, i) => `${L[i]}. ${x[0]}`).join("<br>"), ch: opts, ans: opts.indexOf(ansS),
      sol: S3.map((x, i) => `${L[i]} ${x[2]} → ${x[1] ? "○" : "×"}`).join("<br>") + `<br>→ ${hl(ansS)}<br>${st}확실히 틀린 보기부터 찾아 선지를 지웁니다.` };
  },
  () => { // 기출형 ② 빈칸 채우기 합
    const it = ["산업", "수송", "가정", "공공"], Y = ["2022년", "2023년", "2024년"];
    const v = it.map(() => { const a = ri(30, 160) + ri(0, 9) / 10; return [a, a + ri(-20, 60) / 10, a + ri(0, 90) / 10].map(x => Math.round(x * 10) / 10); });
    const tot = [0, 1, 2].map(j => Math.round(v.reduce((x, r) => x + r[j], 0) * 10) / 10);
    const b1 = ri(0, 3), b2 = (b1 + ri(1, 3)) % 4;
    const blanks = [["계", 0, tot[0]], [it[b1], 1, v[b1][1]], [it[b2], 2, v[b2][2]]];
    const sum = Math.round((tot[0] + v[b1][1] + v[b2][2]) * 10) / 10;
    const f = x => x.toFixed(1), cell = (i, j) => (j === 1 && i === b1) || (j === 2 && i === b2) ? "(　)" : f(v[i][j]);
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 부문별 에너지 소비량 (단위: 백만 TOE)</div>` + T([["구분", ...Y], ["계", "(　)", f(tot[1]), f(tot[2])], ...it.map((n, i) => [n, cell(i, 0), cell(i, 1), cell(i, 2)])]);
    const o = numCh(sum, [sum + 1, sum - 1, sum + 2], x => x.toFixed(1), 1);
    const others = (j, skip) => it.map((n, i) => i === skip ? null : f(v[i][j])).filter(Boolean).join(" − ");
    return { q: tbl + "빈칸에 들어갈 숫자를 모두 더하면 얼마인가?", ch: o.ch, ans: o.ans,
      sol: `2022년 계 = ${it.map((n, i) => f(v[i][0])).join(" + ")} = ${f(tot[0])}<br>2023년 ${it[b1]} = ${f(tot[1])} − ${others(1, b1)} = ${f(v[b1][1])}<br>2024년 ${it[b2]} = ${f(tot[2])} − ${others(2, b2)} = ${f(v[b2][2])}<br>합 = ${hl(sum.toFixed(1))}<br>${st}계 = 부문의 합 · 빠진 부문 = 계 − 나머지` };
  },
  () => { // 기출형 ③ 비중으로 전체를 거꾸로 구하기
    const it = ["석탄", "원자력", "가스", "신재생"];
    let p1, p2; do { p1 = [ri(28, 40), ri(22, 32), ri(18, 28)]; p1.push(100 - p1.reduce((a, b) => a + b)); p2 = [p1[0] - ri(1, 4), p1[1] + ri(-1, 2), p1[2] + ri(-2, 1)]; p2.push(100 - p2.reduce((a, b) => a + b)); } while (p1[3] < 5 || p2[3] <= p1[3]);
    const T23 = ri(4, 8) * 100, gi = pick([5, 10, 15, 20]), T24 = T23 * (100 + gi) / 100, k = ri(0, 2), a = T23 * p1[k] / 100;
    const v = +(T24 * p2[3] / 100).toFixed(1), trap = +(T23 * p2[3] / 100).toFixed(1);
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 에너지원별 발전량 비중 (단위: %)</div>` + T([["구분", ...it], ["2023년", ...p1], ["2024년", ...p2]]);
    const o = numCh(v, [trap, +(T24 * p1[3] / 100).toFixed(1), +(v + T24 / 100).toFixed(1)], x => "약 " + x.toFixed(1) + "TWh", +(T24 / 100).toFixed(1));
    return { q: tbl + `2023년 ${it[k]} 발전량은 ${c(a)}TWh였고, 2024년 전체 발전량은 전년보다 ${gi}% 늘었다. 2024년 신재생 발전량은?`, ch: o.ch, ans: o.ans,
      sol: `2023년 전체 = ${c(a)} ÷ ${p1[k] / 100} = ${c(T23)}TWh<br>2024년 전체 = ${c(T23)} × ${(100 + gi) / 100} = ${c(T24)}TWh<br>신재생 = ${c(T24)} × ${p2[3] / 100} = ${hl("약 " + v.toFixed(1) + "TWh")}<br>${st}2023년 전체에 2024년 비중을 곱하면 함정(약 ${trap.toFixed(1)})` };
  },
  () => { // 기출형 ④ 증감 추이가 같은 항목 짝
    const it = ["개인사업체", "회사법인", "비영리법인", "비법인단체", "지방자치단체"], M = ["2월", "4월", "6월", "8월", "10월", "12월"];
    const pat = () => Array.from({ length: 5 }, () => Math.random() < 0.65);
    const key = x => x.map(b => b ? 1 : 0).join("");
    let ps; do { ps = it.map(pat); const p = ri(0, 3), q = ri(p + 1, 4); ps[q] = ps[p].slice(); ps.pair = [p, q]; } while (new Set(ps.map(key)).size !== 4);
    const [p, q] = ps.pair;
    const vals = ps.map(pt => { let x = ri(30, 900) * 10; const r = [x]; for (const u of pt) { x += (u ? 1 : -1) * ri(2, 40) * 10; r.push(x); } return r; });
    const pairs = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) pairs.push([i, j]);
    const lab = ([i, j]) => `${it[i]}, ${it[j]}`, ansS = lab([p, q]);
    const opts = shuffle([ansS, ...shuffle(pairs.filter(x => !(x[0] === p && x[1] === q))).slice(0, 3).map(lab)]);
    const arrow = pt => pt.map(u => u ? "↑" : "↓").join(" ");
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 단체별 피보험자 수 (단위: 명)</div>` + T([["구분", ...M], ...it.map((n, i) => [n, ...vals[i].map(c)])]);
    return { q: tbl + "조사 시기별 증감 추이가 동일한 단체끼리 짝지은 것은?", ch: opts, ans: opts.indexOf(ansS),
      sol: it.map((n, i) => `${n}: ${arrow(ps[i])}`).join("<br>") + `<br>→ ${hl(ansS)}<br>${st}숫자 대신 ↑↓만 적어서 비교합니다.` };
  },
  () => { // 기출형 ⑤ 1개당 인구 순서
    const it = ["독일", "일본", "캐나다", "프랑스", "미국"];
    let pop, n, r; do { pop = [8300, 12500, 3800, 6500, 33000].map(x => Math.round(x * (0.9 + Math.random() * 0.2) / 10) * 10); n = it.map(() => ri(12, 70) * 100); r = pop.map((x, i) => x / n[i]); } while ([...r].sort((a, b) => a - b).some((x, i, A) => i && x / A[i - 1] < 1.08));
    const ord = it.map((x, i) => i).sort((a, b) => r[b] - r[a]), lab = o => o.map(i => it[i]).join(" > ");
    const sw = k => { const o = ord.slice(); [o[k], o[k + 1]] = [o[k + 1], o[k]]; return lab(o); };
    const ansS = lab(ord), opts = shuffle([ansS, sw(0), sw(1), sw(3)]);
    const tbl = `<div style="font-size:16px;color:var(--sub)">[표] 국가별 인구수와 박물관 수</div>` + T([["구분", "인구수(만 명)", "박물관 수(관)"], ...it.map((x, i) => [x, c(pop[i]), c(n[i])])]);
    return { q: tbl + "박물관 1관당 인구수가 많은 순서대로 나열한 것은?", ch: opts, ans: opts.indexOf(ansS),
      sol: it.map((x, i) => `${x}: ${c(pop[i])} ÷ ${c(n[i])} ≒ ${(r[i]).toFixed(2)}만 명`).join("<br>") + `<br>→ ${hl(ansS)}<br>${st}선지끼리 다른 자리만 비교하면 계산이 줄어듭니다.` };
  }];

  // ───────── 시계 · 날짜 ─────────
  const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
  const angOf = (h, m) => { const a = Math.abs(30 * h - 5.5 * m); return a > 180 ? 360 - a : a; };
  const degCh = v => { const s = [v]; for (const d of [5, -5, 10, -10, 15]) if (s.length < 4 && v + d > 0 && v + d <= 180 && !s.includes(v + d)) s.push(v + d); s.sort((a, b) => a - b); return { ch: s.map(x => x + "°"), ans: s.indexOf(v) }; };
  const dayCh = (k) => { const st0 = ri(0, 3); const ds = [0, 1, 2, 3].map(i => DAYS[(k - st0 + i + 7) % 7] + "요일"); return { ch: ds, ans: st0 }; };
  const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const clock = [
    () => { let h, m, v; do { h = ri(1, 11); m = pick([10, 20, 30, 40, 50, 15, 45]); v = angOf(h, m); } while (!Number.isInteger(v) || v === 0);
      return out(`${h}시 ${m}분일 때 시침과 분침이 이루는 작은 각도는?`, degCh(v),
        `시침 ${30 * h} + 0.5 × ${m} = ${30 * h + m / 2}°, 분침 6 × ${m} = ${6 * m}°<br>차이 ${Math.abs(30 * h + m / 2 - 6 * m)}°${Math.abs(30 * h - 5.5 * m) > 180 ? " → 360°에서 빼기" : ""} → ${hl(v + "°")}<br>${st}각도 = |30 × 시 − 5.5 × 분|`); },
    () => { const fast = Math.random() < 0.5, d = pick([10, 15, 20, 30]); let h, m, H, M, v;
      do { H = ri(1, 11); M = pick([0, 10, 20, 30, 40]); const t = H * 60 + M + (fast ? d : -d); h = Math.floor(t / 60); m = t % 60; v = angOf(H, M); } while (h < 1 || h > 12 || !Number.isInteger(v) || v === 0);
      return out(`실제보다 ${d}분 ${fast ? "빠른" : "느린"} 시계가 ${h}시 ${m ? m + "분" : "정각"}을 가리키고 있다. 실제 시각에 시침과 분침이 이루는 작은 각도는?`, degCh(v),
        `${fast ? "빠른 시계 → 실제는 " + d + "분 전" : "느린 시계 → 실제는 " + d + "분 후"}: 실제 ${H}시 ${M ? M + "분" : "정각"}<br>|30 × ${H} − 5.5 × ${M}| → ${hl(v + "°")}`); },
    () => { const s = ri(0, 6), n = pick([50, 60, 75, 90, 100, 150, 200, 365]); const k = (s + n) % 7;
      return out(`오늘이 ${DAYS[s]}요일이라면 ${n}일 후는 무슨 요일인가?`, dayCh(k), `${n} ÷ 7 = ${Math.floor(n / 7)} … ${n % 7} → ${DAYS[s]}요일 + ${n % 7} = ${hl(DAYS[k] + "요일")}`); },
    () => { let m1, d1, m2, d2; do { m1 = ri(1, 10); d1 = ri(1, 28); m2 = m1 + ri(1, 2); d2 = ri(1, 28); } while (m2 > 12);
      const s = ri(0, 6); let n = MD[m1 - 1] - d1 + d2; for (let mm = m1 + 1; mm < m2; mm++) n += MD[mm - 1]; const k = (s + n) % 7;
      const leap = m1 <= 2 && m2 > 2; if (leap) return clock[2]();
      return out(`어느 해 ${m1}월 ${d1}일이 ${DAYS[s]}요일이라면, 같은 해 ${m2}월 ${d2}일은 무슨 요일인가?`, dayCh(k),
        `${m1}월(${MD[m1 - 1]}일)의 남은 날 ${MD[m1 - 1] - d1}일${m2 - m1 > 1 ? ` + ${m1 + 1}월 ${MD[m1]}일` : ""} + ${d2}일 = ${n}일<br>${n} ÷ 7의 나머지 ${n % 7} → ${hl(DAYS[k] + "요일")}`); },
  ];

  // ───────── 도형 · 간격 ─────────
  const shape = [
    () => { const g = pick([4, 5, 6, 8, 10, 12, 15]), k = ri(8, 25), L = g * k, both = Math.random() < 0.4, v = (k + 1) * (both ? 2 : 1);
      return out(`길이 ${L}m인 길 ${both ? "양쪽" : "한쪽"}에 처음과 끝을 포함하여 ${g}m 간격으로 나무를 심으려고 한다. 필요한 나무는 몇 그루인가?`, numCh(v, [k * (both ? 2 : 1), v + (both ? 2 : 1), v + 2], x => c(x) + "그루", 1),
        `간격 수 ${L} ÷ ${g} = ${k} → 직선은 + 1 → ${k + 1}그루${both ? ` → 양쪽 × 2 = ${v}그루` : ""} → ${hl(v + "그루")}`); },
    () => { const g = pick([3, 4, 5, 6, 8]), k = ri(10, 30), L = g * k;
      return out(`둘레가 ${L}m인 원 모양 호수 둘레에 ${g}m 간격으로 깃발을 꽂으려고 한다. 필요한 깃발은 몇 개인가?`, numCh(k, [k + 1, k - 1, k + 2], x => c(x) + "개", 1),
        `원형은 간격 수 = 개수 → ${L} ÷ ${g} = ${hl(k + "개")}<br>${st}직선 길과 달리 +1 하지 않음`); },
    () => { let a, b; do { a = pick([12, 15, 16, 18, 20, 24, 30, 36]); b = pick([18, 20, 24, 27, 30, 36, 40, 45]); } while (a === b || lcm(a, b) === a * b || lcm(a, b) > 180);
      const L = lcm(a, b), v = L / a;
      return out(`톱니가 ${a}개인 톱니바퀴 A와 ${b}개인 톱니바퀴 B가 맞물려 돌고 있다. 처음 맞물렸던 톱니끼리 다시 맞물리려면 A는 최소 몇 바퀴 돌아야 하는가?`, numCh(v, [L / b, v + 1, v * 2], x => c(x) + "바퀴", 1),
        `${jo(a, "와과")} ${b}의 최소공배수 = ${L} → A ${L} ÷ ${a} = ${hl(v + "바퀴")} (B는 ${L / b}바퀴)`); },
    () => { const g = pick([2, 3, 4, 5, 6]); let p, q, r; do { p = ri(2, 6); q = ri(2, 6); r = ri(1, 4); } while (gcd(gcd(p, q), r) > 1 || p === q);
      const v = p * q * r;
      return out(`가로 ${g * p}cm, 세로 ${g * q}cm, 높이 ${g * r}cm인 직육면체를 남김없이 잘라 가장 큰 같은 크기의 정육면체를 만들려고 한다. 정육면체는 몇 개 만들어지는가?`, numCh(v, [v * 2, p * q, v + p * q], x => c(x) + "개", 2),
        `최대공약수 = ${g}cm → ${p} × ${q} × ${r} = ${hl(v + "개")}`); },
  ];

  // ───────── 규칙 · 자연수 ─────────
  const pattern = [
    () => { const a0 = ri(1, 9), d0 = ri(1, 4), dd = ri(1, 3), seq = [a0]; let d = d0; for (let i = 0; i < 5; i++) { seq.push(seq[seq.length - 1] + d); d += dd; } const v = seq[5];
      return out(E(seq.slice(0, 5).join(", ")).replace(" = (　)", ", (　)"), numCh(v, [v + dd, v - dd, v + 2 * dd], c, dd),
        `차: ${seq.slice(1, 5).map((x, i) => x - seq[i]).join(", ")} → 차가 ${dd}씩 커짐 → 다음 차 ${v - seq[4]}<br>${seq[4]} + ${v - seq[4]} = ${hl(v)}`); },
    () => { const a = ri(1, 7), b = ri(a + 1, 9), s = a + b, d = 9 * (b - a), v = 10 * a + b;
      return out(`두 자리 자연수의 십의 자리 숫자와 일의 자리 숫자의 합은 ${s}이다. 두 숫자의 자리를 바꾼 수는 처음 수보다 ${d} 크다. 처음 수는?`, numCh(v, [10 * b + a, v + 9, v - 9 > 9 ? v - 9 : v + 18], c, 9),
        `9(b − a) = ${d} → b − a = ${b - a}, a + b = ${s}<br>a = ${a}, b = ${b} → ${hl(v)}<br>${st}바꾼 수 − 처음 수 = 9 × (두 숫자의 차)`); },
    () => { const odd = Math.random() < 0.5, x = odd ? 2 * ri(5, 30) + 1 : ri(10, 60), g = odd ? 2 : 1, S = 3 * x, v = x + g;
      return out(`연속하는 세 ${odd ? "홀수" : "자연수"}의 합이 ${S}일 때, 가장 큰 수는?`, numCh(v, [x, v + g, x - g], c, g),
        `가운데 수 = ${S} ÷ 3 = ${x} → 가장 큰 수 ${x} + ${g} = ${hl(v)}`); },
    () => { const st0 = ri(2, 6), d = ri(2, 4), k = ri(15, 40), v = st0 + d * (k - 1), tb = [1, 2, 3, 4, 5].map(i => st0 + d * (i - 1));
      return out(`기계 대수에 따라 하루 생산량이 다음과 같이 늘어난다. 기계가 ${k}대일 때 하루 생산량은?<table class="t"><tr><th>기계 수(대)</th>${[1, 2, 3, 4, 5].map(i => `<td>${i}</td>`).join("")}</tr><tr><th>생산량(개)</th>${tb.map(x => `<td>${x}</td>`).join("")}</tr></table>`,
        numCh(v, [v + d, v - d, d * k], x => c(x) + "개", d), `1대 늘 때마다 ${d}개 증가 → ${st0} + ${d} × (${k} − 1) = ${hl(v + "개")}`); },
  ];

  const ALL = { calc, frac, cmp, sym, hal, salt, price, ratio, speed, work, lcm: lcmG, clock, shape, pattern, case: cas, avg, eq, data };
  return {
    has: id => !!ALL[id],
    make(id, n = 5) { // 한 묶음 안에서 문제 모양이 겹치지 않게 돌려 가며 뽑는다
      const fs = ALL[id].filter(Boolean); let order = []; const res = []; let guard = 0;
      while (res.length < n && guard++ < 300) { if (!order.length) order = shuffle(fs.slice());
        const g = order.shift(); try { const p = g(); if (p && p.ch.length === 4 && p.ans >= 0 && new Set(p.ch).size === 4 && !res.some(r => r.q === p.q)) res.push({ ...p, type: id }); } catch (e) { } }
      return res; },
    _all: ALL,
  };
})();
