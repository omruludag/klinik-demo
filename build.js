#!/usr/bin/env node
// Klinik demo site generator — no dependencies.
// Usage: node build.js            -> builds every clinics/*.json into dist/<slug>/
//        node build.js uludag-dis -> builds one clinic
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const only = process.argv[2];
const VER = Date.now().toString(36);

// ---------- helpers ----------
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const telHref = s => { const d = digits(s); return 'tel:+90' + d.replace(/^0/, ''); };
const waNum = s => '90' + digits(s).replace(/^0/, '');
const img = (url, w) => /^https:\/\/images\.unsplash\.com/.test(url) ? `${url}?w=${w}&q=78&auto=format&fit=crop` : url;
const mapsSearch = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const mapsDir = q => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q);
const mapsEmbed = q => 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&z=16&output=embed';
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
};

const ICONS = {
  team: '<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="7" r="3.5"/><path d="M22 19v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  pin: '<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
  heart: '<path d="M20.8 5.6a5.4 5.4 0 0 0-7.7 0L12 6.7l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.8-8.7a5.4 5.4 0 0 0 0-7.7z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12z"/>',
  tooth: '<path d="M7 3C4 3 3 6 4 9.5c.6 2 1.4 3 1.8 5 .5 3 1 6.5 2.7 6.5 1.6 0 1.6-3.4 2.1-5.3.3-1.2.8-1.7 1.4-1.7s1.1.5 1.4 1.7c.5 1.9.5 5.3 2.1 5.3 1.7 0 2.2-3.5 2.7-6.5.4-2 1.2-3 1.8-5C21 6 20 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>'
};
const icon = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.tooth}</svg>`;
const SVG = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>',
  wa: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.2 1.3 3.4c.2.2 2.3 3.5 5.6 4.9 2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.3z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.4" fill="currentColor"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg>',
  lr: '<svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>'
};

const initials = n => n.replace(/(Uzm|Dr|Dt|Prof|Doç)\.\s*/gi, '').trim().split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toLocaleUpperCase('tr');

function brandMark(c, cls) {
  return c.mark
    ? `<img class="${cls}" src="${esc(c.mark)}" alt="" width="64" height="50">`
    : `<span class="${cls} mark-fallback">${icon('tooth')}</span>`;
}

// ---------- template ----------
function render(c) {
  const col = Object.assign({ brand: '#2a9d8f', brandLight: '#7fd6c9', dark: '#0f2a3d', darker: '#0a1f2e' }, c.colors);
  const wa = waNum(c.whatsapp || c.phone);
  const waText = encodeURIComponent(`Merhaba, ${c.name} web sitesinden yazıyorum. Randevu almak istiyorum.`);
  const branches = c.branches || [];
  const mainAddr = branches[0] ? branches[0].address : `${c.district}, ${c.city}`;
  const hoursShort = (c.schedule || []).map(s => `${s.label} ${s.open} – ${s.close}`).join(' · ');
  const featured = c.services.filter(s => s.featured);
  const others = c.services.filter(s => !s.featured);
  const ba = c.beforeAfter || [];
  const titleTag = `${c.name} | ${c.city} ${c.district} Ağız ve Diş Sağlığı Polikliniği`;
  const desc = `${c.legalName || c.name} – ${c.city} ${c.district}. ${c.services.slice(0, 5).map(s => s.title).join(', ')}. Online randevu: ${c.phone}`;
  const ogImage = img(c.hero[0].image, 1200);

  const runtime = {
    name: c.name, wa, phone: c.phone,
    schedule: (c.schedule || []).map(s => ({ days: s.days, open: s.open, close: s.close })),
    branches: branches.map(b => b.name),
    services: c.services.map(s => s.title),
    beforeAfter: ba.map(b => ({ label: b.label, text: b.text, img: img(b.image, 1600) }))
  };

  const navTreat = c.services.slice(0, 8).map(s => `<a href="#tedaviler" data-randevu="${esc(s.title)}">${esc(s.title)}</a>`).join('');

  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titleTag)}</title>
<meta name="description" content="${esc(desc)}">
${c.demo ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta property="og:title" content="${esc(c.legalName || c.name)}">
<meta property="og:description" content="${esc(c.hero[0].title + ' ' + c.hero[0].accent + ' ' + c.hero[0].text)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="${col.dark}">
<link rel="icon" href="${esc(c.mark || '../assets/favicon.svg')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/style.css?v=${VER}">
<style>:root{--brand:${col.brand};--brand-l:${col.brandLight};--dark:${col.dark};--darker:${col.darker}}</style>
<link rel="preload" as="image" href="${esc(img(c.hero[0].image, 1900))}">
</head>
<body>
${c.demo ? `<div class="demo-ribbon" role="note">Bu sayfa <b>${esc(c.name)}</b> için hazırlanmış bir tanıtım (demo) çalışmasıdır. <button type="button" aria-label="Kapat" data-dismiss>×</button></div>` : ''}

<div class="topbar">
  <div class="wrap topbar-in">
    <span class="tb-item">${SVG.clock}${esc(hoursShort)}</span>
    <a class="tb-item hide-sm" href="${esc(mapsDir(branches[0] ? branches[0].mapQuery || branches[0].address : mainAddr))}" target="_blank" rel="noopener">${SVG.pin}${esc(branches.length > 1 ? branches.map(b => b.name).join(' · ') : mainAddr)}</a>
    <span class="tb-right">
      ${branches.map(b => `<a class="tb-item" href="${telHref(b.phone)}">${SVG.phone}${esc(b.phone)}</a>`).join('') || `<a class="tb-item" href="${telHref(c.phone)}">${SVG.phone}${esc(c.phone)}</a>`}
      ${c.instagram ? `<a class="tb-ig" href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener" aria-label="Instagram">${SVG.ig}</a>` : ''}
    </span>
  </div>
</div>

<header class="nav" id="top">
  <div class="nav-bar">
    <a class="brand" href="#top" aria-label="${esc(c.name)} ana sayfa">
      ${brandMark(c, 'brand-mark')}
      <span class="brand-txt"><b>${esc(c.name)}</b><small>${esc(c.tagline)}</small></span>
    </a>
    <nav class="links" aria-label="Ana menü">
      <a href="#top" class="active">Ana Sayfa</a>
      <a href="#hakkimizda">Kurumsal</a>
      <div class="has-drop">
        <a href="#tedaviler">Tedaviler ${SVG.chev}</a>
        <div class="drop">${navTreat}</div>
      </div>
      ${ba.length ? '<a href="#once-sonra">Önce &amp; Sonra</a>' : ''}
      ${(c.team || []).length ? '<a href="#hekimler">Hekimler</a>' : ''}
      ${branches.length > 1 ? '<a href="#subeler">Şubeler</a>' : ''}
      <a href="#sss">SSS</a>
      <a href="#iletisim">İletişim</a>
    </nav>
    <div class="nav-tools">
      <a href="${telHref(c.phone)}" aria-label="Telefonla arayın" title="${esc(c.phone)}">${SVG.phone}</a>
      <span class="sep"></span>
      <a href="https://wa.me/${wa}?text=${waText}" target="_blank" rel="noopener" aria-label="WhatsApp">${SVG.wa}</a>
      ${c.instagram ? `<span class="sep"></span><a href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener" aria-label="Instagram">${SVG.ig}</a>` : ''}
    </div>
    <button class="nav-cta" data-randevu><span>Randevu Al</span><i>${SVG.arrow}</i></button>
    <button class="burger" aria-label="Menüyü aç" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>

<main>
<!-- HERO SLIDER -->
<section class="hero" aria-roledescription="carousel" aria-label="Öne çıkanlar">
  ${c.hero.map((h, i) => `
  <article class="slide${i === 0 ? ' on' : ''}" aria-roledescription="slide" aria-label="${i + 1} / ${c.hero.length}"${i ? ' aria-hidden="true"' : ''}>
    <div class="slide-bg" style="background-image:url('${esc(img(h.image, 1900))}')"></div>
    <div class="wrap slide-in">
      <p class="eyebrow"><span class="rule"></span>${esc(h.eyebrow)}</p>
      <${i === 0 ? 'h1' : 'h2'} class="slide-title">${esc(h.title)}<br><em>${esc(h.accent)}</em></${i === 0 ? 'h1' : 'h2'}>
      <p class="slide-text">${esc(h.text)}</p>
      <div class="cta-row">
        <button class="btn btn-light" data-randevu>Online Randevu</button>
        <a class="btn btn-ghost" href="#tedaviler">Tedavilerimiz ${SVG.right}</a>
      </div>
    </div>
  </article>`).join('')}
  <div class="wrap hero-ctrl">
    <div class="bars">${c.hero.map((_, i) => `<button class="bar${i === 0 ? ' on' : ''}" aria-label="${i + 1}. slayta git"><i></i></button>`).join('')}</div>
    <button class="circ" data-dir="-1" aria-label="Önceki slayt">${SVG.left}</button>
    <button class="circ" data-dir="1" aria-label="Sonraki slayt">${SVG.right}</button>
  </div>
  <div class="wrap hero-card-wrap">
    ${c.rating ? `
    <a class="hero-card" href="${esc(c.rating.url || '#')}" target="_blank" rel="noopener">
      <b>${esc(c.rating.score)}</b><span><i class="stars">★★★★★</i><small>Google'da ${esc(c.rating.count)} hasta yorumu</small></span>
    </a>` : `
    <div class="hero-card">
      <span class="dot" id="openDot"></span><span><strong id="openTxt">${esc(hoursShort)}</strong><small>${branches.length > 1 ? branches.length + ' şube ile hizmetinizde' : esc(c.district + ', ' + c.city)}</small></span>
    </div>`}
  </div>
</section>

<!-- ABOUT -->
<section class="sec" id="hakkimizda">
  <div class="wrap about">
    <figure class="about-media reveal">
      <img src="${esc(img(c.about.image, 1100))}" alt="${esc(c.name)} klinik ortamı" loading="lazy">
      <figcaption><span>${icon('tooth')}</span><b>${esc(c.legalName || c.name)}</b></figcaption>
    </figure>
    <div class="about-copy">
      <p class="eyebrow dark reveal"><span class="rule"></span>${esc(c.about.eyebrow)}</p>
      <h2 class="reveal">${esc(c.about.title)}<br><em>${esc(c.about.accent)}</em></h2>
      <p class="muted reveal">${esc(c.about.text)}</p>
      <div class="feats">
        ${c.about.features.map((f, i) => `<div class="feat reveal d${i % 2}"><span class="feat-ic">${icon(f.icon)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}
      </div>
    </div>
  </div>
</section>

<!-- SERVICES -->
<section class="sec sec-alt" id="tedaviler">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow dark reveal"><span class="rule"></span>Tedavilerimiz</p>
        <h2 class="reveal">Sağlıklı ve estetik<br><em>bir gülüş için.</em></h2>
      </div>
      <button class="link-btn reveal" data-randevu>Randevu oluştur ${SVG.right}</button>
    </div>
    <div class="svc-grid">
      ${featured.map((s, i) => `
      <article class="svc reveal d${i % 4}">
        <div class="svc-img"><img src="${esc(img(s.image, 700))}" alt="${esc(s.title)}" loading="lazy"></div>
        <div class="svc-body">
          <span class="svc-no">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
          <button class="svc-link" data-randevu="${esc(s.title)}">Randevu al ${SVG.right}</button>
        </div>
      </article>`).join('')}
    </div>
    ${others.length ? `<div class="chips-row reveal">${others.map(s => `<button class="chip" data-randevu="${esc(s.title)}">${icon('tooth')}${esc(s.title)}</button>`).join('')}</div>` : ''}
  </div>
</section>

${ba.length ? `
<!-- BEFORE / AFTER -->
<section class="sec dark-sec" id="once-sonra">
  <div class="glow"></div>
  <div class="wrap ba-sec">
    <div class="ba-copy">
      <p class="eyebrow reveal"><span class="rule"></span>Öncesi &amp; Sonrası</p>
      <h2 class="reveal">Farkı<br><em>kendiniz görün.</em></h2>
      <p class="case-text reveal" id="caseText">${esc(ba[0].text)}</p>
      ${ba.length > 1 ? `<div class="tabs reveal" role="tablist" aria-label="Tedavi örnekleri">${ba.map((b, i) => `<button role="tab" aria-selected="${i === 0}" data-case="${i}">${esc(b.label)}</button>`).join('')}</div>` : ''}
      <button class="btn btn-light reveal" data-randevu>Ücretsiz Ön Görüşme</button>
    </div>
    <figure class="reveal d1">
      <div class="ba" data-ba id="caseBA" style="--pos:50%">
        <img class="ba-img" id="caseAfter" src="${esc(img(ba[0].image, 1600))}" alt="Tedavi sonrası görünüm" loading="lazy">
        <div class="ba-before"><img class="ba-img stained" id="caseBefore" src="${esc(img(ba[0].image, 1600))}" alt="" aria-hidden="true" loading="lazy"></div>
        <span class="ba-tag l">ÖNCESİ</span><span class="ba-tag r">SONRASI</span>
        <div class="ba-line"><span class="ba-knob">${SVG.lr}</span></div>
        <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Önce ve sonra karşılaştırma kaydırıcısı">
      </div>
      <figcaption>✦ <span id="caseLabel">${esc(ba[0].label)}</span> · <i>temsili görsel</i></figcaption>
    </figure>
  </div>
</section>` : ''}

${(c.team || []).length ? `
<!-- TEAM -->
<section class="sec" id="hekimler">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow dark reveal"><span class="rule"></span>Hekimlerimiz</p><h2 class="reveal">Gülüşünüz<br><em>emin ellerde.</em></h2></div></div>
    <div class="team">${c.team.map((t, i) => `<article class="doc reveal d${i % 4}">${t.image ? `<div class="doc-img"><img src="${esc(img(t.image, 600))}" alt="${esc(t.name)}" loading="lazy"></div>` : `<div class="doc-img doc-mono" aria-hidden="true"><span>${esc(initials(t.name))}</span></div>`}<h3>${esc(t.name)}</h3><p>${esc(t.title)}</p></article>`).join('')}</div>
  </div>
</section>` : ''}

${(c.reviews || []).length ? `
<!-- REVIEWS -->
<section class="sec sec-alt" id="yorumlar">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow dark reveal"><span class="rule"></span>Hasta Yorumları</p><h2 class="reveal">Gülümsemeler<br><em>anlatsın.</em></h2></div></div>
    <div class="reviews">${c.reviews.map((r, i) => `<blockquote class="rev reveal d${i % 3}"><i class="stars">★★★★★</i><p>“${esc(r.text)}”</p><footer><span>${esc(r.name[0])}</span><b>${esc(r.name)}</b><small>Google yorumu</small></footer></blockquote>`).join('')}</div>
  </div>
</section>` : ''}

<!-- BRANCHES / CONTACT -->
<section class="sec" id="${branches.length > 1 ? 'subeler' : 'iletisim'}">
  <div class="wrap">
    <div class="sec-head"><div>
      <p class="eyebrow dark reveal"><span class="rule"></span>${branches.length > 1 ? 'Şubelerimiz' : 'Bize Ulaşın'}</p>
      <h2 class="reveal">${branches.length > 1 ? `${branches.length} şube,<br><em>aynı özen.</em>` : `Size bir<br><em>telefon uzaktayız.</em>`}</h2>
    </div></div>
    <div class="branches">
      <div class="br-list">
        ${branches.map((b, i) => `
        <article class="br reveal d${i % 2}${i === 0 ? ' on' : ''}" data-map="${esc(mapsEmbed(b.mapQuery || b.address))}" tabindex="0">
          <span class="br-no">${String(i + 1).padStart(2, '0')}</span>
          <div>
            <h3>${esc(b.name)}</h3>
            <p>${esc(b.address)}</p>
            <div class="br-actions">
              <a href="${telHref(b.phone)}">${SVG.phone}${esc(b.phone)}</a>
              <a href="${esc(mapsDir(b.mapQuery || b.address))}" target="_blank" rel="noopener">${SVG.pin}Yol tarifi</a>
            </div>
          </div>
        </article>`).join('')}
        <div class="hours reveal">
          <h3>${SVG.clock} Çalışma Saatleri</h3>
          <ul>${(c.schedule || []).map(s => `<li><span>${esc(s.label)}</span><b>${esc(s.open)} – ${esc(s.close)}</b></li>`).join('')}</ul>
        </div>
      </div>
      <div class="map reveal d1">
        <iframe id="brMap" title="${esc(c.name)} harita" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapsEmbed(branches[0] ? branches[0].mapQuery || branches[0].address : mainAddr))}"></iframe>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="sec sec-alt" id="sss">
  <div class="wrap faq-wrap">
    <div>
      <p class="eyebrow dark reveal"><span class="rule"></span>Sıkça Sorulanlar</p>
      <h2 class="reveal">Aklınızdaki<br><em>sorular.</em></h2>
      <p class="muted reveal">Cevabını bulamadığınız bir soru mu var? Bize WhatsApp'tan yazın.</p>
      <a class="btn btn-wa reveal" href="https://wa.me/${wa}?text=${waText}" target="_blank" rel="noopener">${SVG.wa} WhatsApp'tan Sorun</a>
    </div>
    <div class="faq">
      ${c.faq.map((f, i) => `<details class="reveal"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
    </div>
  </div>
</section>

<!-- CTA -->
<section class="cta-band" id="${branches.length > 1 ? 'iletisim' : 'randevu-cta'}">
  <div class="glow"></div>
  <div class="wrap cta-in reveal">
    <div>
      <p class="eyebrow"><span class="rule"></span>Randevu</p>
      <h2>Gülüşünüz için<br><em>ilk adımı atın.</em></h2>
    </div>
    <div class="cta-actions">
      <button class="btn btn-accent" data-randevu>Online Randevu Al ${SVG.right}</button>
      <a class="btn btn-ghost" href="${telHref(c.phone)}">${SVG.phone} ${esc(c.phone)}</a>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <div class="brand light">${brandMark(c, 'brand-mark')}<span class="brand-txt"><b>${esc(c.name)}</b><small>${esc(c.tagline)}</small></span></div>
      <p>${esc(c.legalName || c.name)} — ${esc(c.city)} ${esc(c.district)}.</p>
      ${c.instagram ? `<a class="foot-ig" href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener">${SVG.ig} @${esc(c.instagram)}</a>` : ''}
    </div>
    <div><h4>Tedaviler</h4><ul>${c.services.slice(0, 6).map(s => `<li><button data-randevu="${esc(s.title)}">${esc(s.title)}</button></li>`).join('')}</ul></div>
    <div><h4>İletişim</h4><ul>
      ${branches.map(b => `<li><a href="${telHref(b.phone)}">${esc(b.name)}: ${esc(b.phone)}</a></li>`).join('')}
      ${c.whatsapp ? `<li><a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp: ${esc(c.whatsapp)}</a></li>` : ''}
      ${c.email ? `<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ''}
    </ul></div>
    <div><h4>Çalışma Saatleri</h4><ul>${(c.schedule || []).map(s => `<li>${esc(s.label)}: ${esc(s.open)} – ${esc(s.close)}</li>`).join('')}</ul></div>
  </div>
  <div class="wrap foot-bottom">
    <span>© <span class="yr"></span> ${esc(c.legalName || c.name)}</span>
    <span>${c.demo ? 'Tanıtım amaçlı demo · Görseller temsilidir' : 'Görseller temsilidir'}</span>
  </div>
</footer>

<a class="fab" href="https://wa.me/${wa}?text=${waText}" target="_blank" rel="noopener" aria-label="WhatsApp ile yazın">${SVG.wa}</a>

<!-- APPOINTMENT -->
<dialog class="rdv" id="rdv" aria-labelledby="rdvTitle">
  <form class="rdv-card" id="rdvForm" novalidate>
    <button type="button" class="rdv-x" data-close aria-label="Kapat">×</button>
    <div class="rdv-head">
      <p class="eyebrow"><span class="rule"></span>Online Randevu · ${esc(c.name)}</p>
      <h2 id="rdvTitle">Size uygun saati <em>seçin.</em></h2>
      <ol class="rdv-steps" aria-hidden="true"><li class="on">Tedavi</li><li>Gün &amp; Saat</li><li>Bilgiler</li></ol>
    </div>
    <div class="rdv-body">
      <fieldset class="rdv-step on" data-step="1">
        ${branches.length > 1 ? `<legend>Şube</legend><div class="chips" id="rdvBranch">${branches.map((b, i) => `<label><input type="radio" name="sube" value="${esc(b.name)}"${i === 0 ? ' checked' : ''}><span>${esc(b.name)}</span></label>`).join('')}</div><legend class="mt">Hangi konuda randevu almak istiyorsunuz?</legend>` : '<legend>Hangi konuda randevu almak istiyorsunuz?</legend>'}
        <div class="chips" id="rdvTreat">
          <label><input type="radio" name="tedavi" value="Muayene &amp; Kontrol"><span>Muayene &amp; Kontrol</span></label>
          <label><input type="radio" name="tedavi" value="Diş Ağrısı / Acil"><span>Ağrı / Acil</span></label>
          ${c.services.map(s => `<label><input type="radio" name="tedavi" value="${esc(s.title)}"><span>${esc(s.title)}</span></label>`).join('')}
        </div>
        <p class="rdv-note" id="rdvUrgent" hidden>Şiddetli ağrı, şişlik veya kanama varsa beklemeyin: <a href="${telHref(c.phone)}">${esc(c.phone)}</a> numarasını hemen arayın.</p>
      </fieldset>
      <fieldset class="rdv-step" data-step="2">
        <legend>Gün seçin</legend>
        <div class="days" id="rdvDays"></div>
        <legend class="mt">Saat seçin</legend>
        <div class="slots" id="rdvSlots"></div>
      </fieldset>
      <fieldset class="rdv-step" data-step="3">
        <legend>İletişim bilgileriniz</legend>
        <div class="fields">
          <label class="f"><span>Ad Soyad</span><input name="ad" autocomplete="name" required placeholder="Adınız ve soyadınız"></label>
          <label class="f"><span>Telefon</span><input name="tel" type="tel" inputmode="tel" autocomplete="tel" required placeholder="05xx xxx xx xx"></label>
          <label class="f full"><span>Notunuz <small>(isteğe bağlı)</small></span><textarea name="not" rows="3" placeholder="Şikayetinizi kısaca yazabilirsiniz"></textarea></label>
        </div>
        <dl class="summary" id="rdvSummary"></dl>
      </fieldset>
      <p class="rdv-err" id="rdvErr" role="alert"></p>
    </div>
    <div class="rdv-foot">
      <button type="button" class="btn btn-line" id="rdvBack">Geri</button>
      <button type="button" class="btn btn-accent" id="rdvNext">Devam</button>
      <button type="submit" class="btn btn-wa" id="rdvSend" hidden>${SVG.wa} WhatsApp ile Gönder</button>
    </div>
    <div class="rdv-done" id="rdvDone" hidden>
      <div class="ok">✓</div>
      <h3>Talebiniz hazırlandı</h3>
      <p>WhatsApp açıldı; mesajı göndermeniz yeterli. Kliniğimiz randevunuzu en kısa sürede onaylayacaktır.</p>
      <p class="small">WhatsApp açılmadıysa <a id="rdvWaLink" href="#" target="_blank" rel="noopener">buraya dokunun</a> veya <a href="${telHref(c.phone)}">${esc(c.phone)}</a> numarasını arayın.</p>
      <button type="button" class="btn btn-accent" data-close>Tamam</button>
    </div>
  </form>
</dialog>

<script id="cfg" type="application/json">${JSON.stringify(runtime).replace(/</g, '\\u003c')}</script>
<script src="../assets/main.js?v=${VER}"></script>
</body>
</html>
`;
}

// ---------- build ----------
if (!only) fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

const files = fs.readdirSync(path.join(ROOT, 'clinics')).filter(f => f.endsWith('.json'));
let built = 0;
for (const f of files) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'clinics', f), 'utf8'));
  c.slug = c.slug || f.replace(/\.json$/, '');
  if (only && c.slug !== only) continue;
  const out = path.join(DIST, c.slug);
  fs.mkdirSync(out, { recursive: true });
  const assetDir = path.join(ROOT, 'clinics', c.slug);
  if (fs.existsSync(assetDir)) copyDir(assetDir, out);
  fs.writeFileSync(path.join(out, 'index.html'), render(c));
  console.log('✓', c.slug, '→', path.relative(ROOT, path.join(out, 'index.html')));
  built++;
}

// Root page: neutral, does not list clients
fs.writeFileSync(path.join(DIST, 'index.html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Klinik Web Tasarım</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f2a3d;color:#fff;font:16px/1.6 system-ui,sans-serif;text-align:center;padding:16px}h1{font-weight:600;font-size:1.6rem;margin:0 0 .4rem}p{opacity:.7;margin:0}</style></head>
<body><div><h1>Diş Klinikleri için Web Tasarım</h1><p>Size özel hazırlanan demo bağlantısını kullanın.</p></div></body></html>`);
console.log(`\n${built} demo oluşturuldu → dist/`);
