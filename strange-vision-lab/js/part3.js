/* =========================================================
   이상한 시각 연구소 — 3부 · 형태 (실험 7~10 + 3부 정리) 
   실험 7~10은 "맞다/틀리다"로 갈리지 않으므로, 그림 대신 검사지 칸을 골라 답함.
   ========================================================= */
(function(){
'use strict';
const { C, INK, S, wait, tween, makeSlider, turnBtn, shellHTML, showCmp, showCard, choiceBand, answeredBand, busyBand, go } = SVL;
const MID = '#8C8C8C';
const lerp = (a, b, k) => a + (b - a)*k;

function sliderBand(band, ends, value, onInput, extra = ''){
  band.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;color:var(--bk60);padding:0 196px 0 6px"><span>${ends[0]}</span><span>${ends[1]}</span></div>
    <div class="row"><div id="mix"></div>${turnBtn('다음 장')}</div>${extra}`;
  return makeSlider(band.querySelector('#mix'), {min:0, max:1, value, onInput});
}
function setupHelp(s, text){ const h = s.querySelector('#help'); h.style.display = ''; h.innerHTML = text; return h; }

/* ---------- 실험 7. 꽃병일까 얼굴일까 (루빈의 꽃병) ---------- */
/* 왼쪽 얼굴 옆모습 [y, x] — x가 클수록 가운데(꽃병) 쪽으로 튀어나옴: 이마·눈·코·입술·턱·목 */
const RUBIN = [[34,150],[90,160],[132,176],[156,180],[172,170],[190,182],[214,222],[226,222],[236,200],[250,194],
  [262,206],[274,196],[288,206],[302,192],[318,190],[338,206],[352,200],[370,170],[400,154],[470,150]];
function smooth(pts){   // 점들을 부드러운 곡선으로 (Catmull-Rom → 베지어)
  let d = '';
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[i-1] || pts[i], p1 = pts[i], p2 = pts[i+1], p3 = pts[i+2] || p2;
    const c1 = [p1[0] + (p2[0]-p0[0])/6, p1[1] + (p2[1]-p0[1])/6], c2 = [p2[0] - (p3[0]-p1[0])/6, p2[1] - (p3[1]-p1[1])/6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const R_L = RUBIN.map(([y,x]) => [x,y]), R_R = R_L.map(([x,y]) => [500-x,y]).reverse();
const VASE = `M${R_L[0][0]} ${R_L[0][1]}${smooth(R_L)}L${R_R[0][0]} ${R_R[0][1]}${smooth(R_R)}Z`;
const PROFILES = `M${R_L[0][0]} ${R_L[0][1]}${smooth(R_L)}M${R_R[0][0]} ${R_R[0][1]}${smooth(R_R)}`;
const rubinSVG = () => `<svg viewBox="0 0 500 500">
    <rect id="rbg" width="500" height="500" fill="#fff"/><path id="vase" d="${VASE}" fill="${INK}"/>
    <path id="outline" d="${PROFILES}" fill="none" stroke="${C.or}" stroke-width="5" stroke-dasharray="12 8" opacity="0" style="transition:opacity .6s"/>
  </svg>`;

function e7Screen(){
  const E = { fig:'fig. 7', title:'실험 7. 꽃병일까 얼굴일까', q:'무엇이<br>보여?', help:'먼저 보인 걸 골라.', figure:rubinSVG };
  const OPTS = ['꽃병이 보여', '마주 본 두 얼굴이 보여', '둘 다 보여'];
  return { html: shellHTML('e7', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), fig = s.querySelector('#fig svg');
    const outline = fig.querySelector('#outline');
    let pick = -1, first = '', t = null, clock = null;
    choiceBand(band, OPTS, (i, txt) => { pick = i; first = txt; i === 2 ? reveal() : search(); });
    function search(){
      const other = pick === 0 ? '두 얼굴' : '꽃병';
      setupHelp(s, `이번엔 <b style="color:var(--bk)">${other}</b>을 찾아 봐.`);
      band.innerHTML = `<div class="row"><div style="font-size:24px;font-weight:700;width:140px"><span id="sec">0</span>초</div><div class="spacer"></div>
        <button class="btn" id="found" style="width:260px">찾았다!</button></div>`;
      const sec = band.querySelector('#sec'), t0 = performance.now();
      let hinted = false;
      clock = setInterval(() => {
        const v = (performance.now() - t0)/1000; sec.textContent = Math.floor(v);
        if (v > 10 && !hinted){ hinted = true; outline.setAttribute('opacity', 1); setupHelp(s, `힌트: 주황 선을 따라 봐.<br>${pick === 0 ? '선 바깥쪽 하얀 부분이 얼굴이야.' : '선 안쪽 검은 부분이 꽃병이야.'}`); }
      }, 250);
      band.querySelector('#found').onclick = () => { t = Math.max(1, Math.round((performance.now() - t0)/1000)); clearInterval(clock); reveal(); };
    }
    async function reveal(){
      S.ans.e7 = { pick, t };
      busyBand(band, '');
      outline.setAttribute('opacity', 1);
      await wait(600);
      s.querySelector('#help').style.display = 'none';
      const verdict = pick === 2 ? '둘 다 보였어? 그래도 한 번에 하나씩 번갈아 보일걸.'
        : t <= 3 ? '금방 찾았네! 뇌가 모양과 바탕을 바꿔 봤어.' : '찾기 어려웠지? 뇌는 한 번에 하나만 모양으로 봐.';
      showCmp(right, pick === 2 ? first : `${first}<br>두 번째까지 ${t}초`, '꽃병도 얼굴도<br>모두 그려져 있어.', verdict);
      band.innerHTML = `<div class="row"><button class="btn ghost" id="inv">색 뒤집기</button><button class="btn ghost" id="ol">윤곽선 지우기</button><div class="spacer"></div>${turnBtn('다음 장')}</div>`;
      let inv = false, ol = true;
      band.querySelector('#inv').onclick = () => { inv = !inv; fig.querySelector('#rbg').setAttribute('fill', inv ? INK : '#fff'); fig.querySelector('#vase').setAttribute('fill', inv ? '#fff' : INK); };
      band.querySelector('#ol').onclick = e => { ol = !ol; outline.setAttribute('opacity', ol ? 1 : 0); e.currentTarget.textContent = ol ? '윤곽선 지우기' : '윤곽선 보기'; };
      band.querySelector('#nx').onclick = () => go('e8');
      await wait(400);
      showCard(s.querySelector('#pcard'), {no:'06', t:'모양과 바탕은 바뀐다', l:'무엇을 모양으로 볼지는 뇌가 골라.', d:'▸ 디자인에서: 빈 공간을 쓰는 로고'});
    }
  }};
}

/* ---------- 실험 8. 점들의 묶음 (근접성) ---------- */
const DOT_N = 6, NEAR = 40, FAR = 80;
const dotsSVG = () => {
  let c = '';
  for (let j = 0; j < DOT_N; j++) for (let i = 0; i < DOT_N; i++) c += `<circle data-i="${i}" data-j="${j}" r="12" fill="${INK}"/>`;
  return `<svg viewBox="0 0 500 500"><g id="dots">${c}</g></svg>`;
};
function setDots(svg, k){   // k 0: 가로 간격이 좁음(가로줄), 1: 세로 간격이 좁음(세로줄)
  const dx = lerp(NEAR, FAR, k), dy = lerp(FAR, NEAR, k);
  svg.querySelectorAll('#dots circle').forEach(c => {
    c.setAttribute('cx', 250 + (+c.dataset.i - (DOT_N-1)/2)*dx);
    c.setAttribute('cy', 250 + (+c.dataset.j - (DOT_N-1)/2)*dy);
  });
}
function e8Screen(){
  const E = { fig:'fig. 8', title:'실험 8. 점들의 묶음', q:'점들이 어떻게<br>보여?', help:'보이는 대로 골라.', figure:dotsSVG };
  const OPTS = ['가로줄로 보여', '그냥 점들로 보여', '세로줄로 보여'];
  return { html: shellHTML('e8', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), fig = s.querySelector('#fig svg');
    setDots(fig, 0);
    let pick = -1, txt = '';
    const ask = () => { setupHelp(s, E.help); choiceBand(band, OPTS, (i, t) => { pick = i; txt = t; answeredBand(band, t, ask, reveal); }); };
    async function reveal(){
      S.ans.e8 = { pick };
      busyBand(band, '간격을 바꾸는 중…');
      await wait(300); await tween(3000, k => setDots(fig, k)); await wait(300);
      s.querySelector('#help').style.display = 'none';
      const verdict = pick === 0 ? '가까운 점끼리 묶어 봤네. 이제는 세로줄이지?'
        : pick === 1 ? '꼼꼼한 눈이네! 그래도 이제는 세로줄로 보이지?' : '세로로 봤어? 간격을 바꾸니 더 확실하지?';
      showCmp(right, txt, '점은 그대로야.<br>간격만 바꿨어.', verdict);
      sliderBand(band, ['가로줄','세로줄'], 1, k => setDots(fig, k));
      band.querySelector('#nx').onclick = () => go('e9');
      await wait(400);
      showCard(s.querySelector('#pcard'), {no:'07', t:'뇌는 묶고 채운다', l:'가까운 것끼리 묶어서 봐.', d:'▸ 디자인에서: 포스터·화면에서 정보 묶기'});
    }
    ask();
  }};
}

/* ---------- 실험 9. 없는 삼각형 (카니자 삼각형) ---------- */
const KZ = { cx:250, cy:268, R:150, r:54 };
const KZ_V = [-90, 30, 150].map(a => ({ a, x: KZ.cx + KZ.R*Math.cos(a*Math.PI/180), y: KZ.cy + KZ.R*Math.sin(a*Math.PI/180) }));
function pacPath(v){
  const a = v.a + 180, u = d => [v.x + KZ.r*Math.cos(d*Math.PI/180), v.y + KZ.r*Math.sin(d*Math.PI/180)];
  const [x1,y1] = u(a+30), [x2,y2] = u(a-30);
  return `M${v.x.toFixed(1)} ${v.y.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}A${KZ.r} ${KZ.r} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z`;
}
const kzSVG = () => `<svg viewBox="0 0 500 500">${KZ_V.map((v,i) => `<g id="pac${i}"><path d="${pacPath(v)}" fill="${INK}"/></g>`).join('')}</svg>`;
const setPac = (svg, i, deg) => { const v = KZ_V[i]; svg.querySelector('#pac' + i).setAttribute('transform', `rotate(${deg} ${v.x.toFixed(1)} ${v.y.toFixed(1)})`); };
function e9Screen(){
  const E = { fig:'fig. 9', title:'실험 9. 없는 삼각형', q:'가운데 흰 삼각형,<br>테두리가 보여?', help:'보이는 대로 골라.', figure:kzSVG };
  const OPTS = ['테두리가 보여', '잘 모르겠어', '테두리는 없어 보여'];
  return { html: shellHTML('e9', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), fig = s.querySelector('#fig svg');
    let pick = -1, txt = '';
    const ask = () => { setupHelp(s, E.help); choiceBand(band, OPTS, (i, t) => { pick = i; txt = t; answeredBand(band, t, ask, reveal); }); };
    async function reveal(){
      S.ans.e9 = { pick };
      busyBand(band, '조각을 하나씩 돌리는 중…');
      for (let i = 0; i < 3; i++){ await tween(1000, k => setPac(fig, i, 180*k)); await wait(250); }
      s.querySelector('#help').style.display = 'none';
      const verdict = pick === 0 ? '정상! 뇌가 없는 선을 그려 넣었어.'
        : pick === 1 ? '희미하게 보였지? 뇌가 빈 곳을 채운 거야.' : '맞아, 선은 없어. 그래도 삼각형 모양은 보였지?';
      showCmp(right, txt, '삼각형도 테두리도<br>그린 적 없어.', verdict);
      band.innerHTML = `<div class="row"><button class="btn ghost" id="rot">조각 다시 돌리기</button><div class="spacer"></div>${turnBtn('다음 장')}</div>`;
      let out = true, busy = false;
      band.querySelector('#rot').onclick = async e => {
        if (busy) return; busy = true; const b = e.currentTarget; out = !out;
        await tween(900, k => [0,1,2].forEach(i => setPac(fig, i, out ? 180*k : 180*(1-k))));
        b.textContent = out ? '조각 다시 돌리기' : '조각 다시 흩기'; busy = false;
      };
      band.querySelector('#nx').onclick = () => go('e10');
      await wait(400);
      showCard(s.querySelector('#pcard'), {no:'07', t:'뇌는 묶고 채운다', l:'빈 곳은 채워서 완성된 모양으로 봐.', d:'▸ 디자인에서: 일부만 그려도 보이는 로고'});
    }
    ask();
  }};
}

/* ---------- 실험 10. 불가능한 삼각형 (펜로즈 삼각형) ----------
   진짜 입체: x·y·z 방향으로 꺾인 막대 세 개. 정확히 한 방향에서 보면 끝이 맞닿아 삼각형처럼 보임.
   돌려 보면 끊어진 곳이 드러남. */
const PN = 5;
const CUBES = [];
for (let i = 0; i <= PN; i++) CUBES.push([i,0,0]);
for (let j = 1; j <= PN; j++) CUBES.push([PN,j,0]);
for (let k = 1; k <= PN; k++) CUBES.push([PN,PN,k]);
const CUBE_SET = new Set(CUBES.map(c => c.join()));
const FACE_FILL = ['#8C8C8C', '#3E3D42', '#E2E2E2'];   // x면, y면, z(윗)면
const dot3 = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const norm3 = a => { const l = Math.hypot(...a); return a.map(v => v/l); };
const cross3 = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
function camera(th){
  const b = norm3([1,1,1]), c = Math.cos(th), s = Math.sin(th);
  const d = [c*b[0] - s*b[1], s*b[0] + c*b[1], b[2]];
  const right = norm3(cross3([0,0,1], d)), up = cross3(d, right);
  return { d, P: p => [dot3(p, right), -dot3(p, up)] };
}
const TH_MAX = .6;
const PEN_FIT = (() => {   // 돌려도 액자 안에 들어오게 크기를 한 번만 정함
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let th = 0; th <= TH_MAX + 1e-6; th += .05){
    const { P } = camera(th);
    CUBES.forEach(c => { for (let m = 0; m < 8; m++){ const [x,y] = P([c[0]+(m&1), c[1]+(m>>1&1), c[2]+(m>>2&1)]); x0 = Math.min(x0,x); x1 = Math.max(x1,x); y0 = Math.min(y0,y); y1 = Math.max(y1,y); } });
  }
  const sc = 380/Math.max(x1-x0, y1-y0);
  // 가운데는 정면(처음 보는 모습) 기준으로 맞춤
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; const { P } = camera(0);
  CUBES.forEach(c => { for (let m = 0; m < 8; m++){ const [x,y] = P([c[0]+(m&1), c[1]+(m>>1&1), c[2]+(m>>2&1)]); a0 = Math.min(a0,x); a1 = Math.max(a1,x); b0 = Math.min(b0,y); b1 = Math.max(b1,y); } });
  return { sc, ox: 250 - (a0+a1)/2*sc, oy: 250 - (b0+b1)/2*sc };
})();
function penrose(th, fit = PEN_FIT){
  const { d, P } = camera(th);
  const pt = p => { const [x,y] = P(p); return `${(fit.ox + x*fit.sc).toFixed(1)},${(fit.oy + y*fit.sc).toFixed(1)}`; };
  let order = CUBES.map((c,i) => ({ c, i, z: dot3([c[0]+.5, c[1]+.5, c[2]+.5], d) })).sort((a,b) => a.z - b.z);
  // 정면 근처에서는 x막대의 처음 두 칸을 맨 나중에 그려, z막대 끝이 x막대 뒤로 들어간 것처럼 보이게 함
  if (th < .14){ const front = order.filter(o => o.i <= 1); order = order.filter(o => o.i > 1).concat(front); }
  let polys = '';
  order.forEach(({c}) => {
    for (let a = 0; a < 3; a++) for (const sg of [1,-1]){
      if (sg*d[a] <= 1e-6) continue;
      const nb = c.slice(); nb[a] += sg;
      if (CUBE_SET.has(nb.join())) continue;   // 이웃 칸과 맞닿은 안쪽 면은 그리지 않음 (이음매 방지)
      const u = (a+1)%3, v = (a+2)%3, base = c.slice(); if (sg > 0) base[a] += 1;
      const q = [[0,0],[1,0],[1,1],[0,1]].map(([m,n]) => { const p = base.slice(); p[u] += m; p[v] += n; return pt(p); });
      polys += `<polygon points="${q.join(' ')}" fill="${FACE_FILL[a]}" stroke="${FACE_FILL[a]}" stroke-width=".8" stroke-linejoin="round"/>`;
    }
  });
  return polys;
}
const penSVG = () => `<svg viewBox="0 0 500 500"><g id="pen">${penrose(0)}</g></svg>`;
function e10Screen(){
  const E = { fig:'fig. 10', title:'실험 10. 불가능한 삼각형', q:'이 삼각형을<br>진짜로 만들 수 있을까?', help:'생각나는 대로 골라.', figure:penSVG };
  const OPTS = ['만들 수 있어', '절대 못 만들어', '잘 모르겠어'];
  return { html: shellHTML('e10', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), fig = s.querySelector('#fig svg'), pen = fig.querySelector('#pen');
    const setTh = k => { pen.innerHTML = penrose(k*TH_MAX); };
    let pick = -1, txt = '';
    const ask = () => { setupHelp(s, E.help); choiceBand(band, OPTS, (i, t) => { pick = i; txt = t; answeredBand(band, t, ask, reveal, '돌려 보기'); }); };
    async function reveal(){
      S.ans.e10 = { pick };
      busyBand(band, '천천히 돌리는 중…');
      await wait(300); await tween(3200, k => setTh(k*.85)); await wait(300);
      s.querySelector('#help').style.display = 'none';
      const verdict = pick === 0 ? '반은 맞았어! 끊긴 막대를 딱 한 방향에서 보면 돼.'
        : pick === 1 ? '맞아, 닫힌 삼각형은 불가능해. 그래도 비슷한 건 만들 수 있어.' : '돌려 보니 알겠지? 한 방향에서만 이어져 보여.';
      showCmp(right, txt, '닫힌 삼각형은 불가능.<br>끊긴 막대를 한쪽에서 본 거야.', verdict);
      sliderBand(band, ['정면','돌려 보기'], .85, setTh);
      band.querySelector('#nx').onclick = () => go('sum3');
      await wait(400);
      showCard(s.querySelector('#pcard'), {no:'08', t:'부분은 맞고 전체는 틀린다', l:'눈은 부분마다 입체로 읽어.', d:'▸ 디자인에서: 에셔의 불가능한 건축'});
    }
    ask();
  }};
}

/* 정리 썸네일 */
const TH_RUBIN = `<g transform="scale(.2)"><rect width="500" height="500" fill="#fff"/><path d="${VASE}" fill="${INK}"/></g>`;
const TH_DOTS = (() => { let c = ''; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) c += `<circle cx="${22 + i*14}" cy="${24 + j*26}" r="5"/>`; return `<g fill="${INK}">${c}</g>`; })();
const TH_KZ = `<g transform="scale(.2)">${KZ_V.map(v => `<path d="${pacPath(v)}" fill="${INK}"/>`).join('')}</g>`;
const TH_PEN = `<g>${penrose(0, (() => { const f = PEN_FIT; return { sc:f.sc*.2, ox:f.ox*.2, oy:f.oy*.2 }; })())}</g>`;

SVL.registerPart(3, {
  label:'3부 · 형태',
  pageStart:40,
  images:[],
  steps:['e7','e8','e9','e10','sum3'],
  jumpNames:{e7:'실험 7 꽃병',e8:'실험 8 점',e9:'실험 9 삼각형',e10:'실험 10 불가능',sum3:'3부 정리'},
  screens:{ e7:e7Screen, e8:e8Screen, e9:e9Screen, e10:e10Screen },
  summary:{
    sum3:{ title:'3부에서 만난 착시', range:[1900,1960], nextPart:4, nextLabel:'확인 퀴즈로',
      items:[
        {id:'rb', name:'루빈의 꽃병', year:1915, yl:'1915', rule:'같은 그림이 꽃병도 얼굴도 돼', hist:'덴마크 심리학자 루빈이 소개했어.', th:TH_RUBIN},
        {id:'gp', name:'근접성 (묶어 보기)', year:1923, yl:'1923', rule:'가까운 것끼리 묶어 봐', hist:'독일 심리학자 베르트하이머가 묶어 보기 법칙을 정리했어.', th:TH_DOTS},
        {id:'kz', name:'카니자 삼각형', year:1955, yl:'1955', rule:'뇌가 빈 곳을 채워 봐', hist:'이탈리아 심리학자 카니자가 발표했어.', th:TH_KZ},
        {id:'pr', name:'펜로즈 삼각형', year:1958, yl:'1958', below:true, rule:'부분은 맞아도 전체는 불가능해', hist:'영국의 펜로즈 부자가 논문에 실었어.', th:TH_PEN}
      ]}
  }
});
})();
