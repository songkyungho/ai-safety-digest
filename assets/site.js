
function _copyFallback(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}
function _entryCopyText(btn) {
  // 카드 하나의 평문: 제목, 빈 줄, 본문 문단들, 빈 줄, 원문 URL — 주간 하이라이트 복사와 같은 꼴.
  var card = btn.closest('article.entry');
  if (!card) return '';
  var h2 = card.querySelector(':scope > h2');
  var link = h2 ? h2.querySelector('a[href]') : null;
  var title = (link ? link.textContent : (h2 ? h2.textContent : '')).trim();
  var paras = [];
  card.querySelectorAll(':scope > p').forEach(function (p) {
    var c = p.cloneNode(true);
    c.querySelectorAll('.topic-tags').forEach(function (x) { x.parentNode.removeChild(x); });
    var t = c.textContent.trim();
    if (t) paras.push(t);
  });
  var parts = [title];
  if (paras.length) parts.push('', paras.join('\n\n'));
  if (link) parts.push('', link.getAttribute('href'));
  return parts.join('\n');
}
function copyEntry(btn) {
  var text = btn.getAttribute('data-copy');
  if (text === null) text = _entryCopyText(btn);
  var onDone = function () {
    var original = btn.textContent;
    btn.textContent = btn.getAttribute('data-copied') || '복사됨!';
    btn.classList.add('copied');
    setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove('copied');
    }, 1500);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(onDone, function () {
      _copyFallback(text);
      onDone();
    });
  } else {
    _copyFallback(text);
    onDone();
  }
}
function initDigestFilter() {
  // 주제 칩 하나를 누르면 그 주제 카드만 남긴다(다시 누르면 풀린다).
  var feed = document.querySelector('.digest-feed');
  if (!feed) return;
  var chips = document.querySelectorAll('.filter-chip[data-topic]');
  var cards = feed.querySelectorAll('article.entry');
  var topic = '';
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var t = chip.getAttribute('data-topic');
      topic = topic === t ? '' : t;
      chips.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-topic') === topic); });
      cards.forEach(function (el) {
        var ok = !topic || (el.getAttribute('data-topics') || '').split(/\s+/).indexOf(topic) >= 0;
        el.classList.toggle('digest-hidden', !ok);
      });
    });
  });
}
function openHashTarget() {
  // 메인의 주간 하이라이트 줄은 summary/index.html#week-YYYY-MM-DD 로 온다.
  // 이전 달은 <details>로 접혀 있어 그대로면 앵커가 안 보이니 감싼 details를 연다.
  var id = decodeURIComponent((location.hash || '').slice(1));
  if (!id) return;
  var el = document.getElementById(id);
  if (!el) return;
  for (var p = el.parentElement; p; p = p.parentElement) {
    if (p.tagName === 'DETAILS') p.open = true;
  }
  el.scrollIntoView();
}
// 연도 탭(첫 화면): 탭을 누르거나 좌우 화살표로 옮기면 그 해의 판만 보인다. #year-YYYY로 오면 그 탭을 고른다.
function pickYear(y, focus) {
  var tabs = document.querySelectorAll('.year-tab');
  if (!tabs.length) return false;
  if (!document.getElementById('year-' + y)) {  // 합쳐진 옛 해면 그 묶음의 탭으로
    var merged = document.querySelector('.year-panel[data-years~="' + y + '"]');
    if (!merged) return false;
    y = merged.id.slice(5);
  }
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i].getAttribute('data-year') === y;
    tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    tabs[i].tabIndex = on ? 0 : -1;
    document.getElementById('year-' + tabs[i].getAttribute('data-year')).hidden = !on;
    if (on && focus) tabs[i].focus();
  }
  return true;
}
function initYearTabs() {
  var bar = document.querySelector('.year-tabs');
  if (!bar) return;
  bar.addEventListener('click', function (ev) {
    var t = ev.target.closest('.year-tab');
    if (t) pickYear(t.getAttribute('data-year'));
  });
  bar.addEventListener('keydown', function (ev) {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    var tabs = [].slice.call(bar.querySelectorAll('.year-tab'));
    var i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    ev.preventDefault(); pickYear(n.getAttribute('data-year'), true);
  });
}
function yearFromHash() {
  var m = /^#year-(\d{4})$/.exec(location.hash || '');
  if (m) pickYear(m[1]);
}
window.addEventListener('hashchange', function () { yearFromHash(); openHashTarget(); });
document.addEventListener('DOMContentLoaded', function () {
  initYearTabs(); yearFromHash();
  openHashTarget();
  initDigestFilter();
});
