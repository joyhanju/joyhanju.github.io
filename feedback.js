/*
 * 의견 보내기 팝업 (구글 폼을 화면 위에 띄움) — 메인 페이지 전용
 * 버튼: <button class="feedback-btn" data-name="자료 이름">의견 보내기</button>
 * 오른쪽 아래 둥근 버튼은 지금 열린 수업 안내 페이지의 제목을, 목록 화면에서는 "사이트 전체"를 자료 이름으로 넣는다.
 * 폼에는 이름·학교를 받지 않는다. GoatCounter에는 '의견/자료 이름'으로 버튼 누른 횟수만 센다.
 */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfK2oN5ITOGfWEY2PLYA9xQZhEAElONq4RJ52SE-fuao3jlNw/viewform?embedded=true';
  var ENTRY = 'entry.169590221';

  function currentName() {
    var t = document.querySelector('.game.detail .gt');
    return (t && t.textContent.trim()) || '사이트 전체';
  }

  var css = document.createElement('style');
  css.textContent =
    '#fb-overlay{display:none;position:fixed;inset:0;background:rgba(20,30,50,.6);z-index:9999}' +
    '#fb-overlay.open{display:block}' +
    '#fb-box{position:relative;width:min(680px,94vw);height:min(86vh,920px);margin:6vh auto 0;background:#fff;border:2px solid #2353A8;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.3)}' +
    '#fb-close{position:absolute;top:8px;right:10px;width:48px;height:48px;font-size:24px;line-height:44px;border:2px solid #2353A8;border-radius:12px;background:#fff;color:#2353A8;cursor:pointer;z-index:2}' +
    '#fb-close:hover{background:#EAF3F9}' +
    '#fb-frame{width:100%;height:100%;border:0}' +
    '#fb-float{position:fixed;right:18px;bottom:18px;z-index:9998;display:inline-flex;align-items:center;gap:6px;min-height:52px;padding:0 20px;border:2px solid #fff;border-radius:14px;background:#2353A8;color:#fff;font-family:"Jua","Noto Sans KR",sans-serif;font-size:18px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}' +
    '#fb-float:hover{background:#1B4590}' +
    '#fb-float:focus-visible,#fb-close:focus-visible{outline:4px solid #F1C76B;outline-offset:2px}' +
    '@media (max-width:600px){#fb-box{width:100vw;height:92vh;margin-top:8vh;border-radius:16px 16px 0 0}#fb-float{right:12px;bottom:12px;font-size:16px;min-height:48px;padding:0 16px}}' +
    '@media print{#fb-float,#fb-overlay{display:none!important}}';
  document.head.appendChild(css);

  var overlay = document.createElement('div');
  overlay.id = 'fb-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '의견 보내기');
  overlay.innerHTML =
    '<div id="fb-box"><button type="button" id="fb-close" aria-label="닫기">✕</button>' +
    '<iframe id="fb-frame" title="의견 보내기 설문"></iframe></div>';
  document.body.appendChild(overlay);

  var frame = overlay.querySelector('#fb-frame');
  var lastFocus = null;

  function open(name) {
    name = name || currentName();
    lastFocus = document.activeElement;
    frame.src = FORM + '&' + ENTRY + '=' + encodeURIComponent(name);
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    overlay.querySelector('#fb-close').focus();
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: '의견/' + name, title: '의견 보내기 - ' + name, event: true });
      }
    } catch (e) {}
  }

  function close() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    frame.src = 'about:blank';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  overlay.querySelector('#fb-close').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.feedback-btn');
    if (btn) { e.preventDefault(); open(btn.getAttribute('data-name')); }
  });

  var fl = document.createElement('button');
  fl.type = 'button';
  fl.id = 'fb-float';
  fl.innerHTML = '<span aria-hidden="true">💬</span>의견 보내기';
  fl.addEventListener('click', function () { open(); });
  document.body.appendChild(fl);

  // 화면에 다른 의견 버튼(자료 목록 옆, 수업 안내, 푸터)이 보이는 동안에는 둥근 버튼을 숨긴다
  if ('IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      fl.style.display = seen.size ? 'none' : '';
    });
    var watch = function () {
      io.disconnect(); seen.clear();
      document.querySelectorAll('.feedback-btn').forEach(function (b) { io.observe(b); });
    };
    watch();
    new MutationObserver(function () { clearTimeout(watch.t); watch.t = setTimeout(watch, 100); })
      .observe(document.body, { childList: true, subtree: true });
  }

  window.openFeedback = open;
})();
