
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
window.addEventListener('hashchange', openHashTarget);
document.addEventListener('DOMContentLoaded', function () {
  openHashTarget();
  initDigestFilter();
});
