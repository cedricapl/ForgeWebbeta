/* ForgeWeb : comportement commun (langue, menu, animations, formulaire). Aucune dépendance. */
(function () {
  'use strict';
  var CFG = window.FORGEWEB || {};
  var DICT = window.I18N || { fr: {}, en: {} };
  var lang = 'fr';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function t(key) {
    var d = DICT[lang] && DICT[lang][key];
    return d != null ? d : (DICT.fr[key] != null ? DICT.fr[key] : key);
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Langue ---------- */
  function splitWords(el, text) {
    el.textContent = '';
    text.split(' ').forEach(function (word, i) {
      var outer = document.createElement('span'); outer.className = 'w';
      var inner = document.createElement('span'); inner.style.setProperty('--i', i); inner.textContent = word;
      outer.appendChild(inner); el.appendChild(outer); el.appendChild(document.createTextNode(' '));
    });
  }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'fr';
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      var txt = t(el.getAttribute('data-i18n'));
      if (el.hasAttribute('data-split') && !reduce) splitWords(el, txt); else el.textContent = txt;
    });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    var page = document.body.getAttribute('data-page') || 'home';
    document.title = t('title_' + page);
    var meta = $('meta[name="description"]'); if (meta) meta.setAttribute('content', t('desc_' + page));
    var btn = $('#langBtn'); if (btn) { btn.textContent = t('lang_btn'); btn.setAttribute('aria-label', t('lang_label')); }
    store('fw-lang', lang);
  }

  function fillConfig() {
    $$('[data-cfg]').forEach(function (el) { var v = CFG[el.getAttribute('data-cfg')]; if (v) el.textContent = v; });
    $$('[data-cfg-href]').forEach(function (el) {
      var kind = el.getAttribute('data-cfg-href');
      if (kind === 'wa' && CFG.whatsapp) el.setAttribute('href', 'https://wa.me/' + CFG.whatsapp);
      if (kind === 'mail' && CFG.email) el.setAttribute('href', 'mailto:' + CFG.email);
    });
  }

  /* ---------- Menu mobile ---------- */
  function initNav() {
    var burger = $('#burger'), nav = $('#nav');
    if (!burger || !nav) return;
    function close() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- Apparitions au défilement ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) { items.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Bandeau défilant ---------- */
  function initMarquee() {
    var track = $('.track'); if (!track) return;
    var clone = track.cloneNode(true);
    $$('span', clone).forEach(function (s) { s.setAttribute('aria-hidden', 'true'); });
    Array.prototype.slice.call(clone.children).forEach(function (c) { track.appendChild(c); });
  }

  /* ---------- Formes liquides du héros ---------- */
  function initBlobs() {
    var hero = $('.hero, .page-hero'); var bm = $('.bm'); if (!hero || !bm || reduce) return;
    var tx = hero.clientWidth * 0.6, ty = hero.clientHeight * 0.4, x = tx, y = ty, running = false;
    function frame() {
      x += (tx - x) * 0.085; y += (ty - y) * 0.085;
      bm.style.transform = 'translate(' + (x - 75) + 'px,' + (y - 75) + 'px)';
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) requestAnimationFrame(frame); else running = false;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!running) { running = true; requestAnimationFrame(frame); }
    });
    bm.style.transform = 'translate(' + (x - 75) + 'px,' + (y - 75) + 'px)';
  }

  /* ---------- Curseur doux ---------- */
  function initCursor() {
    if (!finePointer || reduce) return;
    var c = document.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var tx = 0, ty = 0, x = 0, y = 0, running = false;
    function frame() {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      c.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) requestAnimationFrame(frame); else running = false;
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY; c.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(frame); }
    });
    document.addEventListener('pointerover', function (e) {
      c.classList.toggle('big', !!e.target.closest('a, button, summary, .tilt, input, select, textarea'));
    });
    document.addEventListener('pointerleave', function () { c.classList.remove('on'); });
  }

  /* ---------- Démos du laboratoire ---------- */
  function initDemos() {
    $$('.tilt').forEach(function (card) {
      var stage = card.closest('.stage') || card;
      stage.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1), py = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
        card.style.transform = 'rotateX(' + ((0.5 - py) * 26) + 'deg) rotateY(' + ((px - 0.5) * 26) + 'deg)';
        card.style.setProperty('--gx', px * 100 + '%'); card.style.setProperty('--gy', py * 100 + '%');
      });
      stage.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    $$('.stage-magnet').forEach(function (stage) {
      var btn = $('.magnet', stage);
      stage.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < 170) btn.style.transform = 'translate(' + dx * 0.38 + 'px,' + dy * 0.38 + 'px)'; else btn.style.transform = '';
      });
      stage.addEventListener('pointerleave', function () { btn.style.transform = ''; });
      btn.addEventListener('click', function () {
        if (reduce || !btn.animate) return;
        var colors = ['#7E7EFF', '#F894C0', '#FFC8A2', '#BDEFE0'];
        for (var i = 0; i < 14; i++) {
          var dot = document.createElement('span'); var a = (i / 14) * Math.PI * 2, d = 70 + Math.random() * 50;
          dot.style.cssText = 'position:absolute;left:50%;top:50%;width:12px;height:12px;border-radius:50%;pointer-events:none;background:' + colors[i % 4];
          stage.appendChild(dot);
          var an = dot.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px), calc(-50% + ' + Math.sin(a) * d + 'px)) scale(0.2)', opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
          an.onfinish = (function (el) { return function () { el.remove(); }; })(dot);
        }
      });
    });

    $$('.hue').forEach(function (r) {
      var stage = r.closest('.demo').querySelector('.stage-blob');
      r.addEventListener('input', function () { stage.style.setProperty('--h', r.value); });
    });

    $$('.scramble').forEach(function (el) {
      var busy = false, chars = '·+*#%&?';
      function run() {
        if (busy || reduce) return; busy = true;
        var target = t('d4_word'), frames = 0, total = 22;
        var timer = setInterval(function () {
          frames++;
          var out = '';
          for (var i = 0; i < target.length; i++) out += (i < (frames / total) * target.length) ? target[i] : chars[Math.floor(Math.random() * chars.length)];
          el.textContent = out;
          if (frames >= total) { clearInterval(timer); el.textContent = target; busy = false; }
        }, 32);
      }
      ['pointerenter', 'focus', 'click'].forEach(function (ev) { el.addEventListener(ev, run); });
    });
  }

  /* ---------- Progression des étapes ---------- */
  function initSteps() {
    var box = $('.steps'); if (!box) return;
    var steps = $$('.step', box), ticking = false;
    function update() {
      ticking = false;
      var r = box.getBoundingClientRect(), vh = window.innerHeight, line = vh * 0.62;
      var p = Math.min(Math.max((line - r.top) / r.height, 0), 1);
      box.style.setProperty('--p', p.toFixed(3));
      steps.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top + 31 < line); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update); update();
  }

  /* ---------- Formulaire de contact ---------- */
  function initForm() {
    var form = $('#contactForm'); if (!form) return;
    var note = $('#formNote');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim(), reach = form.elements.reach.value.trim(), msg = form.elements.message.value.trim();
      var type = form.elements.type.value ? form.elements.type.options[form.elements.type.selectedIndex].text : '';
      if (!name || !msg) { note.textContent = t('f_missing'); form.elements[!name ? 'name' : 'message'].focus(); return; }
      var lines = [t('wa_hello') + ' ' + name + '.'];
      if (type) lines.push(t('wa_type') + ' : ' + type + '.');
      lines.push(t('wa_proj') + ' : ' + msg);
      if (reach) lines.push(t('wa_reach') + ' : ' + reach);
      var text = encodeURIComponent(lines.join('\n'));
      note.textContent = t('f_ok');
      window.open('https://wa.me/' + (CFG.whatsapp || '') + '?text=' + text, '_blank', 'noopener');
    });
  }

  /* ---------- Démarrage ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var q = new URLSearchParams(location.search).get('lang');
    var start = q === 'en' || q === 'fr' ? q : (store('fw-lang') || 'fr');
    initMarquee();
    fillConfig();
    applyLang(start);
    var btn = $('#langBtn'); if (btn) btn.addEventListener('click', function () { applyLang(lang === 'fr' ? 'en' : 'fr'); });
    initNav(); initReveal(); initBlobs(); initCursor(); initDemos(); initSteps(); initForm();
  });
})();
