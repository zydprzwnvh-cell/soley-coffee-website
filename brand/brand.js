/* ═══════════════════════════════════════════════════════════
   SOLEY COFFEE ROASTERS — BRAND BOOK, LAID OPEN
   Header state, chapter spy, click-to-copy colour swatches.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var doc = document;
  var header = doc.getElementById('siteHeader');
  var toast = doc.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-on');
    }, 2200);
  }

  /* ── Header: solid once the cover is behind us ─────────── */
  function onScroll() {
    if (!header) return;
    var y = window.scrollY || window.pageYOffset || 0;
    header.classList.toggle('is-stuck', y > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Chapter spy: highlight the chapter you are reading ── */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav a[href^="#"]'));
  var sections = navLinks.map(function (a) {
    return doc.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      var current = null;
      sections.forEach(function (sec) {
        if (visible[sec.id]) current = sec.id;
      });
      navLinks.forEach(function (a) {
        if (current && a.getAttribute('href') === '#' + current) {
          a.setAttribute('aria-current', 'location');
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (sec) { spy.observe(sec); });
  }

  /* ── Copy helper with a fallback for older browsers ────── */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      try {
        if (doc.execCommand('copy')) resolve(); else reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
      doc.body.removeChild(ta);
    });
  }

  /* ── Colour swatches: click to copy the hex ────────────── */
  var swatches = Array.prototype.slice.call(doc.querySelectorAll('.swatch'));
  swatches.forEach(function (btn) {
    var name = btn.getAttribute('data-name') || 'Colour';
    var hex = btn.getAttribute('data-hex') || '';
    var copyLabel = btn.querySelector('.sw-copy');
    var resetTimer = null;

    btn.addEventListener('click', function () {
      copyText(hex).then(function () {
        swatches.forEach(function (other) {
          if (other !== btn) other.classList.remove('is-copied');
        });
        btn.classList.add('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copied';
        showToast(name + ' ' + hex + ' copied');
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          btn.classList.remove('is-copied');
          if (copyLabel) copyLabel.textContent = 'Copy';
        }, 1800);
      }).catch(function () {
        showToast('Could not copy — the code is ' + hex);
      });
    });
  });

  /* ── Download feedback (the link itself is a plain anchor,
        so it still saves the PDF with JavaScript off) ─────── */
  Array.prototype.slice.call(doc.querySelectorAll('[data-download]')).forEach(function (link) {
    link.addEventListener('click', function () {
      showToast('Opening the brand book — 8 pages, 4.2 MB');
    });
  });
})();
