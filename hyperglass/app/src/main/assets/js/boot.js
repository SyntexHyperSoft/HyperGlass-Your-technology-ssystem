'use strict';
/* ============================================================
   HyperGlass OS — boot.js
   Последовательность загрузки:
   логотип → частицы собирают "HyperGlass OS" → орбы → настройка.
   ============================================================ */

/* ---------- Canvas-система частиц ---------- */
const Particles = {
  _raf: 0, _skipped: false,

  start(canvas, onDone) {
    const HGX = HG;
    const ctx = canvas.getContext('2d');
    const dpr = HGX.Perf.dpr;
    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#03060C';
    ctx.fillRect(0, 0, W, H);

    /* --- отрисовка текста в offscreen и выборка точек --- */
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';

    const lines = ['HyperGlass', 'OS'];
    const fs = Math.max(28, Math.min(H * 0.16, (W * 0.9) / 5.6));
    const font = (w, size) => w + ' ' + Math.round(size) + 'px "Segoe UI", Roboto, Arial, sans-serif';
    o.font = font(700, fs);
    o.fillText(lines[0], W / 2, H * 0.44);
    o.font = font(800, fs * 0.9);
    o.fillText(lines[1], W / 2, H * 0.44 + fs * 1.22);

    const img = o.getImageData(0, 0, W, H).data;
    const sample = (gap) => {
      const pts = [];
      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          if (img[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
        }
      }
      return pts;
    };
    let gap = Math.max(2, Math.round(fs / 24));
    let targets = sample(gap);
    while (targets.length > 2400 && gap < 12) { gap++; targets = sample(gap); }

    /* --- частицы --- */
    const PAL = [[56, 189, 248], [59, 130, 246], [139, 92, 246], [217, 70, 239]];
    const parts = targets.map(p => {
      const t = p[0] / W;
      const idx = Math.min(3, (t * 4) | 0);
      const c0 = PAL[idx], c1 = PAL[Math.min(3, idx + 1)];
      const mix = (t * 4) % 1;
      const cr = Math.round(c0[0] + (c1[0] - c0[0]) * mix);
      const cg = Math.round(c0[1] + (c1[1] - c0[1]) * mix);
      const cb = Math.round(c0[2] + (c1[2] - c0[2]) * mix);
      const a = Math.random() * Math.PI * 2;
      const R = Math.max(W, H) * (0.38 + Math.random() * 0.5);
      return {
        x: W / 2 + Math.cos(a) * R,
        y: H / 2 + Math.sin(a) * R,
        vx: 0, vy: 0,
        tx: p[0], ty: p[1],
        cr, cg, cb, ci: idx,
        r: 1.1 + Math.random() * 1.4,
        ph: Math.random() * 6.28
      };
    }).sort((a, b) => a.ci - b.ci);

    const GATHER = HGX.Perf.reducedMotion ? 500 : 1900;
    const HOLD = HGX.Perf.reducedMotion ? 800 : 1400;
    const DISPERSE = 950;
    const t0 = performance.now();

    // подсказка-тэглайн появляется на стадии удержания
    setTimeout(() => {
      const tg = document.getElementById('particleTagline');
      if (tg) tg.classList.add('show');
    }, GATHER + 200);

    const tagline = document.getElementById('particleTagline');

    const finish = () => {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (tagline) tagline.classList.remove('show');
      ctx.clearRect(0, 0, W, H);
      onDone();
    };
    this._finish = finish;
    this._skip = () => { if (!this._skipped) { this._skipped = true; finish(); } };
    this._skipped = false;
    const phaseEl = canvas.parentElement;
    phaseEl.addEventListener('touchstart', this._skip, { passive: true });
    phaseEl.addEventListener('click', this._skip);

    let lowSkip = false;
    const frame = (now) => {
      const t = now - t0;
      // адаптация к слабому железу — рисуем каждую 2-ю частицу
      if (!lowSkip && HGX.Perf.fps > 0 && HGX.Perf.fps < 38 && t > 700) lowSkip = true;

      ctx.fillStyle = 'rgba(3,6,12,0.42)';
      ctx.fillRect(0, 0, W, H);

      let alpha = 1;
      const drawGlow = !HGX.Perf.lowPerf;

      if (t < GATHER) {
        // стадия сборки: пружина к цели
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.vx = (p.vx + (p.tx - p.x) * 0.045) * 0.86;
          p.vy = (p.vy + (p.ty - p.y) * 0.045) * 0.86;
          p.x += p.vx; p.y += p.vy;
        }
      } else if (t < GATHER + HOLD) {
        // удержание: лёгкое мерцание
        const k = Math.min(1, (t - GATHER) / 400);
        const s = now * 0.002;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.x += (p.tx + Math.sin(s + p.ph) * 0.7 - p.x) * 0.35 * k;
          p.y += (p.ty + Math.cos(s * 0.8 + p.ph) * 0.7 - p.y) * 0.35 * k;
        }
      } else {
        // разлёт
        const dt = t - GATHER - HOLD;
        alpha = Math.max(0, 1 - dt / DISPERSE);
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.vx += (p.x - W / 2) * 0.012;
          p.vy += (p.y - H * 0.44) * 0.012;
          p.vx *= 0.97; p.vy *= 0.97;
          p.x += p.vx; p.y += p.vy;
        }
      }

      ctx.globalAlpha = alpha;
      let lastCi = -1;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (lowSkip && (i & 1)) continue;
        if (p.ci !== lastCi) { ctx.fillStyle = 'rgb(' + p.cr + ',' + p.cg + ',' + p.cb + ')'; lastCi = p.ci; }
        ctx.fillRect(p.x, p.y, p.r, p.r);
        if (drawGlow && (i & 15) === 0) {
          ctx.globalAlpha = alpha * 0.22;
          ctx.fillRect(p.x - 1.5, p.y - 1.5, p.r + 3, p.r + 3);
          ctx.globalAlpha = alpha;
        }
      }
      ctx.globalAlpha = 1;

      if (t < GATHER + HOLD + DISPERSE) {
        this._raf = requestAnimationFrame(frame);
      } else {
        finish();
      }
    };
    this._raf = requestAnimationFrame(frame);
  }
};

/* ---------- Оркестрация загрузки ---------- */
const Boot = {
  _orbTimer: 0, _logoTimer: 0,

  init() {
    let reboot = false;
    try {
      if (sessionStorage.getItem('hg_reboot') === '1') {
        sessionStorage.removeItem('hg_reboot');
        reboot = true;
      }
    } catch (e) {}
    this._reboot = reboot;
    if (!reboot && HG.Store.get('setupDone', false)) return this.fastStart();
    this.runLogo();
  },

  fastStart() {
    HG.Phase.go('desktop');
    // Desktop.build выполняется позже в очереди DOMContentLoaded — откладываем вход
    setTimeout(() => { if (window.Desktop && Desktop.enter) Desktop.enter(); }, 30);
  },

  runLogo() {
    HG.Phase.go('logo');
    this._logoTimer = setTimeout(() => this.runParticles(), 2650);
  },

  runParticles() {
    HG.Phase.go('particles');
    const canvas = document.getElementById('particleCanvas');
    Particles.start(canvas, () => this.runOrbs());
  },

  runOrbs() {
    HG.Phase.go('orbs');
    const go = () => this.toSetup();
    this._orbTimer = setTimeout(go, 4600);
    const el = document.getElementById('phase-orbs');
    const onTap = () => { clearTimeout(this._orbTimer); el.removeEventListener('touchstart', onTap); el.removeEventListener('click', onTap); go(); };
    el.addEventListener('touchstart', onTap, { passive: true });
    el.addEventListener('click', onTap);
  },

  toSetup() {
    clearTimeout(this._orbTimer);
    clearTimeout(this._logoTimer);
    // после перезагрузки системы — сразу на рабочий стол
    if (this._reboot && HG.Store.get('setupDone', false)) {
      HG.Phase.go('desktop');
      setTimeout(() => { if (window.Desktop && Desktop.enter) Desktop.enter(); }, 30);
      return;
    }
    HG.Phase.go('setup');
    if (window.Setup) Setup.render();
  }
};

/* Экспорт для отладки через DevTools (chrome://inspect) */
window.Boot = Boot;
window.Particles = Particles;

document.addEventListener('DOMContentLoaded', function () {
  Boot.init();
});
