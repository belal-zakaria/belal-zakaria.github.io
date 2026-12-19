(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* header state, mobile menu, CV menu */
  var head = $('.site-head'), nav = $('#nav'), menuBtn = $('.menu-btn');
  function onScroll() {
    if (head) head.classList.toggle('scrolled', window.scrollY > 8);
    var top = $('.totop'); if (top) top.classList.toggle('show', window.scrollY > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () {
    if (nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  }); });
  var cvBtn = $('.cv-btn'), cvList = $('.cv-list');
  function closeCv(focus) { if (!cvList) return; cvList.classList.remove('open'); cvBtn.setAttribute('aria-expanded', 'false'); if (focus) cvBtn.focus(); }
  if (cvBtn) {
    cvBtn.addEventListener('click', function (e) {
      e.stopPropagation(); var open = !cvList.classList.contains('open');
      cvList.classList.toggle('open', open); cvBtn.setAttribute('aria-expanded', String(open));
      if (open) { var f = $('a', cvList); if (f) f.focus(); }
    });
    cvList.addEventListener('keydown', function (e) {
      var items = $$('a', cvList), i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') closeCv(true);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('click', function (e) { if (!cvList.contains(e.target)) closeCv(false); });
  }
  var totop = $('.totop'); if (totop) totop.addEventListener('click', function () { window.scrollTo({ top: 0 }); $('#top').focus({ preventScroll: true }); });

  /* active section in the menu */
  var links = $$('#nav a[href^="#"]'), map = {};
  links.forEach(function (a) { (a.getAttribute('data-sections') || a.getAttribute('href').slice(1)).split(' ').forEach(function (id) { map[id] = a; }); });
  var secs = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var navTick = false;
  function setActive() {
    navTick = false;
    var line = window.innerHeight * 0.35, cur = null;
    secs.forEach(function (el) { if (el.getBoundingClientRect().top <= line) cur = el; });
    if (cur && cur.getBoundingClientRect().bottom < line) cur = null;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = document.getElementById('contact') || cur;
    links.forEach(function (l) { l.removeAttribute('aria-current'); });
    if (cur && map[cur.id]) map[cur.id].setAttribute('aria-current', 'true');
  }
  window.addEventListener('scroll', function () { if (!navTick) { navTick = true; requestAnimationFrame(setActive); } }, { passive: true });
  window.addEventListener('resize', setActive);
  setActive();
  if ('IntersectionObserver' in window) {

    var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { rv.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* copy citation */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = document.getElementById(b.getAttribute('data-copy')), txt = src ? src.textContent.trim().replace(/\s+/g, ' ') : '';
      var msg = $('#copy-msg');
      function done(ok) { if (msg) msg.textContent = ok ? 'Citation copied.' : 'Copy failed. Select the citation text instead.'; }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { done(document.execCommand('copy')); } catch (e) { done(false); } ta.remove(); }
    });
  });

  /* mobility map */
  var info = $('#map-info');
  $$('.map .mk').forEach(function (m) {
    function show() { if (info) { info.innerHTML = ''; var b = document.createElement('b'); b.textContent = m.getAttribute('data-title'); info.appendChild(b); info.appendChild(document.createElement('br')); info.appendChild(document.createTextNode(m.getAttribute('data-text'))); } }
    m.addEventListener('click', show); m.addEventListener('focus', show);
    m.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });

  /* ---------- embedded LiFePO4 demo ---------- */
  var lab = $('#lab'); if (!lab || !window.LFP) return;
  var fR = $('#f-range'), LR = $('#L-range'), TR = $('#T-range');
  var out = { f: $('#f-out'), L: $('#L-out'), T: $('#T-out'), phi: $('#r-phi'), open: $('#r-open'), phiT: $('#r-phiT'), phiTlab: $('#r-phiT-lab') };
  var svg = $('#chan-svg'), cases = $$('.cases button');
  function pct(x, d) { return (100 * x).toFixed(d == null ? 2 : d) + ' %'; }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  var ROWS = 14, W = 600, RH = 16, GAP = 7, PADL = 30;
  function draw(fPct, L, TC) {
    var r = LFP.model(fPct, L, TC, 720), N = Math.round(r.N), f = fPct / 100, rand = rng(20261219), g = r.Gamma * 720;
    var sx = (W - PADL - 6) / N, h = ROWS * (RH + GAP) + 26, parts = [];
    parts.push('<text x="' + PADL + '" y="12" font-size="10" fill="#556170" font-family="IBM Plex Mono,monospace">channel length ' + L + ' nm · ' + N + ' Li sites per channel</text>');
    for (var i = 0; i < ROWS; i++) {
      var y = 22 + i * (RH + GAP), bl = [];
      for (var k = 0; k < N; k++) if (rand() < f) bl.push(k);
      parts.push('<rect x="' + PADL + '" y="' + y + '" width="' + (N * sx) + '" height="' + RH + '" fill="#E2E8F0"/>');
      var first = bl.length ? bl[0] : N, last = bl.length ? bl[bl.length - 1] : -1;
      if (!bl.length) parts.push('<rect x="' + PADL + '" y="' + y + '" width="' + (N * sx) + '" height="' + RH + '" fill="#087F78"/>');
      else {
        parts.push('<rect x="' + PADL + '" y="' + y + '" width="' + (Math.min(first + g, N) * sx) + '" height="' + RH + '" fill="#9BD3CC"/>');
        parts.push('<rect x="' + (PADL + Math.max(0, last + 1 - g) * sx) + '" y="' + y + '" width="' + ((N - Math.max(0, last + 1 - g)) * sx) + '" height="' + RH + '" fill="#9BD3CC"/>');
        parts.push('<rect x="' + PADL + '" y="' + y + '" width="' + (first * sx) + '" height="' + RH + '" fill="#087F78"/>');
        parts.push('<rect x="' + (PADL + (last + 1) * sx) + '" y="' + y + '" width="' + ((N - last - 1) * sx) + '" height="' + RH + '" fill="#087F78"/>');
        bl.forEach(function (b) { parts.push('<rect x="' + (PADL + b * sx - 1) + '" y="' + (y - 2) + '" width="2.6" height="' + (RH + 4) + '" fill="#B87333"/>'); });
      }
    }
    parts.push('<rect x="' + (PADL - 5) + '" y="18" width="3" height="' + (ROWS * (RH + GAP)) + '" fill="#102A43"/><rect x="' + (PADL + N * sx + 2) + '" y="18" width="3" height="' + (ROWS * (RH + GAP)) + '" fill="#102A43"/>');
    parts.push('<text x="2" y="' + (22 + ROWS * (RH + GAP) / 2) + '" font-size="9" fill="#556170" font-family="IBM Plex Mono,monospace" transform="rotate(-90 9 ' + (22 + ROWS * (RH + GAP) / 2) + ')">(010) face</text>');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + h);
    svg.innerHTML = parts.join('');
    return r;
  }
  function update() {
    var f = +fR.value, L = +LR.value, T = +TR.value;
    out.f.textContent = f.toFixed(2) + ' %'; out.L.textContent = L + ' nm'; out.T.textContent = T + ' °C';
    var r = draw(f, L, T);
    out.phi.textContent = pct(r.phi); out.open.textContent = pct(r.Popen, r.Popen < 0.0001 ? 5 : 3);
    out.phiT.textContent = pct(r.phiT); out.phiTlab.textContent = 'Accessible after 720 s at ' + T + ' °C, φₜ';
    cases.forEach(function (b) { var c = LFP.CASES[+b.getAttribute('data-i')]; b.setAttribute('aria-pressed', String(Math.abs(c.f - f) < 1e-9 && c.L === L)); });
    fR.setAttribute('aria-valuetext', f.toFixed(2) + ' percent'); LR.setAttribute('aria-valuetext', L + ' nanometres'); TR.setAttribute('aria-valuetext', T + ' degrees Celsius');
  }
  [fR, LR, TR].forEach(function (el) { el.addEventListener('input', update); });
  cases.forEach(function (b) { b.addEventListener('click', function () { var c = LFP.CASES[+b.getAttribute('data-i')]; fR.value = c.f; LR.value = c.L; update(); }); });
  $$('[data-temp]').forEach(function (b) { b.addEventListener('click', function () { TR.value = b.getAttribute('data-temp'); update(); }); });
  /* case table values come from the model, not typed numbers */
  $$('[data-case-phi]').forEach(function (td) { var c = LFP.CASES[+td.getAttribute('data-case-phi')]; td.textContent = pct(LFP.model(c.f, c.L, 25, 0).phi, 1); });
  update();
})();

/* click-to-expand for the event group photographs */
(function () {
  var links = document.querySelectorAll('.eph-open');
  if (!links.length || typeof HTMLDialogElement !== 'function') return;
  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Enlarged photograph');
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'lb-close'; btn.setAttribute('aria-label', 'Close'); btn.textContent = '\u00d7';
  var img = document.createElement('img');
  var cap = document.createElement('p');
  dlg.appendChild(btn); dlg.appendChild(img); dlg.appendChild(cap);
  document.body.appendChild(dlg);
  btn.addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { img.removeAttribute('src'); });
  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var small = a.querySelector('img');
      img.src = a.getAttribute('href');
      img.alt = small ? small.alt : '';
      cap.textContent = small ? small.alt : '';
      dlg.showModal();
      btn.focus();
    });
  });
})();
