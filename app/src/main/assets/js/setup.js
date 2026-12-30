'use strict';

const Setup = {
  root: null,
  step: 0,
  _steps: ['welcome', 'network', 'desktop', 'look', 'access', 'finish'],
  _accents: [
    { c: '#2563EB', c2: '#00B4FF', name: 'Sapphire' },
    { c: '#1D4ED8', c2: '#38BDF8', name: 'Cobalt' },
    { c: '#0284C7', c2: '#22D3EE', name: 'Cyan' },
    { c: '#4F46E5', c2: '#60A5FA', name: 'Indigo' },
    { c: '#0EA5E9', c2: '#818CF8', name: 'Aurora' }
  ],

  init() {
    this.root = document.getElementById('setupRoot');
    document.addEventListener('hg-network', () => {
      if (HG.Phase.current === 'setup' && this._steps[this.step] === 'network') this.render();
    });
  },

  render() {
    if (!this.root) this.root = document.getElementById('setupRoot');
    const name = this._steps[this.step];
    const dots = this._steps.map((s, i) =>
      '<i class="dot' + (i < this.step ? ' done' : '') + (i === this.step ? ' cur' : '') + '"></i>'
    ).join('');
    const backBtn = this.step > 0
      ? '<button class="st-back" id="stBack" aria-label="Back">' + this._chev() + '</button>'
      : '<span class="st-back"></span>';

    this.root.innerHTML =
      '<div class="st-top">' + backBtn +
      '<div class="st-dots">' + dots + '</div>' +
      '<span class="st-step-num">' + (this.step + 1) + '/' + this._steps.length + '</span></div>' +
      '<div class="st-body st-enter" id="stBody">' + this['page_' + name]() + '</div>';

    const back = document.getElementById('stBack');
    if (back) back.addEventListener('click', () => { HG.Bridge.vibrate(7); this.back(); });
    this['bind_' + name]();
    HG.I18N.apply(this.root);
    this.root.scrollTop = 0;
  },

  _chev() {
    return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  },

  _nextBtn(labelKey) {
    return '<button class="btn-primary st-next" data-next>' + HG.I18N.t(labelKey || 's_next') + '</button>';
  },

  _bindNext() {
    const el = this.root.querySelector('[data-next]');
    if (el) el.addEventListener('click', () => { HG.Bridge.vibrate(10); this.next(); });
  },

  _switch(id, on) {
    return '<button class="hg-switch' + (on ? ' on' : '') + '" id="' + id + '" role="switch" aria-checked="' + (!!on) + '"><i></i></button>';
  },

  _bindSwitch(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => {
      const on = !el.classList.contains('on');
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', String(on));
      HG.Bridge.vibrate(8);
      fn(on);
    });
  },

  next() {
    if (this.step < this._steps.length - 1) {
      this.step++;
      this.render();
    } else {
      this.finish();
    }
  },

  back() {
    if (this.step > 0) {
      this.step--;
      this.render();
    }
  },

  page_welcome() {
    const t = (k) => HG.I18N.t(k);
    const langs = [
      { id: 'ru', label: 'Русский' },
      { id: 'en', label: 'English' }
    ].map(l =>
      '<div class="lang-card' + (HG.I18N.lang === l.id ? ' sel' : '') + '" data-lang="' + l.id + '">' +
      '<span>' + l.label + '</span>' +
      (HG.I18N.lang === l.id ? '<i class="check"></i>' : '') + '</div>'
    ).join('');

    const curTheme = HG.Theme.current;
    return '<div class="st-welcome">' +
      '<div class="st-emblem"><img src="img/logo_3d.jpg" alt="HyperGlass OS" draggable="false"></div>' +
      '<h1>' + t('s_welcome_title') + '</h1>' +
      '<p class="st-sub">' + t('s_welcome_sub') + '</p>' +
      '<div class="st-card"><div class="st-label">' + t('st_theme') + '</div>' +
      '<div class="theme-row">' +
      '<div class="theme-card' + (curTheme === 'dark' ? ' sel' : '') + '" data-w-theme="dark">' +
      '<div class="theme-mini theme-mini-dark"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_dark') + '</span></div>' +
      '<div class="theme-card' + (curTheme === 'light' ? ' sel' : '') + '" data-w-theme="light">' +
      '<div class="theme-mini theme-mini-light"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_light') + '</span></div>' +
      '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_language') + '</div>' + langs + '</div>' +
      '<button class="btn-primary" id="btnStart">' + t('s_get_started') + '</button>' +
      '<div class="st-footer">POWERED BY <b>SyntaxHyperSoft</b></div></div>';
  },

  bind_welcome() {
    this.root.querySelectorAll('[data-lang]').forEach(el => {
      el.addEventListener('click', () => {
        HG.I18N.set(el.getAttribute('data-lang'));
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    this.root.querySelectorAll('[data-w-theme]').forEach(el => {
      el.addEventListener('click', () => {
        const th = el.getAttribute('data-w-theme');
        HG.Theme.set(th);
        HG.Store.set('wallpaper', th === 'light' ? 'porcelain' : 'obsidian');
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    document.getElementById('btnStart').addEventListener('click', () => {
      HG.Bridge.vibrate(12);
      this.next();
    });
  },

  page_network() {
    const t = (k) => HG.I18N.t(k);
    const n = HG.Bridge.networkInfo() || HG.Net;
    Object.assign(HG.Net, n);
    const dnsList = (n.dns && n.dns.length) ? n.dns.join(', ') : t('no_dns');
    const wifiVal = n.wifiConnected ? (HG.esc(n.wifiSsid || 'Wi-Fi') + (n.wifiSpeedMbps ? ' · ' + n.wifiSpeedMbps + ' Mbps' : '')) : (n.wifiEnabled ? t('disconnected') : t('w_off'));
    const mobVal = n.mobileConnected ? ((n.carrier || t('connected')) + (n.mobileType ? ' · ' + n.mobileType : '')) : (n.carrier || t('disconnected'));
    const pdnsVal = n.privateDnsHost ? HG.esc(n.privateDnsHost) : (n.privateDnsMode || 'Auto');

    return '<div class="st-page"><h2>' + t('s_net_title') + '</h2>' +
      '<p class="st-sub">' + t('s_net_sub') + '</p>' +
      '<div class="st-card">' +
      '<div class="st-info-row"><div><b>' + t('st_wifi') + '</b><span class="hint">' + wifiVal + '</span></div>' +
      '<span class="st-badge' + (n.wifiConnected ? ' ok' : '') + '">' + (n.wifiConnected ? t('connected') : t('w_off')) + '</span></div>' +
      '<div class="st-info-row"><div><b>' + t('st_mobile') + '</b><span class="hint">' + HG.esc(mobVal) + '</span></div>' +
      '<span class="st-badge' + (n.mobileConnected ? ' ok' : '') + '">' + (n.mobileConnected ? (n.mobileType || 'ON') : '—') + '</span></div>' +
      '<div class="st-info-row"><div><b>' + t('st_dns') + '</b><span class="hint">' + HG.esc(dnsList) + '</span></div></div>' +
      '<div class="st-info-row"><div><b>' + t('st_pdns') + '</b><span class="hint">' + HG.esc(pdnsVal) + '</span></div></div>' +
      '</div>' +
      '<div class="st-card st-action-grid">' +
      '<button class="btn-ghost" data-sys="internet_panel">' + t('s_open_wifi') + '</button>' +
      '<button class="btn-ghost" data-sys="mobile">' + t('s_open_mobile') + '</button>' +
      '<button class="btn-ghost" data-sys="dns">' + t('s_open_dns') + '</button>' +
      '</div>' +
      this._nextBtn() + '</div>';
  },

  bind_network() {
    this._bindNext();
    this.root.querySelectorAll('[data-sys]').forEach(el => {
      el.addEventListener('click', () => {
        HG.Bridge.vibrate(8);
        HG.Bridge.openSystemSetting(el.getAttribute('data-sys'));
      });
    });
  },

  page_desktop() {
    const t = (k) => HG.I18N.t(k);
    const cols = HG.Prefs.get('gridCols', 4);
    const iconSize = HG.Prefs.get('iconSize', 58);
    return '<div class="st-page"><h2>' + t('s_desk_title') + '</h2>' +
      '<p class="st-sub">' + t('s_desk_sub') + '</p>' +
      '<div class="st-card">' +
      '<div class="st-label">' + t('s_grid') + '</div>' +
      '<div class="seg-row">' +
      '<button class="seg-btn' + (cols === 4 ? ' on' : '') + '" data-cols="4">4 × 4</button>' +
      '<button class="seg-btn' + (cols === 5 ? ' on' : '') + '" data-cols="5">5 × 4</button>' +
      '</div>' +
      '<div class="st-label">' + t('s_icon_size') + ' · <span id="stIcVal">' + iconSize + ' px</span></div>' +
      '<input type="range" class="hg-slider" id="stIcRange" min="48" max="66" step="2" value="' + iconSize + '">' +
      '</div>' +
      '<div class="st-card">' +
      '<div class="row-between"><div><b>' + t('s_hide_bars') + '</b><span class="hint">' + t('s_hide_bars_s') + '</span></div>' + this._switch('swBars', HG.Prefs.get('hideSystemBars', true)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_hide_pill') + '</b><span class="hint">' + t('s_hide_pill_s') + '</span></div>' + this._switch('swPill', HG.Prefs.get('hideNavPill', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_hide_notifs') + '</b><span class="hint">' + t('s_hide_notifs_s') + '</span></div>' + this._switch('swNotifs', HG.Prefs.get('hideStatusNotifs', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_lock_start') + '</b><span class="hint">' + t('s_lock_start_s') + '</span></div>' + this._switch('swLock', HG.Prefs.get('lockOnStart', false)) + '</div>' +
      '</div>' +
      this._nextBtn() + '</div>';
  },

  bind_desktop() {
    this._bindNext();
    this.root.querySelectorAll('[data-cols]').forEach(el => {
      el.addEventListener('click', () => {
        HG.Prefs.set('gridCols', +el.getAttribute('data-cols'));
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    const r = document.getElementById('stIcRange');
    const v = document.getElementById('stIcVal');
    if (r) r.addEventListener('input', () => {
      if (v) v.textContent = r.value + ' px';
      HG.Prefs.set('iconSize', +r.value);
    });
    this._bindSwitch('swBars', on => HG.Prefs.set('hideSystemBars', on));
    this._bindSwitch('swPill', on => HG.Prefs.set('hideNavPill', on));
    this._bindSwitch('swNotifs', on => HG.Prefs.set('hideStatusNotifs', on));
    this._bindSwitch('swLock', on => HG.Prefs.set('lockOnStart', on));
  },

  page_look() {
    const t = (k) => HG.I18N.t(k);
    const curTheme = HG.Theme.current;
    const accents = this._accents.map(a =>
      '<button class="accent' + (HG.Theme.accent === a.c ? ' sel' : '') + '" data-accent="' + a.c + '" data-accent2="' + a.c2 + '" style="background:linear-gradient(135deg,' + a.c + ',' + a.c2 + ')" aria-label="' + a.name + '"></button>'
    ).join('');
    const wallList = (window.WALLPAPERS || []).slice(0, 4).map(w =>
      '<button class="wall-thumb' + (HG.Store.get('wallpaper', 'obsidian') === w.id ? ' sel' : '') + '" data-swall="' + w.id + '" style="' + w.thumb + '"><span>' + w.name + '</span></button>'
    ).join('');

    return '<div class="st-page"><h2>' + t('s_look_title') + '</h2>' +
      '<p class="st-sub">' + t('s_look_sub') + '</p>' +
      '<div class="st-card">' +
      '<div class="theme-row">' +
      '<div class="theme-card' + (curTheme === 'dark' ? ' sel' : '') + '" data-theme-sel="dark">' +
      '<div class="theme-mini theme-mini-dark"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_dark') + '</span></div>' +
      '<div class="theme-card' + (curTheme === 'light' ? ' sel' : '') + '" data-theme-sel="light">' +
      '<div class="theme-mini theme-mini-light"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_light') + '</span></div>' +
      '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_accent') + '</div>' +
      '<div class="accent-row">' + accents + '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('st_wallpaper') + '</div>' +
      '<div class="wall-row">' + wallList + '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_font_size') + '</div>' +
      '<input type="range" id="fontRange" class="hg-slider" min="85" max="125" step="5" value="' + Math.round(HG.Theme.fontScale * 100) + '"></div>' +
      this._nextBtn() + '</div>';
  },

  bind_look() {
    this._bindNext();
    this.root.querySelectorAll('[data-theme-sel]').forEach(el => {
      el.addEventListener('click', () => {
        const th = el.getAttribute('data-theme-sel');
        HG.Theme.set(th);
        HG.Store.set('wallpaper', th === 'light' ? 'porcelain' : 'obsidian');
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    this.root.querySelectorAll('[data-accent]').forEach(el => {
      el.addEventListener('click', () => {
        HG.Theme.setAccent(el.getAttribute('data-accent'), el.getAttribute('data-accent2'));
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    this.root.querySelectorAll('[data-swall]').forEach(el => {
      el.addEventListener('click', () => {
        HG.Store.set('wallpaper', el.getAttribute('data-swall'));
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    const fr = document.getElementById('fontRange');
    if (fr) fr.addEventListener('input', () => HG.Theme.setFontScale(+fr.value / 100));
  },

  page_access() {
    const t = (k) => HG.I18N.t(k);
    const bright = HG.Bridge.getBrightness();
    const boost = HG.Bridge.getVolumeBoost();
    const canWrite = HG.Bridge.canWriteSettings();

    return '<div class="st-page"><h2>' + t('s_access_title') + '</h2>' +
      '<p class="st-sub">' + t('s_access_sub') + '</p>' +
      '<div class="st-card">' +
      '<div class="st-label">' + t('st_brightness') + ' · <span id="stBrVal">' + bright + '%</span></div>' +
      '<input type="range" class="hg-slider" id="stBr" min="2" max="100" value="' + bright + '">' +
      '<div class="st-label" style="margin-top:14px">' + t('s_boost') + ' · <span id="stBoostVal">' + boost + '%</span></div>' +
      '<input type="range" class="hg-slider boost-slider" id="stBoost" min="100" max="500" step="10" value="' + boost + '">' +
      '<span class="hint' + (boost > 200 ? ' warn' : '') + '" id="stBoostHint">' + (boost > 200 ? t('s_boost_warn') : '100% — 500%') + '</span>' +
      '</div>' +
      '<div class="st-card">' +
      '<div class="row-between"><div><b>' + t('s_high_contrast') + '</b></div>' + this._switch('swHC', HG.Prefs.get('highContrast', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_feat_anim') + '</b></div>' + this._switch('swAnim', HG.Prefs.get('richAnim', true)) + '</div>' +
      '</div>' +
      '<div class="st-card st-action-grid">' +
      '<button class="btn-ghost" id="btnSysAccess">' + t('s_sys_access') + '</button>' +
      (!canWrite ? '<button class="btn-ghost" id="btnSysWrite">' + t('s_sys_write') + '</button>' : '') +
      '</div>' +
      this._nextBtn() + '</div>';
  },

  bind_access() {
    this._bindNext();
    const br = document.getElementById('stBr');
    const brVal = document.getElementById('stBrVal');
    if (br) br.addEventListener('input', () => {
      if (brVal) brVal.textContent = br.value + '%';
      HG.Bridge.setBrightness(+br.value);
    });

    const bs = document.getElementById('stBoost');
    const bsVal = document.getElementById('stBoostVal');
    const bsHint = document.getElementById('stBoostHint');
    if (bs) bs.addEventListener('input', () => {
      const v = +bs.value;
      if (bsVal) bsVal.textContent = v + '%';
      if (bsHint) {
        bsHint.textContent = v > 200 ? HG.I18N.t('s_boost_warn') : '100% — 500%';
        bsHint.classList.toggle('warn', v > 200);
      }
      HG.Store.set('volBoost', v);
      HG.Bridge.setVolumeBoost(v);
      HG.AudioEngine.setBoost(v);
    });

    this._bindSwitch('swHC', on => HG.Prefs.set('highContrast', on));
    this._bindSwitch('swAnim', on => HG.Prefs.set('richAnim', on));

    const ac = document.getElementById('btnSysAccess');
    if (ac) ac.addEventListener('click', () => { HG.Bridge.vibrate(8); HG.Bridge.openSystemSetting('accessibility'); });
    const wr = document.getElementById('btnSysWrite');
    if (wr) wr.addEventListener('click', () => { HG.Bridge.vibrate(8); HG.Bridge.openSystemSetting('write_settings'); });
  },

  page_finish() {
    const t = (k) => HG.I18N.t(k);
    return '<div class="st-page st-finish">' +
      '<div class="finish-ring">' +
      '<svg viewBox="0 0 120 120">' +
      '<defs><linearGradient id="finGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="var(--accent-2)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>' +
      '<circle cx="60" cy="60" r="52" fill="none" stroke="rgba(56,189,248,.18)" stroke-width="6"/>' +
      '<circle id="finishArc" cx="60" cy="60" r="52" fill="none" stroke="url(#finGrad)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="327" stroke-dashoffset="327" transform="rotate(-90 60 60)"/></svg>' +
      '<svg class="finish-check" viewBox="0 0 24 24" fill="none" stroke="var(--accent-2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg></div>' +
      '<h2>' + t('s_finish_title') + '</h2>' +
      '<p class="st-sub">' + t('s_finish_sub') + '</p>' +
      '<button class="btn-primary" id="btnFinish">' + t('s_start') + '</button></div>';
  },

  bind_finish() {
    requestAnimationFrame(() => {
      const arc = document.getElementById('finishArc');
      if (arc) arc.style.strokeDashoffset = '0';
    });
    document.getElementById('btnFinish').addEventListener('click', () => {
      HG.Bridge.vibrate(20);
      this.finish();
    });
  },

  finish() {
    HG.Store.set('setupDone', true);
    HG.Phase.go('desktop');
    if (window.Desktop && Desktop.enter) Desktop.enter();
  }
};

window.Setup = Setup;

document.addEventListener('DOMContentLoaded', function () {
  Setup.init();
});
