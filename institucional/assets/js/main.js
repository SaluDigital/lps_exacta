/* ==========================================================================
   Exacta Odontologia — links de WhatsApp, atribuição (UTM/GCLID),
   eventos no dataLayer e interações
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '5521971033866',
    message: 'Olá! Vim do Google e gostaria de agendar uma consulta.',
    treatmentMessage: 'Olá, gostaria de agendar uma consulta sobre {t} na Exacta.',
    paramKeys: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'],
    storageKey: 'exacta_attribution',
    storageDays: 90
  };

  window.dataLayer = window.dataLayer || [];

  /* ---------------- UTMs / GCLID ---------------- */
  var attribution = (function () {
    var url = new URLSearchParams(window.location.search);
    var found = {};
    CONFIG.paramKeys.forEach(function (k) { var v = url.get(k); if (v) found[k] = v; });
    try {
      if (Object.keys(found).length) {
        localStorage.setItem(CONFIG.storageKey, JSON.stringify({ params: found, expires: Date.now() + CONFIG.storageDays * 864e5 }));
        return found;
      }
      var data = JSON.parse(localStorage.getItem(CONFIG.storageKey) || 'null');
      return data && data.expires > Date.now() ? data.params : {};
    } catch (e) { return found; }
  })();

  if (Object.keys(attribution).length) {
    window.dataLayer.push(Object.assign({ event: 'attribution_ready' }, attribution));
  }

  document.querySelectorAll('a[data-keep-params]').forEach(function (a) {
    var qs = new URLSearchParams(attribution).toString();
    if (qs) a.setAttribute('href', a.getAttribute('href') + '?' + qs);
  });

  /* ---------------- WhatsApp ---------------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    var t = a.dataset.treatment;
    var msg = t ? CONFIG.treatmentMessage.replace('{t}', t) : CONFIG.message;
    a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.dataset.track = 'whatsapp';
  });

  /* ---------------- Rastreamento ---------------- */
  var EVENTS = { whatsapp: 'whatsapp_click', directions: 'directions_click', google_reviews: 'google_reviews_click' };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    var type = el.dataset.track;
    window.dataLayer.push(Object.assign({
      event: EVENTS[type] || 'cta_click',
      conversion_type: type,
      cta_location: el.dataset.cta || 'indefinido',
      link_url: el.getAttribute('href')
    }, attribution));
  }, true);

  /* ---------------- Menu mobile ---------------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- Cabeçalho e barra mobile ---------------- */
  var header = document.getElementById('header');
  var bar = document.querySelector('.mobile-bar');
  var heroCta = document.querySelector('.hero__cta');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    bar.classList.toggle('is-visible', heroCta.getBoundingClientRect().bottom < 0);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- Reveal ---------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- Mapa sob demanda ---------------- */
  var map = document.querySelector('.map iframe[data-src]');
  function loadMap() { map.src = map.dataset.src; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting) { loadMap(); obs.disconnect(); }
    }, { rootMargin: '300px' }).observe(map);
  } else { loadMap(); }

  /* ---------------- Galeria ampliada ---------------- */
  (function () {
    var box = document.getElementById('lightbox');
    var items = []; // fotos do grupo aberto (cada [data-gallery] é um grupo)
    var img = box.querySelector('img');
    var current = 0, last = null, x0 = null;
    function show(i) {
      current = (i + items.length) % items.length;
      img.src = items[current].dataset.full;
      img.alt = items[current].querySelector('img').alt;
    }
    function close() {
      box.hidden = true;
      document.body.style.overflow = '';
      if (last) last.focus();
    }
    document.querySelectorAll('[data-gallery] [data-full]').forEach(function (el) {
      el.addEventListener('click', function () {
        items = Array.prototype.slice.call(el.closest('[data-gallery]').querySelectorAll('[data-full]'));
        box.querySelectorAll('.lightbox__nav').forEach(function (n) { n.hidden = items.length < 2; });
        last = el; show(items.indexOf(el)); box.hidden = false;
        document.body.style.overflow = 'hidden';
        box.querySelector('.lightbox__close').focus();
      });
    });
    box.querySelector('.lightbox__close').addEventListener('click', close);
    box.querySelector('.lightbox__nav--prev').addEventListener('click', function () { show(current - 1); });
    box.querySelector('.lightbox__nav--next').addEventListener('click', function () { show(current + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    });
  })();

  /* ---------------- Cookies ---------------- */
  var cookie = document.getElementById('cookie');
  try {
    if (!localStorage.getItem('exacta_cookie_ok')) {
      cookie.hidden = false;
      document.getElementById('cookieOk').addEventListener('click', function () {
        localStorage.setItem('exacta_cookie_ok', '1');
        cookie.hidden = true;
      });
    }
  } catch (e) { /* storage indisponível */ }
})();
