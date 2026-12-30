'use strict';

const LogoField = {
  _raf: 0,
  start(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = HG.Perf.dpr;
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = HG.Perf.lowPerf ? 28 : 68;
    const dots = [];
    for (let i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.45,
        r: 0.8 + Math.random() * 2.1,
        a: 0.18 + Math.random() * 0.62,
        c: i % 3 === 0 ? '#7DD3FC' : (i % 2 === 0 ? '#3B82F6' : '#00B4FF'),
        ph: Math.random() * Math.PI * 2
      });
    }

    const tick = (now) => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx + Math.sin(now * 0.0006 + d.ph) * 0.18;
        d.y += d.vy;
        if (d.y < -12) { d.y = H + 12; d.x = Math.random() * W; }
        if (d.x < -12) d.x = W + 12;
        if (d.x > W + 12) d.x = -12;
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.0024 + d.ph);
        ctx.globalAlpha = d.a * twinkle;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  },
  stop() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
  }
};

const Particles3D = {
  _raf: 0,
  _skipped: false,

  start(canvas, onDone) {
    const ctx = canvas.getContext('2d');
    const dpr = HG.Perf.dpr;
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const o = off.getContext('2d');
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';

    const fs = Math.max(30, Math.min(H * 0.11, (W * 0.88) / 5.4));
    o.font = '800 ' + Math.round(fs) + 'px "Segoe UI", Roboto, Arial, sans-serif';
    o.fillText('HyperGlass', W / 2, H * 0.43);
    o.font = '800 ' + Math.round(fs * 0.84) + 'px "Segoe UI", Roboto, Arial, sans-serif';
    o.fillText('OS', W / 2, H * 0.43 + fs * 1.16);

    const img = o.getImageData(0, 0, W, H).data;
    const sample = (gap) => {
      const pts = [];
      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          if (img[(y * W + x) * 4 + 3] > 125) pts.push([x, y]);
        }
      }
      return pts;
    };

    let gap = Math.max(3, Math.round(fs / 20));
    let targets = sample(gap);
    while (targets.length > (HG.Perf.lowPerf ? 950 : 2100) && gap < 12) {
      gap++;
      targets = sample(gap);
    }

    const PAL = [
      [14, 165, 233],
      [37, 99, 235],
      [96, 165, 250],
      [224, 242, 254]
    ];

    const parts = targets.map((p, idx) => {
      const t = Math.max(0, Math.min(1, p[0] / W));
      const pi = Math.min(2, Math.floor(t * 3));
      const c0 = PAL[pi], c1 = PAL[pi + 1];
      const mix = (t * 3) - pi;
      const a = Math.random() * Math.PI * 2;
      const rad = Math.max(W, H) * (0.42 + Math.random() * 0.55);
      const depth = 0.4 + Math.random() * 0.9;
      return {
        x: W / 2 + Math.cos(a) * rad,
        y: H / 2 + Math.sin(a) * rad,
        vx: 0,
        vy: 0,
        tx: p[0],
        ty: p[1],
        depth,
        r: (0.95 + Math.random() * 1.45) * depth,
        cr: Math.round(c0[0] + (c1[0] - c0[0]) * mix),
        cg: Math.round(c0[1] + (c1[1] - c0[1]) * mix),
        cb: Math.round(c0[2] + (c1[2] - c0[2]) * mix),
        ci: pi,
        ph: Math.random() * Math.PI * 2,
        isSpark: (idx % 19) === 0
      };
    }).sort((a, b) => a.ci - b.ci);

    const bokeh = [];
    for (let i = 0; i < (HG.Perf.lowPerf ? 10 : 24); i++) {
      bokeh.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 18 + Math.random() * 54,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.22,
        a: 0.03 + Math.random() * 0.06
      });
    }

    const GATHER = HG.Perf.reducedMotion ? 550 : 1850;
    const HOLD = HG.Perf.reducedMotion ? 800 : 1600;
    const DISPERSE = 920;
    const t0 = performance.now();

    let pointer = { x: -999, y: -999, active: false };
    const phaseEl = canvas.parentElement;
    const onMove = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      if (pt) { pointer.x = pt.clientX; pointer.y = pt.clientY; pointer.active = true; }
    };
    const onUp = () => { pointer.active = false; };
    phaseEl.addEventListener('touchmove', onMove, { passive: true });
    phaseEl.addEventListener('mousemove', onMove);
    phaseEl.addEventListener('touchend', onUp, { passive: true });

    const tagline = document.getElementById('particleTagline');
    setTimeout(() => { if (tagline) tagline.classList.add('show'); }, GATHER + 120);

    const finish = () => {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (tagline) tagline.classList.remove('show');
      phaseEl.removeEventListener('touchmove', onMove);
      phaseEl.removeEventListener('mousemove', onMove);
      phaseEl.removeEventListener('touchend', onUp);
      phaseEl.removeEventListener('click', skip);
      ctx.clearRect(0, 0, W, H);
      onDone();
    };

    this._skipped = false;
    const skip = () => { if (!this._skipped) { this._skipped = true; finish(); } };
    setTimeout(() => { phaseEl.addEventListener('click', skip); }, 350);

    const draw3dShadowText = (alpha, pulse) => {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let layer = 7; layer >= 1; layer--) {
        ctx.globalAlpha = alpha * (0.28 / layer + 0.08);
        ctx.fillStyle = layer > 4 ? '#081B4A' : '#1E40AF';
        const oy = layer * 1.65;
        ctx.font = '800 ' + Math.round(fs) + 'px "Segoe UI", Roboto, Arial, sans-serif';
        ctx.fillText('HyperGlass', W / 2, H * 0.43 + oy);
        ctx.font = '800 ' + Math.round(fs * 0.84) + 'px "Segoe UI", Roboto, Arial, sans-serif';
        ctx.fillText('OS', W / 2, H * 0.43 + fs * 1.16 + oy);
      }

      const grad = ctx.createLinearGradient(W * 0.25, H * 0.34, W * 0.75, H * 0.56);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.38, '#BAE6FD');
      grad.addColorStop(0.7, '#3B82F6');
      grad.addColorStop(1, '#E0F2FE');
      ctx.globalAlpha = alpha * (0.28 + pulse * 0.14);
      ctx.fillStyle = grad;
      ctx.font = '800 ' + Math.round(fs) + 'px "Segoe UI", Roboto, Arial, sans-serif';
      ctx.fillText('HyperGlass', W / 2, H * 0.43);
      ctx.font = '800 ' + Math.round(fs * 0.84) + 'px "Segoe UI", Roboto, Arial, sans-serif';
      ctx.fillText('OS', W / 2, H * 0.43 + fs * 1.16);
      ctx.restore();
    };

    const frame = (now) => {
      const t = now - t0;

      ctx.fillStyle = 'rgba(2, 6, 16, 0.36)';
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = W + b.r;
        if (b.x > W + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = H + b.r;
        if (b.y > H + b.r) b.y = -b.r;
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, 'rgba(0, 148, 255,' + b.a + ')');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      let alpha = 1;
      let textAlpha = 0;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);

      if (t < GATHER) {
        const pRatio = t / GATHER;
        textAlpha = Math.max(0, (pRatio - 0.52) / 0.48);
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          const pull = 0.052 + pRatio * 0.03;
          p.vx = (p.vx + (p.tx - p.x) * pull) * 0.84;
          p.vy = (p.vy + (p.ty - p.y) * pull) * 0.84;
          p.x += p.vx;
          p.y += p.vy;
        }
      } else if (t < GATHER + HOLD) {
        const dt = t - GATHER;
        textAlpha = 1;
        if (dt < 620) {
          const ringR = (dt / 620) * Math.max(W, H) * 0.65;
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248,' + ((1 - dt / 620) * 0.45) + ')';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(W / 2, H * 0.47, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const s = now * 0.0022;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          let gx = p.tx + Math.sin(s + p.ph) * 0.85 * p.depth;
          let gy = p.ty + Math.cos(s * 0.8 + p.ph) * 0.85 * p.depth;
          if (pointer.active) {
            const dx = p.x - pointer.x, dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 8100 && d2 > 1) {
              const push = (1 - Math.sqrt(d2) / 90) * 28;
              gx += dx / Math.sqrt(d2) * push;
              gy += dy / Math.sqrt(d2) * push;
            }
          }
          p.x += (gx - p.x) * 0.28;
          p.y += (gy - p.y) * 0.28;
        }
      } else {
        const dt = t - GATHER - HOLD;
        alpha = Math.max(0, 1 - dt / DISPERSE);
        textAlpha = alpha * 0.85;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.vx += (p.x - W / 2) * 0.014;
          p.vy += (p.y - H * 0.46) * 0.014;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.x += p.vx;
          p.y += p.vy;
        }
      }

      draw3dShadowText(textAlpha, pulse);

      ctx.globalAlpha = alpha;
      let lastCi = -1;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p.ci !== lastCi) {
          ctx.fillStyle = 'rgb(' + p.cr + ',' + p.cg + ',' + p.cb + ')';
          lastCi = p.ci;
        }
        ctx.fillRect(p.x, p.y, p.r, p.r);
        if (p.isSpark && !HG.Perf.lowPerf) {
          ctx.globalAlpha = alpha * 0.26;
          ctx.fillStyle = '#E0F2FE';
          ctx.fillRect(p.x - 1.8, p.y - 1.8, p.r + 3.6, p.r + 3.6);
          ctx.globalAlpha = alpha;
          lastCi = -1;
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

const Boot = {
  _logoTimer: 0,
  _orbTimer: 0,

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
    setTimeout(() => {
      if (window.Desktop && Desktop.enter) Desktop.enter();
      if (HG.Prefs.get('lockOnStart', false) && window.LockScreen) LockScreen.lock(true);
    }, 30);
  },

  runLogo() {
    HG.Phase.go('logo');
    LogoField.start(document.getElementById('logoBgCanvas'));
    const emb = document.getElementById('bootEmblem');
    const tilt = (e) => {
      if (!emb) return;
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      const rx = ((pt.clientY / window.innerHeight) - 0.5) * -22;
      const ry = ((pt.clientX / window.innerWidth) - 0.5) * 22;
      emb.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
    };
    const stage = document.getElementById('phase-logo');
    stage.addEventListener('touchmove', tilt, { passive: true });
    stage.addEventListener('mousemove', tilt);

    this._logoTimer = setTimeout(() => {
      LogoField.stop();
      stage.removeEventListener('touchmove', tilt);
      stage.removeEventListener('mousemove', tilt);
      this.runParticles();
    }, 3100);
  },

  runParticles() {
    HG.Phase.go('particles');
    Particles3D.start(document.getElementById('particleCanvas'), () => this.runOrbs());
  },

  runOrbs() {
    HG.Phase.go('orbs');
    const go = () => this.toSetup();
    this._orbTimer = setTimeout(go, 4400);
    const el = document.getElementById('phase-orbs');
    const onTap = () => {
      clearTimeout(this._orbTimer);
      el.removeEventListener('click', onTap);
      HG.Bridge.vibrate(10);
      go();
    };
    el.addEventListener('click', onTap);
  },

  toSetup() {
    clearTimeout(this._orbTimer);
    clearTimeout(this._logoTimer);
    if (this._reboot && HG.Store.get('setupDone', false)) {
      this.fastStart();
      return;
    }
    HG.Phase.go('setup');
    if (window.Setup) Setup.render();
  }
};

window.Boot = Boot;
window.Particles = Particles3D;

document.addEventListener('DOMContentLoaded', function () {
  Boot.init();
});
