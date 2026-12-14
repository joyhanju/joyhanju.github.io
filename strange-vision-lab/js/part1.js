/* =========================================================
   이상한 시각 연구소 — 1부 · 크기 (실험 1~3 + 1부 정리)
   착시 도판은 모두 SVG. "같은 길이·같은 크기"는 코드에서 같은 값.
   주변 단서는 <g id="ctx">, 점선 자는 <g id="guides"> 에 그림.
   ========================================================= */
(function(){
'use strict';
const { C, INK, vGuides, hGuides } = SVL;
const MID = '#8C8C8C';   // 보조 도형용 중간 회색
const GUIDES = `<g id="guides" stroke="${C.or}" stroke-width="3" stroke-dasharray="10 8" fill="none"></g>`;
const rnd = (a, b) => a + Math.random()*(b - a);
const either = (lo, hi) => Math.random() < .5 ? rnd(lo[0], lo[1]) : rnd(hi[0], hi[1]);

/* ---------- 실험 1. 화살표 선 (뮬러-라이어) ---------- */
function mlFins(x1, x2, y, type, f=40, h=36){
  const s = type === 'out' ? -1 : 1;
  return `M${x1} ${y}L${x1+s*f} ${y-h}M${x1} ${y}L${x1+s*f} ${y+h}M${x2} ${y}L${x2-s*f} ${y-h}M${x2} ${y}L${x2-s*f} ${y+h}`;
}
function mlFigure(top, bot){
  return `<svg viewBox="0 0 500 500">
    <g stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none">
      <path id="lineT" d="M${top.x1} ${top.y}H${top.x2}"/>
      <path id="lineB" d="M${bot.x1} ${bot.y}H${bot.x2}"/>
      <g id="ctx">
        <path id="finsT" d="${mlFins(top.x1, top.x2, top.y, top.type)}"/>
        <path id="finsB" d="${mlFins(bot.x1, bot.x2, bot.y, bot.type)}"/>
      </g>
    </g>${GUIDES}
  </svg>`;
}

/* ---------- 실험 2. 둘러싼 원 (에빙하우스) ---------- */
const EB = { cy:250, xL:125, xR:375, bigR:36, smallR:10 };
function ringHTML(cx, r, n, rr, gap, off=0){
  const d = r + gap + rr;
  return Array.from({length:n}, (_,i) => { const a = off + i/n*Math.PI*2;
    return `<circle cx="${(cx + d*Math.cos(a)).toFixed(1)}" cy="${(EB.cy + d*Math.sin(a)).toFixed(1)}" r="${rr}"/>`; }).join('');
}
const ringL = r => ringHTML(EB.xL, r, 6, EB.bigR, 14);
const ringR = r => ringHTML(EB.xR, r, 8, EB.smallR, 10, Math.PI/8);
function ebFigure(rL, rR){
  return `<svg viewBox="0 0 500 500">
    <g id="ctx" fill="${MID}"><g id="ringL">${ringL(rL)}</g><g id="ringR">${ringR(rR)}</g></g>
    <circle id="cL" cx="${EB.xL}" cy="${EB.cy}" r="${rL}" fill="${INK}"/>
    <circle id="cR" cx="${EB.xR}" cy="${EB.cy}" r="${rR}" fill="${INK}"/>${GUIDES}
  </svg>`;
}

/* ---------- 실험 3. 철길 위 두 막대 (폰조) ---------- */
const PZ = { yT:140, yB:380, cx:250 };
const railX = y => 40 + (490 - y)/480*175;          // 왼쪽 레일의 x (오른쪽은 대칭)
function pzFigure(lt, lb){
  const ties = [];
  for (let k = 0; k < 14; k++){ const y = 10 + 480*Math.pow(.84, k); if (y < 30) break; if (Math.abs(y - PZ.yT) > 14 && Math.abs(y - PZ.yB) > 14) ties.push(y); }   // 막대와 겹치는 침목은 뺌
  return `<svg viewBox="0 0 500 500">
    <g id="ctx">
      <g stroke="${MID}" stroke-width="5">${ties.map(y => `<line x1="${(railX(y)-10).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(500-railX(y)+10).toFixed(1)}" y2="${y.toFixed(1)}"/>`).join('')}</g>
      <g stroke="${INK}" stroke-width="5" stroke-linecap="round"><line x1="40" y1="490" x2="215" y2="10"/><line x1="460" y1="490" x2="285" y2="10"/></g>
    </g>
    <g stroke="${INK}" stroke-width="14">
      <path id="barT" d="M${PZ.cx-lt/2} ${PZ.yT}H${PZ.cx+lt/2}"/>
      <path id="barB" d="M${PZ.cx-lb/2} ${PZ.yB}H${PZ.cx+lb/2}"/>
    </g>${GUIDES}
  </svg>`;
}

/* 그림 누르기 영역 */
const ZONES_TB = [{v:-1,x:16,y:20,w:468,h:230},{v:1,x:16,y:250,w:468,h:230}];
const ZONES_LR = [{v:-1,x:6,y:6,w:238,h:488},{v:1,x:256,y:6,w:238,h:488}];
const OPTS_LEN = ['위가 길어 보여','같아 보여','아래가 길어 보여'];
const OPTS_EB = ['왼쪽이 커 보여','같아 보여','오른쪽이 커 보여'];

SVL.registerPart(1, {
  label:'1부 · 크기',
  pageStart:4,
  images:[],   // 5단계에서 이 부에 쓸 이미지 경로를 넣으면 미리 받음
  steps:['e1','e1m','e1b','e2','e2m','e2b','e3','e3m','e3b','sum1'],
  jumpNames:{e1:'실험 1',e1m:'실험 1 측정',e1b:'실험 1 진짜 차이',e2:'실험 2',e2m:'실험 2 측정',e2b:'실험 2 진짜 차이',
    e3:'실험 3',e3m:'실험 3 측정',e3b:'실험 3 진짜 차이',sum1:'1부 정리'},

  exp:{
    e1:{ id:'e1', title:'실험 1. 화살표 선', fig:'fig. 1',
      q:'어느 선이<br>더 길어 보여?', opts:OPTS_LEN, tapHelp:'길어 보이는 선을 눌러.',
      zones:[{v:-1,x:16,y:100,w:468,h:155},{v:1,x:16,y:255,w:468,h:155}], eq:{left:488,top:230}, side:true,
      figure:() => mlFigure({x1:140,x2:360,y:185,type:'out'},{x1:140,x2:360,y:325,type:'in'}),
      guides:vGuides([140,360],110,390), toggle:['날개 다시 달기','날개 다시 떼기'],
      truth:0, real:'둘 다 220.<br>똑같아!',
      card:{no:'01', t:'끝이 길이를 바꾼다', l:'선 끝 모양에 따라 길이가 달라 보여.', d:'▸ 디자인에서: 옷의 V넥'},
      next:'e1m' },
    e1b:{ id:'e1', title:'실험 1. 두 번째 문제', fig:'fig. 1-b',
      q:'이번엔 어때?<br>어느 선이 더 길어 보여?', opts:OPTS_LEN, tapHelp:'길어 보이는 선을 눌러.',
      zones:[{v:-1,x:16,y:100,w:468,h:155},{v:1,x:16,y:255,w:468,h:155}], eq:{left:488,top:230}, side:true,
      figure:() => mlFigure({x1:150,x2:350,y:185,type:'out'},{x1:130,x2:370,y:325,type:'in'}),
      guides:vGuides([150,350],110,390), toggle:['날개 다시 달기','날개 다시 떼기'],
      truth:1, culprit:'날개가', real:'위 200, 아래 240.<br>아래가 20% 길어.',
      next:'e2' },

    e2:{ id:'e2', title:'실험 2. 둘러싼 원', fig:'fig. 2',
      q:'어느 가운데 원이<br>더 커 보여?', opts:OPTS_EB, tapHelp:'커 보이는 가운데 원을 눌러.',
      zones:ZONES_LR, eq:{left:260,top:514},
      figure:() => ebFigure(28, 28),
      guides:hGuides([222,278],50,450), toggle:['둘레 원 다시 놓기','둘레 원 다시 치우기'],
      truth:0, real:'둘 다 지름 56.<br>똑같아!',
      card:{no:'02', t:'크기는 비교다', l:'주변이 크면 작아 보이고, 작으면 커 보여.', d:'▸ 디자인에서: 주인공 둘레를 작게 두는 포스터'},
      next:'e2m' },
    e2b:{ id:'e2', title:'실험 2. 두 번째 문제', fig:'fig. 2-b',
      q:'이번엔 어때?<br>어느 원이 더 커 보여?', opts:OPTS_EB, tapHelp:'커 보이는 가운데 원을 눌러.',
      zones:ZONES_LR, eq:{left:260,top:514},
      figure:() => ebFigure(30, 25),
      guides:hGuides([220,280],50,450), toggle:['둘레 원 다시 놓기','둘레 원 다시 치우기'],
      truth:-1, culprit:'둘레 원이', real:'왼쪽 60, 오른쪽 50.<br>왼쪽이 20% 커.',
      next:'e3' },

    e3:{ id:'e3', title:'실험 3. 철길 위 두 막대', fig:'fig. 3',
      q:'어느 막대가<br>더 길어 보여?', opts:OPTS_LEN, tapHelp:'길어 보이는 막대를 눌러.',
      zones:ZONES_TB, eq:{left:488,top:235}, side:true,
      figure:() => pzFigure(120, 120),
      guides:vGuides([190,310],100,420), toggle:['철길 다시 깔기','철길 다시 걷기'],
      truth:0, real:'둘 다 120.<br>똑같아!',
      card:{no:'03', t:'멀면 커 보인다', l:'멀리 있어 보이면 더 크게 느껴.', d:'▸ 디자인에서: 그림과 사진의 원근법'},
      next:'e3m' },
    e3b:{ id:'e3', title:'실험 3. 두 번째 문제', fig:'fig. 3-b',
      q:'이번엔 어때?<br>어느 막대가 더 길어 보여?', opts:OPTS_LEN, tapHelp:'길어 보이는 막대를 눌러.',
      zones:ZONES_TB, eq:{left:488,top:235}, side:true,
      figure:() => pzFigure(120, 144),
      guides:vGuides([190,310],100,420), toggle:['철길 다시 깔기','철길 다시 걷기'],
      truth:1, culprit:'철길이', real:'위 120, 아래 144.<br>아래가 20% 길어.',
      next:'sum1' }
  },

  measure:{
    e1m:{ id:'e1', title:'실험 1. 내 눈 측정', fig:'fig. 1-m',
      q:'아래 선을<br>위 선과 같게 맞춰 봐.',
      REF:200, MIN:110, MAX:380, STEP:2, start:() => either([140,160],[300,340]),
      figure:v => mlFigure({x1:150,x2:350,y:185,type:'out'},{x1:250-v/2,x2:250+v/2,y:325,type:'in'}),
      apply:(svg, v) => { const x1 = 250 - v/2, x2 = 250 + v/2;
        svg.querySelector('#lineB').setAttribute('d', `M${x1} 325H${x2}`);
        svg.querySelector('#finsB').setAttribute('d', mlFins(x1, x2, 325, 'in')); },
      guides:vGuides([150,350],110,390), what:'실제로는 아래 선이', dirs:['짧았어','길었어'],
      next:'e1b' },
    e2m:{ id:'e2', title:'실험 2. 내 눈 측정', fig:'fig. 2-m',
      q:'오른쪽 원을<br>왼쪽 원과 같게 맞춰 봐.',
      REF:56, MIN:30, MAX:90, STEP:1, start:() => either([38,44],[68,76]),
      figure:v => ebFigure(28, v/2),
      apply:(svg, v) => { svg.querySelector('#cR').setAttribute('r', v/2); svg.querySelector('#ringR').innerHTML = ringR(v/2); },
      guides:hGuides([222,278],50,450), what:'실제로는 오른쪽 원이', dirs:['작았어','컸어'],
      next:'e2b' },
    e3m:{ id:'e3', title:'실험 3. 내 눈 측정', fig:'fig. 3-m',
      q:'위 막대를<br>아래 막대와 같게 맞춰 봐.',
      REF:120, MIN:60, MAX:160, STEP:2, start:() => either([76,90],[146,158]),
      figure:v => pzFigure(v, 120),
      apply:(svg, v) => svg.querySelector('#barT').setAttribute('d', `M${PZ.cx-v/2} ${PZ.yT}H${PZ.cx+v/2}`),
      guides:vGuides([190,310],100,420), what:'실제로는 위 막대가', dirs:['짧았어','길었어'],
      next:'e3b' }
  },

  summary:{
    sum1:{ title:'1부에서 만난 착시', range:[1880,1920], nextPart:2, nextLabel:'2부로',
      items:[
        {id:'ml', name:'뮬러-라이어 착시', year:1889, yl:'1889', rule:'선 끝 모양이 길이를 바꿔', hist:'독일 학자 뮬러-라이어가 처음 발표했어.',
         th:`<g stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M30 34H70M30 34L20 24M30 34L20 44M70 34L80 24M70 34L80 44"/><path d="M30 68H70M30 68L40 58M30 68L40 78M70 68L60 58M70 68L60 78"/></g>`},
        {id:'eb', name:'에빙하우스 착시', year:1895, yl:'1890년대', rule:'주변이 크면 작아 보여', hist:'독일 심리학자 에빙하우스의 이름을 땄어.',
         th:`<g fill="${INK}"><circle cx="50" cy="50" r="9"/></g><g fill="${MID}">${[0,1,2,3,4,5].map(i => `<circle cx="${(50+29*Math.cos(i*Math.PI/3)).toFixed(1)}" cy="${(50+29*Math.sin(i*Math.PI/3)).toFixed(1)}" r="14"/>`).join('')}</g>`},
        {id:'pz', name:'폰조 착시', year:1911, yl:'1911', rule:'멀어 보이면 커 보여', hist:'이탈리아 심리학자 폰조가 발표했어.',
         th:`<g stroke="${INK}" stroke-width="3" fill="none"><path d="M40 6L14 96M60 6L86 96"/></g><g stroke="${INK}" stroke-width="6"><path d="M38 30H62M38 78H62"/></g>`}
      ]}
  }
});
})();
