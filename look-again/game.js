'use strict';
const WORKS = {
 ssireum:{a:'김홍도',t:'씨름',y:'18세기 후반',m:'국립중앙박물관',f:[.55,.5],q:'구경꾼 가운데 누가 곧 넘어질지 먼저 눈치챈 사람은 누구일까요?'},
 seodang:{a:'김홍도',t:'서당',y:'18세기 후반',m:'국립중앙박물관',f:[.38,.53],q:'한 아이는 울고 다른 아이들은 웃고 있어요. 방금 무슨 일이 있었을까요?'},
 bruegel:{a:'피터르 브뤼헐',t:'아이들의 놀이',s:'아이들 놀이',y:'1560',m:'빈 미술사박물관',f:[.66,.83],q:'지금도 하는 놀이를 세 가지 찾아 손으로 짚어 보세요.'},
 pearl:{a:'요하네스 페르메이르',t:'진주 귀걸이를 한 소녀',y:'1665년경',m:'마우리츠하위스',f:[.57,.55],q:'배경이 어두워서 무엇이 더 잘 보이나요?'},
 wave:{a:'가쓰시카 호쿠사이',t:'가나가와 해변의 높은 파도 아래',y:'1831년경',m:'메트로폴리탄 미술관',f:[.57,.68],q:'후지산을 파도보다 훨씬 작게 그려서 어떤 느낌이 생겼나요?'},
 gypsy:{a:'앙리 루소',t:'잠자는 집시',y:'1897',m:'뉴욕 현대미술관',f:[.68,.52],q:'다음 순간 사자는 어떻게 할까요? 그림의 어떤 점 때문에 그렇게 생각했나요?'},
 scream:{a:'에드바르 뭉크',t:'절규',y:'1893',m:'노르웨이 국립미술관',f:[.53,.57],q:'하늘과 땅의 선은 어떤 감정을 만드나요?'},
 starry:{a:'빈센트 반 고흐',t:'별이 빛나는 밤',y:'1889',m:'뉴욕 현대미술관',f:[.58,.74],q:'붓자국이 움직이는 방향을 손으로 따라가 보세요. 어디로 모이나요?'},
 kiss:{a:'구스타프 클림트',t:'키스',y:'1907~1908',m:'벨베데레',f:[.48,.3],q:'두 사람 옷의 무늬는 어떻게 다른가요?'},
 bedroom:{a:'빈센트 반 고흐',t:'아를의 침실',y:'1889',m:'오르세 미술관',f:[.24,.34],q:'바닥과 가구가 기울어 보이는 곳을 찾아보세요. 방이 어떻게 느껴지나요?'},
 seurat:{a:'조르주 쇠라',t:'그랑드 자트 섬의 일요일 오후',s:'그랑드 자트',y:'1884~1886',m:'시카고 미술관',f:[.5,.5],q:'가까이에서 본 점과 멀리서 본 색은 어떻게 다른가요?'},
 arnolfini:{a:'얀 반 에이크',t:'아르놀피니 부부의 초상',s:'아르놀피니',y:'1434',m:'런던 내셔널 갤러리',f:[.5,.3],q:'벽에 걸린 거울 속에는 누가 보이나요?'},
 inwang:{a:'정선',t:'인왕제색도',y:'1751',m:'국립중앙박물관',f:[.77,.8],q:'비가 막 갠 뒤라는 것을 그림의 어디에서 알 수 있나요?'},
 mona:{a:'레오나르도 다 빈치',t:'모나리자',y:'1503~1519년경',m:'루브르 박물관',f:[.42,.82],q:'입만 볼 때와 눈만 볼 때, 표정이 어떻게 다르게 느껴지나요?'}
};
const MEMORY = ['ssireum','seodang','bruegel','pearl','wave','gypsy','scream','starry','kiss','bedroom'];
/* the harder memory game: add a key here (its picture is img/<key>.jpg, its label goes in W) */
const MEMORY_HARD = [...MEMORY, 'seurat', 'arnolfini', 'inwang', 'mona'];
const works = () => cfg.hard ? MEMORY_HARD : MEMORY;
const chances = () => Math.round(works().length * 1.5), minutes = () => Math.round(works().length * 1.5);
const src = k => `img/${k}.webp`, small = k => `img/s/${k}.webp`, kept = {};
const fetchAhead = u => { if (!kept[u]) { kept[u] = new Image(); kept[u].src = u; } };
const cap = k => `${W[k].a}, ${X.title(W[k].t)}, ${W[k].y}, ${W[k].m}`;
const label = k => `<div class="label"><b>${X.title(W[k].t)}</b>${W[k].a}, ${W[k].y}<br>${W[k].m}</div>`;
/* ---------- words on screen, in two languages ---------- */
const WORKS_EN = {
 ssireum:{a:'Kim Hongdo',t:'Ssireum (Korean Wrestling)',sh:'Ssireum',y:'late 18th century',m:'National Museum of Korea',q:'Which person in the crowd was the first to notice who is about to fall?'},
 seodang:{a:'Kim Hongdo',t:'Seodang (Village School)',sh:'Seodang',y:'late 18th century',m:'National Museum of Korea',q:'One child is crying while the others laugh. What has just happened?'},
 bruegel:{a:'Pieter Bruegel the Elder',t:'Children’s Games',sa:'Pieter Bruegel',m:'Kunsthistorisches Museum, Vienna',q:'Find three games that children still play today and point to them.'},
 pearl:{a:'Johannes Vermeer',t:'Girl with a Pearl Earring',y:'c. 1665',m:'Mauritshuis, The Hague',q:'What stands out more because the background is dark?'},
 wave:{a:'Katsushika Hokusai',t:'Under the Wave off Kanagawa',y:'c. 1831',m:'The Metropolitan Museum of Art',q:'Mount Fuji is much smaller than the wave. What feeling does that give you?'},
 gypsy:{a:'Henri Rousseau',t:'The Sleeping Gypsy',m:'Museum of Modern Art, New York',q:'What will the lion do next? What in the picture makes you think so?'},
 scream:{a:'Edvard Munch',t:'The Scream',m:'National Museum, Oslo',q:'What emotion do the lines of the sky and the land create?'},
 starry:{a:'Vincent van Gogh',t:'The Starry Night',m:'Museum of Modern Art, New York',q:'Follow the brushstrokes with your finger. Where do they lead?'},
 kiss:{a:'Gustav Klimt',t:'The Kiss',m:'Belvedere, Vienna',q:'How are the patterns on the two robes different?'},
 bedroom:{a:'Vincent van Gogh',t:'Bedroom in Arles',m:'Musée d’Orsay, Paris',q:'Find where the floor and the furniture seem to tilt. How does the room feel?'},
 seurat:{a:'Georges Seurat',t:'A Sunday on La Grande Jatte',sh:'La Grande Jatte',m:'Art Institute of Chicago',q:'How do the dots up close differ from the colors you see from far away?'},
 arnolfini:{a:'Jan van Eyck',t:'The Arnolfini Portrait',sh:'Arnolfini Portrait',m:'National Gallery, London',q:'Who can you see in the mirror on the wall?'},
 inwang:{a:'Jeong Seon',t:'Clearing after Rain on Mount Inwang',m:'National Museum of Korea',q:'What in the painting tells you that the rain has just stopped?'},
 mona:{a:'Leonardo da Vinci',t:'Mona Lisa',y:'c. 1503–1519',m:'Musée du Louvre, Paris',q:'Look only at her mouth, then only at her eyes. How does her expression change?'}
};
const s1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const TEXT = {
 ko:{
  cover:'미술관 벽에 걸린 명화 다섯 점. 별, 물결, 양산과 씨름꾼이 액자 밖으로 나온다', start:'시작하기', sub:['틀린그림 찾기 및 메모리 게임','Spot the Difference & Memory Game'],
  title:t => `〈${t}〉`, rooms:{memory:'메모리 게임', spot:'틀린그림 찾기'}, level:['난이도 하','난이도 중'], kinds:['같은 그림 짝 맞추기','확대 조각 짝 맞추기'],
  info:['작품마다 8곳, 힌트 있음','최대 12곳, 힌트 없음'], infoTeam:['힌트 있음','힌트 없음'], infoMemory:n => `그림 ${n}점, 게임 2가지`,
  mode:'진행 방식', modes:{solo:'개인', coop:'학급 협동', team:'모둠 대항'}, teams:'모둠 수', teamN:n => `${n}모둠`, credit:'작품 출처', full:'전체 화면', home:'처음으로', hidden:'숨은그림',
  credits:'모두 저작권 보호기간이 끝난 작품입니다. 틀린그림의 오른쪽 그림은 원작을 고친 수업용 변형 이미지이며, 〈서당〉, 〈그랑드 자트 섬의 일요일 오후〉, 〈아르놀피니 부부의 초상〉, 〈아를의 침실〉, 〈아이들의 놀이〉는 구글 나노바나나 3으로 고쳤습니다. 표지는 원작을 바탕으로 AI로 만들고 다시 편집한 그림입니다. 서체: 고운바탕, 프리텐다드, 나눔명조, EB Garamond (모두 SIL OFL)<br>© 명지중학교 미술과 · CC BY-NC 4.0 · joyhanju.github.io',
  rules:{memory:['액자 두 개를 눌러 같은 작품의 짝을 찾아요.','짝을 찾으면 작품 이야기를 나눠요.'],
   spot:['위에서 그림 제목을 누르면 그 작품부터 시작해요.','원작을 먼저 잘 봐 두세요. 확대는 4초만 볼 수 있고, 답은 원래 크기에서 눌러요.','두 그림에서 다른 곳을 눌러요. 오른쪽 그림은 원작과 조금씩 달라요.','마지막에는 〈아이들의 놀이〉 원작에서 보기의 놀이를 찾아 눌러요.']},
  goal:{memory:{coop:(c, n) => `실수 기회 ${c}번 안에 ${n}쌍을 모두 찾으면 이겨요.`, solo:(c, n) => `실수 기회 ${c}번 안에 혼자서 ${n}쌍을 모두 찾아요.`, team:() => '짝을 찾으면 1점과 한 번 더! 질문에 답하면 1점을 더 받아요. 모르면 PASS를 눌러 넘어가요.'},
   spot:{coop:n => `작품마다 찾을 것이 많게는 ${n}개예요. 틀릴 기회는 5번, 모두 함께 찾아요.`, solo:n => `작품마다 찾을 것이 많게는 ${n}개예요. 틀릴 기회는 5번, 혼자서 찾아요.`, team:n => `작품마다 찾을 것이 많게는 ${n}개예요. 모둠이 번갈아 한 번씩 누르고, 맞히면 1점이에요. 모르면 PASS를 눌러 넘어가요.`}},
  modeName:{solo:() => '개인 도전', coop:() => '학급 협동', team:n => `${n}모둠 대항`}, note:['힌트와 10초 미리 보기','힌트 없이 5초 미리 보기'], noteMemory:(n, m) => `그림 ${n}점, ${m}분`, first:'첫 작품부터 시작',
  lastMin:'마감 1분', timeUp:s => `시간 끝. 눌러서 ${s ? '정답 보기' : '정리하기'}`, pause:'멈춤', resume:'다시', finish:'마치기',
  pass:'PASS 넘어가기', turn:n => `${n}모둠 차례`, group:n => `${n}모둠`, points:n => `${n}점`, challenge:{solo:'개인 도전', coop:'함께 도전'},
  win:a => `${a.join(', ')}모둠, 오늘의 승자`, draw:'다음 시간에 승부를 가려요', all:'모두 찾았어요', notAll:'오늘은 여기까지, 다음에 다시', pairs:(n, f) => `${n}쌍 가운데 ${f}쌍을 찾았어요`, spots:(n, f) => `찾아야 할 ${n}개 가운데 ${f}개를 찾았어요`, spent:(m, s) => `, 걸린 시간 ${m}분 ${s}초`,
  again:'다시 보고 싶은 작품을 고르고 이유를 말해 보세요', close:'닫기', found:'찾은 짝', left:'남은 기회', times:n => `${n}번`, card:n => `${n}번 액자`, answered:n => `${n}모둠이 질문에 답했어요 (1점 더)`, skip:'점수 없이 계속', more:{h:'기회를 모두 썼어요', p:(f, n) => `${n}쌍 가운데 ${f}쌍을 찾았어요. 기회를 더 줄까요?`, yes:n => `네, ${n}번 더`, th:'시간이 끝났어요', tp:(f, n, m) => `${n}쌍 가운데 ${f}쌍을 찾았어요. ${m}분 더 할까요?`, tyes:m => `네, ${m}분 더`, no:'아니요, 여기서 마치기', sum:n => `, 추가 기회 ${n}번`}, go:'이야기 끝, 계속하기',
  look:n => `확대 보기 ${n}초`, out:'축소', in:'확대', story:'작품 이야기', seeResult:'결과 보기', nextWork:'다음 작품', tags:['원작','틀린그림 찾기 그림'], foundSpots:'찾은 곳', misses:'틀릴 기회', flip:'원작과 바꿔 보기', hint:'힌트', give:'정답 보기', remember:'원작을 눈에 담아요', now:'바로 찾기', foundN:'찾은 것'
 },
 en:{
  cover:'Five masterpieces on a museum wall. Stars, waves, a parasol and wrestlers come out of their frames', start:'Start', sub:['Spot the Difference & Memory Game','틀린그림 찾기 및 메모리 게임'],
  title:t => `<i>${t}</i>`, rooms:{memory:'Memory Game', spot:'Spot the Difference'}, level:['Easy','Medium'], kinds:['Match the same picture','Match the close-up'],
  info:['8 spots per work, with hints','Up to 12 spots, no hints'], infoTeam:['With hints','No hints'], infoMemory:n => `${n} works, 2 games`,
  mode:'Play as', modes:{solo:'Solo', coop:'Whole class', team:'Groups'}, teams:'Groups', teamN:n => `${n} groups`, credit:'Credits', full:'Full screen', home:'Home', hidden:'(hidden)',
  credits:'All of these works are out of copyright. The right-hand pictures are versions altered for class. <i>Seodang</i>, <i>A Sunday on La Grande Jatte</i>, <i>The Arnolfini Portrait</i>, <i>Bedroom in Arles</i> and <i>Children’s Games</i> were altered with Google Nano Banana 3. The cover was made with AI from the original works and then edited. Fonts: Gowun Batang, Pretendard, Nanum Myeongjo, EB Garamond (all SIL OFL)<br>© Art Department, Myongji Middle School · CC BY-NC 4.0 · joyhanju.github.io',
  rules:{memory:['Tap two frames to find a matching pair.','When you find a pair, talk about the work.'],
   spot:['Tap a title above to start from that work.','Study the original first. Zoom lasts only 4 seconds, and you answer at normal size.','Tap what is different. The picture on the right has small changes.','At the end, find the games hidden in the original <i>Children’s Games</i>.']},
  goal:{memory:{coop:(c, n) => `Find all ${n} pairs with no more than ${c} misses to win.`, solo:(c, n) => `Find all ${n} pairs by yourself with no more than ${c} misses.`, team:() => 'A pair earns 1 point and another turn. Answer the question for 1 more point. Not sure? Tap Pass.'},
   spot:{coop:n => `Up to ${n} things to find in each work. You can miss 5 times. Work together.`, solo:n => `Up to ${n} things to find in each work. You can miss 5 times.`, team:n => `Up to ${n} things to find in each work. Groups take turns, one tap each. A hit is 1 point. Not sure? Tap Pass.`}},
  modeName:{solo:() => 'Solo', coop:() => 'Whole class', team:n => `${n} groups`}, note:['hints and a 10-second preview','no hints and a 5-second preview'], noteMemory:(n, m) => `${n} works, ${m} minutes`, first:'Start from the first work',
  lastMin:'1 minute left', timeUp:s => `Time’s up. Tap to ${s ? 'see the answers' : 'see the results'}`, pause:'Pause', resume:'Resume', finish:'Finish',
  pass:'Pass', turn:n => `Group ${n}’s turn`, group:n => `Group ${n}`, points:n => s1(n, 'pt'), challenge:{solo:'Solo', coop:'All together'},
  win:a => a.length > 1 ? `Groups ${a.join(', ')} win` : `Group ${a[0]} wins`, draw:'No winner yet. Try again next time', all:'You found them all', notAll:'That’s all for today. Try again next time', pairs:(n, f) => `You found ${f} of ${n} pairs`, spots:(n, f) => `You found ${f} of ${n}`, spent:(m, s) => `, time ${m} min ${s} s`,
  again:'Choose a work you want to see again and say why', close:'Close', found:'Pairs found', left:'Misses left', times:n => `${n}`, card:n => `Frame ${n}`, answered:n => `Group ${n} answered (+1 point)`, skip:'Continue without points', more:{h:'No misses left', p:(f, n) => `You found ${f} of ${n} pairs. Need more chances?`, yes:n => `Yes, ${n} more`, th:'Time’s up', tp:(f, n, m) => `You found ${f} of ${n} pairs. Play ${m} more minutes?`, tyes:m => `Yes, ${m} more minutes`, no:'No, finish here', sum:n => `, ${n} extra chances`}, go:'Continue',
  look:n => `Zoom ${n}`, out:'Zoom out', in:'Zoom in', story:'About this work', seeResult:'See the results', nextWork:'Next work', tags:['Original','Spot the difference'], foundSpots:'Found', misses:'Misses left', flip:'Swap with original', hint:'Hint', give:'Show answers', remember:'Remember the original', now:'Start now', foundN:'Found'
 }
};
const GAMES_EN = ['Rolling hoops','Walking on stilts','Headstand','Climbing a tree','Mask play','Hobby horse','Knucklebones','Spinning tops','Riding a barrel','Bladder balloon','Climbing on backs','Riding the fence','Hand chair ride','Building with bricks','Playing in water'];
let W = WORKS, X = TEXT.ko;
const mode = () => cfg.mode;
function setLang(g){
 cfg.lang = g === 'en' ? 'en' : 'ko'; X = TEXT[cfg.lang]; document.documentElement.lang = cfg.lang;
 W = Object.fromEntries(Object.keys(WORKS).map(k => [k, cfg.lang === 'en' ? {...WORKS[k], y:WORKS[k].y.replace('~', '–'), ...WORKS_EN[k]} : WORKS[k]]));
 try { localStorage.setItem('lookagain_lang', cfg.lang); } catch (e) {}
}
const langs = style => `<div class="abs langs" style="${style}">${[['ko','한국어'],['en','English']].map(([v, t]) => `<button data-lang="${v}" lang="${v}" class="${cfg.lang === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const bindLangs = again => stage.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); again(); });
const ORDER = ['seodang','ssireum','bedroom','arnolfini','seurat','bruegel','bruegel'];   // easiest first
const isFind = i => i === ORDER.length - 1;
const spotCount = () => cfg.mode === 'team' ? cfg.teams * 2 : cfg.hard ? 12 : 8;
const pool = k => k === 'find' ? window.FIND_DATA.d : DIFF[k].lv ? DIFF[k].lv[cfg.hard] : DIFF[k].d;
const countOf = k => { const n = Math.min(spotCount(), pool(k).length); return cfg.mode === 'team' ? n - n % cfg.teams : n; };
let cfg = {mode:'coop',teams:4,hard:0,from:0,zoom:0,lang:'ko'}, DIFF, G = null, tick = 0, timers = [];
const stage = document.getElementById('stage');
const $ = s => stage.querySelector(s);
const el = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const later = (f, ms) => timers.push(setTimeout(f, ms));
const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearInterval(tick); };
const store = { get(){ try { return JSON.parse(localStorage.getItem('lookagain_rooms') || '[]'); } catch (e) { return []; } }, add(r){ try { localStorage.setItem('lookagain_rooms', JSON.stringify([...new Set([...this.get(), r])])); } catch (e) {} } };
const team = () => cfg.mode === 'team';
const solo = () => cfg.mode === 'solo';
const modeName = () => X.modeName[mode()](cfg.teams);
const spent = () => X.spent(Math.floor(G.used / 60), G.used % 60);

function fit(){ const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit();

/* ---------- cover ---------- */
function cover(){
 clearAll(); G = null;
 stage.innerHTML = `<img class="cover" src="img/cover.webp?v=2" alt="${X.cover}">
 <h1 class="abs" style="left:84px;top:612px;width:744px;height:190px;font-size:0">Look Again</h1>
 <div class="abs kinds" style="left:92px;top:808px"><div style="display:flex;align-items:center;gap:32px"><p>${X.sub[0]}</p>${langs('position:static')}</div><span>${X.sub[1]}</span></div>
 <button class="abs plaque" id="open" style="left:75px;top:398px" aria-label="${X.start}"><img src="img/start-${cfg.lang}.webp" alt="" width="304"></button>`;
 $('#open').onclick = home; bindLangs(cover); alive();
}
/* ---------- the cover comes alive: paint flows, drops leap, wrestlers sway ---------- */
const still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
const art = n => { const u = `img/a/${n}.webp`; return window.PIECES && PIECES[u] || u; };
const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
/* a picture moved by its flow map (left half: direction, right half: how far along the stroke, how much it waves, where to draw) */
function ripple(name, box, flow, wave, speed){
 Promise.all([load(art(name)), load(art(name + '-f'))]).then(([pic, map]) => {
  const top = $('.living'); if (!top) return;
  const [x, y, w, h] = box, c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'abs'; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const g = c.getContext('webgl', {premultipliedAlpha:true, antialias:false}); if (!g) return;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }, p = g.createProgram();
  sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}');
  sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D P,M;uniform float t;uniform vec2 s,k;
void main(){vec2 f=(texture2D(M,vec2(min(v.x*.5,.4975),v.y)).rg-.502)*2.;vec3 b=texture2D(M,vec2(max(v.x*.5+.5,.5025),v.y)).rgb;
float far=b.r*600.;vec2 px=v*s;
vec2 q=k.y*b.g*vec2(sin(far*.028-t*1.9+px.y*.006),sin(far*.024-t*1.5+px.x*.008+1.3));
float a=fract(t*.2),c=fract(t*.2+.5);
vec4 A=texture2D(P,v+(q-f*k.x*(a-.5))/s),B=texture2D(P,v+(q-f*k.x*(c-.5))/s);
float o=smoothstep(0.,.6,b.b);gl_FragColor=vec4(mix(A,B,abs(a-.5)*2.).rgb*o,o);}`);
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  [pic, map].forEach((im, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
   [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b)); });
  const U = n => g.getUniformLocation(p, n); g.uniform1i(U('P'), 0); g.uniform1i(U('M'), 1); g.uniform2f(U('s'), w, h);
  top.appendChild(c);
  let begun = 0, last = 0, n = 0, slow = 0;
  const draw = now => {
   if (!c.isConnected) { const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return; }
   requestAnimationFrame(draw); if (now - last < 30) return;
   if (last && now - last > 120 && now - last < 1000 && ++slow > 20) { c.remove(); return; }   // a board too slow for this keeps the still picture
   last = now; begun = begun || now; const t = (now - begun) / 1000, ease = Math.min(1, t / 1.5);
   g.uniform2f(U('k'), flow * ease, wave * ease); g.uniform1f(U('t'), t * speed); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(draw);
 }).catch(() => {});
}
const DROPS = [[1624,140,-1],[1600,185,-1],[1640,250,-1],[1612,300,-1],[1868,330,1],[1885,390,1],[1850,430,1]];
function splash(top){
 for (let i = 0; i < 11; i++) {
  const [x, y, side] = DROPS[i % DROPS.length], b = document.createElement('i'), z = .45 + Math.random() * .55, vx = side * (40 + Math.random() * 85), up = 60 + Math.random() * 95, fall = 190 + Math.random() * 90, turn = side * (60 + Math.random() * 160);
  b.style.cssText = `left:${x - 24}px;top:${y - 24}px;background:url(${art('drops')}) ${-48 * (Math.random() * 7 | 0)}px 0`; top.appendChild(b);
  const f = []; for (let j = 0; j <= 12; j++) { const u = j / 12; f.push({transform:`translate(${vx * u}px,${-4 * up * u * (1 - u * .72) + fall * u * u * .9}px) rotate(${turn * u}deg) scale(${z * Math.min(1, u * 6 + .2)})`, opacity:u < .72 ? Math.min(1, u * 9) : (1 - u) / .28}); }
  b.animate(f, {duration:1150 + Math.random() * 500, delay:Math.random() * 380, fill:'both'}).onfinish = () => b.remove();
 }
}
function sway(men){
 const at = (x, y, a) => `translate(${x}px,${y}px) rotate(${a}deg) translate(${-x}px,${-y}px)`, L = a => at(131, 312, -a), R = a => at(286, 346, a), f = [{transform:L(0), offset:0}], S = [2.6, 2.4, 2, 1.2];
 S.forEach((a, i) => { const q = .25 * i; f.push({transform:L(a), offset:q + .0625, easing:'ease-in'}, {transform:L(0), offset:q + .125}, {transform:R(0), offset:q + .125, easing:'ease-out'}, {transform:R(a), offset:q + .1875, easing:'ease-in'}, {transform:R(0), offset:q + .25}); if (i < 3) f.push({transform:L(0), offset:q + .25, easing:'ease-out'}); });
 f[0].easing = 'ease-out'; men.animate(f, {duration:3400});
}
/* the two o's of Look are eyes: a gold bead for the pupil, a metal lid. They glance at whatever moves */
function eyes(top){
 const E = [[215.5, 692.1], [302.5, 692.3]].map(([x, y]) => { const e = el('<div class="eye"><img alt=""><b></b></div>'); e.style.left = x - 22.5 + 'px'; e.style.top = y - 26 + 'px'; e.firstChild.src = art('bead'); top.appendChild(e); return e; });
 const pupils = E.map(e => e.querySelector('img')), lids = E.map(e => e.querySelector('b')), at = ([x, y]) => `translate(${x}px,${y}px)`; let now = [0, 0];
 const move = (f, o) => pupils.forEach(p => p.animate(f, {fill:'forwards', ...o}));
 return {
  look(x, y, ms = 420){ move([{transform:at(now)}, {transform:at([x, y])}], {duration:ms, easing:'cubic-bezier(.3,0,.2,1)'}); now = [x, y]; },
  roll(){ const f = [{transform:at(now)}]; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI * 2; f.push({transform:at([Math.cos(a) * 8, Math.sin(a) * 11]), offset:.12 + .76 * i / 20}); } f.push({transform:at([0, 0])}); move(f, {duration:2100, easing:'ease-in-out'}); now = [0, 0]; },
  blink(n = 1){ lids.forEach(l => l.animate([{transform:'translateY(-62px)', easing:'ease-in'}, {transform:'translateY(0)', offset:.36}, {transform:'translateY(0)', offset:.5, easing:'ease-out'}, {transform:'translateY(-62px)'}], {duration:340, iterations:n})); }
 };
}
function alive(){
 if (still || !document.body.animate) return;
 const top = el('<div class="living" aria-hidden="true"></div>'); stage.querySelector('.cover').after(top);
 ripple('star', [300, 0, 648, 648], 13, 5, 1); ripple('wave', [1518, 90, 402, 408], 0, 5, 1.7);
 Promise.all([load(art('paper')), load(art('men')), load(art('drops')), load(art('bead'))]).then(([paper, men]) => {
  if (!top.isConnected) return;
  [paper, men].forEach(i => { i.alt = ''; i.className = 'abs'; i.style.cssText = 'left:900px;top:480px;width:456px;height:396px'; top.appendChild(i); });
  const eye = eyes(top), go = f => { if (!document.hidden) f(); };
  const turn = i => {
   if (!top.isConnected) return;
   if (i % 2) { go(() => { eye.look(8, 2); sway(men); }); later(() => go(() => eye.blink()), 3500); later(() => go(() => eye.look(-2, -10)), 3700); later(() => go(() => { eye.blink(); eye.look(0, 0); }), 4900); }
   else { go(() => { eye.look(7, -7); splash(top); }); later(() => go(() => eye.blink(2)), 1700); later(() => go(() => eye.roll()), 2500); }
   later(() => turn(i + 1), i % 2 ? 5600 : 5000);
  };
  later(() => go(() => eye.blink()), 700);
  later(() => turn(0), 1500);
 }).catch(() => {});
}
/* ---------- home ---------- */
function home(){
 clearAll(); G = null; cfg.from = 0;
 const seg = (name, key, opts, off) => `<div class="seg"><span>${name}</span>${opts.map(([v, t]) => `<button data-k="${key}" data-v="${v}" class="${String(cfg[key]) === String(v) ? 'on' : ''}" ${off ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
 const INFO = {spot:team() ? X.infoTeam : X.info, memory:[MEMORY, MEMORY_HARD].map(m => X.infoMemory(m.length))};
 stage.innerHTML = `
 <div class="abs" style="left:120px;top:92px"><h1>Look Again</h1><div class="kinds"><p>${X.sub[0]}</p><span>${X.sub[1]}</span></div></div>
 <nav class="abs start">${['spot','memory'].map(k => [0, 1].map(h => `<button data-room="${k}" data-hard="${h}"><strong>${X.rooms[k]}</strong><b>${X.level[h]}</b><small>${INFO[k][h]}</small></button>`).join('')).join('')}</nav>
 <div class="abs" style="left:120px;top:800px;width:960px">
  ${seg(X.mode,'mode',Object.entries(X.modes))}
  ${seg(X.teams,'teams',[4, 5, 6].map(n => [n, X.teamN(n)]), !team())}
 </div>
 <button class="btn abs" id="credit" style="right:120px;top:888px">${X.credit}</button>
 <button class="btn abs" id="full" style="right:120px;top:800px">${X.full}</button>
 ${langs('right:120px;top:112px')}`;
 bindLangs(home);
 stage.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; cfg[k] = k === 'mode' ? b.dataset.v : +b.dataset.v; home(); });
 stage.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { cfg.hard = +b.dataset.hard; rules(b.dataset.room); });
 $('#credit').onclick = credits;
 $('#full').onclick = () => { const d = document, h = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement, f = on ? d.exitFullscreen || d.webkitExitFullscreen : h.requestFullscreen || h.webkitRequestFullscreen; try { const p = f && f.call(on ? d : h); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
}
/* every work in order: full title and artist. Tap one to go straight to it */
const strip = cur => `<nav class="strip">${ORDER.map((k, i) => `<button data-i="${i}" class="${i === cur ? 'on' : ''}"><b>${W[k].sh || W[k].t}${isFind(i) ? ' ' + X.hidden : ''}</b><span>${W[k].sa || W[k].a}</span></button>`).join('')}</nav>`;
function credits(){
 stage.innerHTML = `<header><h3>${X.credit}</h3><button class="btn" id="x">${X.home}</button></header>
 <div class="abs" style="left:80px;right:80px;top:170px"><div style="display:grid;grid-template-columns:1fr 1fr;column-gap:48px">${Object.keys(W).map(k => `<p style="border-bottom:1px solid var(--line);padding:8px 0;font-size:26px">${cap(k)}</p>`).join('')}</div>
 <p class="mute" style="margin-top:28px;font-size:28px">${X.credits}</p></div>`;
 $('#x').onclick = home;
}
function rules(room){
 const r = X.rooms[room], goal = room === 'memory' ? X.goal.memory[mode()](chances(), works().length) : X.goal.spot[mode()](spotCount());
 const spotRoom = room === 'spot', low = !spotRoom && works().length > 10 ? 80 : 0;
 stage.innerHTML = `${spotRoom ? `<header>${strip(-1)}</header>` : `<header class="works">${works().map(k => `<div><b>${W[k].t}</b><span>${W[k].a}</span></div>`).join('')}</header>`}
 <div class="abs" style="left:120px;top:${spotRoom ? 180 : 290 + low}px"><h2 style="font-size:84px">${r}</h2></div>
 <div class="abs" style="left:120px;top:${spotRoom ? 310 : 420 + low}px;width:1100px">${[...X.rules[room], goal].map(t => `<p style="font-size:34px;padding:16px 0;border-top:1px solid var(--line)">${t}</p>`).join('')}
 <p class="mute" style="border-top:1px solid var(--line);padding-top:20px">${modeName()}, ${X.level[cfg.hard]}: ${spotRoom ? X.note[cfg.hard] : X.noteMemory(works().length, minutes())}</p></div>
 ${spotRoom ? `<div class="abs frame" style="right:120px;top:260px;width:460px;height:480px"><img src="${src(ORDER[0])}" alt=""></div>` : ''}
 <button class="btn abs" id="x" style="left:120px;bottom:70px">${X.home}</button>
 ${spotRoom ? `<button class="btn solid abs" id="go" style="right:120px;bottom:70px;min-width:460px">${X.first}</button>`
  : `<div class="abs" style="right:120px;bottom:70px;display:flex;gap:20px">${X.kinds.map((t, z) => `<button class="btn solid" data-z="${z}" style="min-width:400px">${t}</button>`).join('')}</div>`}`;
 stage.querySelectorAll('.strip button').forEach(b => b.onclick = () => { cfg.from = +b.dataset.i; start(room); });
 $('#x').onclick = home; if (spotRoom) $('#go').onclick = () => { cfg.from = 0; start(room); };
 stage.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { cfg.zoom = +b.dataset.z; start(room); });
}

/* ---------- shared ---------- */
function start(room){
 clearAll();
 G = {room, left:900, used:0, paused:false, turn:0, scores:Array(cfg.teams).fill(0), coop:0, over:false};
 tick = setInterval(() => { if (G.paused || G.over || G.done || $('.acts') || G.left <= 0) return; G.left--; G.used++; clock(); }, 1000);
 ({memory, spot})[room]();
}
function clock(){
 const c = $('.clock'); if (c) c.textContent = `${Math.floor(G.left / 60)}:${String(G.left % 60).padStart(2, '0')}`;
 if (G.left === 60) stage.appendChild(el(`<div class="stamp">${X.lastMin}</div>`));
 if (G.left === 56) { const s = $('.stamp'); if (s) s.remove(); }
 if (G.left === 0 && G.room === 'memory') return moreTime();
 if (G.left === 0) { const s = el(`<button class="stamp" style="animation:none">${X.timeUp(G.room === 'spot')}</button>`); s.onclick = () => { if (G.room === 'spot') { s.remove(); G.close(true); } else result(); }; stage.appendChild(s); }
}
function chrome(sub, width, idx){
 const r = X.rooms[G.room];
 stage.innerHTML = `<header>${idx === undefined ? `<h3>${r}<span>${sub}</span></h3>` : strip(idx)}<div class="tools"><button class="btn" id="pause">${X.pause}</button><button class="btn" id="finish">${X.finish}</button><button class="btn" id="quit">${X.home}</button></div></header>
 <aside style="width:${width}px"><div class="clock"></div><div class="turn"></div><div class="bottom"></div></aside>`;
 $('#pause').onclick = e => { G.paused = !G.paused; e.target.textContent = G.paused ? X.resume : X.pause; e.target.classList.toggle('solid', G.paused); };
 $('#finish').onclick = result; $('#quit').onclick = home; clock();
 stage.querySelectorAll('.strip button').forEach(b => { const i = +b.dataset.i; b.classList.toggle('done', !!(G.rec && G.rec[i] && G.rec[i].end)); b.onclick = () => { if (i !== idx) G.go(i); }; });
}
function panel(extra){
 $('.turn').innerHTML = team()
  ? `<h3 style="margin-bottom:18px">${X.turn(G.turn + 1)}</h3>${G.scores.map((s, i) => `<div class="score ${i === G.turn ? 'on me' : ''}"><span>${X.group(i + 1)}</span><span>${X.points(s)}</span></div>`).join('')}<button class="btn pass">${X.pass}</button>`
  : `<h3 style="margin-bottom:18px">${X.challenge[mode()]}</h3>${extra.map(([a, b]) => `<div class="score on"><span>${a}</span><span>${b}</span></div>`).join('')}`;
}
/* groups only: a group that is not sure hands the turn on. A second tap right after the first is ignored, so two groups are never skipped at once */
let passed = 0;
const passTurn = f => { const b = $('.pass'); if (b) b.onclick = () => { if (G.lock || G.done || halted() || Date.now() - passed < 700) return; passed = Date.now(); next(); f(); }; };
const halted = () => G.paused || G.left <= 0;   // taps do not count while paused or after time is up
const next = () => { G.turn = (G.turn + 1) % cfg.teams; };
function story(k, buttons){
 const v = el(`<div class="veil"><div class="abs frame" style="left:120px;top:80px;width:960px;height:920px"><img src="${src(k)}" alt=""></div>
 <div class="abs" style="left:1170px;top:110px;width:630px">${label(k)}<h2 style="margin-top:70px">${W[k].q}</h2></div>
 <div class="abs acts" style="left:1170px;bottom:80px;width:630px;display:flex;flex-direction:column;gap:16px"></div></div>`);
 buttons.forEach(([t, f, solid]) => { const b = el(`<button class="btn ${solid ? 'solid' : ''}">${t}</button>`); b.onclick = () => { v.remove(); f(); }; v.querySelector('.acts').appendChild(b); });
 stage.appendChild(v);
}
/* out of misses or out of time: offer more, as often as they like. The clock waits while .acts is on screen */
const MORE = 10, MORE_MIN = 5;
function ask(title, text, yes, go){
 const v = el(`<div class="veil more"><div class="ask"><h2>${title}</h2><p>${text}</p><div class="acts"><button class="btn solid" id="yes">${yes}</button><button class="btn" id="no">${X.more.no}</button></div></div></div>`);
 stage.appendChild(v);
 $('#yes').onclick = () => { v.remove(); go(); };
 $('#no').onclick = result;
}
const moreChances = upd => ask(X.more.h, X.more.p(G.found, G.n), X.more.yes(MORE), () => { G.miss += MORE; G.more = (G.more || 0) + MORE; upd(); });
function moreTime(){
 if (G.over) return;
 if (G.lock || $('.acts')) return later(moreTime, 300);   // let the two open cards, a story or the other question finish first
 ask(X.more.th, X.more.tp(G.found, G.n, MORE_MIN), X.more.tyes(MORE_MIN), () => { G.left = MORE_MIN * 60; clock(); });
}
function result(){
 if (!G) return; G.over = true; clearAll(); store.add(G.room); if (window.countDone) countDone();
 let title, sub;
 if (team()) {
  const max = Math.max(...G.scores), win = G.scores.map((s, i) => s === max ? i + 1 : 0).filter(Boolean);
  title = max ? X.win(win) : X.draw;
  sub = G.scores.map((s, i) => `${X.group(i + 1)} ${X.points(s)}`).join(' / ');
 } else {
  const R = G.room;
  const ok = R === 'memory' ? G.found === G.n : G.hits >= G.total;
  title = ok ? X.all : X.notAll;
  sub = R === 'memory' ? X.pairs(G.n, G.found) : X.spots(G.total, G.hits);
  if (solo()) sub += spent() + (G.more ? X.more.sum(G.more) : '');
 }
 const ks = G.seen;
 stage.innerHTML = `<div class="abs" style="left:80px;top:70px"><h2 style="font-size:76px">${title}</h2><p class="mute">${sub}</p></div>
 <p class="abs" style="left:80px;top:276px">${X.again}</p>
 <div class="abs" style="left:80px;right:80px;top:350px;display:grid;align-items:start;grid-template-columns:repeat(${ks.length > 10 ? Math.ceil(ks.length / 2) : 5},1fr);gap:28px ${ks.length > 10 ? 22 : 32}px">${ks.map(k => `<button data-w="${k}" style="text-align:left"><div class="frame" style="height:220px;padding:10px"><img src="${small(k)}" alt=""></div><p style="font:400 ${ks.length > 10 ? 24 : 28}px/1.4 Batang,serif;margin-top:10px">${X.title(W[k].t)}</p></button>`).join('')}</div>
 <p class="abs mute" style="left:80px;bottom:36px;font-size:28px">Look Again · joyhanju.github.io</p>
 <button class="btn solid abs" id="x" style="right:80px;top:96px">${X.home}</button>`;
 stage.querySelectorAll('[data-w]').forEach(b => b.onclick = () => story(b.dataset.w, [[X.close, () => {}, 1]]));
 $('#x').onclick = home;
}

/* ---------- A. memory ---------- */
function memory(){
 const keys = works(), n = keys.length, cols = Math.ceil(n / 2); G.n = n; G.left = minutes() * 60; G.seen = keys; G.found = 0; G.miss = chances(); G.open = []; G.lock = false;
 const cards = shuffle(keys.flatMap(k => [{k, d:false}, {k, d:!!cfg.zoom}]));
 chrome(`${X.kinds[cfg.zoom]}, ${X.level[cfg.hard]}`, 340);
 const cw = (1340 - 20 * (cols - 1)) / cols, grid = el(`<div class="grid" style="grid-template-columns:repeat(${cols},${cw}px)"></div>`); stage.appendChild(grid);
 const upd = () => { panel([[X.found, `${G.found} / ${n}`], [X.left, X.times(G.miss)]]); passTurn(() => { G.open.forEach(o => o.b.classList.remove('up')); G.open = []; upd(); }); };
 cards.forEach((c, i) => {
  const f = W[c.k].f;
  const bg = c.d ? `background-size:cover;background-image:none` : `background-image:url(${small(c.k)})`;
  const b = el(`<button class="card" aria-label="${X.card(i + 1)}"><div class="in"><div class="face back">${i + 1}</div><div class="face front"><div style="${bg};overflow:hidden;position:relative"></div></div></div></button>`);
  if (c.d) {
   const box = b.querySelector('.front div'), im = new Image();
   im.onload = () => { const bw = cw - 24, bh = 183, s = Math.max(bw / im.width, bh / im.height) * 3.2;
    const x = Math.min(0, Math.max(bw - im.width * s, bw / 2 - f[0] * im.width * s)), y = Math.min(0, Math.max(bh - im.height * s, bh / 2 - f[1] * im.height * s));
    box.style.backgroundImage = `url(${small(c.k)})`; box.style.backgroundSize = `${im.width * s}px ${im.height * s}px`; box.style.backgroundPosition = `${x}px ${y}px`; };
   im.src = small(c.k);
  }
  b.onclick = () => {
   if (G.lock || halted() || b.classList.contains('up')) return;
   b.classList.add('up'); G.open.push({c, b}); fetchAhead(src(c.k));
   if (G.open.length < 2) return;
   const [x, y] = G.open; G.lock = true;
   if (x.c.k === y.c.k) later(() => {
    G.found++; const who = G.turn; if (team()) G.scores[who]++;
    x.b.classList.add('done'); y.b.classList.add('done'); G.open = []; G.lock = false; upd();
    const after = () => { upd(); if (G.found === n) result(); };
    story(c.k, team() ? [[X.answered(who + 1), () => { G.scores[who]++; after(); }, 1], [X.skip, after]] : [[X.go, after, 1]]);
   }, 800);
   else later(() => {
    x.b.classList.remove('up'); y.b.classList.remove('up'); G.open = []; G.lock = false;
    if (team()) next(); else G.miss--;
    upd(); if (!team() && G.miss <= 0) moreChances(upd);
   }, 2000);
  };
  grid.appendChild(b);
 });
 upd();
}

/* ---------- B. spot ---------- */
function ring(h, p, s){
 const [a, b, c, e] = h, cx = (a + c) / 2, cy = (b + e) / 2, rx = Math.max((c - a) / 2 + 14, 26 / s), ry = Math.max((e - b) / 2 + 14, 26 / s);
 const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
 path.setAttribute('d', `M${cx - rx} ${cy}C${cx - rx} ${cy - ry * 1.35} ${cx + rx} ${cy - ry * 1.3} ${cx + rx} ${cy}C${cx + rx} ${cy + ry * 1.35} ${cx - rx * .9} ${cy + ry * 1.3} ${cx - rx * 1.05} ${cy - ry * .25}`);
 path.style.strokeWidth = 5 / s; path.setAttribute('pathLength', '1000'); p.querySelector('svg').appendChild(path);
}
/* zoom and drag: a 4 second look, during which taps do not count. All pictures given move together, so the same spot can be compared */
const STEPS = [1, 1.6, 2.4, 3.6], LOOK = 4;
function lens(pics, tap){
 let step = 0, x = .5, y = .5, W = 1, H = 1, sw = 1, sh = 1; const outs = [], ins = []; let run = 0;
 const badges = pics.map(p => { const b = el('<div class="look" hidden></div>'); p.appendChild(b); return b; });
 const show = n => badges.forEach(b => { b.hidden = !n; b.textContent = X.look(n); });
 const home1 = () => { run++; step = 0; x = y = .5; show(0); draw(); };
 const count = () => { const me = ++run; const tick = n => { if (me !== run) return; if (!n) return home1(); show(n); later(() => tick(n - 1), 1000); }; tick(LOOK); };
 const draw = () => {
  const w = sw * STEPS[step], h = sh * STEPS[step];
  const left = Math.min(0, Math.max(W - w, W / 2 - x * w)), top = Math.min(0, Math.max(H - h, H / 2 - y * h));
  x = (W / 2 - left) / w; y = (H / 2 - top) / h;
  pics.forEach(p => { p.querySelector('.sheet').style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`; p.style.cursor = w > W + 1 || h > H + 1 ? 'grab' : ''; });
  outs.forEach(b => b.disabled = step === 0); ins.forEach(b => b.disabled = step === STEPS.length - 1);
 };
 const L = {
  get z(){ return STEPS[step]; },
  frame(w, h, SW, SH, cx){ W = w; H = h; sw = SW; sh = SH; home1(); x = cx; draw(); },
  by(d){ const was = step; step = Math.max(0, Math.min(STEPS.length - 1, step + d)); if (!step) return home1(); draw(); if (!was) count(); },
  buttons(){ const o = el(`<button class="lens">${X.out}</button>`), i = el(`<button class="lens">${X.in}</button>`); o.onclick = () => L.by(-1); i.onclick = () => L.by(1); outs.push(o); ins.push(i); return [o, i]; }
 };
 pics.forEach(p => {
  let d = null;
  p.onpointerdown = e => { if (d) return; const k = p.getBoundingClientRect().width / W; d = {id:e.pointerId, X:e.clientX, Y:e.clientY, x, y, k, moved:false, zoomed:step > 0}; try { p.setPointerCapture(e.pointerId); } catch (_) {} };
  p.onpointermove = e => { if (!d || e.pointerId !== d.id) return; const dx = (e.clientX - d.X) / d.k, dy = (e.clientY - d.Y) / d.k;
   if (!d.moved && Math.hypot(dx, dy) < 14) return; d.moved = true; x = d.x - dx / (sw * STEPS[step]); y = d.y - dy / (sh * STEPS[step]); draw(); };
  p.onpointerup = e => { if (!d || e.pointerId !== d.id) return; const was = d; d = null; if (!was.moved && step === 0 && !was.zoomed) tap(p, e); };
  p.onpointercancel = () => { d = null; };
  p.ondragstart = e => e.preventDefault();
 });
 return L;
}
function goNext(k, idx, round){
 const go = el(`<button class="btn solid">${X.story}</button>`), last = idx === ORDER.length - 1;
 go.onclick = () => story(k, [[last ? X.seeResult : X.nextWork, () => last ? result() : round(idx + 1), 1]]);
 return go;
}
function spot(){
 G.hits = 0; G.total = 0; G.seen = []; G.rec = {};
 const round = idx => {
  const k = ORDER[idx], n = countOf(isFind(idx) ? 'find' : k); G.left = 480; G.paused = false; G.done = false; timers.forEach(clearTimeout); timers = [];
  /* coming back to a work replaces its earlier score */
  const old = G.rec[idx]; if (old) { G.total -= old.n; G.hits -= old.h; old.s.forEach((v, i) => { G.scores[i] -= v; }); }
  G.rec[idx] = {n, h:0, s:Array(cfg.teams).fill(0), end:false}; G.total += n; if (!G.seen.includes(k)) G.seen.push(k);
  if (idx + 1 < ORDER.length) later(() => fetchAhead(src(ORDER[idx + 1])), 1500);
  if (isFind(idx)) return find(idx, round);
  const D = DIFF[k], diffs = shuffle(pool(k).map((d, j) => ({...d, img:d.img || `${k}${j}.webp`}))).slice(0, n), found = new Set(); let wrong = 0, lock = false;
  chrome('', 280, idx);
  const AW = 1420;
  let s = 1;
  const pics = [0, 1].map(i => {
   const p = el(`<div class="pic"><div class="win"><div class="sheet"><img src="${src(k)}" style="width:100%;height:100%" alt="">${i ? diffs.map(d => `<img src="img/d/${d.img}" alt="" style="left:${d.r[0] / D.w * 100}%;top:${d.r[1] / D.h * 100}%;width:${(d.r[2] - d.r[0]) / D.w * 100}%;height:${(d.r[3] - d.r[1]) / D.h * 100}%">`).join('') : ''}<svg viewBox="0 0 ${D.w} ${D.h}"></svg></div></div></div>`);
   stage.appendChild(p); return p;
  });
  const L = lens(pics, (p, e) => tapped(p, e));
  const tags = X.tags.map(t => { const g = el(`<div class="tag"><span>${t}</span></div>`); g.append(...L.buttons()); stage.appendChild(g); return g; });
  const view = () => {
   s = Math.min((AW - 64) / 2 / D.w, 830 / D.h);
   const pw = D.w * s, ph = D.h * s, x0 = 80 + (AW - (pw * 2 + 64)) / 2, y0 = 170 + (830 - ph) / 2;
   pics.forEach((p, i) => { p.style.cssText = `left:${x0 + i * (pw + 64)}px;top:${y0}px;width:${pw}px;height:${ph}px`; });
   L.frame(pw, ph, pw, ph, .5);
   tags.forEach((g, i) => { g.style.cssText = `left:${x0 + i * (pw + 64)}px;top:${y0 + ph + 22}px;width:${pw}px`; });
  };
  view();
  const upd = () => { panel([[X.foundSpots, `${found.size} / ${n}`], [X.misses, X.times(5 - wrong)]]); passTurn(upd); };
  const mark = (d, p) => ring(d.h, p, s);
  const close = reveal => {
   if (lock) return; lock = true; G.rec[idx].end = true; G.done = true; stage.querySelectorAll('.stamp,.pass').forEach(s => s.remove());
   if (reveal) { view(); } if (reveal) diffs.forEach((d, j) => { if (!found.has(j)) pics.forEach(p => mark(d, p)); });
   const b = $('.bottom'); b.innerHTML = '';
   const flip = el(`<button class="btn">${X.flip}</button>`); let on = true;
   flip.onclick = () => { on = !on; pics[1].querySelectorAll('img:not(:first-child)').forEach(i => i.style.display = on ? '' : 'none'); };
   b.append(flip, goNext(k, idx, round));
  };
  G.close = close;
  const tapped = (p, e) => {
   if (lock || halted()) return;
   const r = p.querySelector('.sheet').getBoundingClientRect(), ix = (e.clientX - r.left) / r.width * D.w, iy = (e.clientY - r.top) / r.height * D.h, pad = 16 / (s * L.z);
   const j = diffs.findIndex((d, j) => !found.has(j) && ix > d.h[0] - pad && ix < d.h[2] + pad && iy > d.h[1] - pad && iy < d.h[3] + pad);
   if (j >= 0) { found.add(j); G.hits++; G.rec[idx].h++; pics.forEach(q => mark(diffs[j], q)); if (team()) { G.scores[G.turn]++; G.rec[idx].s[G.turn]++; next(); } }
   else {
    if (diffs.some((d, j) => found.has(j) && ix > d.h[0] - pad && ix < d.h[2] + pad && iy > d.h[1] - pad && iy < d.h[3] + pad)) return;
    const m = el(`<div class="miss" style="left:${ix / D.w * 100}%;top:${iy / D.h * 100}%">×</div>`); p.querySelector('.sheet').appendChild(m); later(() => m.remove(), 800);
    if (team()) next(); else wrong++;
   }
   upd();
   if (found.size === n) close(false); else if (wrong >= 5) close(true);
  };
  const hint = el(`<button class="btn">${X.hint}</button>`), give = el(`<button class="btn">${X.give}</button>`);
  hint.onclick = () => { if (lock || $('.clip')) return; const d = diffs.find((d, j) => !found.has(j)); if (!d) return; view();
   const l = (d.h[0] + d.h[2]) / 2 > D.w / 2 ? 50 : 0, t = (d.h[1] + d.h[3]) / 2 > D.h / 2 ? 50 : 0;
   pics.forEach(p => { const c = el(`<div class="clip"><div class="hint" style="left:${l}%;top:${t}%"></div></div>`); p.querySelector('.sheet').appendChild(c); later(() => c.remove(), 2500); }); };
  give.onclick = () => close(true);
  if (cfg.hard) $('.bottom').append(give); else $('.bottom').append(hint, give);
  upd();
  /* a short look at the original first */
  const v = el(`<div class="veil"><img src="${src(k)}" alt="" style="position:absolute;left:120px;top:80px;width:1340px;height:920px;object-fit:contain">
   <div class="abs" style="left:1530px;top:110px;width:300px">${label(k)}<div class="serif" id="cd" style="font-size:180px;margin-top:60px">${cfg.hard ? 5 : 10}</div><p class="mute">${X.remember}</p></div>
   <button class="btn solid abs" id="skip" style="left:1530px;bottom:80px;width:270px">${X.now}</button></div>`);
  stage.appendChild(v); G.paused = false;
  let c = cfg.hard ? 5 : 10; const t = setInterval(() => { if (!v.isConnected) return clearInterval(t); if (--c <= 0) { v.remove(); clearInterval(t); } else v.querySelector('#cd').textContent = c; }, 1000);
  v.querySelector('#skip').onclick = () => v.remove();
 };
 G.go = round; round(cfg.from);
}

/* the last work: find the games in the painting */
function find(idx, round){
 const D = window.FIND_DATA, n = countOf('find'), list = shuffle(D.d.map((d, j) => ({...d, id:j, n:cfg.lang === 'en' ? GAMES_EN[j] : d.n}))).slice(0, n), found = new Set();
 let wrong = 0, lock = false;
 chrome('', 540, idx);
 const s = Math.min(1180 / D.w, 860 / D.h), pw = D.w * s, ph = D.h * s;
 const p = el(`<div class="pic" style="left:80px;top:${170 + (860 - ph) / 2}px;width:${pw}px;height:${ph}px"><div class="win"><div class="sheet"><img src="${src('bruegel')}" style="width:100%;height:100%" alt=""><svg viewBox="0 0 ${D.w} ${D.h}"></svg></div></div></div>`);
 stage.appendChild(p);
 const L = lens([p], (_, e) => tapped(e)); L.frame(pw, ph, pw, ph, .5);
 const clues = el(`<div class="clues ${cfg.hard ? 'hard' : ''}">${list.map(d => `<figure><img src="img/f/${d.id}.webp" alt=""><figcaption>${cfg.hard ? '' : d.n}</figcaption></figure>`).join('')}</div>`);
 $('aside').insertBefore(clues, $('.bottom')); $('.bottom').classList.add('row');
 const upd = () => { $('.turn').innerHTML = team()
   ? `<div class="now"><h3>${X.turn(G.turn + 1)}</h3><button class="btn pass">${X.pass}</button></div><p class="tally">${G.scores.map((v, i) => `<span class="${i === G.turn ? 'on me' : ''}">${X.group(i + 1)} ${v}</span>`).join('')}</p>`
   : `<h3>${X.challenge[mode()]}</h3><p class="tally"><span class="on">${X.foundN} ${found.size} / ${n}</span><span>${X.misses} ${X.times(5 - wrong)}</span></p>`; passTurn(upd); };
 const show = j => { const f = clues.children[j]; f.classList.add('got'); f.querySelector('figcaption').textContent = list[j].n; };
 const close = reveal => {
  if (lock) return; lock = true; G.rec[idx].end = true; G.done = true; stage.querySelectorAll('.stamp,.pass').forEach(s => s.remove());
  if (reveal) L.by(-9); if (reveal) list.forEach((d, j) => { if (!found.has(j)) { ring(d.r, p, s); show(j); } });
  const b = $('.bottom'); b.innerHTML = ''; b.append(...L.buttons(), goNext('bruegel', idx, round));
 };
 G.close = close;
 const tapped = e => {
  if (lock || halted()) return;
  const r = p.querySelector('.sheet').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * D.w, y = (e.clientY - r.top) / r.height * D.h, pad = 16 / (s * L.z);
  const inside = d => x > d.r[0] - pad && x < d.r[2] + pad && y > d.r[1] - pad && y < d.r[3] + pad;
  const area = d => (d.r[2] - d.r[0]) * (d.r[3] - d.r[1]);
  const j = list.map((d, j) => j).filter(j => !found.has(j) && inside(list[j])).sort((a, b) => area(list[a]) - area(list[b]))[0];
  if (j !== undefined) { found.add(j); G.hits++; G.rec[idx].h++; ring(list[j].r, p, s); show(j); if (team()) { G.scores[G.turn]++; G.rec[idx].s[G.turn]++; next(); } }
  else {
   if (list.some((d, j) => found.has(j) && inside(d))) return;
   const m = el(`<div class="miss" style="left:${x / D.w * 100}%;top:${y / D.h * 100}%">×</div>`); p.querySelector('.sheet').appendChild(m); later(() => m.remove(), 800);
   if (team()) next(); else wrong++;
  }
  upd();
  if (found.size === n) close(false); else if (wrong >= 5) close(true);
 };
 const hint = el(`<button class="btn">${X.hint}</button>`), give = el(`<button class="btn">${X.give}</button>`);
 hint.onclick = () => { if (lock || p.querySelector('.clip')) return; const d = list.find((d, j) => !found.has(j)); if (!d) return; L.by(-9);
  const c = el(`<div class="clip"><div class="hint" style="left:${(d.r[0] + d.r[2]) / 2 > D.w / 2 ? 50 : 0}%;top:${(d.r[1] + d.r[3]) / 2 > D.h / 2 ? 50 : 0}%"></div></div>`); p.querySelector('.sheet').appendChild(c); later(() => c.remove(), 2500); };
 give.onclick = () => close(true);
 if (cfg.hard) $('.bottom').append(...L.buttons(), give); else $('.bottom').append(...L.buttons(), hint, give);
 upd();
}

DIFF = window.DIFF_DATA;
{ let g = 'ko'; try { g = localStorage.getItem('lookagain_lang') || 'ko'; } catch (e) {} setLang(g); }
cover();
