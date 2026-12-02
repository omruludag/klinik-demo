(function () {
  'use strict';
  var CFG = JSON.parse(document.getElementById('cfg').textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var toMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var istNow = function () { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' })); };
  var hoursFor = function (dow) {
    for (var i = 0; i < CFG.schedule.length; i++) if (CFG.schedule[i].days.indexOf(dow) > -1) return CFG.schedule[i];
    return null;
  };

  // Demo ribbon
  var rib = $('.demo-ribbon');
  if (rib) $('[data-dismiss]', rib).addEventListener('click', function () { rib.remove(); });

  // ---------- Hero slider ----------
  var hero = $('.hero'), slides = $$('.slide', hero), bars = $$('.bar', hero), cur = 0, timer = null, DUR = 6500;
  function go(i) {
    if (!slides.length) return;
    i = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); });
    bars.forEach(function (b, k) { b.classList.remove('on', 'done'); if (k < i) b.classList.add('done'); });
    void (bars[i] && bars[i].offsetWidth);
    if (bars[i]) bars[i].classList.add('on');
    cur = i; schedule();
  }
  function schedule() { clearTimeout(timer); if (!reduce && slides.length > 1) timer = setTimeout(function () { go(cur + 1); }, DUR); }
  hero.style.setProperty('--dur', DUR + 'ms');
  bars.forEach(function (b, k) { b.addEventListener('click', function () { go(k); }); });
  $$('.circ', hero).forEach(function (b) { b.addEventListener('click', function () { go(cur + +b.dataset.dir); }); });
  var sx = null;
  hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
  document.addEventListener('visibilitychange', function () { document.hidden ? clearTimeout(timer) : schedule(); });
  slides.slice(1).forEach(function (s) { var bg = $('.slide-bg', s); var u = bg.style.backgroundImage.slice(5, -2); var im = new Image(); im.src = u; });
  go(0);

  // Open / closed indicator
  var dot = $('#openDot'), txt = $('#openTxt');
  if (dot && txt) {
    var n = istNow(), h = hoursFor(n.getDay()), m = n.getHours() * 60 + n.getMinutes();
    if (h && m >= toMin(h.open) && m < toMin(h.close)) txt.textContent = 'Şu an açığız · Kapanış ' + h.close;
    else { dot.classList.add('closed'); txt.textContent = 'Şu an kapalıyız · Online randevu alın'; }
  }

  // ---------- Before / after ----------
  $$('[data-ba]').forEach(function (el) {
    var r = $('.ba-range', el);
    r.addEventListener('input', function () { el.style.setProperty('--pos', r.value + '%'); });
  });
  var tabs = $$('.tabs button');
  if (tabs.length) {
    var after = $('#caseAfter'), before = $('#caseBefore'), ct = $('#caseText'), cl = $('#caseLabel'), ba = $('#caseBA');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var c = CFG.beforeAfter[+b.dataset.case];
        tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        after.style.opacity = before.style.opacity = ct.style.opacity = 0;
        setTimeout(function () {
          after.src = before.src = c.img; ct.textContent = c.text; cl.textContent = c.label;
          $('.ba-range', ba).value = 50; ba.style.setProperty('--pos', '50%');
          after.style.opacity = before.style.opacity = ct.style.opacity = 1;
        }, 300);
      });
    });
  }

  // ---------- Branch map switch ----------
  var map = $('#brMap');
  $$('.br').forEach(function (b) {
    var pick = function (e) {
      if (e.target.closest('a')) return;
      $$('.br').forEach(function (x) { x.classList.toggle('on', x === b); });
      if (map.src !== b.dataset.map) map.src = b.dataset.map;
    };
    b.addEventListener('click', pick);
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
  });

  // ---------- Nav ----------
  var nav = $('.nav'), burger = $('.burger'), links = $('.links');
  addEventListener('scroll', function () { nav.classList.toggle('solid', scrollY > 60); }, { passive: true });
  var closeMenu = function () { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); };
  burger.addEventListener('click', function () { var o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('a', links).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var p = a.parentElement;
      if (p.classList.contains('has-drop') && burger.offsetParent !== null && !p.classList.contains('open')) { e.preventDefault(); p.classList.add('open'); return; }
      closeMenu();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) closeMenu(); });
  var spy = $$('.links > a, .has-drop > a');
  var onSpy = function () {
    var y = scrollY + 160, act = spy[0];
    spy.forEach(function (a) { var id = a.getAttribute('href'); if (id.length > 1 && id !== '#top') { var s = $(id); if (s && s.getBoundingClientRect().top + scrollY <= y) act = a; } });
    spy.forEach(function (a) { a.classList.toggle('active', a === act); });
  };
  addEventListener('scroll', onSpy, { passive: true }); onSpy();

  // ---------- Reveal ----------
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else $$('.reveal').forEach(function (el) { el.classList.add('in'); });

  $$('.yr').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  // ---------- Appointment ----------
  var dlg = $('#rdv'), form = $('#rdvForm');
  var stepEls = $$('.rdv-step', form), dots = $$('.rdv-steps li', form);
  var back = $('#rdvBack'), next = $('#rdvNext'), send = $('#rdvSend'), err = $('#rdvErr'), done = $('#rdvDone');
  var daysEl = $('#rdvDays'), slotsEl = $('#rdvSlots'), step = 1, SLOT = 30, AHEAD = 14;
  var DN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  var DL = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var MON = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var val = function (n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var escH = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function slotsFor(d, now) {
    var h = hoursFor(d.getDay()); if (!h) return [];
    var out = [], same = ymd(d) === ymd(now), nm = now.getHours() * 60 + now.getMinutes();
    for (var m = toMin(h.open); m + SLOT <= toMin(h.close); m += SLOT) out.push({ t: pad(Math.floor(m / 60)) + ':' + pad(m % 60), off: same && m < nm + 60 });
    return out;
  }
  function buildDays() {
    var now = istNow(), html = '', first = null;
    for (var i = 0; i < AHEAD; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var s = slotsFor(d, now), open = s.some(function (x) { return !x.off; });
      if (open && !first) first = ymd(d);
      var lab = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : DN[d.getDay()];
      html += '<label><input type="radio" name="gun" value="' + ymd(d) + '"' + (open ? '' : ' disabled') + (ymd(d) === first && open ? ' checked' : '') + '><span>' + lab + '<b>' + d.getDate() + '</b>' + MON[d.getMonth()].slice(0, 3) + '</span></label>';
    }
    daysEl.innerHTML = html; buildSlots();
  }
  function buildSlots() {
    var g = val('gun'); if (!g) { slotsEl.innerHTML = '<p class="empty">Uygun gün bulunamadı.</p>'; return; }
    var s = slotsFor(parse(g), istNow());
    slotsEl.innerHTML = s.length ? s.map(function (x) { return '<label><input type="radio" name="saat" value="' + x.t + '"' + (x.off ? ' disabled' : '') + '><span>' + x.t + '</span></label>'; }).join('') : '<p class="empty">Bu gün kapalıyız.</p>';
  }
  daysEl.addEventListener('change', buildSlots);
  var fmt = function (v) { var d = parse(v); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + DL[d.getDay()]; };

  function show(n) {
    step = n; err.textContent = '';
    stepEls.forEach(function (s) { s.classList.toggle('on', +s.dataset.step === n); });
    dots.forEach(function (d, i) { d.classList.toggle('on', i < n); });
    back.style.visibility = n === 1 ? 'hidden' : 'visible';
    next.hidden = n === 3; send.hidden = n !== 3;
    if (n === 3) {
      $('#rdvSummary').innerHTML = (val('sube') ? '<dt>Şube</dt><dd>' + escH(val('sube')) + '</dd>' : '') +
        '<dt>Tedavi</dt><dd>' + escH(val('tedavi')) + '</dd><dt>Tarih</dt><dd>' + fmt(val('gun')) + '</dd><dt>Saat</dt><dd>' + val('saat') + '</dd>';
      setTimeout(function () { form.ad.focus(); }, 60);
    }
  }
  next.addEventListener('click', function () {
    if (step === 1 && !val('tedavi')) { err.textContent = 'Lütfen bir tedavi seçin.'; return; }
    if (step === 2 && !val('saat')) { err.textContent = 'Lütfen uygun bir saat seçin.'; return; }
    show(step + 1);
  });
  back.addEventListener('click', function () { show(Math.max(1, step - 1)); });
  $('#rdvTreat').addEventListener('change', function () { $('#rdvUrgent').hidden = val('tedavi') !== 'Diş Ağrısı / Acil'; err.textContent = ''; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ad = form.ad.value.trim(), tel = form.tel.value.replace(/\D/g, '');
    form.ad.classList.toggle('bad', ad.length < 3); form.tel.classList.toggle('bad', tel.length < 10);
    if (ad.length < 3) { err.textContent = 'Lütfen adınızı ve soyadınızı yazın.'; form.ad.focus(); return; }
    if (tel.length < 10) { err.textContent = 'Lütfen geçerli bir telefon numarası yazın.'; form.tel.focus(); return; }
    var msg = 'Merhaba, web siteniz üzerinden randevu talep ediyorum.\n\n' +
      (val('sube') ? '🏥 Şube: ' + val('sube') + '\n' : '') +
      '🦷 Tedavi: ' + val('tedavi') + '\n📅 Tarih: ' + fmt(val('gun')) + '\n🕒 Saat: ' + val('saat') +
      '\n👤 Ad Soyad: ' + ad + '\n📞 Telefon: ' + form.tel.value.trim() +
      (form.not.value.trim() ? '\n📝 Not: ' + form.not.value.trim() : '');
    var url = 'https://wa.me/' + CFG.wa + '?text=' + encodeURIComponent(msg);
    $('#rdvWaLink').href = url;
    window.open(url, '_blank', 'noopener');
    $('.rdv-body', form).hidden = true; $('.rdv-foot', form).hidden = true; done.hidden = false;
  });

  function openRdv(treat) {
    form.reset();
    $('.rdv-body', form).hidden = false; $('.rdv-foot', form).hidden = false; done.hidden = true;
    $$('.bad', form).forEach(function (x) { x.classList.remove('bad'); });
    $('#rdvUrgent').hidden = true;
    buildDays();
    var start = 1;
    if (treat) {
      var opts = $$('input[name=tedavi]', form), hit = null;
      opts.forEach(function (o) { if (!hit && o.value === treat) hit = o; });
      opts.forEach(function (o) { if (!hit && (treat.indexOf(o.value) === 0 || o.value.indexOf(treat) === 0)) hit = o; });
      if (hit) { hit.checked = true; start = $('#rdvBranch') ? 1 : 2; }
    }
    show(start); closeMenu();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-randevu]');
    if (t) { e.preventDefault(); openRdv(t.getAttribute('data-randevu')); return; }
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  });
  if (location.hash === '#randevu') openRdv();
})();
