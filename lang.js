/* Satr language toggle: one round button in the top bar on every page.
   Each page sets window.SATR_LANG = {page:'ar'|'en', map:{...}} where map holds
   the page's strings in its own language mapped to the other one. */
(function () {
  var cfg = window.SATR_LANG || {};
  var DEF = cfg.page === 'en' ? 'en' : 'ar';
  var MAP = cfg.map || {};
  var KEY = 'satr:lang';
  var cur = DEF;
  try { var s = localStorage.getItem(KEY); if (s === 'ar' || s === 'en') cur = s; } catch (e) {}

  var items = [];
  function norm(t) { return t.replace(/\s+/g, ' ').trim(); }
  function collect() {
    items = [];
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p) continue;
      var tag = p.nodeName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;
      if (p.closest && p.closest('[data-noi18n]')) continue;
      var v = n.nodeValue;
      if (!v || !v.trim()) continue;
      items.push({ n: n, o: v });
    }
  }
  function translate() {
    for (var i = 0; i < items.length; i++) {
      var it = items[i], key = norm(it.o);
      var val = cur === DEF ? it.o : (MAP[key] !== undefined ? MAP[key] : it.o);
      if (it.n.nodeValue !== val) it.n.nodeValue = val;
    }
  }
  function label() { return cur === 'ar' ? 'عربي' : 'EN'; }
  function sync() {
    var b = document.getElementById('langBtn');
    if (b) { b.textContent = label(); b.style.fontSize = cur === 'ar' ? '10px' : '12px'; }
    if (document.body) document.body.setAttribute('data-lang', cur);
    document.documentElement.setAttribute('lang', cur);
    if (DEF === 'en') document.documentElement.setAttribute('dir', cur === 'ar' ? 'rtl' : 'ltr');
  }
  function style() {
    if (document.getElementById('langStyle')) return;
    var st = document.createElement('style');
    st.id = 'langStyle';
    st.textContent = '.langbtn{position:fixed;right:14px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:60;width:46px;height:46px;border-radius:50%;border:1px solid rgba(143,178,247,.5);background:rgba(22,35,58,.95);color:#8fb2f7;font-family:inherit;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;line-height:1;box-shadow:0 10px 24px -12px rgba(0,0,0,.95);backdrop-filter:blur(10px)}body.lang-bar .langbtn{bottom:calc(88px + env(safe-area-inset-bottom))}';
    document.head.appendChild(st);
  }
  function inject() {
    if (document.getElementById('langBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'langbtn'; b.id = 'langBtn';
    b.setAttribute('aria-label', 'Language');
    b.textContent = label();
    b.addEventListener('click', function () {
      cur = cur === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem(KEY, cur); } catch (e) {}
      sync(); translate();
    });
    document.body.appendChild(b);
    if (document.querySelector('.finish')) document.body.classList.add('lang-bar');
  }
  function run() {
    style(); collect(); inject(); sync();
    if (cur !== DEF) translate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(function () { collect(); sync(); if (cur !== DEF) translate(); }, 700);
})();
