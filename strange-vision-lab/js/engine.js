/* =========================================================
   이상한 시각 연구소 — 공통 엔진
   화면 틀(펼침면), 책장 넘기기, 부 나눠 받기, 오프닝, 참가 신청,
   실험·내 눈 측정·부 정리 화면 틀, 시험용 메뉴
   학생 정보와 답은 이 화면(메모리)에만 있고 저장·전송하지 않음.
   ========================================================= */
(function(){
'use strict';

const CFG = Object.assign({ version:'0', readyParts:[1], openingImage:false }, window.SVL_CONFIG || {});
const S = { name:'', grade:'', cls:'', num:'', spd:1, ans:{}, meas:{}, cards:[], test:false };
const C = {iv:'#E6D8C3', or:'#C9442A', bk:'#141317', or60:'#D57F67', or30:'#DDAC95', or10:'#E3C9B4', bk60:'#68625C', bk30:'#A79D8F', bk10:'#D1C4B2'};
const INK = C.bk;
const stage = document.getElementById('stage');
const wait = ms => new Promise(r => setTimeout(r, ms * S.spd));
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const esc = t => String(t).replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const gray = v => `rgb(${Math.round(v)},${Math.round(v)},${Math.round(v)})`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 1280×800 고정, 기기에 맞춰 늘림 ---------- */
function fit(){
  const s = Math.min(innerWidth/1280, innerHeight/800);
  stage.style.transform = `translate(${(innerWidth-1280*s)/2}px,${(innerHeight-800*s)/2}px) scale(${s})`;
}
addEventListener('resize', fit); fit();

/* ---------- 움직임 도우미 ---------- */
function tween(ms, fn){
  const T = ms*S.spd, t0 = performance.now();
  return new Promise(res => { (function step(now){ const k = Math.min(1, (now-t0)/T); fn(k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2); k<1 ? requestAnimationFrame(step) : res(); })(t0); });
}
/* 주황 점선 자: segs = [[x1,y1,x2,y2], ...] 시작점에서 끝점으로 그어짐 */
function drawGuides(svg, segs){
  const g = svg.querySelector('#guides');
  g.innerHTML = segs.map(([x1,y1]) => `<line x1="${x1}" y1="${y1}" x2="${x1}" y2="${y1}"/>`).join('');
  const lines = [...g.querySelectorAll('line')];
  const T = 800*S.spd, t0 = performance.now();
  return new Promise(res => { (function step(now){
    const k = Math.min(1, (now-t0)/T), e = 1 - Math.pow(1-k, 3);
    lines.forEach((l,i) => { const [x1,y1,x2,y2] = segs[i]; l.setAttribute('x2', x1+(x2-x1)*e); l.setAttribute('y2', y1+(y2-y1)*e); });
    k < 1 ? requestAnimationFrame(step) : res();
  })(t0); });
}
const vGuides = (xs, y1, y2) => xs.map(x => [x, y1, x, y2]);
const hGuides = (ys, x1, x2) => ys.map(y => [x1, y, x2, y]);
/* 도판의 주변 단서(#ctx)를 천천히 지우거나 다시 놓기 */
function setCtx(svg, on){
  const g = svg.querySelector('#ctx'); if (!g) return;
  g.style.transition = `opacity ${1.4*S.spd}s ease`; g.style.opacity = on ? 1 : 0;
}
/* 기본 확인 연출: 주변 단서 지우기 → 점선 자 긋기 */
async function defaultReveal(svg, guides){
  setCtx(svg, false); await wait(1500);
  if (guides && guides.length) await drawGuides(svg, guides);
}

/* ---------- 공용 슬라이더 ---------- */
function makeSlider(root, {min, max, value, onInput}){
  root.classList.add('sl');
  root.innerHTML = `<div class="track"></div><div class="thumb"></div>`;
  const thumb = root.querySelector('.thumb');
  let v = value;
  const draw = () => thumb.style.left = ((v-min)/(max-min)*100) + '%';
  const set = nv => { v = Math.max(min, Math.min(max, nv)); draw(); onInput && onInput(v); };
  const setFromX = x => { const r = root.getBoundingClientRect(); set(min + Math.max(0, Math.min(1, (x - r.left)/r.width))*(max-min)); };
  root.addEventListener('pointerdown', e => { root.setPointerCapture(e.pointerId); root.classList.add('drag'); setFromX(e.clientX); });
  root.addEventListener('pointermove', e => { if (root.hasPointerCapture(e.pointerId)) setFromX(e.clientX); });
  const up = () => root.classList.remove('drag');
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  draw();
  return { get:() => v, set };
}

/* ---------- 공용 조각 ---------- */
const qLines = q => q.split('<br>').map(t => `<span class="ln">${t}</span>`).join('');
function fitQ(root){   // 한 줄이 넘치면 글자를 조금 줄임 (34px → 최소 24px)
  root.querySelectorAll('.qtext').forEach(q => {
    let fs = 34; q.style.fontSize = fs + 'px';
    while (q.scrollWidth > q.clientWidth + 1 && fs > 24){ fs--; q.style.fontSize = fs + 'px'; }
  });
}
const progHTML = (n, total) => `<div class="prog">${Array.from({length:total}, (_,i) => `<i class="${i<=n?'on':''}"></i>`).join('')}</div>`;
const pageLHead = (part, n, total, pno) => `<div class="secTab">${part}</div>${n>=0 ? progHTML(n,total) : ''}<div class="pno">${pno}</div>`;
/* 오른쪽 쪽 위 "월간 이상한 시각 — 12월호" + 작은 톱니바퀴(교사용 메뉴) */
const pageRHead = (txt, pno) => `<div class="rhead">${txt}<button class="gear" aria-label="설정">${GEAR}</button></div><div class="pno">${pno}</div>`;
const RHEAD = '월간 이상한 시각 — 12월호';
const turnBtn = label => `<button class="btn" id="nx" style="height:76px;padding:0 28px;flex:none">${label} <span style="font-size:22px">▸</span></button>`;

/* =========================================================
   나눠 받기 — 부마다 파일을 따로 받고, 앞 부를 하는 동안 다음 부를 미리 받음
   ========================================================= */
const PART = {};     // 받은 부: 번호 → 정의
const STEP = {};     // 화면 이름 → {n, idx}
const SCREENS = {};
const loading = {};
const PART_NAMES = {1:'「크기」는', 2:'「빛과 색」은', 3:'「형태」는', 4:'「마무리」는', 5:'특별호는'};
const isReady = n => CFG.readyParts.includes(n);

function loadPart(n){
  if (PART[n]) return Promise.resolve(PART[n]);
  if (loading[n]) return loading[n];
  loading[n] = new Promise((res, rej) => {
    const tryOnce = left => {
      const sc = document.createElement('script');
      sc.src = `js/part${n}.js?v=${CFG.version}`;
      sc.async = true;
      sc.onload = () => PART[n] ? res(PART[n]) : rej(new Error('part ' + n + ' not registered'));
      sc.onerror = () => { sc.remove(); left > 0 ? setTimeout(() => tryOnce(left-1), 1500) : rej(new Error('part ' + n + ' load failed')); };
      document.head.appendChild(sc);
    };
    tryOnce(2);   // 실패하면 두 번 더 시도 (한 반이 동시에 받을 때 대비)
  });
  loading[n].catch(() => { delete loading[n]; });
  return loading[n];
}
/* 이미지 미리 받기 (5단계에서 각 부 파일의 images 목록으로 채움) */
function preloadImages(list){ (list || []).forEach(src => { const i = new Image(); i.src = src + '?v=' + CFG.version; }); }
const prefetched = {};
function prefetch(n){
  if (prefetched[n] || !isReady(n)) return;
  prefetched[n] = true;
  setTimeout(() => loadPart(n).then(P => preloadImages(P.images)).catch(() => { prefetched[n] = false; }), 800);
}

function registerPart(n, def){
  def.n = n;
  PART[n] = def;
  def.steps.forEach((k, i) => {
    STEP[k] = {n, idx:i};
    if (def.exp && def.exp[k]) SCREENS[k] = () => expScreen(k);
    else if (def.measure && def.measure[k]) SCREENS[k] = () => measureScreen(k);
    else if (def.summary && def.summary[k]) SCREENS[k] = () => sumScreen(k);
  });
  Object.keys(def.screens || {}).forEach(k => { SCREENS[k] = def.screens[k]; });   // 실험 6~10, 결과지처럼 직접 만든 화면
  buildJumps();
}
function headFor(k){
  const {n, idx} = STEP[k], P = PART[n], p = P.pageStart + idx*2;
  return { part:(P.labels && P.labels[k]) || P.label, idx, total:P.steps.length, pno:[p, p+1] };
}

let waitPart = null, waitUI = null;
function goPart(n){
  if (!isReady(n)){ S.soonPart = n; go('soon'); return; }
  if (PART[n]){ go(PART[n].steps[0]); return; }
  waitPart = n; go('wait');
  loadPart(n).then(P => { if (current === 'wait' && waitPart === n){ preloadImages(P.images); go(P.steps[0]); } })
    .catch(() => { if (current === 'wait' && waitUI) waitUI.fail(); });
}

/* =========================================================
   표지 그림 (세로 잡지 616×768)
   ========================================================= */
/* 표지 옵아트: 가운데가 볼록하게 부푼 체크무늬 (렌즈 셰이더의 art() 와 같은 수식)
   화면 좌표 rel(원 안 0~1) → 격자 좌표 g = rel·(A + B·|rel|²)·N  — 가운데일수록 칸이 커 보임 */
const CK = { cx:308, cy:440, R:196, N:6, A:.6, B:.4, core:.3 };
function ckToScreen(gx, gy){   // 격자 → 화면 (반지름 방향으로 뉴턴법)
  const gl = Math.hypot(gx, gy); if (gl < 1e-9) return [CK.cx, CK.cy];
  let r = gl;
  for (let i = 0; i < 24; i++){ r -= (r*(CK.A + CK.B*r*r) - gl) / (CK.A + 3*CK.B*r*r); }
  return [CK.cx + gx/gl*r*CK.R, CK.cy + gy/gl*r*CK.R];
}
function coverSVG(){
  const cx = CK.cx, cy = CK.cy, R = CK.R, N = CK.N, SUB = 5;
  let cells = '';
  for (let j = -N; j < N; j++) for (let i = -N; i < N; i++){
    if (((i + j) % 2 + 2) % 2 !== 0) continue;                    // 어두운 칸만 그림 (밝은 칸은 바탕)
    const pts = [];
    const edge = (x0, y0, x1, y1) => { for (let k = 0; k < SUB; k++){ const t = k/SUB; pts.push(ckToScreen((x0 + (x1-x0)*t)/N, (y0 + (y1-y0)*t)/N)); } };
    edge(i, j, i+1, j); edge(i+1, j, i+1, j+1); edge(i+1, j+1, i, j+1); edge(i, j+1, i, j);
    const orange = Math.hypot((i + .5)/N, (j + .5)/N) < CK.core;
    cells += `<polygon points="${pts.map(([x,y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ')}" fill="${orange ? C.or : INK}"/>`;
  }
  let shadow = '';
  const sx = cx + 22, sy = cy + 18;
  for (let y = sy - R; y <= sy + R; y += 9) for (let x = sx - R; x <= sx + R; x += 9){
    const dx = x - sx, dy = y - sy; if (dx*dx + dy*dy > R*R) continue;
    shadow += `<circle cx="${x}" cy="${y}" r="${(1.2 + (((x-sx)+(y-sy))/(2*R)+.5)*2.6).toFixed(2)}"/>`;
  }
  return `<svg viewBox="0 0 616 768" width="616" height="768" style="position:absolute;inset:0;display:block">
    <rect width="616" height="768" fill="${C.iv}"/>
    <text x="40" y="66" font-family="var(--serif)" font-weight="900" font-size="30" fill="${INK}">월간</text>
    <text x="576" y="66" text-anchor="end" font-family="var(--serif)" font-weight="900" font-size="30" fill="${INK}">12월호</text>
    <text x="34" y="164" font-family="var(--serif)" font-weight="900" font-size="104" fill="${C.or}" letter-spacing="-3">이상한 시각</text>
    <rect x="40" y="190" width="536" height="5" fill="${INK}"/><rect x="40" y="200" width="536" height="1.5" fill="${INK}"/>
    <text x="40" y="228" font-family="var(--sans)" font-weight="500" font-size="16" fill="${INK}">2026 · 제12호 · 이상한 시각 연구소 발행</text>
    <text x="576" y="228" text-anchor="end" font-family="var(--sans)" font-weight="500" font-size="16" fill="${INK}">값 0원</text>
    <g fill="${C.or}">${shadow}</g>
    <defs><clipPath id="cc"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
    <g clip-path="url(#cc)"><circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.iv}"/>${cells}</g>
    <g transform="rotate(10 516 300)">
      <circle cx="516" cy="300" r="56" fill="${C.or}"/>
      <circle cx="516" cy="300" r="49" fill="none" stroke="${C.iv}" stroke-width="2" stroke-dasharray="4 5"/>
      <text x="516" y="290" text-anchor="middle" font-family="var(--sans)" font-weight="900" font-size="19" fill="${C.iv}">부록</text>
      <text x="516" y="314" text-anchor="middle" font-family="var(--sans)" font-weight="900" font-size="19" fill="${C.iv}">원리 카드 8장</text>
    </g>
    <rect x="40" y="664" width="536" height="1.5" fill="${INK}"/>
    <text x="40" y="706" font-family="var(--sans)" font-weight="900" font-size="18" fill="${C.or}">특집</text>
    <text x="92" y="708" font-family="var(--serif)" font-weight="900" font-size="32" fill="${INK}">당신의 눈은 몇 % 속을까?</text>
    <text x="40" y="742" font-family="var(--sans)" font-weight="500" font-size="17" fill="${INK}">1부 크기 · 2부 빛과 색 · 3부 형태</text>
  </svg>`;
}

/* =========================================================
   표지 유리 렌즈 로고 — 눈 모양 유리가 동심원 옵아트 위를 천천히 떠다니며 굴절
   (WebGL 셰이더 한 장. 렌즈 안쪽만 그리고 나머지는 투명 → 아래 SVG 표지가 그대로 보임)
   WebGL이 안 되면 캔버스를 지우고 표지만 보임. 움직임 줄이기 설정이면 멈춘 한 장면.
   ========================================================= */
const LENS = { ox:56, oy:236, w:504, h:408, k:1.25 };   // 표지 좌표(616×768) 안의 캔버스 자리, k = 해상도 배율
const LENS_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uK; uniform vec2 uC;
const vec3 IV = vec3(230.,216.,195.)/255.;
const vec3 INK = vec3(20.,19.,23.)/255.;
const vec3 OR = vec3(201.,68.,42.)/255.;
/* 표지 그림을 똑같이 계산 (coverSVG·CK 와 같은 숫자) */
vec3 art(vec2 q){
  vec2 rel = (q - vec2(308., 440.))/196.;
  float s = length(rel);
  if (s > 1.){                                       /* 바깥: 오렌지 망점 그림자 */
    vec2 sc = vec2(330., 458.);
    vec2 st = sc - 196., g = st + floor((q - st)/9. + .5)*9.;
    if (length(g - sc) > 196.) return IV;
    float rr = 1.2 + (((g.x - sc.x) + (g.y - sc.y))/392. + .5)*2.6;
    return length(q - g) < rr ? OR : IV;
  }
  vec2 g = rel*(.6 + .4*s*s)*6.;
  vec2 cell = floor(g);
  if (mod(cell.x + cell.y, 2.) > .5) return IV;
  return length((cell + .5)/6.) < .3 ? OR : INK;
}
/* 눈 모양(가로로 뾰족한 렌즈) 거리 함수: 반너비 177, 반높이 84 (처음의 1.5배). uOpen: 눈 뜬 정도 */
uniform float uOpen;
float sdEye0(vec2 p){
  p = abs(p).yx;
  const float r = 228.5, d = 144.5;
  float b = sqrt(r*r - d*d);
  return ((p.y - b)*d > p.x*b) ? length(p - vec2(0., b)) : length(p - vec2(-d, 0.)) - r;
}
float sdEye(vec2 p){ return sdEye0(vec2(p.x, p.y/uOpen))*uOpen; }
vec3 art2(vec2 q){ return .5*(art(q + vec2(.3, .2)) + art(q - vec2(.3, .2))); }
void main(){
  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y)/uK + vec2(${LENS.ox}., ${LENS.oy}.);
  vec2 p = q - uC;
  float dist = sdEye(p);
  if (dist > 1.){                                   /* 렌즈 바깥: 옅은 그림자만 */
    float a = .16*(1. - smoothstep(0., 16., sdEye(p - vec2(0., 7.))));
    gl_FragColor = vec4(0., 0., 0., a); return;
  }
  vec2 e = vec2(1., 0.);
  vec2 n = normalize(vec2(sdEye(p + e.xy) - sdEye(p - e.xy), sdEye(p + e.yx) - sdEye(p - e.yx)));
  float k = pow(clamp(1. + dist/(40.*uOpen + 4.), 0., 1.), 2.);  /* 0: 가운데, 1: 가장자리 */
  vec2 base = uC + p*(.76 + .24*k);                 /* 가운데는 돋보기처럼 크게 */
  vec2 off = -n*k*30.;                              /* 가장자리는 휘어지게 */
  float ca = .1*k;                                  /* 색 갈라짐 (팔레트를 해치지 않게 아주 약하게) */
  vec3 col = vec3(art2(base + off*(1. + ca)).r, art2(base + off).g, art2(base + off*(1. - ca)).b);
  col = mix(col, vec3(1.), .06);
  float rim = smoothstep(.6, 1., k)*max(dot(n, normalize(vec2(-.4, -.9))), 0.);   /* 위쪽 빛 테두리 */
  col += rim*.45;
  col = mix(col, INK, smoothstep(1.6, 0., abs(dist + 1.))*.55);                    /* 가는 윤곽선 */
  float a = smoothstep(1., -1., dist);
  gl_FragColor = vec4(col*a, a);
}`;
function startLens(cv){
  if (!cv) return;
  let gl = null;
  try { gl = cv.getContext('webgl', { premultipliedAlpha:true, alpha:true, antialias:false }); } catch(e){}
  if (!gl){ cv.remove(); return; }
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'), fs = sh(gl.FRAGMENT_SHADER, LENS_FS);
  const prog = gl.createProgram();
  if (!vs || !fs){ cv.remove(); return; }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)){ cv.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uC = gl.getUniformLocation(prog, 'uC');
  const W = Math.round(LENS.w*LENS.k), H = Math.round(LENS.h*LENS.k);
  gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), W, H);
  gl.uniform1f(gl.getUniformLocation(prog, 'uK'), LENS.k);
  gl.viewport(0, 0, W, H);
  const uOpen = gl.getUniformLocation(prog, 'uOpen');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 눈 깜빡임: 4초마다 두 번 "깜빡깜빡" (모양만 닫혔다 열림 — 밝기가 번쩍이지 않음)
  const bump = (u, s0) => (u >= s0 && u < s0 + .24) ? Math.sin(Math.PI*(u - s0)/.24) : 0;
  const openAt = t => { const u = t % 4; return Math.max(.06, 1 - Math.max(bump(u, 2.2), bump(u, 2.62))); };
  const draw = t => {
    gl.uniform1f(uOpen, still ? 1 : openAt(t));
    gl.uniform2f(uC, 308 + 60*Math.sin(t*.52), 440 + 40*Math.sin(t*.75 + 1.2));   // 떠다님 (처음보다 1.5배 빠르게)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (still){ draw(0); return; }
  const t0 = performance.now(); let last = 0;
  (function loop(now){
    if (!cv.isConnected) return;                       // 표지를 넘기면 멈춤
    requestAnimationFrame(loop);
    if (document.hidden || now - last < 33) return;   // 초당 30장, 숨은 탭에선 쉼
    last = now; draw((now - t0)/1000);
  })(t0);
}

/* =========================================================
   오프닝: 어깨 너머로 잡지 보기 → 들린 모서리를 누르면 펼쳐짐
   (사람·손 그림은 임시 코드 그림. openingImage:true 이면 images/opening.webp 로 바뀜)
   ========================================================= */
const MAG = {x:104, y:56, s:.86};
const GEAR = (() => {   // 작은 톱니바퀴
  let d = '';
  for (let i = 0; i < 8; i++){ const a = i*Math.PI/4, r1 = 9.5, r2 = 13;
    const p = (r, t) => `${(16 + r*Math.cos(a+t)).toFixed(1)} ${(16 + r*Math.sin(a+t)).toFixed(1)}`;
    d += `${i ? 'L' : 'M'}${p(r1,-.38)}L${p(r2,-.22)}L${p(r2,.22)}L${p(r1,.38)}`; }
  return `<svg viewBox="0 0 32 32" width="16" height="16" style="display:block"><path d="${d}Z" fill="currentColor"/><circle cx="16" cy="16" r="4.2" fill="${C.iv}"/></svg>`;
})();
SCREENS.cover = () => {
  const mw = 616*MAG.s, mh = 768*MAG.s, mx = MAG.x, my = MAG.y, mb = my + mh, mr = mx + mw;
  const useImg = !!CFG.openingImage;
  let rays = '';
  const rcx = mx + mw/2, rcy = my + mh*.45;
  for (let i = 0; i < 30; i++){
    const a1 = i/30*Math.PI*2, a2 = (i+.5)/30*Math.PI*2, L = 900;
    rays += `<path d="M${rcx} ${rcy}L${rcx+L*Math.cos(a1)} ${rcy+L*Math.sin(a1)}L${rcx+L*Math.cos(a2)} ${rcy+L*Math.sin(a2)}Z"/>`;
  }
  const lx = mx + 46, ly = mb - 70;
  const handL = `<g transform="translate(${lx} ${ly})">
      <path d="M-60 110 L-120 330 L110 330 L68 110 Z" fill="${C.or}"/>
      <path d="M-62 40 C-70 0 -50 -30 -8 -36 L40 -40 C70 -42 82 -18 78 20 L70 120 L-48 130 Z" fill="${C.or10}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-60 110 L68 110" stroke="${INK}" stroke-width="3"/></g>`;
  const thumbL = `<g transform="translate(${lx} ${ly})">
      <path d="M-30 18 C-26 -6 -4 -40 26 -52 C44 -60 60 -46 52 -30 C44 -14 22 6 12 30 Z" fill="${C.or10}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M30 -46 C36 -48 44 -44 44 -38" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
  const rx = mr, ry = my + mh*.48;
  const handR = `<g transform="translate(${rx} ${ry})">
      <path d="M40 30 L230 440 L400 440 L120 -10 Z" fill="${C.or}"/>
      <path d="M-20 -70 C20 -84 70 -76 96 -50 C120 -24 124 30 104 60 C84 86 30 92 -20 80 Z" fill="${C.or10}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>`;
  const thumbR = `<g transform="translate(${rx} ${ry})">
      <path d="M14 -34 C-14 -40 -54 -34 -70 -20 C-82 -8 -72 8 -56 8 C-30 8 -6 6 18 10 Z" fill="${C.or10}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-62 -16 C-66 -10 -64 -2 -58 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
  const person = `<g transform="translate(1290 30) scale(-1 1)">
        <path d="M-40 800 L-40 690 C40 610 190 600 290 628 C370 650 420 700 440 800 Z" fill="${C.or}"/>
        <path d="M168 560 L268 560 L280 650 L160 650 Z" fill="${C.or30}"/>
        <path d="M356 404 C392 440 404 500 392 548 C384 584 360 612 330 626 C350 560 356 480 356 404 Z" fill="${C.or30}" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="226" cy="468" rx="144" ry="164" fill="${INK}"/>
        <ellipse cx="354" cy="500" rx="17" ry="27" fill="${C.or30}" stroke="${INK}" stroke-width="3"/>
        <g id="glasses">
          <path d="M342 486 L404 474" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
          <rect x="398" y="452" width="15" height="50" rx="6" fill="${C.iv}" stroke="${INK}" stroke-width="3.5"/>
          <path id="star" d="M418 448 L423 462 L437 467 L423 472 L418 486 L413 472 L399 467 L413 462 Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
        </g></g>`;
  const html = `<div class="screen intro" id="intro">
    <svg viewBox="0 0 1280 800" width="1280" height="800" style="position:absolute;inset:0" id="back">
      <rect width="1280" height="800" fill="${C.bk10}"/>
      ${useImg ? `<image href="images/opening.webp?v=${CFG.version}" x="0" y="0" width="1280" height="800" preserveAspectRatio="xMidYMid slice" class="fade"/>` : `
      <defs><clipPath id="rayclip"><circle cx="${rcx}" cy="${rcy}" r="460"/></clipPath></defs>
      <g fill="${C.or30}" clip-path="url(#rayclip)">${rays}</g>
      <g class="fade sinkL">${handL}</g>
      <g class="fade sinkR">${handR}</g>`}
    </svg>
    <div class="introText fade">
      <div class="serif" style="font-size:54px;font-weight:900;line-height:1.12;letter-spacing:-.02em">이상한 시각<br>연구소</div>
      <div style="font-size:29px;font-weight:900;color:var(--or);margin-top:14px">착시의 세계로 들어가자</div>
      <div style="font-size:22px;font-weight:500;margin-top:8px">내 눈은 얼마나 속을까?</div>
    </div>
    <div class="mag" id="mag" style="transform:translate(${mx-640}px,${my-16}px) scale(${MAG.s})">
      <div class="under"><div class="ul"></div><div class="ul" style="width:22%"></div></div>
      <div class="face front curled">${coverSVG()}<canvas id="lens" width="${Math.round(LENS.w*LENS.k)}" height="${Math.round(LENS.h*LENS.k)}" style="position:absolute;left:${LENS.ox}px;top:${LENS.oy}px;width:${LENS.w}px;height:${LENS.h}px;pointer-events:none"></canvas></div><div class="face back"></div>
      <div class="flap"><i></i></div>
      <button class="corner" id="corner" aria-label="모서리를 넘겨 잡지 펼치기"></button>
    </div>
    <div class="hint fade" style="left:${mr+20}px;top:${mb-58}px">← 모서리를 넘겨 봐</div>
    ${useImg ? '' : `<svg viewBox="0 0 1280 800" width="1280" height="800" style="position:absolute;inset:0;z-index:11;pointer-events:none" id="front">
      <g class="fade sinkL">${thumbL}</g>
      <g class="fade sinkR">${thumbR}</g>
      <g class="fade sinkR">${person}</g>
    </svg>`}
  </div>`;
  return { html, mount(s){
    prefetch(1);   // 오프닝을 보는 동안 1부를 미리 받음
    startLens(s.querySelector('#lens'));
    const glint = () => { s.classList.remove('glint'); void s.offsetWidth; s.classList.add('glint'); };
    setTimeout(glint, 700);
    let busy = false;
    const open = async () => {
      if (busy) return; busy = true;
      glint();
      const mag = s.querySelector('#mag');
      mag.querySelector('.flap').style.display = 'none';
      mag.querySelector('.under').style.display = 'none';
      mag.querySelector('.front').classList.remove('curled');
      await wait(700);
      s.classList.add('opening');
      mag.style.transform = 'none';
      mag.style.boxShadow = '0 0 0 rgba(0,0,0,0)';
      await wait(1050);
      // 참가 신청 펼침면을 아래에 깔고, 표지를 왼쪽으로 넘김
      const sc = SCREENS.register(); const node = el(sc.html); node.classList.add('noanim');
      stage.insertBefore(node, s); sc.mount(node); fitQ(node);
      const pl = node.querySelector('.pageL');
      mag.querySelector('.back').appendChild(pl.cloneNode(true));
      pl.style.visibility = 'hidden';
      s.querySelector('#back').style.opacity = 0;
      s.style.background = 'transparent';
      mag.style.transformOrigin = '0 50%';
      mag.style.transition = `transform ${.9*S.spd}s cubic-bezier(.45,.05,.3,1)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { mag.style.transform = 'rotateY(-180deg)'; }));
      await wait(950);
      pl.style.visibility = '';
      s.remove(); current = 'register';
    };
    s.querySelector('#corner').onclick = open;
  }};
};

/* =========================================================
   실험 참가 신청 — 학년·반·번호(숫자) + 이름. 네 칸을 다 채워야 시작
   ========================================================= */
SCREENS.register = () => {
  const chart = [['ㅇ',60,'0.1'],['ㅅ ㄱ',42,'0.2'],['ㅁ ㅇ ㅅ',30,'0.4'],['ㄱ ㅁ ㅇ ㅅ',23,'0.6'],['ㅅ ㅇ ㄱ ㅁ ㅇ',17,'0.8'],['ㅇ ㅁ ㅅ ㄱ ㅁ ㅅ',13,'1.0']];
  const html = `<div class="screen">
    <div class="pageL">${pageLHead('참가 신청', -1, 0, 2)}
      <div class="lcol">
        <div class="figlabel">검사지 No. 1226</div>
        <div class="ptitle" style="font-size:42px;line-height:1.25">오늘 실험할 눈은<br>바로 네 눈이야.</div>
        <div class="help" style="font-size:22px;color:var(--bk)">보이는 대로 답하면 돼.</div>
        <div class="idrow" style="margin-top:26px">
          <div><label for="grd">학년</label><input id="grd" class="fld" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off"></div>
          <div><label for="cls">반</label><input id="cls" class="fld" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off"></div>
          <div><label for="num">번호</label><input id="num" class="fld" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off"></div>
        </div>
        <label class="flab" for="nm" style="margin-top:16px">이름</label>
        <input id="nm" class="fld" type="text" maxlength="10" autocomplete="off" style="width:100%">
        <div class="note" style="margin-top:8px">결과지에만 보이고, 저장하지 않아.</div>
        <div style="display:flex;align-items:center;gap:20px;margin-top:18px">
          <button class="btn" id="start" style="width:280px" disabled>실험 시작 ▸</button>
          ${S.test ? `<button class="link" id="skip" style="font-size:16px">건너뛰기 (시험용)</button>` : ''}
        </div>
      </div>
    </div>
    <div class="pageR">${pageRHead(RHEAD, 3)}
      <div style="position:absolute;left:118px;top:86px;width:380px;height:560px;background:#fff;outline:2px solid var(--bk);padding:30px 0">
        ${chart.map(([t,sz,n]) => `<div style="display:flex;align-items:center;justify-content:center;height:83px;position:relative">
          <span style="font-weight:900;font-size:${sz}px;letter-spacing:.3em;margin-right:-.3em">${t}</span>
          <span style="position:absolute;right:20px;font-size:15px;color:var(--bk60);font-family:var(--serif);font-weight:700">${n}</span></div>`).join('')}
      </div>
      <div class="serif" style="position:absolute;left:118px;top:662px;font-size:16px;font-weight:700">fig. — 연구소 시력표 (장식용, 검사 아님)</div>
    </div>
  </div>`;
  return { html, mount(s){
    const nm = s.querySelector('#nm'), grd = s.querySelector('#grd'), cls = s.querySelector('#cls'), num = s.querySelector('#num'), st = s.querySelector('#start');
    nm.value = S.name; grd.value = S.grade; cls.value = S.cls; num.value = S.num;
    const ready = () => grd.value.trim() && cls.value.trim() && num.value.trim() && nm.value.trim();
    const check = () => { st.disabled = !ready(); };
    [grd, cls, num].forEach(f => f.addEventListener('input', () => { f.value = f.value.replace(/\D/g, ''); check(); }));
    nm.addEventListener('input', check);
    check();
    const start = () => {
      if (!ready()) return;
      S.name = nm.value.trim(); S.grade = grd.value.trim(); S.cls = cls.value.trim(); S.num = num.value.trim();
      if (!S.t0) S.t0 = Date.now();   // 걸린 시간 재기 시작 (결과지에 표시)
      if (document.activeElement) document.activeElement.blur();   // 키패드 닫기
      setTimeout(() => goPart(1), 120);
    };
    st.onclick = start;
    const skip = s.querySelector('#skip');
    if (skip) skip.onclick = () => { if (!S.t0) S.t0 = Date.now(); goPart(1); };
    nm.addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
  }};
};

/* =========================================================
   다음 부를 받는 중 — 책장이 천천히 넘어가는 대기 화면
   ========================================================= */
SCREENS.wait = () => {
  const html = `<div class="screen">
    <div class="pageL">${pageLHead('다음 쪽', -1, 0, '')}
      <div class="lcol">
        <div class="figlabel">잠깐만</div>
        <div class="ptitle" style="line-height:1.3">다음 쪽을<br>인쇄하는 중…</div>
        <div class="help" id="wmsg">조금만 기다려.</div>
        <div id="wbtn" style="margin-top:24px"></div>
      </div>
    </div>
    <div class="pageR">${pageRHead(RHEAD, '')}</div>
    <div class="wleaf">${'<i></i>'.repeat(14)}</div>
  </div>`;
  return { html, mount(s){
    const msg = s.querySelector('#wmsg'), btn = s.querySelector('#wbtn');
    waitUI = {
      fail(){
        s.querySelector('.wleaf').style.animationPlayState = 'paused';
        msg.innerHTML = '못 받았어.<br>인터넷을 확인하고 다시 눌러 봐.';
        btn.innerHTML = `<button class="btn" id="retry">다시 받기</button>`;
        btn.querySelector('#retry').onclick = () => {
          btn.innerHTML = ''; msg.textContent = '조금만 기다려.';
          s.querySelector('.wleaf').style.animationPlayState = '';
          const n = waitPart;
          loadPart(n).then(P => { if (current === 'wait' && waitPart === n) go(P.steps[0]); }).catch(() => waitUI.fail());
        };
      }
    };
  }};
};

/* 아직 올리지 않은 부 — 다음 호 예고 */
SCREENS.soon = () => {
  const n = S.soonPart || 2;
  const html = `<div class="screen">
    <div class="pageL">${pageLHead(n + '부', -1, 0, '')}
      <div class="lcol">
        <div class="figlabel">다음 호 예고</div>
        <div class="ptitle" style="line-height:1.3">${n}부는<br>지금 인쇄 중이야.</div>
        <div class="help">${n}부 ${PART_NAMES[n] || ''} 곧 실릴 거야.</div>
        <div style="display:flex;gap:16px;margin-top:30px">
          <button class="btn" id="again1">1부 다시 하기</button>
          <button class="btn ghost" id="home" style="height:80px">처음으로</button>
        </div>
      </div>
    </div>
    <div class="pageR">${pageRHead(RHEAD, '')}
      <div class="serif" style="position:absolute;left:56px;right:56px;top:300px;text-align:center;font-size:54px;font-weight:900;color:var(--or)">다음 호에 계속</div>
      <div style="position:absolute;left:56px;right:56px;top:390px;text-align:center;font-size:21px;color:var(--bk60)">월간 이상한 시각</div>
    </div>
  </div>`;
  return { html, mount(s){
    s.querySelector('#again1').onclick = () => goPart(1);
    s.querySelector('#home').onclick = () => { resetAll(); go('cover'); };
  }};
};

/* =========================================================
   실험 화면 (질문 → 그림 누르기 → 확인해 보기 → 내 눈/실제 + 원리 카드)
   부 파일의 exp[key] 설정:
     id, title, fig, q, opts[3], tapHelp, zones, eq{left,top}, side,
     figure(), guides, reveal(svg)(선택), toggle[다시 놓기, 다시 지우기],
     truth(0: 같음, -1/1: 진짜로 다른 쪽), real, culprit('날개가'), card(같은 문제만), next
   ========================================================= */
/* ---------- 실험 화면 공용 도구 (부 파일의 특별한 실험도 같이 씀) ---------- */
function shellHTML(key, E){
  const H = headFor(key);
  return `<div class="screen">
    <div class="pageL">${pageLHead(H.part, H.idx, H.total, H.pno[0])}
      <div class="lcol">
        <div class="figlabel">${E.fig}</div>
        <div class="ptitle sub">${E.title}</div>
        <div class="qtext">${qLines(E.q)}</div>
        <div class="help" id="help">${E.help || ''}</div>
        <div id="right"></div>
      </div>
      <div class="pcard" id="pcard"></div>
    </div>
    <div class="pageR">${pageRHead(RHEAD, H.pno[1])}
      <div class="frame ${E.side ? 'withEq' : ''}" id="fig">${E.figure()}</div>
      <div class="band" id="band"></div>
    </div>
  </div>`;
}
const noteLine = t => t ? `<span style="display:block;font-size:17px;margin-top:4px">※ ${t}</span>` : '';
/* 왼쪽 쪽: 내 눈 / 실제 + 편집자 주 */
function showCmp(right, mine, real, verdict, k1 = '내 눈'){
  right.innerHTML = `<div class="cmp">
      <div class="two"><div><div class="k">${k1}</div><div class="v">${mine}</div></div>
        <div><div class="k">실제</div><div class="v or">${real}</div></div></div>
      <div class="ed note"><b>편집자 주</b> — ${verdict}</div>
    </div>`;
  requestAnimationFrame(() => right.querySelector('.cmp').classList.add('show'));
}
/* 부록 원리 카드 (card 가 없으면 진짜 차이 문제 카드: realOk true/false) */
function showCard(pc, card, realOk){
  if (card){
    if (!S.cards.includes(card.no)) S.cards.push(card.no);
    pc.innerHTML = `<div class="tab"><div class="a">부록<br>원리 카드</div><div class="b">No.${card.no}</div></div>
      <div class="body"><div class="t">${card.t}</div><div class="l">${card.l}</div><div class="d">${card.d}</div></div>`;
  } else {
    pc.innerHTML = `<div class="tab"><div class="a">진짜 차이<br>문제</div><div class="b" style="font-size:32px">${realOk ? '알아챔' : '놓침'}</div></div>
      <div class="body"><div class="t">착시는 진짜 차이도 숨겨.</div><div class="l">그래서 재 봐야 해.</div></div>`;
  }
  requestAnimationFrame(() => pc.classList.add('show'));
}
/* 아래 띠: 검사지 체크 칸 고르기 (그림을 누를 수 없는 실험) */
function choiceBand(band, opts, onPick){
  band.style.borderTopColor = '';
  band.innerHTML = opts.map((o,i) => `<button class="choice" data-i="${i}"><span class="box"></span>${o}</button>`).join('');
  let done = false;
  band.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (done) return; done = true;
    b.querySelector('.box').classList.add('x');
    setTimeout(() => onPick(+b.dataset.i, opts[+b.dataset.i]), 260);
  });
}
/* 아래 띠: 내 답 + 답 바꾸기 + 확인해 보기 */
function answeredBand(band, text, onRedo, onGo, label = '확인해 보기'){
  band.style.borderTopColor = '';
  band.innerHTML = `<div class="row"><div class="myans"><span class="box x"></span><div><small>내 답</small>${text}</div></div></div>
    <div class="row"><button class="link" id="redo">답 바꾸기</button><div class="spacer"></div>
      <button class="btn" id="reveal" style="min-width:270px;height:84px;font-size:27px">${label} ▸</button></div>`;
  band.querySelector('#redo').onclick = onRedo;
  const r = band.querySelector('#reveal');
  r.onclick = () => { if (r.disabled) return; r.disabled = true; onGo(); };
}
/* 꽝! 도판 위에 맞다/아니지롱 도장 → 잠시 뒤 액자 모서리로 작게 물러남
   opt.text·opt.sub 로 글자를 바꿀 수 있고, opt.dock === false 이면 잠깐 보였다 사라짐 */
function bang(scope, ok, opt = {}){
  const pageR = scope.querySelector('.pageR'), frame = pageR && pageR.querySelector('.frame');
  if (!frame) return;
  pageR.querySelectorAll('.bang').forEach(b => b.remove());
  const text = opt.text || (ok ? '맞다!' : '아니지롱!');
  const sub = opt.sub !== undefined ? opt.sub : (ok ? '' : '이걸 착시라고 하지!');
  const b = el(`<div class="bang" style="left:${frame.offsetLeft + 215}px;top:${frame.offsetTop + 215}px"><div class="in"><div class="big">${text}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div></div>`);
  pageR.appendChild(b);
  frame.classList.remove('jolt'); void frame.offsetWidth; frame.classList.add('jolt');
  setTimeout(() => {
    if (!b.isConnected) return;
    if (opt.dock === false){ b.style.opacity = 0; setTimeout(() => b.remove(), 450); }
    else { b.classList.add('docked'); b.style.left = (frame.offsetLeft + 350) + 'px'; b.style.top = (frame.offsetTop + 42) + 'px'; }
  }, 1500*S.spd);
}
const busyBand = (band, t = '확인하는 중…') => { band.innerHTML = `<div style="font-size:22px;font-weight:700;color:var(--bk60)">${t}</div>`; };

function expScreen(key){
  const P = PART[STEP[key].n], E = P.exp[key];
  const html = shellHTML(key, E);
  return { html, mount(s){
    prefetch(P.n + 1);
    const band = s.querySelector('#band'), right = s.querySelector('#right'), fig = s.querySelector('#fig svg');
    const help = s.querySelector('#help'), pageR = s.querySelector('.pageR'), frameEl = s.querySelector('#fig');
    let answer = null, answerText = '', tapOn = false;

    fig.insertAdjacentHTML('beforeend', `<g class="hit" id="hit">
      ${E.zones.map(z => `<rect class="z" data-v="${z.v}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="#000" fill-opacity="0"/>`).join('')}
      <rect id="sel" x="0" y="0" width="0" height="0" fill="none" stroke="${C.or}" stroke-width="5" stroke-dasharray="14 9" rx="6" opacity="0"/>
    </g>`);
    const hit = fig.querySelector('#hit'), sel = fig.querySelector('#sel');
    const showSel = z => { ['x','y','width','height'].forEach((k,i) => sel.setAttribute(k, [z.x+4, z.y+4, z.w-8, z.h-8][i])); sel.setAttribute('opacity', 1); };
    hit.querySelectorAll('rect.z').forEach(r => r.addEventListener('pointerdown', () => {
      if (!tapOn) return; tapOn = false;
      const v = +r.dataset.v; showSel(E.zones.find(z => z.v === v));
      answer = v; answerText = E.opts[v+1];
      setTimeout(answeredUI, 320);
    }));
    // ＝ 같아 보여: 두 대상 사이, 액자 바로 바깥
    const eqb = el(`<button class="eqbtn off" style="left:${E.eq.left}px;top:${E.eq.top}px" aria-label="같아 보여"><span class="eq"></span><span class="eqlb">같아 보여</span></button>`);
    pageR.appendChild(eqb);
    eqb.onclick = () => { if (!tapOn) return; tapOn = false; eqb.classList.add('sel'); answer = 0; answerText = E.opts[1]; setTimeout(answeredUI, 320); };

    function askUI(){
      right.innerHTML = ''; sel.setAttribute('opacity', 0);
      tapOn = true; hit.style.pointerEvents = 'auto';
      if (E.side) frameEl.style.left = '';
      eqb.classList.remove('sel', 'off');
      help.style.display = ''; help.innerHTML = E.tapHelp + noteLine(E.note);
      band.innerHTML = ''; band.style.borderTopColor = 'transparent';
    }
    function answeredUI(){
      tapOn = false; hit.style.pointerEvents = 'none';
      eqb.classList.remove('sel'); eqb.classList.add('off');   // 답한 뒤엔 ＝ 숨김
      if (E.side) frameEl.style.left = '93px';                  // ＝ 가 사라지면 액자를 가운데로
      answeredBand(band, answerText, askUI, reveal);
    }
    async function reveal(){
      S.ans[key] = { id:E.id, a:answer, truth:E.truth };
      busyBand(band);
      sel.setAttribute('opacity', 0);
      if (E.reveal) await E.reveal(fig); else await defaultReveal(fig, E.guides);
      await wait(300);
      let verdict;
      if (E.truth === 0) verdict = answer === 0 ? '같아 보였어? 매의 눈이네!' : '정상이야. 거의 모두 이렇게 속아.';
      else verdict = answer === E.truth ? '진짜 차이를 알아챘네!'
        : answer === 0 ? `같아 보여도 정상. ${E.culprit} 차이를 지웠어.` : `${E.culprit} 더 세게 속였네.`;
      help.style.display = 'none';
      showCmp(right, answerText, E.real, verdict);
      bang(s, answer === E.truth);
      if (E.afterReveal) E.afterReveal(fig, band);
      else {
        band.innerHTML = `<div class="row">${E.toggle ? `<button class="btn ghost" id="ctxT">${E.toggle[0]}</button>` : ''}<div class="spacer"></div>${turnBtn('다음 장')}</div>`;
        const t = band.querySelector('#ctxT');
        if (t){ let on = false; t.onclick = () => { on = !on; setCtx(fig, on); t.textContent = on ? E.toggle[1] : E.toggle[0]; }; }
      }
      band.querySelector('#nx').onclick = () => go(E.next);
      await wait(400);
      showCard(s.querySelector('#pcard'), E.card, answer === E.truth);
    }
    askUI();
  }};
}

/* =========================================================
   내 눈 측정 (확인해 본 다음에) — 끌기 + − / + 버튼
   부 파일의 measure[key] 설정:
     id, title, fig, q, figure(v), apply(svg, v), REF, MIN, MAX, STEP, start(),
     guides, reveal(svg)(선택), what('실제로는 아래 선이'), dirs['짧았어','길었어'], track(선택), next
   ========================================================= */
const TAGS = [ // 구간 임시 — 시범 수업 뒤 확정
  [6, '매의 눈', '잘 버텼어! 착시를 아예 안 당하는 사람은 없어. 너도 아주 조금은 당했어.'],
  [16, '보통 사람의 눈', '대부분 이만큼 속아. 네 눈은 지극히 정상!'],
  [Infinity, '착시가 잘 통하는 눈', '착시를 제일 생생하게 느끼는 눈이야. 친구 속이기 미션에서 유리할걸?']];
const tagOf = p => TAGS.find(t => p < t[0])[1];
const tagLine = p => p <= 1 ? '거의 정확해! 그런데 혹시 자 대고 잰 건 아니지?' : TAGS.find(t => p < t[0])[2];

function gaugeSVG(){
  const cx = 150, cy = 150, r = 124;
  const pt = (p, rr) => { const a = Math.PI - (p/40)*Math.PI; return [cx + rr*Math.cos(a), cy - rr*Math.sin(a)]; };
  const arc = (p1, p2, rr) => { const [x1,y1] = pt(p1,rr), [x2,y2] = pt(p2,rr); return `M${x1} ${y1}A${rr} ${rr} 0 0 1 ${x2} ${y2}`; };
  let ticks = '';
  for (let p = 0; p <= 40; p += 2.5){ const big = p%10 === 0; const [a,b] = pt(p, r-4), [c,d] = pt(p, r-(big?24:14)); ticks += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${big?3.5:2}"/>`; }
  const labels = [0,10,20,30,40].map(p => { const [x,y] = pt(p, r-42); return `<text x="${x}" y="${y+6}" text-anchor="middle">${p}</text>`; }).join('');
  return `<svg viewBox="0 0 300 172" width="280" height="160">
    <path d="${arc(0,6,r-11)}" stroke="${C.or10}" stroke-width="20" fill="none"/>
    <path d="${arc(6,16,r-11)}" stroke="${C.or30}" stroke-width="20" fill="none"/>
    <path d="${arc(16,40,r-11)}" stroke="${C.or60}" stroke-width="20" fill="none"/>
    <path d="${arc(0,40,r)}" stroke="${INK}" stroke-width="3" fill="none"/>
    <g stroke="${INK}">${ticks}</g>
    <g font-family="var(--sans)" font-weight="700" font-size="16" fill="${INK}">${labels}</g>
    <g id="needle" style="transform-origin:${cx}px ${cy}px;transform:rotate(-90deg);transition:transform calc(1.7s*var(--spd)) cubic-bezier(.25,1.35,.45,1)">
      <path d="M${cx-5} ${cy} L${cx} ${cy-r+12} L${cx+5} ${cy} Z" fill="${INK}"/></g>
    <circle cx="${cx}" cy="${cy}" r="11" fill="${INK}"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.iv}"/>
  </svg>`;
}

function measureScreen(key){
  const H = headFor(key), P = PART[STEP[key].n], M = P.measure[key];
  const start = M.start();
  const html = `<div class="screen">
    <div class="pageL">${pageLHead(H.part, H.idx, H.total, H.pno[0])}
      <div class="lcol">
        <div class="figlabel">${M.fig}</div>
        <div class="ptitle sub">${M.title}</div>
        <div class="qtext">${qLines(M.q)}</div>
        <div class="help" id="help">끌고, − + 로 살살.</div>
        <div id="res"></div>
      </div>
    </div>
    <div class="pageR">${pageRHead(RHEAD, H.pno[1])}
      <div class="frame" id="fig">${M.figure(start)}</div>
      <div class="band" id="band">
        <div class="row"><button class="stepbtn" id="minus" aria-label="줄이기">−</button><div id="sl"></div><button class="stepbtn" id="plus" aria-label="늘리기">+</button></div>
        <div class="row"><div class="spacer"></div><button class="btn" id="done" style="width:260px;height:76px;font-size:28px">같아 보여!</button></div>
      </div>
    </div>
  </div>`;
  return { html, mount(s){
    const fig = s.querySelector('#fig svg');
    let v = start, finished = false;
    const apply = nv => { v = Math.round(nv / M.STEP) * M.STEP; M.apply(fig, v); };
    const sl = makeSlider(s.querySelector('#sl'), {min:M.MIN, max:M.MAX, value:start, onInput:apply});
    if (M.track) s.querySelector('#sl .track').style.background = M.track;
    apply(start);
    s.querySelector('#minus').onclick = () => sl.set(v - M.STEP);
    s.querySelector('#plus').onclick = () => sl.set(v + M.STEP);
    s.querySelector('#done').onclick = async () => {
      if (finished) return; finished = true;
      const err = (v - M.REF) / M.REF * 100, abs = Math.round(Math.abs(err));
      S.meas[M.id] = { set:v, err, abs };
      const band = s.querySelector('#band'), res = s.querySelector('#res');
      band.innerHTML = `<div style="font-size:22px;font-weight:700;color:var(--bk60)">계기판 읽는 중…</div>`;
      s.querySelector('#help').style.display = 'none';
      res.innerHTML = `<div style="display:flex;align-items:flex-end;gap:16px;margin-top:20px;border-top:2px solid var(--bk);padding-top:14px">
          <div>${gaugeSVG()}</div>
          <div style="padding-bottom:6px"><div style="font-size:17px;font-weight:700">속은 정도</div>
            <div class="serif" style="font-size:78px;font-weight:900;color:var(--or);line-height:1"><span id="num">0</span>%</div></div>
        </div><div id="cmpline"></div>`;
      const needle = res.querySelector('#needle');
      requestAnimationFrame(() => requestAnimationFrame(() => { needle.style.transform = `rotate(${-90 + Math.min(abs,40)/40*180}deg)`; }));
      const numEl = res.querySelector('#num');
      await tween(1500, k => numEl.textContent = Math.round(abs*k));
      await wait(400);
      if (M.reveal) await M.reveal(fig); else await defaultReveal(fig, M.guides);
      const line = abs === 0 ? `실제로도 <span style="color:var(--or)">거의 똑같아</span>.`
        : `${M.what} <span style="color:var(--or)">${abs}% ${err >= 0 ? M.dirs[1] : M.dirs[0]}</span>.`;
      const cl = res.querySelector('#cmpline');
      cl.innerHTML = `<div class="cmp"><div class="ed" style="border-top:1px solid var(--bk)">
          <div class="v" style="font-size:22px;font-weight:700;word-break:keep-all">${line}</div>
          <div class="note" style="margin-top:2px">친구는 몇 %?</div></div></div>`;
      requestAnimationFrame(() => cl.querySelector('.cmp').classList.add('show'));
      band.innerHTML = `<div class="row" style="align-items:flex-end;gap:20px">
          <div style="flex:1"><div style="font-size:15px;font-weight:700;color:var(--bk60)">이름표</div>
            <div class="serif" style="font-size:26px;font-weight:900;line-height:1.25">${tagOf(abs)}</div>
            <div style="font-size:17px;font-weight:500;line-height:1.45;word-break:keep-all">${tagLine(abs)}</div></div>
          ${turnBtn('다음 장')}</div>`;
      band.querySelector('#nx').onclick = () => go(M.next);
    };
  }};
}

/* =========================================================
   부 정리 — 왼쪽: 그림 ↔ 원리 점선 잇기 / 오른쪽: 착시 연표
   부 파일의 summary[key] 설정: title, range[시작, 끝], items[], nextPart 또는 next, nextLabel
   ========================================================= */
function sumScreen(key){
  const H = headFor(key), P = PART[STEP[key].n], Q = P.summary[key], items = Q.items;
  let order = shuffle(items.map(x => x.id));
  if (order.every((id,i) => id === items[i].id)) order.push(order.shift());   // 같은 줄끼리 짝이 되지 않게
  const rowY = i => 236 + i*(items.length > 3 ? 112 : 140);
  const [y0, y1] = Q.range;
  const tl = y => 70 + (y - y0) / (y1 - y0) * 420;
  const html = `<div class="screen">
    <div class="pageL">${pageLHead(H.part, H.idx, H.total, H.pno[0])}
      <div class="lcol"><div class="figlabel">정리</div><div class="ptitle">${Q.title}</div>
        <div class="help" style="margin-top:6px">그림과 원리를 점선으로 이어 봐.</div></div>
      <svg id="lines" width="616" height="768" style="position:absolute;inset:0;pointer-events:none;z-index:2"></svg>
      ${items.map((it,i) => `<button class="th" data-id="${it.id}" aria-label="${it.name} 그림" style="position:absolute;left:40px;top:${rowY(i)}px;width:100px;height:100px;background:#fff;outline:2px solid var(--bk);padding:0">
          <svg viewBox="0 0 100 100" width="100" height="100" style="display:block">${it.th}</svg></button>
        <div class="dot" style="left:150px;top:${rowY(i)+44}px"></div>`).join('')}
      ${order.map((id,i) => { const it = items.find(x => x.id === id);
        return `<div class="dot" style="left:276px;top:${rowY(i)+44}px"></div>
        <button class="lb" data-id="${id}" style="position:absolute;left:302px;top:${rowY(i)+16}px;width:274px;height:68px">${it.rule}</button>`; }).join('')}
    </div>
    <div class="pageR">${pageRHead(RHEAD, H.pno[1])}
      <div style="position:absolute;left:56px;top:76px" class="ptitle">착시 연표</div>
      <svg width="616" height="120" style="position:absolute;left:0;top:140px">
        <line x1="56" y1="60" x2="560" y2="60" stroke="${INK}" stroke-width="3"/>
        <text x="56" y="96" font-family="var(--serif)" font-weight="700" font-size="15" fill="${C.bk60}">${y0}</text>
        <text x="560" y="96" text-anchor="end" font-family="var(--serif)" font-weight="700" font-size="15" fill="${C.bk60}">${y1}</text>
        ${items.filter(it => it.year).map(it => `<g id="t-${it.id}"><circle cx="${tl(it.year)}" cy="60" r="10" fill="${C.iv}" stroke="${INK}" stroke-width="3" stroke-dasharray="4 3"/>
          <text x="${tl(it.year)}" y="${it.below ? 92 : 36}" text-anchor="middle" font-family="var(--serif)" font-weight="900" font-size="17" fill="${C.or}" opacity="0">${it.yl}</text></g>`).join('')}
      </svg>
      <div id="hist" style="position:absolute;left:56px;right:56px;top:270px"></div>
      <div id="done" style="position:absolute;right:40px;bottom:58px"></div>
    </div>
  </div>`;
  return { html, mount(s){
    const lines = s.querySelector('#lines'), hist = s.querySelector('#hist');
    let pick = null; const matched = new Set();
    const thPos = id => [156, rowY(items.findIndex(x => x.id === id)) + 50];
    const lbPos = id => [282, rowY(order.indexOf(id)) + 50];
    const clearPick = () => s.querySelectorAll('.th,.lb').forEach(b => b.classList.remove('pick'));
    const tryMatch = (a, b) => {   // a: 그림, b: 원리
      const [x1,y1] = thPos(a), [x2,y2] = lbPos(b);
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      [['x1',x1],['y1',y1],['x2',x2],['y2',y2],['stroke-width',4],['stroke-linecap','round'],['stroke-dasharray','2 10']].forEach(([k,v]) => ln.setAttribute(k, v));
      lines.appendChild(ln);
      if (a === b){
        ln.setAttribute('stroke', C.or); matched.add(a);
        s.querySelector(`.th[data-id="${a}"]`).classList.add('ok'); s.querySelector(`.lb[data-id="${b}"]`).classList.add('ok');
        const it = items.find(x => x.id === a), t = s.querySelector('#t-' + a);
        if (t){ const c = t.querySelector('circle'); c.setAttribute('fill', C.or); c.removeAttribute('stroke-dasharray'); t.querySelector('text').setAttribute('opacity', 1); }
        hist.insertAdjacentHTML('beforeend', `<div class="hcard"><span class="serif" style="color:var(--or);font-weight:900;font-size:22px">${it.yl}</span>
          <b style="font-size:21px;margin-left:8px">${it.name}</b><div style="font-size:17px;margin-top:2px">${it.hist}</div></div>`);
        if (matched.size === items.length){
          s.querySelector('#done').innerHTML = turnBtn(Q.nextLabel);
          s.querySelector('#nx').onclick = () => Q.nextPart ? goPart(Q.nextPart) : go(Q.next);
        }
      } else {
        ln.setAttribute('stroke', INK); ln.style.transition = 'opacity .6s';
        const lb = s.querySelector(`.lb[data-id="${b}"]`); lb.classList.add('no');
        setTimeout(() => { ln.style.opacity = 0; lb.classList.remove('no'); }, 450); setTimeout(() => ln.remove(), 1100);
      }
    };
    s.querySelectorAll('.th,.lb').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id, kind = btn.classList.contains('th') ? 'th' : 'lb';
      if (btn.classList.contains('ok')) return;
      if (pick && pick.kind !== kind){
        const a = kind === 'th' ? id : pick.id, b = kind === 'lb' ? id : pick.id;
        clearPick(); pick = null; tryMatch(a, b);
      } else { clearPick(); btn.classList.add('pick'); pick = {id, kind}; }
    });
  }};
}

/* =========================================================
   화면 전환 — 펼침면끼리는 오른쪽 쪽을 왼쪽으로 넘김
   ========================================================= */
let current = null, turning = false, pending = null;
function go(name, opt = {}){
  if (!SCREENS[name]) return;
  if (turning){ pending = [name, opt]; return; }
  const prev = stage.querySelector('.screen');
  const canTurn = !opt.noTurn && prev && prev.querySelector('.pageR') && !['cover','result'].includes(name);
  current = name;
  if (name !== 'wait') waitUI = null;
  const sc = SCREENS[name]();
  const node = el(sc.html);
  if (!canTurn){
    stage.innerHTML = ''; stage.appendChild(node);
    sc.mount && sc.mount(node); fitQ(node);
    return;
  }
  const oldL = prev.querySelector('.pageL').cloneNode(true);
  const oldR = prev.querySelector('.pageR').cloneNode(true);
  node.classList.add('noanim');
  stage.innerHTML = ''; stage.appendChild(node);
  sc.mount && sc.mount(node); fitQ(node);
  const newL = node.querySelector('.pageL').cloneNode(true);
  const base = el(`<div class="turnBase"></div>`); base.appendChild(oldL);
  const leaf = el(`<div class="leaf"><div class="face front"></div><div class="face back"></div></div>`);
  leaf.querySelector('.front').appendChild(oldR); leaf.querySelector('.back').appendChild(newL);
  const shade = el(`<div class="shade"></div>`); leaf.querySelector('.front').appendChild(shade);
  const blocker = el(`<div class="blocker"></div>`);
  stage.append(base, leaf, blocker);
  turning = true;
  requestAnimationFrame(() => requestAnimationFrame(() => { leaf.style.transform = 'rotateY(-180deg)'; shade.style.opacity = .25; }));
  setTimeout(() => {
    base.remove(); leaf.remove(); blocker.remove(); turning = false;
    if (pending){ const [n, o] = pending; pending = null; go(n, o); }
  }, 950*S.spd);
}
function resetAll(){ S.ans = {}; S.meas = {}; S.cards = []; S.quiz = null; S.mission = null; S.t0 = 0; S.tEnd = 0; }

/* =========================================================
   교사용 메뉴 — 오른쪽 쪽 위 "12월호" 옆 톱니바퀴 → 교사 번호 → 화면 바로 가기
   (번호 확인은 사이트 공통 pinOk: PBKDF2-SHA256 해시만 비교. 번호 원문은 어디에도 쓰지 않음)
   ========================================================= */
const panel = document.getElementById('testPanel');
function buildJumps(){
  const box = document.getElementById('jump'); if (!box) return;
  const list = [['cover','오프닝'], ['register','참가 신청']];
  Object.keys(PART).sort().forEach(n => {
    const P = PART[n], keys = P.steps.concat(Object.keys(P.screens || {}).filter(k => !P.steps.includes(k)));
    keys.forEach(k => list.push([k, P.jumpNames && P.jumpNames[k] || k]));
  });
  CFG.readyParts.filter(n => !PART[n]).forEach(n => list.push(['@' + n, `${n}부 받기`]));
  box.innerHTML = list.map(([k,l]) => `<button data-k="${k}">${l}</button>`).join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => {
    panel.classList.remove('open'); turning = false; pending = null;
    const k = b.dataset.k;
    if (k[0] === '@') goPart(+k.slice(1)); else go(k, {noTurn:true});
  });
}
function openTest(){
  S.test = true; buildJumps(); syncPanel(); panel.classList.add('open');
  // 올린 부를 모두 받아 두어 바로 가기 목록을 채움
  Promise.all(CFG.readyParts.map(n => loadPart(n).catch(() => null))).then(buildJumps);
}
/* 사이트 공통 교사 번호 확인 (color-alchemist 등과 같은 함수) */
function pinOk(v){try{var e=new TextEncoder();return crypto.subtle.importKey('raw',e.encode(String(v||'').trim()),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('joyhanju-admin-v1'),iterations:200000,hash:'SHA-256'},k,256)}).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')==='fa5b21dcecc9a397084c2f7404b949f8ae85554359a29695909a23c5b0b0d3f4'}).catch(function(){return false})}catch(x){return Promise.resolve(false)}}
const pwWrap = document.getElementById('pwWrap'), pwBox = document.getElementById('pwBox'), pwIn = document.getElementById('pw');
function askPassword(){
  if (!pwWrap) return;
  pwIn.value = ''; pwWrap.classList.add('open');
  setTimeout(() => pwIn.focus(), 50);
}
stage.addEventListener('click', e => { if (e.target.closest && e.target.closest('.gear')) askPassword(); });
if (pwWrap){
  const closePw = () => { pwIn.blur(); pwWrap.classList.remove('open'); };
  pwWrap.addEventListener('pointerdown', e => { if (e.target === pwWrap) closePw(); });
  pwIn.addEventListener('input', () => {
    pwIn.value = pwIn.value.replace(/\D/g, '');
    if (pwIn.value.length < 4) return;
    const v = pwIn.value;
    pinOk(v).then(ok => {
      if (pwIn.value !== v) return;   // 확인하는 동안 다시 입력했으면 무시
      if (ok){ closePw(); openTest(); }
      else { pwBox.classList.remove('no'); void pwBox.offsetWidth; pwBox.classList.add('no'); setTimeout(() => { pwIn.value = ''; }, 300); }
    });
  });
}
function syncPanel(){ document.querySelectorAll('#segSpd button').forEach(b => b.classList.toggle('on', +b.dataset.v === S.spd)); }
if (panel){
  document.getElementById('tpClose').onclick = () => panel.classList.remove('open');
  document.querySelectorAll('#segSpd button').forEach(b => b.onclick = () => { S.spd = +b.dataset.v; document.documentElement.style.setProperty('--spd', S.spd); syncPanel(); });
  document.getElementById('fsBtn').onclick = () => { try { const d = document.documentElement; const r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(() => {}); } catch(e){} };
}

/* ---------- 부 파일에 넘겨줄 도구 ---------- */
window.SVL = { registerPart, go, goPart, prefetch, resetAll, C, INK, S, gray, wait, tween, el, esc,
  drawGuides, vGuides, hGuides, setCtx, defaultReveal, makeSlider,
  shellHTML, showCmp, showCard, choiceBand, answeredBand, busyBand, noteLine, turnBtn, tagOf, bang,
  pageLHead, pageRHead, RHEAD };

if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitQ(stage));
go('cover');
})();
