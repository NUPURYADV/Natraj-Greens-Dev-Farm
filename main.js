/* Natraj Greens Dev Farm – small, dependency-free enhancements.
   The site works without this file; it only adds polish. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  var header = document.querySelector('header');
  var menu = document.getElementById('menu');
  var burger = document.querySelector('.burger');
  var floatBtn = document.querySelector('.float');

  /* ---------- 1. Mobile menu: close on link click / Esc / outside click ---------- */
  function setMenu(open) {
    if (!menu) return;
    menu.checked = open;
    if (burger) burger.textContent = open ? 'Close' : 'Menu';
  }
  if (menu) {
    menu.addEventListener('change', function () { setMenu(menu.checked); });
    document.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.checked) { setMenu(false); menu.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.checked && header && !header.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && menu.checked) setMenu(false);
    });
  }

  /* ---------- 2. Scroll progress bar ---------- */
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* ---------- 3. Scroll-driven bits, run once per animation frame ---------- */
  var heroImg = document.querySelector('.hero figure img');
  var supportsTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  var needParallax = !!heroImg && !supportsTimeline && !reduceMotion;
  var lastY = window.pageYOffset;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    bar.style.setProperty('transform', 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')');

    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      var goingDown = y > lastY + 4;
      var goingUp = y < lastY - 4;
      var menuOpen = menu && menu.checked;
      if (y < 120 || goingUp || menuOpen) header.classList.remove('is-hidden');
      else if (goingDown) header.classList.add('is-hidden');
    }
    if (floatBtn) floatBtn.classList.toggle('is-shown', y > window.innerHeight * 0.5);

    /* Fallback hero parallax for browsers without CSS scroll timelines */
    if (needParallax && y < window.innerHeight * 1.2) {
      var p = Math.min(y / window.innerHeight, 1);
      heroImg.style.setProperty('transform', 'translate3d(0,' + (p * 16) + '%,0) scale(' + (1 + p * 0.12) + ')');
    }
    lastY = y;
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  /* ---------- 4. Reveal elements as they scroll into view ---------- */
  var revealSelectors = [
    '.about .split > div > *',
    '.fac h2', '.fac li',
    '.pin h2', '.pin > p', '.item',
    '.why h2', '.why li',
    '.gal h2', '.gal > .wrap > p',
    '.loc h2', '.loc p', '.loc .btn',
    '.contact .cols > div > *', '.contact address'
  ].join(',');
  var revealEls = document.querySelectorAll(revealSelectors);

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach(function (el) {
      el.classList.add('reveal');
      /* small stagger for siblings in the same list/grid */
      var siblings = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.matches(revealSelectors);
      }) : [];
      var i = siblings.indexOf(el);
      if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's');
      io.observe(el);
    });
  }

  /* ---------- 5. Images fade in when loaded ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete && img.naturalWidth > 0) return;       /* already there */
    img.classList.add('img-fade');
    var done = function () { img.classList.add('is-loaded'); };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });      /* missing photo: just show the green block */
  });

  /* ---------- 6. Highlight the nav link of the section you're reading ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('nav a[href^="#"]:not(.btn)'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
          var a = map[entry.target.id];
          if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 7. Anchor links: keep header visible state sensible ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      /* header hides on downward scroll; during a jump to a section keep it tucked away */
      lastY = window.pageYOffset;
    });
  });
})();