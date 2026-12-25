/* Satr language toggle: one round floating button on every page.
   Both languages live in the markup from the start (spans with class "en" and
   class "ar"), so a tap is one attribute change on <html> plus a CSS rule that
   shows one and hides the other. No text nodes are rewritten, nothing is
   rebuilt, so the swap costs the same on a 50-question exam as on a short page. */
(function () {
  var cfg = window.SATR_LANG || {};
  var DEF = cfg.page === 'en' ? 'en' : 'ar';
  var KEY = 'satr:lang';
  var cur = DEF;
  try { var s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') cur = s; } catch (e) {}

  var CSS = '.langbtn{position:fixed;right:14px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:60;width:46px;height:46px;border-radius:50%;border:1px solid rgba(143,178,247,.5);background:rgba(22,35,58,.95);color:#8fb2f7;font-family:inherit;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;line-height:1;box-shadow:0 10px 24px -12px rgba(0,0,0,.95);backdrop-filter:blur(10px)}'
    + 'body.lang-bar .langbtn{bottom:calc(88px + env(safe-area-inset-bottom))}'
    + '.langbtn.inbar{position:static;right:auto;bottom:auto;width:auto;min-width:44px;height:30px;padding:0 10px;border-radius:999px;margin-inline-start:auto;box-shadow:none;backdrop-filter:none;font-size:11px}'
    + 'html[data-lang="ar"] .en{display:none}'
    + 'html[data-lang="en"] .ar{display:none}';

  function label() { return cur === 'ar' ? 'عربي' : 'EN'; }

  /* One attribute on <html>; the stylesheet does the rest. */
  function apply() {
    var root = document.documentElement;
    root.setAttribute('data-lang', cur);
    root.setAttribute('lang', cur);
    root.setAttribute('dir', cur === 'ar' ? 'rtl' : 'ltr');
    if (document.body) document.body.setAttribute('data-lang', cur);
    var b = document.getElementById('langBtn');
    if (b) { b.textContent = label(); b.style.fontSize = cur === 'ar' ? '10px' : '12px'; }
  }

  function style() {
    if (document.getElementById('langStyle')) return;
    var st = document.createElement('style');
    st.id = 'langStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function inject() {
    if (document.getElementById('langBtn') || !document.body) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'langbtn'; b.id = 'langBtn';
    b.setAttribute('aria-label', 'Language');
    b.textContent = label();
    b.addEventListener('click', function () {
      cur = cur === 'ar' ? 'en' : 'ar';
      apply();                                   /* label + class in the same frame */
      try { localStorage.setItem(KEY, cur); } catch (e) {}
    });
    var bar = document.querySelector('.bar');
    if (bar) { b.classList.add('inbar'); bar.appendChild(b); }
    else document.body.appendChild(b);
    if (document.querySelector('.finish')) document.body.classList.add('lang-bar');
  }

  function run() { style(); inject(); apply(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
