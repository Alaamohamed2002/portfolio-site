/* =============================================================================
   Page behaviour: nav state, mobile menu, scroll reveal, active section,
   copy-email, footer year. No dependencies.
   ============================================================================= */
(function () {
  'use strict';

  var doc = document;
  var nav = doc.getElementById('nav');
  var links = doc.getElementById('nav-links');
  var burger = doc.getElementById('burger');

  /* ---------- nav background on scroll ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  function closeMenu() {
    if (!links || !burger) return;
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    doc.body.classList.remove('menu-open');
  }
  function openMenu() {
    if (!links || !burger) return;
    links.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    doc.body.classList.add('menu-open');
  }
  if (burger && links) {
    burger.addEventListener('click', function () {
      if (links.classList.contains('is-open')) closeMenu();
      else openMenu();
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- scroll reveal ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* small stagger between siblings inside the same block */
  reveals.forEach(function (el) {
    var siblings = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal') : [el];
    var i = Array.prototype.indexOf.call(siblings, el);
    if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
  });

  var pending = reveals.slice();

  function revealPass() {
    var vh = window.innerHeight || 0;
    for (var i = pending.length - 1; i >= 0; i--) {
      var el = pending[i];
      if (el.getBoundingClientRect().top < vh - 40) {
        el.classList.add('is-in');
        pending.splice(i, 1);
      }
    }
  }

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
    pending = [];
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
        var at = pending.indexOf(entry.target);
        if (at > -1) pending.splice(at, 1);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });

    /* safety net: anything the observer misses still appears on scroll */
    var revealTick = false;
    window.addEventListener('scroll', function () {
      if (revealTick || !pending.length) return;
      revealTick = true;
      window.requestAnimationFrame(function () {
        revealPass();
        revealTick = false;
      });
    }, { passive: true });
    window.addEventListener('load', revealPass);
    revealPass();
  }

  /* ---------- active section in nav ---------- */
  var hero = doc.querySelector('.hero');
  var navLinks = links ? Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]')) : [];
  var sections = navLinks
    .map(function (a) { return doc.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function clearActive() {
    navLinks.forEach(function (a) { a.classList.remove('is-active'); });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (hero && window.scrollY < hero.offsetHeight - 140) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    window.addEventListener('scroll', function () {
      if (hero && window.scrollY < hero.offsetHeight - 140) clearActive();
    }, { passive: true });
  }

  /* ---------- copy email ---------- */
  var copyBtn = doc.getElementById('copy-mail');
  var status = doc.getElementById('copy-status');
  if (copyBtn) {
    var label = copyBtn.querySelector('.copy-label');
    var resetTimer = 0;

    var legacyCopy = function (text) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        doc.body.appendChild(ta);
        ta.select();
        var ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
        return ok;
      } catch (err) {
        return false;
      }
    };

    var announce = function (msg) {
      if (label) label.textContent = msg === 'Copied' ? 'Copied' : 'Copy';
      if (status) status.textContent = msg === 'Copied' ? 'Email address copied to your clipboard.' : 'Copy failed — the address is in the button, please select it manually.';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        if (label) label.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2600);
    };

    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-mail') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          announce('Copied');
        }).catch(function () {
          announce(legacyCopy(text) ? 'Copied' : 'Failed');
        });
      } else {
        announce(legacyCopy(text) ? 'Copied' : 'Failed');
      }
    });
  }

  /* ---------- footer year ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
