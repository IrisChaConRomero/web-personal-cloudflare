/* ============================================================
   IRIS CHACÓN ROMERO — Sitio Web Personal
   script.js
   ============================================================ */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ──────────────────────────────────────────
     1. NAVBAR — fondo al hacer scroll y sección activa
  ────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);

    const y = window.scrollY + window.innerHeight * 0.35;
    let current = '';
    sections.forEach((s) => {
      if (y >= s.offsetTop) current = s.id;
    });
    navLinks.forEach((l) => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ──────────────────────────────────────────
     2. MENÚ MÓVIL
  ────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('nav-links');

  function setMenu(open) {
    hamburger.classList.toggle('open', open);
    navLinksEl.classList.toggle('open', open);
    navbar.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  hamburger.addEventListener('click', () => setMenu(!hamburger.classList.contains('open')));
  navLinksEl.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 920 && hamburger.classList.contains('open')) setMenu(false);
  });

  /* ──────────────────────────────────────────
     3. APARICIÓN AL HACER SCROLL
  ────────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(idx, 6) * 70}ms`;
        el.classList.add('visible');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ──────────────────────────────────────────
     4. TEXTO "SCRAMBLE" EN EL HERO (como Conquer Blocks)
  ────────────────────────────────────────── */
  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#01';
      this.update = this.update.bind(this);
    }
    setText(newText) {
      const oldText = this.el.textContent;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise((resolve) => (this.resolve = resolve));
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 18);
        const end = start + Math.floor(Math.random() * 22) + 8;
        this.queue.push({ from, to, start, end, char: '' });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }
    update() {
      let output = '';
      let complete = 0;
      for (const q of this.queue) {
        if (this.frame >= q.end) {
          complete++;
          output += q.to;
        } else if (this.frame >= q.start) {
          if (!q.char || Math.random() < 0.28) {
            q.char = this.chars[Math.floor(Math.random() * this.chars.length)];
          }
          output += `<span class="dud">${q.char}</span>`;
        } else {
          output += q.from === ' ' ? ' ' : '&nbsp;';
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
  }

  if (!prefersReduced) {
    document.querySelectorAll('.scramble').forEach((el, i) => {
      const text = el.dataset.text || el.textContent;
      el.textContent = '';
      const fx = new TextScramble(el);
      setTimeout(() => fx.setText(text), 250 + i * 380);
    });
  }

  /* ──────────────────────────────────────────
     5. ARTE ASCII "</>" GENERADO CON CANVAS
  ────────────────────────────────────────── */
  const asciiEl = document.getElementById('ascii-art');
  if (asciiEl) {
    const COLS = 62;
    const ROWS = 26;
    const ramp = ' .:-=+*#%@';

    function buildAscii() {
      const canvas = document.createElement('canvas');
      canvas.width = COLS;
      canvas.height = ROWS;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, COLS, ROWS);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Las celdas del texto son más altas que anchas → escalamos en X
      ctx.save();
      ctx.scale(1, 0.55);
      ctx.font = `800 ${ROWS * 1.55}px "Funnel Display", system-ui, sans-serif`;
      ctx.fillText('</>', COLS / 2, (ROWS / 0.55) / 2 + 1);
      ctx.restore();
      const data = ctx.getImageData(0, 0, COLS, ROWS).data;
      const grid = [];
      for (let y = 0; y < ROWS; y++) {
        const row = [];
        for (let x = 0; x < COLS; x++) {
          const v = data[(y * COLS + x) * 4] / 255;
          row.push(v);
        }
        grid.push(row);
      }
      return grid;
    }

    function render(grid, t) {
      let html = '';
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          let v = grid[y][x];
          if (v < 0.05) {
            html += Math.random() < 0.012 ? '<span class="warm">·</span>' : ' ';
            continue;
          }
          // Onda diagonal de brillo
          const wave = Math.sin((x + y * 1.6) * 0.18 - t * 0.0028);
          const idx = Math.min(ramp.length - 1, Math.max(1, Math.round(v * (ramp.length - 1) - (wave > 0.85 ? 2 : 0))));
          let ch = ramp[idx];
          if (Math.random() < 0.015) ch = '01'[Math.floor(Math.random() * 2)];
          if (wave > 0.93) html += `<span class="hot">${ch}</span>`;
          else if (wave > 0.82) html += `<span class="warm">${ch}</span>`;
          else html += ch;
        }
        html += '\n';
      }
      asciiEl.innerHTML = html;
    }

    const start = () => {
      const grid = buildAscii();
      if (prefersReduced) { render(grid, 0); return; }
      let running = false;
      let last = 0;
      const loop = (t) => {
        if (!running) return;
        if (t - last > 90) { render(grid, t); last = t; }
        requestAnimationFrame(loop);
      };
      const vis = new IntersectionObserver(([e]) => {
        const shouldRun = e.isIntersecting;
        if (shouldRun && !running) { running = true; requestAnimationFrame(loop); }
        else if (!shouldRun) running = false;
      });
      render(grid, 0);
      vis.observe(asciiEl);
    };

    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  }

  /* ──────────────────────────────────────────
     6. CONTADORES Y BARRA DE PROGRESO
  ────────────────────────────────────────── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    const suffix = el.dataset.suffix || '';
    const fmt = (n) => n.toLocaleString('es-ES') + suffix;
    if (prefersReduced) { el.textContent = fmt(target); return; }
    const duration = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const statsEl = document.getElementById('stats');
  const progressEl = document.querySelector('.progress-block');
  if ('IntersectionObserver' in window) {
    const once = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target === statsEl) {
          statsEl.querySelectorAll('[data-count]').forEach(animateCounter);
        } else {
          entry.target.classList.add('in');
        }
        once.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    if (statsEl) once.observe(statsEl);
    if (progressEl) once.observe(progressEl);
  } else if (progressEl) {
    progressEl.classList.add('in');
  }

  /* ──────────────────────────────────────────
     7. MODAL MEMORIA TÉCNICA TALENTPULSE
  ────────────────────────────────────────── */
  const modal = document.getElementById('master-modal');
  const modalClose = document.getElementById('modal-close-btn');
  let lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => modalClose && modalClose.focus(), 50);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-memoria]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
  });
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  /* ──────────────────────────────────────────
     8. AMPLIAR FOTOGRAFÍA
  ────────────────────────────────────────── */
  const photoTrigger = document.getElementById('profile-photo-trigger');
  const lightbox = document.getElementById('photo-lightbox');

  function openLightbox() {
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  if (photoTrigger && lightbox) {
    photoTrigger.addEventListener('click', openLightbox);
    photoTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); }
    });
    lightbox.addEventListener('click', closeLightbox);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('active')) closeModal();
    if (lightbox && lightbox.classList.contains('active')) closeLightbox();
    if (hamburger.classList.contains('open')) setMenu(false);
  });
})();
