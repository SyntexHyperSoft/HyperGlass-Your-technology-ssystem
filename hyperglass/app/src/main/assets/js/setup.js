'use strict';
/* ============================================================
   HyperGlass OS — setup.js
   Мастер первичной настройки (как в HarmonyOS):
   приветствие/язык → Wi-Fi → дата и время → внешний вид → функции → готово.
   ============================================================ */

const Setup = {
  root: null,
  step: 0,
  _steps: ['welcome', 'wifi', 'time', 'look', 'features', 'finish'],
  _lang: 'ru',
  data: {
    wifi: null,
    timezone: 3,
    use24: true,
    loc: true, diag: false, anim: true
  },
  _tzList: [
    { name: 'Москва (UTC+3)', off: 3 },
    { name: 'Калининград (UTC+2)', off: 2 },
    { name: 'Екатеринбург (UTC+5)', off: 5 },
    { name: 'Новосибирск (UTC+7)', off: 7 },
    { name: 'Владивосток (UTC+10)', off: 10 },
    { name: 'London (UTC+0)', off: 0 },
    { name: 'New York (UTC−5)', off: -5 },
    { name: 'Dubai (UTC+4)', off: 4 }
  ],
  _wifiList: [
    { ssid: 'HyperGlass-5G', lvl: 3, secure: true },
    { ssid: 'Home_WiFi_2.4', lvl: 2, secure: true },
    { ssid: 'Neighbours_Net', lvl: 1, secure: true },
    { ssid: 'CoffeeShop_Free', lvl: 2, secure: false }
  ],
  _accents: ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'],

  init() { this.root = document.getElementById('setupRoot'); },

  /* ---------- Каркас страницы ---------- */
  render() {
    const t = (k) => HG.I18N.t(k);
    this._lang = HG.I18N.lang;
    const name = this._steps[this.step];
    const dots = this._steps.map((s, i) =>
      '<i class="dot' + (i <= this.step ? ' on' : '') + (i === this.step ? ' cur' : '') + '"></i>').join('');
    const backBtn = this.step > 0 ? '<button class="st-back" id="stBack">' + this._chev() + '</button>' : '<span class="st-back"></span>';
    this.root.innerHTML =
      '<div class="st-top">' + backBtn +
      '<div class="st-dots">' + dots + '</div></div>' +
      '<div class="st-body" id="stBody">' + this['page_' + name]() + '</div>';

    const back = document.getElementById('stBack');
    if (back) back.addEventListener('click', () => this.back());
    this['bind_' + name]();
    HG.I18N.apply(this.root);
  },

  _chev() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  },

  _nextBtn() {
    return '<button class="btn-primary st-next" data-next>' + HG.I18N.t('s_next') + '</button>';
  },
  _bindNext() {
    const el = this.root.querySelector('[data-next]');
    if (el) el.addEventListener('click', () => { HG.Bridge.vibrate(8); this.next(); });
  },

  next() {
    if (this.step < this._steps.length - 1) { this.step++; this.render(); }
    else this.finish();
  },
  back() {
    if (this.step > 0) { this.step--; this.render(); }
  },

  /* ---------- Страница: приветствие + язык ---------- */
  page_welcome() {
    const t = (k) => HG.I18N.t(k);
    const langs = [
      { id: 'ru', label: 'Русский' },
      { id: 'en', label: 'English' }
    ];
    const langRows = langs.map(l =>
      '<div class="lang-card' + (HG.I18N.lang === l.id ? ' sel' : '') + '" data-lang="' + l.id + '">' +
      '<span>' + l.label + '</span>' +
      (HG.I18N.lang === l.id ? '<i class="check"></i>' : '') + '</div>').join('');

    return '<div class="st-welcome">' +
      '<svg class="st-logo" viewBox="0 0 240 240">' +
      '<path d="M120 18 L208 69 L208 171 L120 222 L32 171 L32 69 Z" fill="none" stroke="#3AA6F5" stroke-width="8" stroke-linejoin="round" opacity="0.9"/>' +
      '<path d="M120 66 L172 96 L120 126 L68 96 Z" fill="#5CC9F5"/>' +
      '<path d="M68 96 L120 126 L120 182 L68 152 Z" fill="#2563EB"/>' +
      '<path d="M120 126 L172 96 L172 152 L120 182 Z" fill="#8B5CF6"/>' +
      '<circle cx="120" cy="124" r="8" fill="#FFFFFF"/></svg>' +
      '<h1>' + t('s_welcome_title') + '</h1>' +
      '<p class="st-sub">' + t('s_welcome_sub') + '</p>' +
      '<div class="st-card"><div class="st-label">' + t('s_language') + '</div>' + langRows + '</div>' +
      '<button class="btn-primary" id="btnStart">' + t('s_get_started') + '</button>' +
      '<div class="st-footer">POWER BY <b>SyntaxHyperSoft</b></div></div>';
  },
  bind_welcome() {
    this.root.querySelectorAll('[data-lang]').forEach(el => {
      el.addEventListener('click', () => {
        HG.I18N.set(el.getAttribute('data-lang'));
        HG.Bridge.vibrate(8);
        this.render();
      });
    });
    document.getElementById('btnStart').addEventListener('click', () => { HG.Bridge.vibrate(10); this.next(); });
  },

  /* ---------- Страница: Wi-Fi ---------- */
  page_wifi() {
    const t = (k) => HG.I18N.t(k);
    const wifiIcon = (lvl) => {
      const arcs = [
        '<path d="M2 9a15 15 0 0 1 20 0"/>',
        '<path d="M5.5 12.5a10 10 0 0 1 13 0"/>',
        '<path d="M9 16a5 5 0 0 1 6 0"/>'
      ];
      const shown = arcs.slice(0, lvl + 1).join('');
      return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0" opacity="' + (lvl >= 2 ? 1 : 0.25) + '"/><path d="M5.5 12.5a10 10 0 0 1 13 0" opacity="' + (lvl >= 1 ? 1 : 0.25) + '"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/></svg>';
    };
    const rows = this._wifiList.map((n, i) =>
      '<div class="wifi-row' + (this.data.wifi === n.ssid ? ' connected' : '') + '" data-wifi="' + i + '">' +
      wifiIcon(n.lvl) +
      '<div class="wifi-info"><b>' + n.ssid + '</b>' +
      (this.data.wifi === n.ssid ? '<span class="ok">' + t('s_connected') + '</span>' : (n.secure ? '<span class="lock">🔒 защищена</span>' : '<span class="lock">открытая</span>')) +
      '</div></div>').join('');

    return '<div class="st-page"><h2>' + t('s_wifi_title') + '</h2>' +
      '<p class="st-sub">' + t('s_wifi_sub') + '</p>' +
      '<div class="st-card wifi-list" id="wifiList">' + rows +
      '<div class="wifi-connect" id="wifiConnect" style="display:none">' +
      '<input type="password" id="wifiPass" placeholder="' + t('s_wifi_password') + '" />' +
      '<button class="btn-small" id="btnConnect">' + t('s_connect') + '</button>' +
      '<div class="wifi-status" id="wifiStatus"></div></div></div>' +
      '<button class="btn-ghost" id="btnSkipWifi">' + t('s_skip') + '</button>' +
      this._nextBtn() + '</div>';
  },
  bind_wifi() {
    this._bindNext();
    const list = document.getElementById('wifiList');
    const conn = document.getElementById('wifiConnect');
    const status = document.getElementById('wifiStatus');
    let chosen = '';
    this.root.querySelectorAll('[data-wifi]').forEach(el => {
      el.addEventListener('click', () => {
        const n = this._wifiList[+el.getAttribute('data-wifi')];
        chosen = n.ssid;
        conn.style.display = 'block';
        status.textContent = '';
        const pass = document.getElementById('wifiPass');
        pass.value = '';
        if (!n.secure) this._doConnect(chosen, status);
        else setTimeout(() => { try { pass.focus(); } catch (e) {} }, 60);
      });
    });
    document.getElementById('btnConnect').addEventListener('click', () => this._doConnect(chosen, status));
    document.getElementById('btnSkipWifi').addEventListener('click', () => this.next());
  },
  _doConnect(ssid, status) {
    if (!ssid) return;
    const t = (k) => HG.I18N.t(k);
    status.innerHTML = '<span class="spin"></span> ' + t('s_connecting');
    setTimeout(() => {
      this.data.wifi = ssid;
      HG.toast(t('s_connected') + ': ' + ssid);
      HG.Bridge.vibrate(15);
      this.render();
    }, 1500);
  },

  /* ---------- Страница: дата и время ---------- */
  page_time() {
    const t = (k) => HG.I18N.t(k);
    const tzRows = this._tzList.map((z, i) =>
      '<div class="tz-row' + (this.data.timezone === z.off ? ' sel' : '') + '" data-tz="' + i + '"><span>' + z.name + '</span>' +
      (this.data.timezone === z.off ? '<i class="check"></i>' : '') + '</div>').join('');
    return '<div class="st-page"><h2>' + t('s_time_title') + '</h2>' +
      '<p class="st-sub">' + t('s_time_sub') + '</p>' +
      '<div class="st-clock"><div id="stClockBig">--:--</div><div id="stClockDate"></div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_timezone') + '</div>' + tzRows + '</div>' +
      '<div class="st-card row-between"><span>' + t('s_24h') + '</span>' + this._switch('sw24', this.data.use24) + '</div>' +
      this._nextBtn() + '</div>';
  },
  bind_time() {
    const big = document.getElementById('stClockBig');
    const dateEl = document.getElementById('stClockDate');
    const upd = () => {
      big.textContent = HG.fmtTime(new Date(), this.data.use24);
      dateEl.textContent = HG.fmtDate(new Date(), 'widget');
    };
    upd();
    clearInterval(this._clockTimer);
    this._clockTimer = setInterval(upd, 1000);
    this.root.querySelectorAll('[data-tz]').forEach(el => {
      el.addEventListener('click', () => {
        this.data.timezone = this._tzList[+el.getAttribute('data-tz')].off;
        HG.Store.set('timezone', this.data.timezone);
        this.render();
      });
    });
    this._bindSwitch('sw24', (v) => { this.data.use24 = v; HG.Store.set('use24', v); upd(); });
    this._bindNext();
  },

  /* ---------- Страница: внешний вид ---------- */
  page_look() {
    const t = (k) => HG.I18N.t(k);
    const themes = [
      { id: 'dark', label: t('s_theme_dark') },
      { id: 'light', label: t('s_theme_light') }
    ];
    const themeCards = themes.map(th =>
      '<div class="theme-card' + (HG.Theme.current === th.id ? ' sel' : '') + '" data-theme-sel="' + th.id + '">' +
      '<div class="theme-mini theme-mini-' + th.id + '"><i></i><i></i><i></i></div>' +
      '<span>' + th.label + '</span></div>').join('');
    const accents = this._accents.map(c =>
      '<button class="accent' + (HG.Theme.accent === c ? ' sel' : '') + '" data-accent="' + c + '" style="background:' + c + '"></button>').join('');
    return '<div class="st-page"><h2>' + t('s_look_title') + '</h2>' +
      '<p class="st-sub">' + t('s_look_sub') + '</p>' +
      '<div class="st-card"><div class="st-label">' + t('s_look_title') + '</div>' +
      '<div class="theme-row">' + themeCards + '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_accent') + '</div>' +
      '<div class="accent-row">' + accents + '</div></div>' +
      '<div class="st-card"><div class="st-label">' + t('s_font_size') + '</div>' +
      '<input type="range" id="fontRange" class="hg-slider" min="85" max="125" step="5" value="' + Math.round(HG.Theme.fontScale * 100) + '" /></div>' +
      this._nextBtn() + '</div>';
  },
  bind_look() {
    this._bindNext();
    this.root.querySelectorAll('[data-theme-sel]').forEach(el => {
      el.addEventListener('click', () => { HG.Theme.set(el.getAttribute('data-theme-sel')); HG.Bridge.vibrate(8); this.render(); });
    });
    this.root.querySelectorAll('[data-accent]').forEach(el => {
      el.addEventListener('click', () => { HG.Theme.setAccent(el.getAttribute('data-accent')); HG.Bridge.vibrate(8); this.render(); });
    });
    const fr = document.getElementById('fontRange');
    if (fr) fr.addEventListener('input', () => HG.Theme.setFontScale(+fr.value / 100));
  },

  /* ---------- Страница: функции ---------- */
  page_features() {
    const t = (k) => HG.I18N.t(k);
    return '<div class="st-page"><h2>' + t('s_features_title') + '</h2>' +
      '<p class="st-sub">' + t('s_features_sub') + '</p>' +
      '<div class="st-card">' +
      '<div class="row-between"><div><b>' + t('s_feat_loc') + '</b><span class="hint">' + t('s_feat_loc_s') + '</span></div>' + this._switch('swLoc', this.data.loc) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_feat_diag') + '</b><span class="hint">' + t('s_feat_diag_s') + '</span></div>' + this._switch('swDiag', this.data.diag) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_feat_anim') + '</b><span class="hint">' + t('s_feat_anim_s') + '</span></div>' + this._switch('swAnim', this.data.anim) + '</div>' +
      '</div>' +
      this._nextBtn() + '</div>';
  },
  bind_features() {
    this._bindSwitch('swLoc', v => { this.data.loc = v; });
    this._bindSwitch('swDiag', v => { this.data.diag = v; });
    this._bindSwitch('swAnim', v => {
      this.data.anim = v;
      document.body.classList.toggle('no-anim', !v);
      HG.Store.set('richAnim', v);
    });
    this._bindNext();
  },

  /* ---------- Страница: готово ---------- */
  page_finish() {
    const t = (k) => HG.I18N.t(k);
    return '<div class="st-page st-finish">' +
      '<div class="finish-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(59,130,246,.25)" stroke-width="6"/>' +
      '<circle id="finishArc" cx="50" cy="50" r="44" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="276" stroke-dashoffset="276" transform="rotate(-90 50 50)"/></svg>' +
      '<svg class="finish-check" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg></div>' +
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

  /* ---------- Переключатели ---------- */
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
      HG.Bridge.vibrate(6);
      fn(on);
    });
  },

  /* ---------- Завершение ---------- */
  finish() {
    clearInterval(this._clockTimer);
    const d = this.data;
    HG.Store.set('setupDone', true);
    HG.Store.set('wifi', d.wifi);
    HG.Store.set('timezone', d.timezone);
    HG.Store.set('use24', d.use24);
    HG.Store.set('featLoc', d.loc);
    HG.Store.set('richAnim', d.anim);
    HG.Phase.go('desktop');
    if (window.Desktop && Desktop.enter) Desktop.enter();
  }
};

/* Экспорт для отладки */
window.Setup = Setup;

document.addEventListener('DOMContentLoaded', function () {
  Setup.init();
});
