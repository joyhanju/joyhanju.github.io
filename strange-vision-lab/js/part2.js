/* =========================================================
   이상한 시각 연구소 — 2부 · 빛과 색 (실험 4~6 + 2부 정리)
   색 실험에는 팔레트 색(아이보리·오렌지·블랙)을 쓰지 않음.
   "같은 색"은 코드에서 완전히 같은 값.
   ========================================================= */
(function(){
'use strict';
const { C, INK, gray, wait, tween, makeSlider, turnBtn, shellHTML, showCmp, showCard, choiceBand, answeredBand, busyBand, noteLine, go } = SVL;
const rnd = (a, b) => a + Math.random()*(b - a);
const either = (lo, hi) => Math.random() < .5 ? rnd(lo[0], lo[1]) : rnd(hi[0], hi[1]);
const lerp = (a, b, k) => a + (b - a)*k;
const rgb = a => `rgb(${a.map(Math.round).join(',')})`;
const mixRGB = (a, b, k) => a.map((v,i) => lerp(v, b[i], k));
const ZONES_LR = [{v:-1,x:6,y:6,w:238,h:488},{v:1,x:256,y:6,w:238,h:488}];
const EQ_BELOW = {left:260, top:514};
const COLOR_NOTE = '사람마다 다르게 보일 수 있어.';

/* 아래 띠: 왼쪽 끝/오른쪽 끝 이름이 붙은 슬라이더 + 다음 장 */
function sliderBand(band, ends, value, onInput){
  band.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;color:var(--bk60);padding:0 196px 0 6px"><span>${ends[0]}</span><span>${ends[1]}</span></div>
    <div class="row"><div id="mix"></div>${turnBtn('다음 장')}</div>`;
  makeSlider(band.querySelector('#mix'), {min:0, max:1, value, onInput});
}

/* ---------- 실험 4. 두 회색 사각형 (명도 대비) ---------- */
const G_DARK = 43, G_LIGHT = 214, G_SQ = 128, G_SAME = 176;
function lumFigure(sqL, sqR){
  return `<svg viewBox="0 0 500 500">
    <rect id="bgL" x="0" y="0" width="250" height="500" fill="${gray(G_DARK)}"/>
    <rect id="bgR" x="250" y="0" width="250" height="500" fill="${gray(G_LIGHT)}"/>
    <rect id="sqL" x="77" y="202" width="96" height="96" fill="${gray(sqL)}"/>
    <rect id="sqR" x="327" y="202" width="96" height="96" fill="${gray(sqR)}"/>
  </svg>`;
}
function setLum(svg, t){   // t 0: 원래 바탕, 1: 같은 회색 바탕
  svg.querySelector('#bgL').setAttribute('fill', gray(lerp(G_DARK, G_SAME, t)));
  svg.querySelector('#bgR').setAttribute('fill', gray(lerp(G_LIGHT, G_SAME, t)));
}
const lumReveal = async svg => { await wait(250); await tween(2400, k => setLum(svg, k)); };
const lumAfter = (svg, band) => sliderBand(band, ['원래 바탕','같은 바탕'], 1, t => setLum(svg, t));

/* ---------- 실험 5. 두 회보라 (색의 동시 대비) ---------- */
const BLUE = [47,95,179], YELLOW = [232,194,58], WHITE = [255,255,255];
const P_GRAY = [150,150,150], P_PURPLE = [128,84,196];
const purple = t => rgb(mixRGB(P_GRAY, P_PURPLE, t));   // t: 보랏빛 정도
const P_BASE = .40;
function colFigure(tL, tR){
  return `<svg viewBox="0 0 500 500">
    <rect id="bgL" x="0" y="0" width="250" height="500" fill="${rgb(BLUE)}"/>
    <rect id="bgR" x="250" y="0" width="250" height="500" fill="${rgb(YELLOW)}"/>
    <rect id="sqL" x="77" y="202" width="96" height="96" fill="${purple(tL)}"/>
    <rect id="sqR" x="327" y="202" width="96" height="96" fill="${purple(tR)}"/>
  </svg>`;
}
function setCol(svg, t){   // t 0: 원래 바탕, 1: 바탕을 지우고 두 색을 나란히
  svg.querySelector('#bgL').setAttribute('fill', rgb(mixRGB(BLUE, WHITE, t)));
  svg.querySelector('#bgR').setAttribute('fill', rgb(mixRGB(YELLOW, WHITE, t)));
  svg.querySelector('#sqL').setAttribute('x', lerp(77, 154, t));
  svg.querySelector('#sqR').setAttribute('x', lerp(327, 250, t));
}
const colReveal = async svg => { await wait(250); await tween(2600, k => setCol(svg, k)); };
const colAfter = (svg, band) => sliderBand(band, ['원래 바탕','바탕 지우고 붙이기'], 1, t => setCol(svg, t));

/* ---------- 실험 6. 색이 바뀐 깃발 (보색 잔상) ---------- */
const FLAG = { x:40, y:110, w:420, h:280 };
function flagSVG(cols, opacity = 1){
  const w = FLAG.w/3;
  return cols.map((c,i) => `<rect x="${FLAG.x + i*w}" y="${FLAG.y}" width="${w+.5}" height="${FLAG.h}" fill="${c}" opacity="${opacity}"/>`).join('');
}
const FLAG_COLS = ['#00A3A3', '#141317', '#F2D21B'];       // 청록 · 검정 · 노랑
const AFTER_COLS = ['#E0605A', '#FFFFFF', '#4A63D8'];      // 남는 색 (보색): 빨강 · 흰 · 파랑 — 예시 그림
const FIX = `<g id="fix"><circle cx="250" cy="250" r="7" fill="#fff" stroke="#000" stroke-width="2.5"/></g>`;

function e6Screen(){
  const E = { fig:'fig. 6', title:'실험 6. 색이 바뀐 깃발',
    q:'20초 보고 흰 화면을 보면<br>무엇이 남을까?', help:'남을 것 같은 걸 골라.' + noteLine(COLOR_NOTE),
    figure:() => `<svg viewBox="0 0 500 500"><rect id="paper" width="500" height="500" fill="#fff"/><g id="flag">${flagSVG(FLAG_COLS)}</g><g id="ghost"></g>${FIX}</svg>` };
  const OPTS = ['같은 색 깃발이 남아', '반대 색 깃발이 남아', '아무것도 안 남아'];
  return { html: shellHTML('e6', E), mount(s){
    SVL.prefetch(3);
    const band = s.querySelector('#band'), help = s.querySelector('#help'), right = s.querySelector('#right');
    const fig = s.querySelector('#fig svg'), flag = fig.querySelector('#flag'), ghost = fig.querySelector('#ghost');
    let pick = -1, pickText = '', timer = null, skipped = false;
    const ask = () => { help.innerHTML = E.help; choiceBand(band, OPTS, (i, t) => { pick = i; pickText = t; answeredBand(band, t, ask, stare); }); };
    function stare(){
      help.innerHTML = '깃발 가운데 점을 계속 봐.<br><b style="color:var(--bk)">눈이 불편하면 바로 멈춰.</b>';
      const T = 20000*SVL.S.spd;
      band.innerHTML = `<div class="row"><div style="font-size:22px;font-weight:700;width:120px"><span id="sec">20</span>초</div><div class="timebar"><i id="tb"></i></div></div>
        <div class="row"><div class="spacer"></div><button class="btn ghost" id="skip">건너뛰기</button></div>`;
      const tb = band.querySelector('#tb'), sec = band.querySelector('#sec'), t0 = performance.now();
      requestAnimationFrame(() => { tb.style.transition = `width ${T/1000}s linear`; tb.style.width = '100%'; });
      timer = setInterval(() => { const left = Math.max(0, Math.ceil((T - (performance.now() - t0))/1000/SVL.S.spd)); sec.textContent = left; if (left <= 0) finish(); }, 200);
      band.querySelector('#skip').onclick = () => { skipped = true; finish(); };
    }
    async function finish(){
      if (!timer) return; clearInterval(timer); timer = null;
      flag.style.transition = 'opacity .25s'; flag.style.opacity = 0;
      if (!skipped){
        help.innerHTML = '흰 화면의 점을 봐.<br>뭐가 보여?';
        busyBand(band, '가만히 보는 중…');
        await wait(4500);
      }
      SVL.S.ans.e6 = { pick, skipped };
      const verdict = skipped ? '건너뛰었어. 아래 그림으로 확인해 봐.'
        : pick === 1 ? '맞혔네! 지친 눈은 반대 색을 보여 줘.' : '눈이 반대 색을 만들어 냈지? 정상이야.';
      help.style.display = 'none';
      showCmp(right, pickText, '반대 색(보색) 깃발이<br>잠깐 보여.', verdict, '내 예측');
      if (!skipped) SVL.bang(s, pick === 1, { sub: pick === 1 ? '' : '지친 눈은 보색을 봐!' });
      let on = skipped;
      const drawGhost = () => { ghost.innerHTML = on ? flagSVG(AFTER_COLS, .55) : ''; };
      drawGhost();
      band.innerHTML = `<div class="row"><button class="btn ghost" id="gh">${on ? '그림 지우기' : '남는 색 그림으로 보기'}</button><div class="spacer"></div>${turnBtn('다음 장')}</div>`;
      band.querySelector('#gh').onclick = e => { on = !on; drawGhost(); e.currentTarget.textContent = on ? '그림 지우기' : '남는 색 그림으로 보기'; };
      band.querySelector('#nx').onclick = () => go('sum2');
      await wait(400);
      showCard(s.querySelector('#pcard'), {no:'05', t:'지친 눈은 보색을 본다', l:'오래 본 색 뒤엔 보색이 남아.', d:'▸ 디자인에서: 보색 대비를 쓰는 포스터'});
    }
    s._cleanup = () => { if (timer) clearInterval(timer); };
    ask();
  }};
}

SVL.registerPart(2, {
  label:'2부 · 빛과 색',
  pageStart:24,
  images:[],
  steps:['e4','e4m','e4b','e5','e5m','e5b','e6','sum2'],
  jumpNames:{e4:'실험 4',e4m:'실험 4 측정',e4b:'실험 4 진짜 차이',e5:'실험 5',e5m:'실험 5 측정',e5b:'실험 5 진짜 차이',e6:'실험 6 잔상',sum2:'2부 정리'},

  exp:{
    e4:{ id:'e4', title:'실험 4. 두 회색 사각형', fig:'fig. 4',
      q:'어느 사각형이<br>더 밝아 보여?', opts:['왼쪽이 밝아 보여','같아 보여','오른쪽이 밝아 보여'], tapHelp:'밝아 보이는 쪽을 눌러.',
      zones:ZONES_LR, eq:EQ_BELOW, figure:() => lumFigure(G_SQ, G_SQ),
      reveal:lumReveal, afterReveal:lumAfter,
      truth:0, real:'둘 다 회색 128.<br>같은 색!',
      card:{no:'04', t:'주변이 색을 바꾼다', l:'어두운 바탕 위에선 더 밝아 보여.', d:'▸ 디자인에서: 배경 따라 달라 보이는 글자색'},
      next:'e4m' },
    e4b:{ id:'e4', title:'실험 4. 두 번째 문제', fig:'fig. 4-b',
      q:'이번엔 어때?<br>어느 사각형이 더 밝아 보여?', opts:['왼쪽이 밝아 보여','같아 보여','오른쪽이 밝아 보여'], tapHelp:'밝아 보이는 쪽을 눌러.',
      zones:ZONES_LR, eq:EQ_BELOW, figure:() => lumFigure(G_SQ, 154),
      reveal:lumReveal, afterReveal:lumAfter,
      truth:1, culprit:'바탕이', real:'왼쪽 128, 오른쪽 154.<br>오른쪽이 20% 밝아.',
      next:'e5' },
    e5:{ id:'e5', title:'실험 5. 두 회보라', fig:'fig. 5',
      q:'어느 사각형이<br>더 보랏빛으로 보여?', opts:['왼쪽이 더 보랏빛','같아 보여','오른쪽이 더 보랏빛'], tapHelp:'더 보랏빛인 쪽을 눌러.', note:COLOR_NOTE,
      zones:ZONES_LR, eq:EQ_BELOW, figure:() => colFigure(P_BASE, P_BASE),
      reveal:colReveal, afterReveal:colAfter,
      truth:0, real:'둘 다 같은 회보라.<br>같은 색!',
      card:{no:'04', t:'주변이 색을 바꾼다', l:'같은 색도 바탕 색 따라 달라 보여.', d:'▸ 디자인에서: 같은 물감도 배색 따라 달라 보여'},
      next:'e5m' },
    e5b:{ id:'e5', title:'실험 5. 두 번째 문제', fig:'fig. 5-b',
      q:'이번엔 어때?<br>어느 쪽이 더 보랏빛으로 보여?', opts:['왼쪽이 더 보랏빛','같아 보여','오른쪽이 더 보랏빛'], tapHelp:'더 보랏빛인 쪽을 눌러.', note:COLOR_NOTE,
      zones:ZONES_LR, eq:EQ_BELOW, figure:() => colFigure(P_BASE*1.2, P_BASE),
      reveal:colReveal, afterReveal:colAfter,
      truth:-1, culprit:'바탕 색이', real:'왼쪽이 20%<br>더 보랏빛이야.',
      next:'e6' }
  },

  measure:{
    e4m:{ id:'e4', title:'실험 4. 내 눈 측정', fig:'fig. 4-m',
      q:'오른쪽 사각형을<br>왼쪽과 같게 맞춰 봐.',
      REF:G_SQ, MIN:60, MAX:210, STEP:2, start:() => either([80,95],[175,195]),
      figure:v => lumFigure(G_SQ, v),
      apply:(svg, v) => svg.querySelector('#sqR').setAttribute('fill', gray(v)),
      track:`linear-gradient(90deg, ${gray(60)}, ${gray(210)})`,
      reveal:async svg => { await tween(2000, k => setLum(svg, k)); },
      what:'실제로는 오른쪽이', dirs:['어두웠어','밝았어'],
      next:'e4b' },
    e5m:{ id:'e5', title:'실험 5. 내 눈 측정', fig:'fig. 5-m',
      q:'오른쪽 색을<br>왼쪽 색과 같게 맞춰 봐.',
      REF:P_BASE, MIN:0, MAX:.9, STEP:.01, start:() => either([.1,.2],[.62,.78]),
      figure:v => colFigure(P_BASE, v),
      apply:(svg, v) => svg.querySelector('#sqR').setAttribute('fill', purple(v)),
      track:`linear-gradient(90deg, ${purple(0)}, ${purple(.9)})`,
      reveal:async svg => { await tween(2200, k => setCol(svg, k)); },
      what:'실제로는 오른쪽이', dirs:['덜 보랏빛이었어','더 보랏빛이었어'],
      next:'e5b' }
  },

  screens:{ e6:e6Screen },

  summary:{
    sum2:{ title:'2부에서 만난 착시', range:[1800,1850], nextPart:3, nextLabel:'3부로',
      items:[
        {id:'lc', name:'명도 대비', year:null, yl:'옛날부터', rule:'어두운 바탕 위에선 밝아 보여', hist:'옛 화가들도 명암을 그리며 알던 현상이야.',
         th:`<rect x="0" y="0" width="50" height="100" fill="${gray(G_DARK)}"/><rect x="50" y="0" width="50" height="100" fill="${gray(G_LIGHT)}"/><rect x="15" y="40" width="20" height="20" fill="${gray(G_SQ)}"/><rect x="65" y="40" width="20" height="20" fill="${gray(G_SQ)}"/>`},
        {id:'cc', name:'색의 동시 대비', year:1839, yl:'1839', rule:'주변 색 따라 색이 달라 보여', hist:'프랑스 화학자 슈브뢸이 직물 색을 연구하다 정리했어.',
         th:`<rect x="0" y="0" width="50" height="100" fill="${rgb(BLUE)}"/><rect x="50" y="0" width="50" height="100" fill="${rgb(YELLOW)}"/><rect x="15" y="40" width="20" height="20" fill="${purple(P_BASE)}"/><rect x="65" y="40" width="20" height="20" fill="${purple(P_BASE)}"/>`},
        {id:'af', name:'보색 잔상', year:1810, yl:'1810', rule:'오래 본 색 뒤엔 보색이 남아', hist:'시인 괴테가 『색채론』에 자세히 적었어.',
         th:`<rect x="8" y="30" width="14" height="40" fill="${FLAG_COLS[0]}"/><rect x="22" y="30" width="14" height="40" fill="${FLAG_COLS[1]}"/><rect x="36" y="30" width="14" height="40" fill="${FLAG_COLS[2]}"/><path d="M55 50H67M62 45L67 50L62 55" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><g opacity=".6"><rect x="70" y="36" width="8" height="28" fill="${AFTER_COLS[0]}"/><rect x="78" y="36" width="8" height="28" fill="#fff" stroke="#ccc"/><rect x="86" y="36" width="8" height="28" fill="${AFTER_COLS[2]}"/></g>`}
      ]}
  }
});
})();
