/* Satr mode switch: one round button beside the translate button.
   Light = Paper, dark = Aurora. Follows the phone's setting until the reader
   picks one by hand; the pick is remembered and works offline. */
(function () {
  var KEY = 'satr:theme';
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/></svg>';

  function current() {
    var t = document.documentElement.getAttribute('data-theme');
    return t === 'dark' ? 'dark' : 'light';
  }
  function paint() {
    var b = document.getElementById('themeBtn');
    if (!b) return;
    b.innerHTML = current() === 'dark' ? SUN : MOON;
    if (b.classList.contains('inbar')) { var s2=b.querySelector('svg'); if (s2) { s2.style.width='16px'; s2.style.height='16px'; } }
    b.setAttribute('aria-label', current() === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
  }
  /* Sit just to the side of the translate button, at whatever height that
     button ends up (the exam page lifts it above its score bar). */
  function place() {
    var b = document.getElementById('themeBtn');
    if (!b || b.classList.contains('inbar')) return;
    var l = document.getElementById('langBtn');
    var right = 14, bottom = 76;
    if (l) {
      var r = l.getBoundingClientRect();
      if (r.width) {
        right = Math.round(window.innerWidth - r.left + 10);
        bottom = Math.round(window.innerHeight - r.bottom);
      }
    }
    b.style.right = right + 'px';
    b.style.bottom = bottom + 'px';
  }
  function meta() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', current() === 'dark' ? '#150F2B' : '#FAF6F0');
  }
  function set(t) {
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#150F2B' : '#FAF6F0');
    paint();
  }
  function inject() {
    if (!document.body || document.getElementById('themeBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'themebtn'; b.id = 'themeBtn';
    b.innerHTML = current() === 'dark' ? SUN : MOON;
    if (b.classList.contains('inbar')) { var s2=b.querySelector('svg'); if (s2) { s2.style.width='16px'; s2.style.height='16px'; } }
    b.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      set(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
    var bar = document.querySelector('.bar');
    if (bar) {
      b.classList.add('inbar');
      b.style.position='static'; b.style.right='auto'; b.style.bottom='auto';
      b.style.width='30px'; b.style.height='30px'; b.style.borderRadius='999px';
      b.style.boxShadow='none'; b.style.flex='none';
      bar.appendChild(b);
    } else document.body.appendChild(b);
    paint();
    meta();
    place();
    [60, 300, 900, 1800].forEach(function (d) { setTimeout(place, d); });
    window.addEventListener('resize', place);
    window.addEventListener('orientationchange', place);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
