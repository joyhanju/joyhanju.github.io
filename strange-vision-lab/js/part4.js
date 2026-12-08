/* =========================================================
   이상한 시각 연구소 — 본편 마무리
   확인 퀴즈 3문제 → 마지막 미션 「친구를 속여라」(크기 속임수) → 결과지 + 등급
   등급(최대 5점) = 확인 퀴즈 첫 번에 맞힌 수(0~3) + 미션 완성(1) + 친구를 한 명 이상 속임(1)
   ========================================================= */
(function(){
'use strict';
const { C, INK, S, wait, makeSlider, turnBtn, shellHTML, showCmp, showCard, answeredBand, busyBand,
  defaultReveal, hGuides, setCtx, go, esc, tagOf, el } = SVL;
const MID = '#8C8C8C';
const lerp = (a, b, k) => a + (b - a)*k;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* 원리 카드 8장 (본편과 같은 문구) */
const CARDS = {
  '01':{no:'01', t:'끝이 길이를 바꾼다', l:'선 끝 모양에 따라 길이가 달라 보여.', d:'▸ 디자인에서: 옷의 V넥'},
  '02':{no:'02', t:'크기는 비교다', l:'주변이 크면 작아 보이고, 작으면 커 보여.', d:'▸ 디자인에서: 주인공 둘레를 작게 두는 포스터'},
  '03':{no:'03', t:'멀면 커 보인다', l:'멀리 있어 보이면 더 크게 느껴.', d:'▸ 디자인에서: 그림과 사진의 원근법'},
  '04':{no:'04', t:'주변이 색을 바꾼다', l:'같은 밝기·색도 바탕에 따라 달라 보여.', d:'▸ 디자인에서: 배경 따라 달라 보이는 글자색'},
  '05':{no:'05', t:'지친 눈은 보색을 본다', l:'오래 본 색 뒤엔 보색이 남아.', d:'▸ 디자인에서: 보색 대비를 쓰는 포스터'},
  '06':{no:'06', t:'모양과 바탕은 바뀐다', l:'무엇을 모양으로 볼지는 뇌가 골라.', d:'▸ 디자인에서: 빈 공간을 쓰는 로고'},
  '07':{no:'07', t:'뇌는 묶고 채운다', l:'가까운 것은 묶고, 빈 곳은 채워 봐.', d:'▸ 디자인에서: 정보 묶기, 일부만 그린 로고'},
  '08':{no:'08', t:'부분은 맞고 전체는 틀린다', l:'눈은 부분마다 입체로 읽어.', d:'▸ 디자인에서: 에셔의 불가능한 건축'}
};

/* =========================================================
   확인 퀴즈 — 미술과 생활 속 장면 5개 중 3개를 무작위로
   ========================================================= */
const W = `<rect width="500" height="500" fill="#fff"/>`;
const QUIZ = [
  { id:'text', ans:'04', q:'같은 회색 글씨가<br>배경 따라 달라 보여.',
    svg:`<svg viewBox="0 0 500 500">${W}<rect width="250" height="500" fill="${INK}"/>
      <g font-family="var(--sans)" font-weight="900" font-size="84" fill="#8C8C8C" text-anchor="middle"><text x="125" y="280">안녕</text><text x="375" y="280">안녕</text></g></svg>` },
  { id:'logo', ans:'06', q:'로고의 빈 공간에<br>화살표가 숨어 있어.',
    svg:`<svg viewBox="0 0 500 500">${W}
      <path d="M90 150H410V350H90Z M150 225H290V185L370 250L290 315V275H150Z" fill="${INK}" fill-rule="evenodd"/>
      <text x="250" y="420" text-anchor="middle" font-family="var(--serif)" font-weight="900" font-size="34" fill="${INK}">앞으로 택배</text></svg>` },
  { id:'poster', ans:'02', q:'같은 크기 제목인데<br>주변을 비운 쪽이 커 보여.',
    svg:`<svg viewBox="0 0 500 500">${W}
      <rect x="30" y="70" width="200" height="300" fill="${C.iv}" stroke="${INK}" stroke-width="3"/>
      <g fill="#8C8C8C">${[[70,110],[190,110],[70,330],[190,330],[50,220],[210,220]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="34"/>`).join('')}</g>
      <rect x="270" y="70" width="200" height="300" fill="${C.iv}" stroke="${INK}" stroke-width="3"/>
      <g fill="#8C8C8C">${[[300,100],[440,100],[300,340],[440,340]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>
      <g font-family="var(--serif)" font-weight="900" font-size="46" fill="${C.or}" text-anchor="middle"><text x="130" y="236">전시</text><text x="370" y="236">전시</text></g>
      <text x="250" y="430" text-anchor="middle" font-family="var(--sans)" font-weight="700" font-size="22" fill="${INK}">두 제목은 같은 크기</text></svg>` },
  { id:'dots', ans:'07', q:'점만 찍었는데<br>원으로 보여.',
    svg:`<svg viewBox="0 0 500 500">${W}<circle cx="250" cy="250" r="160" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-dasharray="0.1 52"/></svg>` },
  { id:'rail', ans:'03', q:'같은 크기로 그린 사람인데<br>멀리 있는 쪽이 커 보여.',
    svg:(() => {
      const man = (x, y) => `<g transform="translate(${x} ${y})" fill="${C.or}"><circle cx="0" cy="-58" r="13"/><path d="M-15 -42H15L19 0H9L7 34H-7L-9 0H-19Z"/></g>`;
      return `<svg viewBox="0 0 500 500">${W}
        <g stroke="${INK}" stroke-width="5" stroke-linecap="round"><line x1="40" y1="490" x2="215" y2="10"/><line x1="460" y1="490" x2="285" y2="10"/></g>
        <g stroke="#8C8C8C" stroke-width="5">${[470,410,358,314,276,244,217,194,175].map(y => { const xl = 40 + (490-y)/480*175; return `<line x1="${xl-8}" y1="${y}" x2="${508-xl}" y2="${y}"/>`; }).join('')}</g>
        ${man(250, 170)}${man(250, 430)}</svg>`; })() }
];
function quizOrder(){
  if (!S.quiz) S.quiz = { order: shuffle(QUIZ.map(q => q.id)).slice(0, 3), res:{} };
  return S.quiz.order;
}
function quizScreen(idx){
  return () => {
    const item = QUIZ.find(q => q.id === quizOrder()[idx]);
    const E = { fig:`확인 퀴즈 ${idx+1}/3`, title:'어떤 원리일까?', q:item.q, help:'알맞은 원리 카드를 골라.', figure:() => item.svg };
    return { html: shellHTML('q' + (idx+1), E), mount(s){
      const band = s.querySelector('#band'), right = s.querySelector('#right'), help = s.querySelector('#help'), pc = s.querySelector('#pcard');
      const others = shuffle(Object.keys(CARDS).filter(k => k !== item.ans)).slice(0, 3);
      const opts = shuffle([item.ans, ...others]);
      let tries = 0, done = false;
      band.style.borderTopColor = '';
      band.innerHTML = `<div class="qgrid">${opts.map(k => `<button class="choice" data-k="${k}"><span class="box"></span>${CARDS[k].t}</button>`).join('')}</div>`;
      const finish = (ok, picked) => {
        done = true;
        S.quiz.res[item.id] = { first: ok && tries === 0 };
        help.style.display = 'none';
        showCmp(right, CARDS[picked].t, `No.${item.ans}<br>${CARDS[item.ans].t}`,
          ok ? (tries === 0 ? '정답! 원리를 제대로 알고 있네.' : '이번엔 맞혔어! 카드를 다시 읽은 덕이야.') : '아쉬워! 이 카드를 기억해 둬.', '내 답');
        SVL.bang(s, ok, { sub: ok ? '' : '이 카드를 기억해!' });
        pc.classList.remove('show');
        setTimeout(() => showCard(pc, CARDS[item.ans]), 250);
        const nextKey = idx < 2 ? 'q' + (idx+2) : 'm1';
        band.innerHTML = `<div class="row"><div class="spacer"></div>${turnBtn(idx < 2 ? '다음 문제' : '마지막 미션으로')}</div>`;
        band.querySelector('#nx').onclick = () => go(nextKey);
      };
      band.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        if (done) return;
        const k = b.dataset.k;
        b.querySelector('.box').classList.add('x');
        if (k === item.ans){ b.classList.add('okc'); setTimeout(() => finish(true, k), 300); return; }
        b.classList.add('dis');
        if (tries === 0){
          tries = 1;
          help.innerHTML = '<b style="color:var(--bk)">다시 읽어 봐.</b> 아래 카드가 힌트야.';
          SVL.bang(s, false, { sub:'카드를 다시 읽어 봐!', dock:false });
          const c = CARDS[item.ans];
          pc.innerHTML = `<div class="tab"><div class="a">부록<br>원리 카드</div><div class="b">No.?</div></div>
            <div class="body"><div class="t">? ? ?</div><div class="l">${c.l}</div><div class="d">${c.d}</div></div>`;
          requestAnimationFrame(() => pc.classList.add('show'));
        } else setTimeout(() => finish(false, k), 300);
      });
    }};
  };
}

/* =========================================================
   마지막 미션: 친구를 속여라 — 크기 속임수 제작기
   같은 두 원 둘레에 크고 작은 원을 놓아 크기가 다르게 보이게 만든다.
   몰래 장치: 한쪽을 실제로 10% 크게 만들 수도 있음 (친구가 "같아"만 찍지 못하게)
   ========================================================= */
const MX = { cy:250, xL:125, xR:375, r:30 };
function ringOf(cx, r, s){
  const rr = lerp(7, 38, s), n = Math.round(lerp(10, 6, s)), d = r + lerp(7, 12, s) + rr;
  return Array.from({length:n}, (_,i) => { const a = i/n*Math.PI*2 + (n % 2 ? -Math.PI/2 : 0);
    return `<circle cx="${(cx + d*Math.cos(a)).toFixed(1)}" cy="${(MX.cy + d*Math.sin(a)).toFixed(1)}" r="${rr.toFixed(1)}"/>`; }).join('');
}
const radii = m => [MX.r*(m.secret === -1 ? 1.1 : 1), MX.r*(m.secret === 1 ? 1.1 : 1)];
function missionSVG(m){
  const [rL, rR] = radii(m);
  return `<svg viewBox="0 0 500 500">
    <g id="ctx" fill="${MID}"><g id="ringL">${ringOf(MX.xL, rL, m.sL)}</g><g id="ringR">${ringOf(MX.xR, rR, m.sR)}</g></g>
    <circle id="cL" cx="${MX.xL}" cy="${MX.cy}" r="${rL}" fill="${INK}"/><circle id="cR" cx="${MX.xR}" cy="${MX.cy}" r="${rR}" fill="${INK}"/>
    <g id="guides" stroke="${C.or}" stroke-width="3" stroke-dasharray="10 8" fill="none"></g>
  </svg>`;
}
const SECRETS = [[0,'진짜로 같게'],[-1,'왼쪽을 몰래 크게'],[1,'오른쪽을 몰래 크게']];
const truthOf = m => m.secret;   // 0 같음, -1 왼쪽이 큼, 1 오른쪽이 큼
const realText = m => m.secret === 0 ? '두 원은<br>똑같은 크기야.' : `${m.secret < 0 ? '왼쪽' : '오른쪽'}이<br>진짜로 10% 커.`;

function m1Screen(){
  const m = S.mission && !S.mission.tries.length ? S.mission : { sL:.5, sR:.5, secret:0 };
  const E = { fig:'마지막 미션 · 착시 제작기', title:'크기 속임수', q:'똑같은 두 원이<br>다르게 보이게 만들어 봐.', help:'아래 막대로 둘레 원 크기를 바꿔 봐.', figure:() => missionSVG(m) };
  return { html: shellHTML('m1', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), help = s.querySelector('#help'), fig = s.querySelector('#fig svg');
    const draw = () => {
      const [rL, rR] = radii(m);
      fig.querySelector('#ringL').innerHTML = ringOf(MX.xL, rL, m.sL);
      fig.querySelector('#ringR').innerHTML = ringOf(MX.xR, rR, m.sR);
      fig.querySelector('#cL').setAttribute('r', rL); fig.querySelector('#cR').setAttribute('r', rR);
    };
    right.innerHTML = `<div style="margin-top:20px;border-top:2px solid var(--bk);padding-top:12px">
        <div style="font-size:18px;font-weight:700">몰래 장치 <span style="font-weight:500;color:var(--bk60)">— 친구가 "같아"만 찍지 못하게</span></div>
        <div style="display:flex;gap:8px;margin-top:10px">${SECRETS.map(([v,t]) => `<button class="segb ${m.secret === v ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>
        <div style="margin-top:26px"><button class="btn" id="made">다 만들었어 ▸</button></div>
      </div>`;
    right.querySelectorAll('.segb').forEach(b => b.onclick = () => {
      m.secret = +b.dataset.v; right.querySelectorAll('.segb').forEach(x => x.classList.toggle('on', x === b)); draw();
    });
    band.style.borderTopColor = '';
    band.innerHTML = ['L','R'].map(k => `<div class="row"><div style="width:120px;font-size:19px;font-weight:700;line-height:1.25">${k === 'L' ? '왼쪽' : '오른쪽'} 둘레<br><span style="font-size:14px;color:var(--bk60)">작게 ↔ 크게</span></div><div id="sl${k}"></div></div>`).join('');
    makeSlider(band.querySelector('#slL'), {min:0, max:1, value:m.sL, onInput:v => { m.sL = v; draw(); }});
    makeSlider(band.querySelector('#slR'), {min:0, max:1, value:m.sR, onInput:v => { m.sR = v; draw(); }});
    right.querySelector('#made').onclick = () => {
      if (Math.abs(m.sL - m.sR) < .45){
        help.innerHTML = '<b style="color:var(--or)">둘레 원 크기 차이를 더 크게 해 봐!</b><br>한쪽은 크게, 한쪽은 작게.';
        help.classList.remove('shake'); void help.offsetWidth; help.classList.add('shake');
        return;
      }
      S.mission = { sL:m.sL, sR:m.sR, secret:m.secret, made:true, tries:[] };
      go('m2');
    };
  }};
}

function m2Screen(){
  if (!S.mission) S.mission = { sL:0, sR:1, secret:0, made:true, tries:[] };   // 교사용 메뉴로 바로 온 경우
  const m = S.mission, n = m.tries.length + 1, truth = truthOf(m);
  const OPTS = ['왼쪽이 커 보여', '같아 보여', '오른쪽이 커 보여'];
  const E = { fig:`친구 도전 ${Math.min(n,3)}/3`, title:'친구를 속여라', q:'어느 가운데 원이<br>더 커 보여?',
    help:'<b style="color:var(--or)">태블릿을 친구에게 건네 줘!</b><br>친구야, 커 보이는 원을 눌러.', figure:() => missionSVG(m) };
  return { html: shellHTML('m2', E), mount(s){
    const band = s.querySelector('#band'), right = s.querySelector('#right'), help = s.querySelector('#help');
    const fig = s.querySelector('#fig svg'), pageR = s.querySelector('.pageR'), pc = s.querySelector('#pcard');
    const zones = [{v:-1,x:6,y:6,w:238,h:488},{v:1,x:256,y:6,w:238,h:488}];
    fig.insertAdjacentHTML('beforeend', `<g id="hit">${zones.map(z => `<rect class="z" data-v="${z.v}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`).join('')}
      <rect id="sel" fill="none" stroke="${C.or}" stroke-width="5" stroke-dasharray="14 9" rx="6" opacity="0"/></g>`);
    const sel = fig.querySelector('#sel');
    const eqb = el(`<button class="eqbtn" style="left:260px;top:514px" aria-label="같아 보여"><span class="eq"></span><span class="eqlb">같아 보여</span></button>`);
    pageR.appendChild(eqb);
    let on = true, answer = null;
    const ask = () => {
      on = true; sel.setAttribute('opacity', 0); eqb.classList.remove('sel', 'off');
      band.innerHTML = ''; band.style.borderTopColor = 'transparent';
    };
    const picked = v => {
      if (!on) return; on = false; answer = v;
      if (v === 0) eqb.classList.add('sel');
      else { const z = zones.find(z => z.v === v); [['x',z.x+4],['y',z.y+4],['width',z.w-8],['height',z.h-8]].forEach(([k,val]) => sel.setAttribute(k, val)); sel.setAttribute('opacity', 1); }
      setTimeout(() => { eqb.classList.add('off'); answeredBand(band, OPTS[v+1], ask, reveal); }, 320);
    };
    fig.querySelectorAll('rect.z').forEach(r => r.addEventListener('pointerdown', () => picked(+r.dataset.v)));
    eqb.onclick = () => picked(0);
    async function reveal(){
      busyBand(band);
      sel.setAttribute('opacity', 0);
      const rL = radii(m)[0];
      await defaultReveal(fig, hGuides([MX.cy - rL, MX.cy + rL], 40, 460));
      await wait(300);
      const fooled = answer !== truth;
      m.tries.push({ answer, fooled });
      const count = m.tries.filter(t => t.fooled).length;
      help.style.display = 'none';
      SVL.bang(s, fooled, { text: fooled ? '속았지롱!' : '들켰다!', sub: fooled ? '친구 속이기 성공' : '친구의 눈이 이겼어' });
      showCmp(right, OPTS[answer+1], realText(m), fooled ? '<b style="color:var(--or)">성공! 친구가 속았어.</b>' : '친구의 눈이 이겼어. 다른 친구에게 도전!', '친구 눈');
      pc.innerHTML = `<div class="tab"><div class="a">친구<br>속이기</div><div class="b" style="font-size:34px">${fooled ? '성공' : '실패'}</div></div>
        <div class="body"><div class="t">지금까지 ${count}명 속임</div><div class="l">${m.tries.length < 3 ? `${3 - m.tries.length}번 더 낼 수 있어.` : '세 번 다 냈어!'}</div></div>`;
      requestAnimationFrame(() => pc.classList.add('show'));
      band.innerHTML = `<div class="row">${m.tries.length < 3 ? `<button class="btn ghost" id="again">다른 친구에게 내기</button>` : ''}<div class="spacer"></div>${turnBtn('결과지 받기')}</div>
        <div class="row"><button class="link" id="ctxT" style="font-size:17px">둘레 원 다시 놓기</button></div>`;
      let ctxOn = false;
      band.querySelector('#ctxT').onclick = e => { ctxOn = !ctxOn; setCtx(fig, ctxOn); e.currentTarget.textContent = ctxOn ? '둘레 원 다시 치우기' : '둘레 원 다시 놓기'; };
      const again = band.querySelector('#again'); if (again) again.onclick = () => go('m2');
      band.querySelector('#nx').onclick = () => go('result');
    }
    ask();
  }};
}

/* =========================================================
   결과지 — 시각 검사 결과지 + 등급
   ========================================================= */
const MEAS = [['e1','1. 화살표 선'],['e2','2. 둘러싼 원'],['e3','3. 철길 위 두 막대'],['e4','4. 두 회색 사각형'],['e5','5. 두 회보라']];
const GRADES = [[5,'수석 연구원'],[4,'선임 연구원'],[2,'연구원'],[0,'견습 연구원']];
function resultScreen(){
  const same = MEAS.map(m => m[0]).filter(k => S.ans[k]);
  const fooled = same.filter(k => S.ans[k].a !== 0).length;
  const reals = MEAS.map(m => m[0] + 'b').filter(k => S.ans[k]);
  const noticed = reals.filter(k => S.ans[k].a === S.ans[k].truth).length;
  const measured = MEAS.filter(([k]) => S.meas[k]);
  const best = measured.length ? measured.reduce((a, b) => S.meas[b[0]].abs > S.meas[a[0]].abs ? b : a) : null;
  const quizPts = S.quiz ? Object.values(S.quiz.res).filter(r => r.first).length : 0;
  const quizDone = S.quiz ? Object.keys(S.quiz.res).length : 0;
  const mi = S.mission, made = mi && mi.made ? 1 : 0, friends = mi ? mi.tries.filter(t => t.fooled).length : 0;
  const score = quizPts + made + (friends > 0 ? 1 : 0);
  const grade = GRADES.find(g => score >= g[0])[1];
  const verdictLine = same.length === 0 ? '아직 검사한 실험이 없어.'
    : fooled === 0 ? '한 번도 안 속았네! 혹시 미리 알았어?' : `${same.length}번 중 ${fooled}번 속았어. 네 뇌는 정상!`;
  // 걸린 시간: 실험 시작을 누른 때부터 결과지를 처음 받은 때까지 (결과지를 다시 열어도 그대로)
  if (S.t0 && !S.tEnd) S.tEnd = Date.now();
  const mins = S.t0 ? Math.max(1, Math.round((S.tEnd - S.t0)/60000)) : null;
  const nm = S.name ? esc(S.name) : '';
  let dots = '';
  for (let y = 6; y < 800; y += 14) for (let x = 6 + ((y/14)%2)*7; x < 1280; x += 14){
    const r = Math.min(3.6, Math.max(0, (x + y*1.2 - 900) / 900)*4.2);
    if (r > .5) dots += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}"/>`;
  }
  /* 글자 4단계: 표제 46 · 제목 27 · 본문 19 · 캡션 15 / 강조는 오렌지 색 하나, 테두리는 임명 통지에만 */
  const row = ([k, n]) => { const m = S.meas[k];
    return `<tr><td>${n}</td><td class="num">${m ? m.abs + '%' : '—'}</td><td class="cap">${m ? tagOf(m.abs) : '측정 안 함'}</td></tr>`; };
  const stat = (label, val) => `<tr><td>${label}</td><td class="num" colspan="2">${val}</td></tr>`;
  const thumb = mi && mi.made ? missionSVG(mi).replace('<svg ', '<svg width="92" height="92" style="display:block;background:#fff;outline:1px solid var(--bk)" ') : '';
  const html = `<div class="screen" style="background:${C.iv}">
    <style>
      .rs{position:absolute;left:90px;top:44px;width:1100px;height:640px;background:${C.iv};outline:3px solid var(--bk);box-shadow:10px 10px 0 var(--bk)}
      .rs .cap{font-size:15px;font-weight:500;color:var(--bk60)}
      .rs .lab{font-size:15px;font-weight:700;color:var(--bk60);letter-spacing:.02em}
      .rs table{width:100%;border-collapse:collapse;font-size:19px;font-weight:700}
      .rs td{border-top:1px solid var(--bk);padding:7px 0;vertical-align:baseline}
      .rs tr:last-child td{border-bottom:1px solid var(--bk)}
      .rs td.num{font-family:var(--serif);font-weight:900;color:var(--or);text-align:right;padding-right:18px;font-variant-numeric:tabular-nums;white-space:nowrap}
      .rs td.cap{width:150px}
    </style>
    <svg viewBox="0 0 1280 800" width="1280" height="800" style="position:absolute;inset:0"><g fill="${C.or}">${dots}</g></svg>
    <div class="rs">
      <div style="height:64px;background:var(--or);color:var(--iv);display:flex;align-items:center;padding:0 40px">
        <span class="serif" style="font-size:27px;font-weight:900">시각 검사 결과지</span>
        <span style="margin-left:auto;font-size:15px;font-weight:700">월간 이상한 시각 · 12월호 부록</span>
      </div>
      <div style="display:flex;padding:24px 40px 0;gap:48px">
        <div style="width:452px">
          <div class="lab">실험 참가자</div>
          <div style="display:flex;align-items:baseline;gap:12px;margin-top:2px">
            <span class="serif" style="font-size:27px;font-weight:900">${nm || '이름 없는 참가자'}</span>
            ${S.grade ? `<span class="cap" style="font-size:19px">${esc(S.grade)}학년 ${esc(S.cls)}반 ${esc(S.num)}번</span>` : ''}
          </div>
          <div class="lab" style="margin-top:20px">판정</div>
          <div class="serif" style="font-size:46px;font-weight:900;line-height:1.15;letter-spacing:-.03em;margin:2px 0 16px">정상적으로 속음</div>
          <table><tbody>
            ${stat('같은 문제에서 속음', same.length ? `${fooled} / ${same.length}` : '—')}
            ${stat('진짜 차이 알아챔', reals.length ? `${noticed} / ${reals.length}` : '—')}
            ${stat('확인 퀴즈 한 번에 맞힘', quizDone ? `${quizPts} / 3` : '—')}
            ${stat('친구 속이기', mi && mi.made ? `${friends}명` : '—')}
          </tbody></table>
          <div class="lab" style="margin-top:20px">모은 원리 카드 <span style="color:var(--bk)">${S.cards.length} / 8</span></div>
          <div style="display:flex;gap:8px;margin-top:8px">${Array.from({length:8}, (_,i) => {
            const no = String(i+1).padStart(2,'0'), have = S.cards.includes(no);
            return `<div style="width:47px;height:56px;${have ? 'background:var(--or);color:var(--iv)' : 'box-shadow:inset 0 0 0 1px var(--bk30);color:var(--bk30)'};display:flex;align-items:center;justify-content:center;font-family:var(--serif);font-weight:900;font-size:15px">${no}</div>`; }).join('')}</div>
        </div>
        <div style="flex:1">
          <div class="lab">내 눈 측정 기록</div>
          <table style="margin-top:8px"><tbody>${MEAS.map(row).join('')}</tbody></table>
          <div class="cap" style="margin-top:8px">가장 많이 속은 실험 — <b style="color:var(--bk)">${best ? '실험 ' + best[1] : '없음'}</b></div>
          <div style="display:flex;align-items:center;gap:20px;margin-top:20px">
            ${thumb ? `<div>${thumb}<div class="cap" style="margin-top:4px">내가 만든 착시</div></div>` : ''}
            <div style="flex:1;border:2px solid var(--or);padding:10px 16px">
              <div class="lab" style="color:var(--or)">임명 통지 · ${score} / 5점</div>
              <div class="serif" style="font-size:27px;font-weight:900;line-height:1.2;margin-top:2px;white-space:nowrap"><span style="font-size:19px">오늘부터</span><br>${grade}!</div>
              <div class="cap" style="margin-top:4px">다음 호는 네가 만들 차례야.</div>
            </div>
            <svg class="stamp" viewBox="0 0 200 200" width="112" height="112" style="opacity:.9;flex:none">
              <defs><path id="ring" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>
              <circle cx="100" cy="100" r="92" fill="none" stroke="${C.or}" stroke-width="6"/>
              <circle cx="100" cy="100" r="60" fill="none" stroke="${C.or}" stroke-width="3"/>
              <text font-family="var(--sans)" font-weight="900" font-size="17" fill="${C.or}" letter-spacing="3"><textPath href="#ring">이상한 시각 연구소 · 검사 완료 · 2026 ·</textPath></text>
              <text x="100" y="98" text-anchor="middle" font-family="var(--serif)" font-weight="900" font-size="40" fill="${C.or}">정상</text>
              <text x="100" y="124" text-anchor="middle" font-family="var(--sans)" font-weight="900" font-size="16" fill="${C.or}">완료</text>
            </svg>
          </div>
        </div>
      </div>
      <div style="position:absolute;left:40px;right:40px;bottom:20px;display:flex;align-items:flex-end;border-top:1px solid var(--bk);padding-top:10px">
        <div style="font-size:19px;color:var(--bk60)"><b style="color:var(--bk)">편집자 주</b> — ${nm || '참가자'}의 뇌가 또 속았습니다. 정상입니다.</div>
        <div style="margin-left:auto;text-align:right">
          <div class="cap">담당 연구원</div>
          <svg width="150" height="34" viewBox="0 0 170 44"><path d="M6 30 C20 6 30 40 44 22 S66 8 72 28 S96 36 104 16 S128 30 140 22 L162 18" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>
        </div>
      </div>
    </div>
    <div style="position:absolute;left:90px;top:706px;width:1100px;height:64px;background:var(--iv);outline:3px solid var(--bk);display:flex;align-items:center;padding:0 12px 0 40px;gap:28px">
      <div style="font-size:19px">선생님께 보여 줘. <span style="color:var(--bk60)">저장되지 않아.</span></div>
      ${mins ? `<div style="font-size:19px">걸린 시간 <span class="serif" style="color:var(--or);font-weight:900">${mins}분</span></div>` : ''}
      <button class="btn ghost" id="again" style="margin-left:auto;height:46px;font-size:19px">처음부터 다시</button>
    </div>
  </div>`;
  return { html, mount(s){
    s.querySelector('#again').onclick = () => { SVL.resetAll(); go('cover'); };
    /* GoatCounter "완료" 이벤트: 결과지에 처음 왔을 때 기기(탭)당 한 번. 이름·점수는 넣지 않음 */
    (function(){var k='gc-done:'+location.pathname;try{if(sessionStorage.getItem(k))return;}catch(e){}
    var n=0,iv=setInterval(function(){var g=window.goatcounter;if(g&&g.count){clearInterval(iv);g.count({path:'완료/'+document.title,title:document.title,event:true});try{sessionStorage.setItem(k,'1');}catch(e){}}else if(++n>60)clearInterval(iv);},250);})();
  }};
}

SVL.registerPart(4, {
  label:'확인 퀴즈',
  labels:{ m1:'마지막 미션', m2:'마지막 미션' },
  pageStart:50,
  images:[],
  steps:['q1','q2','q3','m1','m2'],
  jumpNames:{q1:'확인 퀴즈 1',q2:'확인 퀴즈 2',q3:'확인 퀴즈 3',m1:'친구 속이기 만들기',m2:'친구에게 내기',result:'결과지'},
  screens:{ q1:quizScreen(0), q2:quizScreen(1), q3:quizScreen(2), m1:m1Screen, m2:m2Screen, result:resultScreen }
});
})();
