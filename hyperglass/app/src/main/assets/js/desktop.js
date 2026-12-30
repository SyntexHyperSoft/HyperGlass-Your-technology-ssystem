'use strict';
/* ============================================================
   HyperGlass OS — desktop.js
   Рабочий стол, шторка, поиск, меню питания, приложения.
   ============================================================ */

/* ============================ Иконки ============================ */
const ICONS = {
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9.5" cy="7" r="2.1" fill="#fff" stroke="none"/><circle cx="14.5" cy="12" r="2.1" fill="#fff" stroke="none"/><circle cx="8.5" cy="17" r="2.1" fill="#fff" stroke="none"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/><circle cx="12" cy="15" r="1.4" fill="#fff" stroke="none"/></svg>',
  notes: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M9 10h7M9 13.5h7M9 17h4.5"/></svg>',
  weather: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M9 2.5v1.5M3.5 8.5H2M4.6 4.1 3.5 3M13.4 4.1 14.5 3M15 8.5h-1.5"/><path d="M10 20h8a4 4 0 0 0 .8-7.9A6 6 0 0 0 7.3 13 3.8 3.8 0 0 0 10 20z"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4.5 17l5-5.5 4 4.5 3-3.5 3 3.5"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2.5V15"/><circle cx="6.8" cy="18" r="2.2"/><circle cx="16.8" cy="15" r="2.2"/></svg>',
  files: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5h6l2 2.5h9a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20.5 21h-17A1.5 1.5 0 0 1 2 19.5v-11A2 2 0 0 1 4 6.5z"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19" r="1.3" fill="#fff" stroke="none"/></svg>',
  bt: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/></svg>',
  torch: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h6v3l-2 3v12a1 1 0 0 1-2 0V8L9 5z"/><path d="M9.5 12h5"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',
  rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v5.5h-5.5"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="16" height="9" rx="2"/><path d="M20.5 11v3"/><path d="M11 10.5 8.5 13.5h3.5L9.5 16"/></svg>',
  hot: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.5" fill="#fff" stroke="none"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v9"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  chevU: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z" fill="#fff"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 4h3.4v16H7zM13.6 4H17v16h-3.4z" fill="#fff"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5v14L8 12z" fill="#fff"/><rect x="5" y="5" width="2" height="14" fill="#fff"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5v14l10-7z" fill="#fff"/><rect x="17" y="5" width="2" height="14" fill="#fff"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
  sunMax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5"/></svg>',
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'
};

/* ============================ Обои ============================ */
const WALLPAPERS = [
  { id: 'aurora', name: 'Аврора', theme: 'dark', css: 'linear-gradient(165deg,#0B1026 0%,#12203E 45%,#1E3A5F 75%,#2B4C7E 100%)' },
  { id: 'nebula', name: 'Туманность', theme: 'dark', css: 'radial-gradient(120% 110% at 18% 8%,#312E81 0%,transparent 55%),radial-gradient(110% 110% at 85% 88%,#701A75 0%,transparent 55%),linear-gradient(160deg,#09090F,#1E1B4B)' },
  { id: 'mint', name: 'Мята', theme: 'light', css: 'linear-gradient(165deg,#ECFDF5,#D1FAE5 45%,#A7F3D0)' },
  { id: 'sunset', name: 'Закат', theme: 'dark', css: 'linear-gradient(180deg,#1E1B4B 0%,#7C3AED 38%,#EC4899 72%,#FB923C 100%)' },
  { id: 'ocean', name: 'Океан', theme: 'dark', css: 'linear-gradient(180deg,#0C4A6E,#0284C7 55%,#7DD3FC)' },
  { id: 'paper', name: 'Бумага', theme: 'light', css: 'linear-gradient(165deg,#F8FAFC,#E2E8F0)' }
];

/* ============================ Реестр приложений ============================ */
const APPS = [
  { id: 'settings', icon: 'settings', bg: 'linear-gradient(150deg,#60A5FA,#2563EB)' },
  { id: 'calc', icon: 'calc', bg: 'linear-gradient(150deg,#34D399,#059669)' },
  { id: 'clock', icon: 'clock', bg: 'linear-gradient(150deg,#F472B6,#DB2777)' },
  { id: 'calendar', icon: 'calendar', bg: 'linear-gradient(150deg,#FBBF24,#D97706)' },
  { id: 'notes', icon: 'notes', bg: 'linear-gradient(150deg,#A78BFA,#7C3AED)' },
  { id: 'weather', icon: 'weather', bg: 'linear-gradient(150deg,#38BDF8,#0284C7)' },
  { id: 'gallery', icon: 'gallery', bg: 'linear-gradient(150deg,#F87171,#DC2626)' },
  { id: 'music', icon: 'music', bg: 'linear-gradient(150deg,#C084FC,#9333EA)' },
  { id: 'files', icon: 'files', bg: 'linear-gradient(150deg,#2DD4BF,#0D9488)' }
];
const DOCK_APPS = ['weather', 'clock', 'notes', 'settings'];

const QSState = { wifi: true, bt: false, torch: false, plane: false, rotate: false, dark: true, save: false, hot: false };
let notifications = [
  { id: 1, icon: 'weather', bg: '#38BDF8', title: 'Погода', text: 'Днём +4°, вечером возможен снег', time: '8:30' },
  { id: 2, icon: 'notes', bg: '#F59E0B', title: 'Заметки', text: 'Добро пожаловать в HyperGlass OS!', time: '7:45' },
  { id: 3, icon: 'music', bg: '#8B5CF6', title: 'Музыка', text: 'Neon Drive — SyntaxWave', time: '7:20' },
  { id: 4, icon: 'settings', bg: '#3B82F6', title: 'HyperGlass OS', text: 'Система готова к работе', time: '7:00' }
];

const $ = (sel) => document.querySelector(sel);
const t = (k) => HG.I18N.t(k);

/* ============================ Окно приложения ============================ */
const AppWindow = {
  current: null, el: null,
  open(id, originEl) {
    if (this.current) return;
    const app = APPS.find(a => a.id === id);
    const impl = AppImpl[id];
    if (!app || !impl) return;
    HG.Bridge.vibrate(8);
    const win = document.createElement('div');
    win.className = 'app-window';
    const r = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2 - 30, top: innerHeight / 2 - 30, width: 60, height: 60 };
    win.style.transformOrigin = (r.left + r.width / 2) + 'px ' + (r.top + r.height / 2) + 'px';
    win.innerHTML =
      '<div class="app-head"><button class="icon-btn app-back">' + ICONS.chevL + '</button>' +
      '<b class="app-title"></b><span class="app-spacer"></span></div>' +
      '<div class="app-body"></div>';
    $('#appLayer').appendChild(win);
    win.querySelector('.app-title').textContent = t('app_' + id);
    impl.render(win.querySelector('.app-body'));
    win.querySelector('.app-back').addEventListener('click', () => AppWindow.close());
    win.animate(
      [{ transform: 'scale(.32)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 270, easing: 'cubic-bezier(.2,.9,.3,1)' }
    );
    this.current = id; this.el = win;
  },
  close() {
    if (!this.current) return false;
    const win = this.el;
    const impl = AppImpl[this.current];
    if (impl && impl.destroy) try { impl.destroy(); } catch (e) {}
    const a = win.animate(
      [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.32)', opacity: 0 }],
      { duration: 210, easing: 'ease-in' }
    );
    a.onfinish = () => { if (win.parentNode) win.remove(); };
    this.current = null; this.el = null;
    return true;
  }
};

/* ============================ Общие компоненты ============================ */
function switchHtml(id, on) {
  return '<button class="hg-switch' + (on ? ' on' : '') + '" id="' + id + '"><i></i></button>';
}
function bindSwitch(root, id, fn) {
  const el = root.querySelector('#' + id);
  if (!el) return;
  el.addEventListener('click', () => {
    const on = !el.classList.contains('on');
    el.classList.toggle('on', on);
    HG.Bridge.vibrate(6);
    fn(on);
  });
}
function askConfirm(text, onYes) {
  const ov = document.createElement('div');
  ov.className = 'confirm-overlay';
  ov.innerHTML = '<div class="confirm-card"><p>' + text + '</p>' +
    '<div class="confirm-row"><button class="btn-ghost c-no">' + t('no') + '</button>' +
    '<button class="btn-small c-yes">' + t('yes') + '</button></div></div>';
  document.body.appendChild(ov);
  ov.querySelector('.c-no').addEventListener('click', () => ov.remove());
  ov.querySelector('.c-yes').addEventListener('click', () => { ov.remove(); onYes(); });
  ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
}

/* ============================ Приложение: Настройки ============================ */
const AppImpl = {};

AppImpl.settings = {
  stack: [],
  render(body) {
    this.body = body;
    this.stack = [];
    this.go('root');
  },
  go(page) {
    this.stack.push(page);
    this.show(page);
  },
  back() {
    if (this.stack.length > 1) { this.stack.pop(); this.show(this.stack[this.stack.length - 1]); }
    else AppWindow.close();
  },
  show(page) {
    this.body.innerHTML = this['p_' + page]();
    const back = this.body.querySelector('[data-back]');
    if (back) back.addEventListener('click', () => this.back());
    const self = this;
    this.body.querySelectorAll('[data-nav]').forEach(el =>
      el.addEventListener('click', () => { HG.Bridge.vibrate(6); self.go(el.getAttribute('data-nav')); }));
    this['bind_' + page] && this['bind_' + page]();
  },
  _head(title) {
    return '<div class="in-head"><button class="icon-btn" data-back>' + ICONS.chevL + '</button><b>' + title + '</b></div>';
  },
  p_root() {
    const wifiState = QSState.wifi ? (HG.Store.get('wifi') || 'HyperGlass-5G') : '';
    return '<div class="in-page">' +
      '<div class="in-group">' +
      this._row(ICONS.wifi, '#38BDF8', t('st_wifi'), wifiState || t('w_off')) +
      this._row(ICONS.bt, '#60A5FA', t('st_bt'), QSState.bt ? t('w_on') : t('w_off')) +
      '</div>' +
      '<div class="in-group">' +
      this._rowNav(ICONS.sun, '#F59E0B', t('st_display'), 'display') +
      this._rowNav(ICONS.vol, '#F472B6', t('st_sound'), 'sound') +
      this._rowNav(ICONS.gear, '#8B5CF6', t('st_system'), 'system') +
      this._rowNav(ICONS.settings, '#3B82F6', t('st_about'), 'about') +
      '</div></div>';
  },
  _row(icon, bg, title, val) {
    return '<div class="in-row"><span class="in-icon" style="background:' + bg + '">' + icon + '</span>' +
      '<b>' + title + '</b><span class="in-val">' + val + '</span></div>';
  },
  _rowNav(icon, bg, title, nav) {
    return '<div class="in-row tappable" data-nav="' + nav + '"><span class="in-icon" style="background:' + bg + '">' + icon + '</span>' +
      '<b>' + title + '</b><span class="in-val">' + ICONS.chevR + '</span></div>';
  },
  p_display() {
    const themes = [
      { id: 'dark', label: t('s_theme_dark') },
      { id: 'light', label: t('s_theme_light') }
    ];
    const themeCards = themes.map(th =>
      '<div class="theme-card' + (HG.Theme.current === th.id ? ' sel' : '') + '" data-set-theme="' + th.id + '">' +
      '<div class="theme-mini theme-mini-' + th.id + '"><i></i><i></i><i></i></div><span>' + th.label + '</span></div>').join('');
    const accents = ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'].map(c =>
      '<button class="accent' + (HG.Theme.accent === c ? ' sel' : '') + '" data-set-accent="' + c + '" style="background:' + c + '"></button>').join('');
    const walls = WALLPAPERS.map(w =>
      '<button class="wall-thumb' + (HG.Store.get('wallpaper', 'aurora') === w.id ? ' sel' : '') + '" data-set-wall="' + w.id + '" style="background:' + w.css + '"></button>').join('');
    const rates = (HG.Device.rates && HG.Device.rates.length ? HG.Device.rates : [60, 90, 120]).slice().sort((a, b) => b - a);
    const cur = HG.Bridge.displayRefresh() || HG.Device.refreshRate || 60;
    const opts = rates.map(r => '<option value="' + r + '"' + (Math.round(cur) === r ? ' selected' : '') + '>' + r + ' ' + t('st_hz') + '</option>').join('');
    return '<div class="in-page">' + this._head(t('st_display')) +
      '<div class="in-group"><div class="in-row-col"><b>' + t('st_brightness') + '</b>' +
      '<input type="range" class="hg-slider" id="stBright" min="2" max="100" value="' + HG.Bridge.getBrightness() + '"></div></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_theme') + '</div><div class="theme-row">' + themeCards + '</div>' +
      '<div class="in-label">' + t('s_accent') + '</div><div class="accent-row">' + accents + '</div></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_wallpaper') + '</div><div class="wall-row">' + walls + '</div></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_refresh') + '</div>' +
      '<select class="hg-select" id="stRate"><option value="auto">' + t('st_refresh_auto') + '</option>' + opts + '</select>' +
      '<span class="hint">' + t('st_refresh') + ': ' + Math.round(cur) + ' ' + t('st_hz') + ' · FPS: <span id="stFps">…</span></span></div></div>';
  },
  bind_display() {
    const br = this.body.querySelector('#stBright');
    br.addEventListener('input', () => HG.Bridge.setBrightness(+br.value));
    this.body.querySelectorAll('[data-set-theme]').forEach(el =>
      el.addEventListener('click', () => { HG.Theme.set(el.getAttribute('data-set-theme')); this.show('display'); }));
    this.body.querySelectorAll('[data-set-accent]').forEach(el =>
      el.addEventListener('click', () => { HG.Theme.setAccent(el.getAttribute('data-set-accent')); this.show('display'); }));
    this.body.querySelectorAll('[data-set-wall]').forEach(el =>
      el.addEventListener('click', () => { Desktop.setWallpaper(el.getAttribute('data-set-wall')); this.show('display'); }));
    const sel = this.body.querySelector('#stRate');
    sel.addEventListener('change', () => {
      const v = sel.value;
      HG.Bridge.setRefreshRate(v === 'auto' ? 9999 : +v);
      HG.toast(t('toast_rate'));
    });
    const fpsEl = this.body.querySelector('#stFps');
    if (fpsEl) setTimeout(() => { fpsEl.textContent = HG.Perf.measure() || '—'; }, 800);
  },
  p_sound() {
    return '<div class="in-page">' + this._head(t('st_sound')) +
      '<div class="in-group">' +
      '<div class="in-row-col"><b>' + t('st_media') + '</b><input type="range" class="hg-slider" id="volMedia" min="0" max="100" value="70"></div>' +
      '<div class="in-row-col"><b>' + t('st_ring') + '</b><input type="range" class="hg-slider" id="volRing" min="0" max="100" value="50"></div>' +
      '<div class="in-row tappable" id="vibeTest"><span class="in-icon" style="background:#10B981">' + ICONS.vol + '</span><b>' + t('st_vibe_test') + '</b></div>' +
      '</div></div>';
  },
  bind_sound() {
    this.body.querySelector('#vibeTest').addEventListener('click', () => { HG.Bridge.vibrate(300); HG.toast(t('toast_vibe')); });
  },
  p_system() {
    const langs = [{ id: 'ru', label: 'Русский' }, { id: 'en', label: 'English' }].map(l =>
      '<div class="lang-card' + (HG.I18N.lang === l.id ? ' sel' : '') + '" data-set-lang="' + l.id + '"><span>' + l.label + '</span>' +
      (HG.I18N.lang === l.id ? '<i class="check"></i>' : '') + '</div>').join('');
    return '<div class="in-page">' + this._head(t('st_system')) +
      '<div class="in-group"><div class="in-label">' + t('st_lang') + '</div>' + langs + '</div>' +
      '<div class="in-group">' +
      '<div class="in-row tappable" id="sysReboot"><span class="in-icon" style="background:#3B82F6">' + ICONS.rotate + '</span><b>' + t('st_reboot') + '</b></div>' +
      '<div class="in-row tappable" id="sysOff"><span class="in-icon" style="background:#EF4444">' + ICONS.power + '</span><b>' + t('st_shutdown') + '</b></div>' +
      '<div class="in-row tappable" id="sysReset"><span class="in-icon" style="background:#F59E0B">' + ICONS.trash + '</span><b>' + t('st_reset') + '</b><span class="in-val hint">' + t('st_reset_s') + '</span></div>' +
      '</div></div>';
  },
  bind_system() {
    this.body.querySelectorAll('[data-set-lang]').forEach(el =>
      el.addEventListener('click', () => {
        HG.I18N.set(el.getAttribute('data-set-lang'));
        if (window.Desktop) Desktop.refreshI18n();
        this.show('system');
      }));
    this.body.querySelector('#sysReboot').addEventListener('click', () => PowerMenu.reboot());
    this.body.querySelector('#sysOff').addEventListener('click', () => PowerMenu.off());
    this.body.querySelector('#sysReset').addEventListener('click', () =>
      askConfirm(t('confirm_reset'), () => {
        HG.Store.clear();
        HG.toast(t('toast_reset'));
        setTimeout(() => { try { sessionStorage.removeItem('hg_reboot'); } catch (e) {} location.reload(); }, 900);
      }));
  },
  p_about() {
    const D = HG.Device;
    const row = (k, v) => '<div class="in-row"><b>' + k + '</b><span class="in-val">' + v + '</span></div>';
    const gpu = HG.gpuInfo();
    return '<div class="in-page">' + this._head(t('st_about')) +
      '<div class="about-logo"><svg viewBox="0 0 240 240" width="72" height="72">' +
      '<path d="M120 18 L208 69 L208 171 L120 222 L32 171 L32 69 Z" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linejoin="round" opacity=".9"/>' +
      '<path d="M120 66 L172 96 L120 126 L68 96 Z" fill="#7DD3FC"/>' +
      '<path d="M68 96 L120 126 L120 182 L68 152 Z" fill="#2563EB"/>' +
      '<path d="M120 126 L172 96 L172 152 L120 182 Z" fill="#8B5CF6"/>' +
      '<circle cx="120" cy="124" r="9" fill="#fff"/></svg>' +
      '<b>HyperGlass OS</b><span>1.0 · Aurora</span><span class="hint">In search of technology and speed</span></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_device') + '</div>' +
      row(t('st_model'), HG.esc(D.model)) +
      row(t('st_manuf'), HG.esc(D.manufacturer)) +
      row(t('st_android'), HG.esc(D.androidVersion) + ' (API ' + D.sdkInt + ')') +
      row(t('st_screen'), D.screenW + '×' + D.screenH + ' · ' + (D.density || 2) + 'x') +
      row(t('st_refresh'), Math.round(HG.Bridge.displayRefresh() || D.refreshRate || 60) + ' ' + t('st_hz')) +
      row(t('st_gpu'), HG.esc(gpu)) +
      row(t('st_ram'), (D.heapMaxMb || 0) + ' MB') +
      '</div>' +
      '<div class="about-footer">POWER BY <b>SyntaxHyperSoft</b></div></div>';
  },
  bind_about() {}
};

/* ============================ Приложение: Калькулятор ============================ */
function evalCalc(src) {
  let s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.');
  s = s.replace(/(\d+\.?\d*)%/g, '($1/100)');
  if (!/^[\d+\-*/.()\s]+$/.test(s) || !s.trim()) return null;
  try {
    const v = Function('"use strict";return (' + s + ')')();
    if (typeof v === 'number' && isFinite(v)) return Math.round(v * 1e10) / 1e10;
    return null;
  } catch (e) { return null; }
}

AppImpl.calc = {
  expr: '',
  render(body) {
    this.expr = '';
    const keys = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', '.', '='];
    body.innerHTML =
      '<div class="calc"><div class="calc-out"><div class="calc-expr" id="calcExpr"></div><div class="calc-res" id="calcRes">0</div></div>' +
      '<div class="calc-grid">' + keys.map(k =>
        '<button class="calc-key' + ('÷×−+='.indexOf(k) >= 0 ? ' op' : '') + ('C⌫%'.indexOf(k) >= 0 ? ' fn' : '') + (k === '=' ? ' eq' : '') + '" data-key="' + k + '">' + k + '</button>'
      ).join('') + '</div></div>';
    body.querySelectorAll('[data-key]').forEach(el => el.addEventListener('click', () => this.press(el.getAttribute('data-key'))));
  },
  press(k) {
    HG.Bridge.vibrate(6);
    if (k === 'C') this.expr = '';
    else if (k === '⌫') this.expr = this.expr.slice(0, -1);
    else if (k === '±') {
      const m = this.expr.match(/(\d+\.?\d*)$/);
      if (m) this.expr = this.expr.slice(0, m.index) + '(−' + m[1] + ')';
    } else if (k === '=') {
      const v = evalCalc(this.expr);
      this.expr = v === null ? this.expr : String(v);
      if (v === null) HG.toast('Ошибка');
    } else this.expr += k;
    const res = $('#calcRes'), ex = $('#calcExpr');
    if (res) res.textContent = this.expr || '0';
    if (ex) ex.textContent = this.expr;
  }
};

/* ============================ Приложение: Часы ============================ */
AppImpl.clock = {
  _timers: [],
  render(body) {
    body.innerHTML =
      '<div class="clock-tabs">' +
      ['clock', 'stop', 'timer'].map((x, i) => '<button class="clock-tab' + (i === 0 ? ' on' : '') + '" data-tab="' + x + '">' + t(x === 'clock' ? 'clock_tab_clock' : x === 'stop' ? 'clock_tab_stop' : 'clock_tab_timer') + '</button>').join('') +
      '</div><div class="clock-body" id="clockBody"></div>';
    body.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => {
      body.querySelectorAll('.clock-tab').forEach(b => b.classList.remove('on'));
      el.classList.add('on');
      this.tab(el.getAttribute('data-tab'));
    }));
    this.tab('clock');
  },
  tab(x) {
    if (x === 'clock') this.showClock();
    if (x === 'stop') this.showStopwatch();
    if (x === 'timer') this.showTimer();
  },
  _setTick(fn) {
    clearInterval(this._tick);
    if (fn) this._tick = setInterval(fn, 1000);
  },
  showClock() {
    const b = $('#clockBody');
    const world = [
      { name: 'Москва', off: 3 }, { name: 'London', off: 0 }, { name: 'Tokyo', off: 9 }
    ];
    b.innerHTML =
      '<div class="analog-wrap"><svg viewBox="0 0 100 100" class="analog">' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="var(--accent)" stroke-width="2.5" opacity=".8"/>' +
      '<g id="anH"><rect x="48.4" y="26" width="3.2" height="26" rx="1.6" fill="currentColor"/></g>' +
      '<g id="anM"><rect x="49" y="16" width="2" height="36" rx="1" fill="currentColor" opacity=".75"/></g>' +
      '<g id="anS"><rect x="49.4" y="13" width="1.2" height="40" rx=".6" fill="#EF4444"/></g>' +
      '<circle cx="50" cy="50" r="2.6" fill="var(--accent)"/></svg>' +
      '<div class="dig-time" id="digTime"></div></div>' +
      world.map((w, i) => '<div class="in-row world-row"><b>' + w.name + '</b><span class="in-val world-time" data-off="' + w.off + '">--:--</span></div>').join('');
    const upd = () => {
      const now = new Date();
      const h = now.getHours() % 12, m = now.getMinutes(), s = now.getSeconds();
      const anH = document.getElementById('anH'), anM = document.getElementById('anM'), anS = document.getElementById('anS');
      if (anH) anH.setAttribute('transform', 'rotate(' + (h * 30 + m * 0.5) + ' 50 50)');
      if (anM) anM.setAttribute('transform', 'rotate(' + (m * 6 + s * 0.1) + ' 50 50)');
      if (anS) anS.setAttribute('transform', 'rotate(' + s * 6 + ' 50 50)');
      const dg = document.getElementById('digTime');
      if (dg) dg.textContent = HG.fmtTime(now);
      b.querySelectorAll('.world-time').forEach(el => {
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const d = new Date(utc + (+el.getAttribute('data-off')) * 3600000);
        el.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      });
    };
    upd();
    this._setTick(upd);
  },
  showStopwatch() {
    const b = $('#clockBody');
    b.innerHTML =
      '<div class="stopwatch"><div class="sw-display" id="swDisp">00:00.0</div>' +
      '<div class="sw-laps" id="swLaps"></div>' +
      '<div class="sw-controls">' +
      '<button class="btn-ghost" id="swLapBtn">' + t('clock_lap') + '</button>' +
      '<button class="btn-primary" id="swStartBtn">' + t('clock_start') + '</button>' +
      '<button class="btn-ghost" id="swResetBtn">' + t('clock_reset') + '</button></div></div>';
    const st = this._sw = this._sw || { run: false, start: 0, acc: 0, laps: [] };
    const disp = $('#swDisp');
    const fmt = (ms) => {
      const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, d = Math.floor(ms / 100) % 10;
      return ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2) + '.' + d;
    };
    const loop = () => {
      if (st.run) { disp.textContent = fmt(st.acc + (performance.now() - st.start)); requestAnimationFrame(loop); }
    };
    $('#swStartBtn').addEventListener('click', () => {
      st.run = !st.run;
      if (st.run) { st.start = performance.now(); loop(); $('#swStartBtn').textContent = t('clock_stop'); }
      else { st.acc += performance.now() - st.start; $('#swStartBtn').textContent = t('clock_start'); }
    });
    $('#swLapBtn').addEventListener('click', () => {
      if (!st.run) return;
      const ms = st.acc + (performance.now() - st.start);
      st.laps.unshift(fmt(ms));
      $('#swLaps').innerHTML = st.laps.map((l, i) => '<div class="sw-lap"><span>#' + (st.laps.length - i) + '</span><b>' + l + '</b></div>').join('');
    });
    $('#swResetBtn').addEventListener('click', () => {
      st.run = false; st.acc = 0; st.laps = [];
      disp.textContent = '00:00.0';
      $('#swLaps').innerHTML = '';
      $('#swStartBtn').textContent = t('clock_start');
    });
    this._setTick(null);
  },
  showTimer() {
    const b = $('#clockBody');
    if (this._tm && this._tm.left > 0 && this._tm.run) {
      b.innerHTML = '<div class="timer"><svg viewBox="0 0 100 100" class="timer-ring"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(148,163,184,.25)" stroke-width="5"/>' +
        '<circle id="tmArc" cx="50" cy="50" r="44" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="276.4" transform="rotate(-90 50 50)"/></svg>' +
        '<div class="tm-disp" id="tmDisp"></div>' +
        '<div class="sw-controls"><button class="btn-ghost" id="tmCancel">' + t('clock_reset') + '</button></div></div>';
      $('#tmCancel').addEventListener('click', () => { clearInterval(this._tm.iv); this._tm = null; this.showTimer(); });
      this._tmRender();
      return;
    }
    b.innerHTML = '<div class="timer-setup"><div class="tm-disp" id="tmDisp">' + (this._min || 5) + ':00</div>' +
      '<div class="tm-chips">' + [1, 3, 5, 10, 15].map(m =>
        '<button class="chip' + ((this._min || 5) === m ? ' on' : '') + '" data-min="' + m + '">' + m + ' ' + t('clock_min') + '</button>').join('') + '</div>' +
      '<button class="btn-primary" id="tmStart">' + t('clock_start') + '</button></div>';
    b.querySelectorAll('[data-min]').forEach(el => el.addEventListener('click', () => { this._min = +el.getAttribute('data-min'); this.showTimer(); }));
    $('#tmStart').addEventListener('click', () => {
      const total = (this._min || 5) * 60;
      this._tm = { total: total, left: total, run: true };
      this._tm.iv = setInterval(() => this._tmStep(), 250);
      this.tab('timer');
    });
    this._setTick(null);
  },
  _tmStep() {
    const tm = this._tm;
    if (!tm) return;
    tm.left -= 0.25;
    this._tmRender();
    if (tm.left <= 0) {
      clearInterval(tm.iv);
      this._tm = null;
      HG.Bridge.vibrate(400);
      HG.toast(t('clock_tab_timer') + ' — done!');
      this.showTimer();
    }
  },
  _tmRender() {
    const tm = this._tm;
    const disp = $('#tmDisp'), arc = $('#tmArc');
    if (!disp || !tm) return;
    const m = Math.floor(tm.left / 60), s = Math.floor(tm.left % 60);
    disp.textContent = m + ':' + ('0' + s).slice(-2);
    if (arc) arc.style.strokeDashoffset = String(276.4 * (1 - tm.left / tm.total));
  },
  destroy() { this._setTick(null); if (this._tm) { clearInterval(this._tm.iv); this._tm = null; } }
};

/* ============================ Приложение: Календарь ============================ */
AppImpl.calendar = {
  _cur: new Date(),
  render(body) {
    this._cur = new Date();
    body.innerHTML = '<div class="cal" id="calGrid"></div>';
    this.draw();
  },
  draw() {
    const y = this._cur.getFullYear(), m = this._cur.getMonth();
    const today = new Date();
    const first = new Date(y, m, 1);
    const startShift = (first.getDay() + 6) % 7; // Пн — первый день
    const days = new Date(y, m + 1, 0).getDate();
    const week = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    let html = '<div class="cal-head"><button class="icon-btn" id="calPrev">' + ICONS.chevL + '</button>' +
      '<b>' + HG.fmtDate(this._cur, 'month') + ' ' + y + '</b>' +
      '<button class="icon-btn" id="calNext">' + ICONS.chevR + '</button></div>' +
      '<div class="cal-week">' + week.map(w => '<span>' + w + '</span>').join('') + '</div><div class="cal-grid">';
    for (let i = 0; i < startShift; i++) html += '<span class="cal-day empty"></span>';
    for (let d = 1; d <= days; d++) {
      const isToday = d === today.getDate() && m === today.getMonth() && y === today.getFullYear();
      const hasEvent = (d * 7 + m) % 5 === 0;
      html += '<button class="cal-day' + (isToday ? ' today' : '') + '"><span>' + d + '</span>' + (hasEvent ? '<i></i>' : '') + '</button>';
    }
    html += '</div>';
    $('#calGrid').innerHTML = html;
    $('#calPrev').addEventListener('click', () => { this._cur = new Date(y, m - 1, 1); this.draw(); });
    $('#calNext').addEventListener('click', () => { this._cur = new Date(y, m + 1, 1); this.draw(); });
  }
};

/* ============================ Приложение: Заметки ============================ */
AppImpl.notes = {
  _editing: null, _saveT: 0,
  load() { return HG.Store.get('notes', [{ id: 1, text: 'Привет, HyperGlass OS!\nЭто твои заметки.', ts: Date.now() }]); },
  save(list) { HG.Store.set('notes', list); },
  render(body) { this.body = body; this.list(); },
  list() {
    const items = this.load();
    this.body.innerHTML =
      '<div class="notes-list">' +
      (items.length ? items.map(n =>
        '<div class="note-card" data-note="' + n.id + '"><p>' + HG.esc(n.text.slice(0, 120)).replace(/\n/g, '<br>') + '</p><span>' + HG.fmtDate(new Date(n.ts), 'short') + '</span></div>').join('')
        : '<div class="empty-state">' + t('notes_empty') + '</div>') +
      '</div><button class="fab" id="noteAdd">' + ICONS.plus + '</button>';
    this.body.querySelectorAll('[data-note]').forEach(el =>
      el.addEventListener('click', () => this.edit(+el.getAttribute('data-note'))));
    $('#noteAdd').addEventListener('click', () => this.edit(0));
  },
  edit(id) {
    const items = this.load();
    const note = id ? items.find(n => n.id === id) : { id: 0, text: '', ts: Date.now() };
    this._editing = note;
    this.body.innerHTML =
      '<div class="note-edit"><textarea id="noteText" placeholder="' + t('notes_new') + '…">' + HG.esc(note.text) + '</textarea>' +
      '<div class="note-actions"><button class="btn-ghost" id="noteDel">' + ICONS.trash + ' ' + t('notes_delete') + '</button>' +
      '<button class="btn-primary" id="noteBack">' + t('s_back') + '</button></div></div>';
    const ta = $('#noteText');
    ta.addEventListener('input', () => {
      note.text = ta.value; note.ts = Date.now();
      clearTimeout(this._saveT);
      this._saveT = setTimeout(() => {
        const list = this.load();
        if (!note.id) { note.id = Date.now(); list.unshift(note); }
        else { const i = list.findIndex(n => n.id === note.id); if (i >= 0) list[i] = note; else list.unshift(note); }
        this.save(list);
      }, 400);
    });
    $('#noteBack').addEventListener('click', () => { this.list(); });
    $('#noteDel').addEventListener('click', () => {
      if (!note.id) { this.list(); return; }
      this.save(this.load().filter(n => n.id !== note.id));
      HG.Bridge.vibrate(10);
      this.list();
    });
    setTimeout(() => { try { ta.focus(); } catch (e) {} }, 80);
  }
};

/* ============================ Приложение: Погода ============================ */
AppImpl.weather = {
  cities: ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Сочи', 'Лондон'],
  _hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) | 0; return Math.abs(h); },
  _cond(city, day) { return ['sun', 'cloud', 'sun', 'rain', 'snow', 'cloud'][this._hash(city + '~' + day) % 6]; },
  _icon(cond, big) {
    const sz = big ? 84 : 22;
    if (cond === 'sun') return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="#FBBF24" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#FBBF24" stroke="none"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>';
    if (cond === 'cloud') return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="#93C5FD" stroke-width="1.8"><path d="M7 18h10a4 4 0 0 0 .8-7.9A6.2 6.2 0 0 0 5.8 11 3.8 3.8 0 0 0 7 18z" fill="rgba(147,197,253,.3)"/></svg>';
    if (cond === 'rain') return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round"><path d="M7 14h10a3.6 3.6 0 0 0 .7-7.1A5.6 5.6 0 0 0 6.4 7.6 3.4 3.4 0 0 0 7 14z"/><path d="M8.5 17v3M12 17.5v3M15.5 17v3"/></svg>';
    return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="#BAE6FD" stroke-width="1.8" stroke-linecap="round"><path d="M7 13h10a3.6 3.6 0 0 0 .7-7.1A5.6 5.6 0 0 0 6.4 6.6 3.4 3.4 0 0 0 7 13z"/><path d="M8 17.5v.01M11 19.5v.01M14 17.5v.01M9.5 20.5v.01M13 21v.01"/></svg>';
  },
  _temp(city, day) {
    const h = this._hash(city + day);
    const month = new Date().getMonth();
    const winter = (month <= 1 || month === 11);
    const base = winter ? -4 : (month >= 5 && month <= 7 ? 22 : 9);
    return base + (h % 12) - 4;
  },
  render(body) {
    const city = HG.Store.get('wCity', 'Москва');
    const temp = this._temp(city, 0);
    const cond = this._cond(city, 0);
    const nowH = new Date().getHours();
    let hourly = '';
    for (let i = 0; i < 8; i++) {
      const h = (nowH + i) % 24;
      const tt = this._temp(city, 0) + Math.round(Math.sin((h - 4) / 24 * Math.PI * 2) * 4);
      hourly += '<div class="hr-item"><span>' + ('0' + h).slice(-2) + ':00</span>' + this._icon(i % 3 === 0 ? cond : 'cloud', false) + '<b>' + (tt > 0 ? '+' + tt : tt) + '°</b></div>';
    }
    let days = '';
    for (let i = 1; i <= 5; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const hi = this._temp(city, i), lo = hi - 5 - (this._hash(city + i) % 3);
      days += '<div class="day-row"><span class="day-name">' + HG.fmtDate(d, 'widget').split(',')[0] + '</span>' +
        this._icon(this._cond(city, i), false) +
        '<span class="day-t"><b>' + (hi > 0 ? '+' + hi : hi) + '°</b> ' + (lo > 0 ? '+' + lo : lo) + '°</span></div>';
    }
    body.innerHTML =
      '<div class="weather"><div class="city-chips">' + this.cities.map(c =>
        '<button class="chip' + (c === city ? ' on' : '') + '" data-city="' + c + '">' + c + '</button>').join('') + '</div>' +
      '<div class="w-now">' + this._icon(cond, true) +
      '<div class="w-temp">' + (temp > 0 ? '+' + temp : temp) + '°</div>' +
      '<div class="w-city">' + city + '</div>' +
      '<div class="w-meta">' + t('weather_feels') + ': ' + (temp - 2) + '° · ' + t('weather_wind') + ': ' + (2 + this._hash(city) % 6) + ' м/с · ' + t('weather_hum') + ': ' + (55 + this._hash(city + 'h') % 35) + '%</div></div>' +
      '<div class="w-hourly">' + hourly + '</div>' +
      '<div class="w-days">' + days + '</div></div>';
    body.querySelectorAll('[data-city]').forEach(el => el.addEventListener('click', () => {
      HG.Store.set('wCity', el.getAttribute('data-city'));
      this.render(body);
      if (window.Desktop) Desktop.updateWidget();
    }));
  }
};

/* ============================ Приложение: Галерея ============================ */
AppImpl.gallery = {
  items: [
    'linear-gradient(140deg,#0EA5E9,#8B5CF6)', 'linear-gradient(140deg,#F43F5E,#FB923C)',
    'linear-gradient(140deg,#10B981,#06B6D4)', 'linear-gradient(140deg,#8B5CF6,#EC4899)',
    'linear-gradient(140deg,#F59E0B,#84CC16)', 'linear-gradient(140deg,#6366F1,#22D3EE)',
    'linear-gradient(140deg,#EF4444,#8B5CF6)', 'linear-gradient(140deg,#14B8A6,#FACC15)',
    'radial-gradient(circle at 30% 30%,#F472B6,#4C1D95)', 'linear-gradient(140deg,#0EA5E9,#F8FAFC)',
    'linear-gradient(140deg,#1E293B,#64748B)', 'linear-gradient(140deg,#A3E635,#059669)'
  ],
  render(body) {
    body.innerHTML =
      '<div class="gallery-grid">' + this.items.map((g, i) =>
        '<button class="gal-item" data-gal="' + i + '" style="background:' + g + '"></button>').join('') + '</div>' +
      '<div class="gallery-info">' + this.items.length + t('gallery_count') + '</div>' +
      '<div class="gal-viewer" id="galViewer"><button class="icon-btn gal-close" id="galClose">' + ICONS.close + '</button></div>';
    const viewer = $('#galViewer');
    body.querySelectorAll('[data-gal]').forEach(el => el.addEventListener('click', () => {
      const i = +el.getAttribute('data-gal');
      viewer.style.background = this.items[i];
      viewer.classList.add('on');
    }));
    $('#galClose').addEventListener('click', () => viewer.classList.remove('on'));
    viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.classList.remove('on'); });
  }
};

/* ============================ Приложение: Музыка ============================ */
AppImpl.music = {
  tracks: [
    { t: 'Neon Drive', a: 'SyntaxWave', d: 214, c: 'linear-gradient(140deg,#8B5CF6,#EC4899)' },
    { t: 'Glass Cities', a: 'Prisma', d: 187, c: 'linear-gradient(140deg,#0EA5E9,#8B5CF6)' },
    { t: 'Hyper Speed', a: 'Aurora Core', d: 231, c: 'linear-gradient(140deg,#F59E0B,#EF4444)' },
    { t: 'Particle Rain', a: 'SyntaxWave', d: 198, c: 'linear-gradient(140deg,#10B981,#0EA5E9)' },
    { t: 'Orbital Bloom', a: 'Nova Glass', d: 246, c: 'linear-gradient(140deg,#6366F1,#22D3EE)' }
  ],
  idx: 0, playing: false, pos: 0, _raf: 0, _last: 0,
  render(body) {
    this.body = body;
    body.innerHTML =
      '<div class="music">' +
      '<div class="mu-art" id="muArt"><div class="mu-disc"></div></div>' +
      '<div class="mu-title" id="muTitle"></div><div class="mu-artist" id="muArtist"></div>' +
      '<div class="mu-progress"><div class="mu-bar" id="muBar"><i id="muFill"></i></div>' +
      '<div class="mu-times"><span id="muT0">0:00</span><span id="muT1">0:00</span></div></div>' +
      '<div class="mu-controls">' +
      '<button class="icon-btn big" id="muPrev">' + ICONS.prev + '</button>' +
      '<button class="mu-play" id="muPlay">' + ICONS.play + '</button>' +
      '<button class="icon-btn big" id="muNext">' + ICONS.next + '</button></div>' +
      '<canvas class="mu-viz" id="muViz"></canvas>' +
      '<div class="mu-list" id="muList"></div></div>';
    $('#muPrev').addEventListener('click', () => { this.idx = (this.idx - 1 + this.tracks.length) % this.tracks.length; this.pos = 0; this.sync(); });
    $('#muNext').addEventListener('click', () => { this.idx = (this.idx + 1) % this.tracks.length; this.pos = 0; this.sync(); });
    $('#muPlay').addEventListener('click', () => { this.playing = !this.playing; HG.Bridge.vibrate(10); this.sync(); if (this.playing) this.loop(); });
    $('#muBar').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      this.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * this.tracks[this.idx].d;
      this.sync();
    });
    const list = $('#muList');
    list.innerHTML = this.tracks.map((tr, i) =>
      '<div class="mu-row' + (i === this.idx ? ' on' : '') + '" data-tr="' + i + '">' +
      '<i style="background:' + tr.c + '"></i><div><b>' + tr.t + '</b><span>' + tr.a + '</span></div>' +
      '<span class="mu-d">' + Math.floor(tr.d / 60) + ':' + ('0' + tr.d % 60).slice(-2) + '</span></div>').join('');
    list.querySelectorAll('[data-tr]').forEach(el => el.addEventListener('click', () => {
      this.idx = +el.getAttribute('data-tr'); this.pos = 0; this.playing = true; this.sync(); this.loop();
    }));
    this.sync();
    if (this.playing) this.loop();
  },
  fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); },
  sync() {
    const tr = this.tracks[this.idx];
    const art = $('#muArt'), title = $('#muTitle'), artist = $('#muArtist'), play = $('#muPlay');
    if (!art) return;
    art.style.background = tr.c;
    title.textContent = tr.t;
    artist.textContent = t('music_now') + ': ' + tr.a;
    play.innerHTML = this.playing ? ICONS.pause : ICONS.play;
    $('#muFill').style.width = (this.pos / tr.d * 100) + '%';
    $('#muT0').textContent = this.fmt(this.pos);
    $('#muT1').textContent = this.fmt(tr.d);
    document.querySelectorAll('#muList .mu-row').forEach((el, i) => el.classList.toggle('on', i === this.idx));
  },
  loop() {
    cancelAnimationFrame(this._raf);
    const step = (now) => {
      if (!this.playing || !document.getElementById('muViz')) return;
      const dt = this._last ? (now - this._last) / 1000 : 0;
      this._last = now;
      const tr = this.tracks[this.idx];
      this.pos += dt;
      if (this.pos >= tr.d) { this.idx = (this.idx + 1) % this.tracks.length; this.pos = 0; this.sync(); }
      else this.sync();
      this.viz(now);
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  },
  viz(now) {
    const cv = document.getElementById('muViz');
    if (!cv) return;
    const dpr = HG.Perf.dpr;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const n = 32, bw = W / n;
    for (let i = 0; i < n; i++) {
      const v = Math.abs(Math.sin(now * 0.004 + i * 0.7)) * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.9 + now * 0.002)));
      const h = v * H * 0.9;
      ctx.fillStyle = 'rgba(139,92,246,' + (0.35 + v * 0.55) + ')';
      ctx.fillRect(i * bw + 1, H - h, bw - 2, h);
    }
  },
  destroy() { this.playing = false; cancelAnimationFrame(this._raf); }
};

/* ============================ Приложение: Файлы ============================ */
AppImpl.files = {
  tree: {
    'DCIM': { 'Camera': { 'IMG_0231.jpg': '2.4 МБ', 'IMG_0232.jpg': '3.1 МБ', 'VID_0102.mp4': '48 МБ' }, 'Screenshots': { 'hyperglass_boot.png': '412 КБ', 'desktop.png': '1.2 МБ' } },
    'Download': { 'hyperglass-sdk.zip': '184 МБ', 'wallpapers_pack.zip': '24 МБ', 'readme.txt': '2 КБ' },
    'Music': { 'Neon Drive.flac': '38 МБ', 'Glass Cities.flac': '31 МБ' },
    'Documents': { 'resume.pdf': '120 КБ', 'notes_2026.md': '8 КБ' }
  },
  path: [],
  render(body) {
    this.body = body;
    this.path = [];
    this.show();
  },
  show() {
    let node = this.tree;
    for (const p of this.path) node = node[p];
    const entries = Object.entries(node);
    const crumbs = ['Внутренняя память'].concat(this.path);
    this.body.innerHTML =
      '<div class="crumbs">' + crumbs.map((c, i) =>
        '<span data-crumb="' + i + '"' + (i < crumbs.length - 1 ? ' class="link"' : '') + '>' + c + '</span>' +
        (i < crumbs.length - 1 ? '<em>/</em>' : '')).join('') + '</div>' +
      '<div class="file-list">' + entries.map(([name, val]) => {
        const isDir = typeof val === 'object';
        return '<div class="file-row tappable" data-file="' + name + '">' +
          '<span class="in-icon" style="background:' + (isDir ? 'linear-gradient(150deg,#FBBF24,#D97706)' : 'linear-gradient(150deg,#60A5FA,#2563EB)') + '">' +
          (isDir ? '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 7.5h6l2 2.5h9a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20.5 21h-17A1.5 1.5 0 0 1 2 19.5v-11A2 2 0 0 1 4 6.5z"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/></svg>') +
          '</span><div class="file-info"><b>' + HG.esc(name) + '</b>' +
          (isDir ? '<span>' + Object.keys(val).length + ' элем.</span>' : '<span>' + val + '</span>') + '</div></div>';
      }).join('') + '</div>';
    this.body.querySelectorAll('[data-file]').forEach(el => el.addEventListener('click', () => {
      const name = el.getAttribute('data-file');
      if (typeof node[name] === 'object') { this.path.push(name); this.show(); }
      else HG.toast(name + ' — демо-файл');
    }));
    this.body.querySelectorAll('[data-crumb]').forEach(el => el.addEventListener('click', () => {
      const i = +el.getAttribute('data-crumb');
      this.path = this.path.slice(0, Math.max(0, i - 1));
      this.show();
    }));
  }
};

/* ============================ Шторка ============================ */
const Shade = {
  open: false,
  _el: null, _drag: null,
  QS: [
    { id: 'wifi', icon: 'wifi', key: 'qs_wifi' },
    { id: 'bt', icon: 'bt', key: 'qs_bt' },
    { id: 'torch', icon: 'torch', key: 'qs_torch' },
    { id: 'plane', icon: 'plane', key: 'qs_plane' },
    { id: 'rotate', icon: 'rotate', key: 'qs_rotate' },
    { id: 'dark', icon: 'moon', key: 'qs_dark' },
    { id: 'save', icon: 'save', key: 'qs_save' },
    { id: 'hot', icon: 'hot', key: 'qs_hot' }
  ],
  build() {
    this._el = $('#shade');
    this._el.innerHTML =
      '<div class="shade-inner">' +
      '<div class="shade-head" id="shadeHead">' +
      '<div class="shade-date"><b id="shadeTime">--:--</b><span id="shadeDate"></span></div>' +
      '<div class="shade-actions">' +
      '<button class="icon-btn" id="shadeSettings">' + ICONS.gear + '</button>' +
      '<button class="icon-btn" id="shadePower">' + ICONS.power + '</button></div></div>' +
      '<div class="qs-grid" id="qsGrid"></div>' +
      '<div class="shade-sliders">' +
      '<div class="slider-row">' + ICONS.sun + '<input type="range" class="hg-slider" id="shadeBright" min="2" max="100" value="' + HG.Bridge.getBrightness() + '">' + ICONS.sunMax + '</div>' +
      '<div class="slider-row">' + ICONS.vol + '<input type="range" class="hg-slider" id="shadeVol" min="0" max="100" value="70"></div>' +
      '</div>' +
      '<div class="notif-head"><span>' + t('shade_notifs') + '</span><button class="btn-ghost small" id="btnClearNotifs">' + t('shade_clear') + '</button></div>' +
      '<div class="notifs" id="notifs"></div>' +
      '<button class="shade-close" id="shadeCloseBtn">' + ICONS.chevU + '</button>' +
      '</div>';
    this.renderQS();
    this.renderNotifs();
    $('#shadeSettings').addEventListener('click', () => { this.close(); AppWindow.open('settings'); });
    $('#shadePower').addEventListener('click', () => { this.close(); PowerMenu.show(); });
    $('#btnClearNotifs').addEventListener('click', () => { notifications = []; this.renderNotifs(); HG.Bridge.vibrate(8); });
    $('#shadeCloseBtn').addEventListener('click', () => this.close());
    const br = $('#shadeBright');
    br.addEventListener('input', () => HG.Bridge.setBrightness(+br.value));
    $('#shadeVol').addEventListener('input', () => {});
    // свайп вверх по шапке закрывает шторку
    let sy = 0;
    $('#shadeHead').addEventListener('touchstart', (e) => { sy = e.touches[0].clientY; }, { passive: true });
    $('#shadeHead').addEventListener('touchmove', (e) => {
      const dy = e.touches[0].clientY - sy;
      if (dy < -50) this.close();
    }, { passive: true });
    document.addEventListener('hg-theme', () => { QSState.dark = HG.Theme.current === 'dark'; this.renderQS(); });
  },
  renderQS() {
    const g = $('#qsGrid');
    if (!g) return;
    QSState.dark = HG.Theme.current === 'dark';
    g.innerHTML = this.QS.map(q =>
      '<button class="qs-tile' + (QSState[q.id] ? ' on' : '') + '" data-qs="' + q.id + '">' +
      '<span class="qs-ic">' + ICONS[q.icon] + '</span><span>' + t(q.key) + '</span></button>').join('');
    g.querySelectorAll('[data-qs]').forEach(el => el.addEventListener('click', () => this.toggle(el.getAttribute('data-qs'))));
  },
  toggle(id) {
    QSState[id] = !QSState[id];
    HG.Bridge.vibrate(8);
    if (id === 'dark') HG.Theme.set(QSState.dark ? 'dark' : 'light');
    if (id === 'torch') HG.toast(QSState.torch ? t('toast_torch_on') : t('toast_torch_off'));
    if (id === 'wifi') Desktop.updateStatusbar();
    this.renderQS();
  },
  renderNotifs() {
    const box = $('#notifs');
    if (!box) return;
    box.innerHTML = notifications.length ? notifications.map(n =>
      '<div class="notif" data-notif="' + n.id + '"><span class="in-icon" style="background:' + n.bg + '">' + ICONS[n.icon] + '</span>' +
      '<div class="notif-body"><b>' + n.title + '</b><p>' + n.text + '</p></div><span class="notif-time">' + n.time + '</span></div>').join('')
      : '<div class="empty-state">' + t('shade_no_notif') + '</div>';
    box.querySelectorAll('[data-notif]').forEach(el => {
      let sx = 0, moved = false;
      el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; moved = false; }, { passive: true });
      el.addEventListener('touchmove', (e) => {
        const dx = e.touches[0].clientX - sx;
        if (dx > 8 || dx < -8) moved = true;
        el.style.transform = 'translateX(' + Math.min(0, dx) + 'px)';
        el.style.opacity = String(Math.max(0.2, 1 + Math.min(0, dx) / 220));
      }, { passive: true });
      el.addEventListener('touchend', () => {
        const dx = el.style.transform ? parseFloat(el.style.transform.replace(/[^\d.-]/g, '')) : 0;
        el.style.transform = ''; el.style.opacity = '';
        if (dx < -80) {
          const id = +el.getAttribute('data-notif');
          notifications = notifications.filter(n => n.id !== id);
          this.renderNotifs();
          HG.Bridge.vibrate(6);
        }
      });
      el.addEventListener('click', () => {
        if (!moved) {
          const cur = notifications.find(x => x.id === +el.getAttribute('data-notif'));
          if (cur) HG.toast(cur.title);
        }
      });
    });
  },
  setProgress(p) {
    this._el.style.transition = 'none';
    this._el.style.transform = 'translateY(' + (-(1 - p) * 100) + '%)';
  },
  openIt() {
    this.open = true;
    this._el.style.transition = '';
    this._el.style.transform = 'translateY(0)';
    this._el.classList.add('open');
    $('#shadeTime').textContent = HG.fmtTime(new Date());
    $('#shadeDate').textContent = HG.fmtDate(new Date(), 'widget');
    $('#shadeBright').value = HG.Bridge.getBrightness();
    this.renderNotifs();
  },
  close() {
    if (!this.open) return false;
    this.open = false;
    this._el.style.transition = '';
    this._el.style.transform = 'translateY(-100%)';
    this._el.classList.remove('open');
    return true;
  },
  isOpen() { return this.open; }
};

/* ============================ Поиск ============================ */
const SearchOverlay = {
  open: false,
  build() {
    this._el = $('#searchOverlay');
    this._el.innerHTML =
      '<div class="search-panel">' +
      '<div class="search-box">' + ICONS.search + '<input id="searchInput" placeholder=""></div>' +
      '<div class="search-results" id="searchResults"></div></div>';
    const input = $('#searchInput');
    input.placeholder = t('d_search_hint');
    input.addEventListener('input', () => this.search(input.value));
    this._el.addEventListener('click', (e) => { if (e.target === this._el) this.close(); });
  },
  show() {
    this.open = true;
    this._el.classList.add('on');
    this.search('');
    setTimeout(() => { try { $('#searchInput').focus(); } catch (e) {} }, 120);
  },
  close() {
    if (!this.open) return false;
    this.open = false;
    this._el.classList.remove('on');
    return true;
  },
  closeIfOpen() { return this.close(); },
  search(q) {
    q = (q || '').trim().toLowerCase();
    const box = $('#searchResults');
    const apps = APPS.filter(a => !q || t('app_' + a.id).toLowerCase().indexOf(q) >= 0);
    const actions = [
      { id: 'reboot', icon: 'rotate', label: t('act_reboot'), fn: () => PowerMenu.reboot() },
      { id: 'dark', icon: 'moon', label: t('act_dark'), fn: () => HG.Theme.toggle() }
    ].filter(a => !q || a.label.toLowerCase().indexOf(q) >= 0);
    let html = '';
    if (apps.length) {
      html += '<div class="sr-label">' + t('search_apps') + '</div><div class="sr-apps">' +
        apps.map(a => '<button class="sr-app" data-open-app="' + a.id + '"><span class="in-icon" style="background:' + a.bg + '">' + ICONS[a.icon] + '</span><b>' + t('app_' + a.id) + '</b></button>').join('') + '</div>';
    }
    if (actions.length) {
      html += '<div class="sr-label">' + t('search_actions') + '</div>' +
        actions.map(a => '<div class="sr-action" data-action="' + a.id + '"><span class="in-icon" style="background:#475569">' + ICONS[a.icon] + '</span><b>' + a.label + '</b></div>').join('');
    }
    box.innerHTML = html || '<div class="empty-state">' + t('d_no_results') + '</div>';
    box.querySelectorAll('[data-open-app]').forEach(el =>
      el.addEventListener('click', () => { this.close(); AppWindow.open(el.getAttribute('data-open-app')); }));
    box.querySelectorAll('[data-action]').forEach(el =>
      el.addEventListener('click', () => { this.close(); actions.find(a => a.id === el.getAttribute('data-action')).fn(); }));
  }
};

/* ============================ Меню питания ============================ */
const PowerMenu = {
  open: false,
  build() {
    this._el = $('#powerMenu');
    this._el.innerHTML =
      '<div class="pm-card"><div class="pm-title">' + t('pm_title') + '</div>' +
      '<button class="pm-btn" id="pmReboot"><span style="background:#3B82F6">' + ICONS.rotate + '</span>' + t('pm_reboot') + '</button>' +
      '<button class="pm-btn" id="pmShot"><span style="background:#10B981">' + ICONS.gallery + '</span>' + t('pm_shot') + '</button>' +
      '<button class="pm-btn danger" id="pmOff"><span style="background:#EF4444">' + ICONS.power + '</span>' + t('pm_off') + '</button>' +
      '<button class="pm-btn ghost" id="pmCancel">' + t('pm_cancel') + '</button></div>';
    $('#pmReboot').addEventListener('click', () => this.reboot());
    $('#pmShot').addEventListener('click', () => { this.hide(); Desktop.screenshot(); });
    $('#pmOff').addEventListener('click', () => this.off());
    $('#pmCancel').addEventListener('click', () => this.hide());
    this._el.addEventListener('click', (e) => { if (e.target === this._el) this.hide(); });
  },
  show() { this.open = true; this._el.classList.add('on'); HG.Bridge.vibrate(15); },
  hide() { this.open = false; this._el.classList.remove('on'); },
  closeIfOpen() { if (this.open) { this.hide(); return true; } return false; },
  reboot() {
    this.hide();
    try { sessionStorage.setItem('hg_reboot', '1'); } catch (e) {}
    const po = $('#powerOff');
    po.classList.add('on');
    setTimeout(() => location.reload(), 1100);
  },
  off() {
    this.hide();
    const po = $('#powerOff');
    po.classList.add('on');
    HG.Bridge.vibrate(30);
    setTimeout(() => {
      po.classList.add('ready');
      const tap = () => {
        po.removeEventListener('touchstart', tap); po.removeEventListener('click', tap);
        try { sessionStorage.setItem('hg_reboot', '1'); } catch (e) {}
        location.reload();
      };
      po.addEventListener('touchstart', tap, { passive: true });
      po.addEventListener('click', tap);
    }, 1800);
  }
};

/* ============================ Рабочий стол ============================ */
const Desktop = {
  page: 0, _pages: 1, _touch: null, _lpTimer: 0,

  build() {
    const root = document.getElementById('desktopRoot');
    root.innerHTML =
      '<div class="wallpaper" id="wallpaper"></div>' +
      '<div id="statusbar"><div class="sb-left" id="sbTime">--:--</div><div class="sb-right" id="sbRight"></div></div>' +
      '<div id="widget"><div class="wg-time" id="wgTime">--:--</div>' +
      '<div class="wg-date" id="wgDate"></div><div class="wg-weather" id="wgWeather"></div></div>' +
      '<div id="pagesWrap"><div id="pages"></div></div>' +
      '<div id="pageDots"></div>' +
      '<div id="dock"></div>' +
      '<div class="nav-pill"></div>' +
      '<div id="shade"></div>' +
      '<div id="searchOverlay"></div>' +
      '<div id="appLayer"></div>' +
      '<div id="wallpaperSheet"><div class="sheet-inner"><b>' + t('wp_title') + '</b><div class="wall-row" id="wallThumbs"></div></div></div>' +
      '<div id="powerMenu"></div>' +
      '<div id="screenshotFlash"></div>' +
      '<div id="powerOff"><div class="po-inner">' +
      '<svg viewBox="0 0 240 240" width="64" height="64" class="po-logo">' +
      '<path d="M120 18 L208 69 L208 171 L120 222 L32 171 L32 69 Z" fill="none" stroke="#3AA6F5" stroke-width="8" stroke-linejoin="round" opacity=".7"/>' +
      '<path d="M120 66 L172 96 L120 126 L68 96 Z" fill="#1E40AF"/>' +
      '<path d="M68 96 L120 126 L120 182 L68 152 Z" fill="#1E3A8A"/>' +
      '<path d="M120 126 L172 96 L172 152 L120 182 Z" fill="#4C1D95"/></svg>' +
      '<div class="po-brand">POWER BY <b>SyntaxHyperSoft</b></div>' +
      '<div class="po-hint">Коснитесь, чтобы включить</div></div></div>';

    // страницы приложений
    const perPage = 16;
    const chunks = [];
    for (let i = 0; i < APPS.length; i += perPage) chunks.push(APPS.slice(i, i + perPage));
    this._pages = chunks.length;
    const pages = $('#pages');
    pages.innerHTML = chunks.map(chunk =>
      '<div class="page">' + chunk.map(a =>
        '<button class="app-icon" data-app="' + a.id + '"><span class="ai-img" style="background:' + a.bg + '">' + ICONS[a.icon] + '</span><span class="ai-label">' + t('app_' + a.id) + '</span></button>').join('') +
      '</div>').join('');
    pages.querySelectorAll('[data-app]').forEach(el =>
      el.addEventListener('click', () => AppWindow.open(el.getAttribute('data-app'), el.querySelector('.ai-img'))));

    // точки страниц
    $('#pageDots').innerHTML = chunks.map((_, i) => '<i class="' + (i === 0 ? 'on' : '') + '"></i>').join('');
    if (chunks.length <= 1) $('#pageDots').style.display = 'none';

    // док
    $('#dock').innerHTML = DOCK_APPS.map(id => {
      const a = APPS.find(x => x.id === id);
      return '<button class="dock-app" data-app="' + id + '"><span class="ai-img" style="background:' + a.bg + '">' + ICONS[a.icon] + '</span></button>';
    }).join('');
    document.querySelectorAll('#dock [data-app]').forEach(el =>
      el.addEventListener('click', () => AppWindow.open(el.getAttribute('data-app'), el.querySelector('.ai-img'))));

    // обои-лист
    this.renderWallThumbs();
    $('#wallpaperSheet').addEventListener('click', (e) => {
      if (e.target.id === 'wallpaperSheet') $('#wallpaperSheet').classList.remove('on');
    });

    Shade.build();
    SearchOverlay.build();
    PowerMenu.build();

    // часы
    this._tick = setInterval(() => { this.updateStatusbar(); this.updateWidget(); }, 1000);
    this.updateStatusbar();
    this.updateWidget();
    this.bindGestures();
    this.bindWallpaperLongPress();
    document.addEventListener('hg-theme', () => this.updateWidget());

    // живая батарея, если доступна
    try {
      if (navigator.getBattery) {
        navigator.getBattery().then(b => {
          const upd = () => {
            HG.Device.batteryLevel = Math.round(b.level * 100);
            HG.Device.charging = b.charging;
            this.updateStatusbar();
          };
          b.addEventListener('levelchange', upd);
          b.addEventListener('chargingchange', upd);
          upd();
        }).catch(() => {});
      }
    } catch (e) {}
  },

  enter() {
    this.setWallpaper(HG.Store.get('wallpaper', 'aurora'));
    this.updateStatusbar();
    this.updateWidget();
  },

  refreshI18n() {
    // обновляет подписки на язык (иконки, ярлыки)
    document.querySelectorAll('.ai-label').forEach((el, i) => {
      const page = Math.floor(i / 16), pos = i % 16;
      const app = APPS[page * 16 + pos];
      if (app) el.textContent = t('app_' + app.id);
    });
    Shade.renderQS();
    Shade.renderNotifs();
    SearchOverlay.build();
    PowerMenu.build();
    $('#wallpaperSheet .sheet-inner b').textContent = t('wp_title');
    $('.po-hint').textContent = t('s_tap_continue');
  },

  setWallpaper(id) {
    const w = WALLPAPERS.find(x => x.id === id) || WALLPAPERS[0];
    HG.Store.set('wallpaper', w.id);
    $('#wallpaper').style.background = w.css;
    document.getElementById('desktopRoot').classList.toggle('on-light', w.theme === 'light');
    this.renderWallThumbs();
  },
  renderWallThumbs() {
    const box = $('#wallThumbs');
    if (!box) return;
    const cur = HG.Store.get('wallpaper', 'aurora');
    box.innerHTML = WALLPAPERS.map(w =>
      '<button class="wall-thumb' + (w.id === cur ? ' sel' : '') + '" data-wall="' + w.id + '" style="background:' + w.css + '"><span>' + w.name + '</span></button>').join('');
    box.querySelectorAll('[data-wall]').forEach(el => el.addEventListener('click', () => {
      this.setWallpaper(el.getAttribute('data-wall'));
      $('#wallpaperSheet').classList.remove('on');
      HG.toast(t('toast_wall'));
      HG.Bridge.vibrate(10);
    }));
  },

  updateStatusbar() {
    const now = new Date();
    $('#sbTime').textContent = HG.fmtTime(now);
    const D = HG.Device;
    const pct = typeof D.batteryLevel === 'number' && D.batteryLevel >= 0 ? D.batteryLevel : 100;
    const lvl = Math.max(5, Math.min(100, pct));
    const batt =
      '<svg viewBox="0 0 28 14" width="26" height="13">' +
      '<rect x="0.8" y="1.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".7"/>' +
      '<rect x="2.6" y="3.3" width="' + (18 * lvl / 100) + '" height="7.4" rx="1.6" fill="currentColor"/>' +
      '<path d="M24.5 5h2.4v4h-2.4z" fill="currentColor" opacity=".7"/>' +
      (D.charging ? '<path d="M12.5 2.5 8.5 8h3l-1.5 4 4.5-5.5h-3z" fill="#FDE047" stroke="none"/>' : '') +
      '</svg>';
    $('#sbRight').innerHTML =
      (QSState.wifi ? ICONS.wifi : '') +
      '<svg viewBox="0 0 20 14" width="19" height="13" fill="currentColor"><rect x="0" y="9" width="3.2" height="5" rx="1"/><rect x="5" y="6.5" width="3.2" height="7.5" rx="1"/><rect x="10" y="3.8" width="3.2" height="10.2" rx="1"/><rect x="15" y="1" width="3.2" height="13" rx="1" opacity=".45"/></svg>' +
      batt + '<span class="sb-pct">' + pct + '%</span>';
  },

  updateWidget() {
    const now = new Date();
    $('#wgTime').textContent = HG.fmtTime(now);
    $('#wgDate').textContent = HG.fmtDate(now, 'widget');
    const W = AppImpl.weather;
    const city = HG.Store.get('wCity', 'Москва');
    const temp = W._temp(city, 0);
    $('#wgWeather').innerHTML = W._icon(W._cond(city, 0), false) +
      '<span>' + (temp > 0 ? '+' + temp : temp) + '° · ' + city + '</span>';
  },

  bindWallpaperLongPress() {
    const wrap = $('#pagesWrap');
    let sx = 0, sy = 0;
    wrap.addEventListener('touchstart', (e) => {
      if (e.target.closest('.app-icon')) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      clearTimeout(this._lpTimer);
      this._lpTimer = setTimeout(() => {
        $('#wallpaperSheet').classList.add('on');
        HG.Bridge.vibrate(15);
      }, 600);
    }, { passive: true });
    wrap.addEventListener('touchmove', (e) => {
      if (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12) clearTimeout(this._lpTimer);
    }, { passive: true });
    wrap.addEventListener('touchend', () => clearTimeout(this._lpTimer));
    wrap.addEventListener('contextmenu', (e) => { e.preventDefault(); $('#wallpaperSheet').classList.add('on'); });
  },

  bindGestures() {
    const el = document.getElementById('phase-desktop');
    let sx = 0, sy = 0, st = 0, mode = null, pageStart = 0;

    el.addEventListener('touchstart', (e) => {
      if (e.target.closest('#shade,#searchOverlay,#powerMenu,#wallpaperSheet,#powerOff')) return;
      const inApp = !!e.target.closest('#appLayer');
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = performance.now();
      const H = window.innerHeight, W = window.innerWidth;
      if (sy > H - 34) mode = 'home';
      else if (!inApp && sy < 46) mode = 'shade';
      else if (sx < 30 || sx > W - 30) mode = 'back';
      else if (!inApp) mode = 'search';
      else mode = null;
      if (mode === 'shade') Shade._drag = { p: 0 };
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (!mode) return;
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      const dx = x - sx, dy = y - sy;
      if (mode === 'shade') {
        const p = Math.max(0, Math.min(1, dy / (window.innerHeight * 0.72)));
        Shade._drag.p = p;
        Shade.setProgress(p);
      } else if (mode === 'search') {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 26 && this._pages > 1) {
          mode = 'page';
          pageStart = this.page;
        } else if (dy > 90 && Math.abs(dx) < 40) {
          mode = null;
          SearchOverlay.show();
        }
      } else if (mode === 'page') {
        const pages = $('#pages');
        pages.style.transition = 'none';
        pages.style.transform = 'translateX(' + (-(pageStart * window.innerWidth) + dx) + 'px)';
      }
    }, { passive: true });

    el.addEventListener('touchend', (e) => {
      const dt = performance.now() - st;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (mode === 'shade') {
        Shade._el.style.transition = '';
        if (Shade._drag && (Shade._drag.p > 0.25 || (dy > 60 && dt < 350))) Shade.openIt();
        else Shade.close();
        Shade._drag = null;
      } else if (mode === 'home') {
        if (dy < -55) {
          HG.Bridge.vibrate(6);
          AppWindow.close();
        }
      } else if (mode === 'back') {
        if (Math.abs(dx) > 65) {
          HG.Bridge.vibrate(6);
          window.HyperGlassSystem.onBack();
        }
      } else if (mode === 'page') {
        const pages = $('#pages');
        pages.style.transition = '';
        if (dx < -60 && this.page < this._pages - 1) this.page++;
        if (dx > 60 && this.page > 0) this.page--;
        this.showPage();
      }
      mode = null;
    }, { passive: true });

    // тап по строке состояния открывает шторку
    $('#statusbar').addEventListener('click', () => { if (!Shade.isOpen()) Shade.openIt(); });
  },

  showPage() {
    const pages = $('#pages');
    if (pages) pages.style.transform = 'translateX(' + (-this.page * window.innerWidth) + 'px)';
    document.querySelectorAll('#pageDots i').forEach((d, i) => d.classList.toggle('on', i === this.page));
  },

  screenshot() {
    const f = $('#screenshotFlash');
    f.classList.add('on');
    setTimeout(() => f.classList.remove('on'), 240);
    HG.Bridge.vibrate(25);
    HG.toast(t('toast_shot'));
  }
};

/* ============================ Инициализация ============================ */
/* Экспорт для отладки через DevTools (chrome://inspect) */
window.Desktop = Desktop;
window.Shade = Shade;
window.AppWindow = AppWindow;
window.SearchOverlay = SearchOverlay;
window.PowerMenu = PowerMenu;
window.AppImpl = AppImpl;
window.ICONS = ICONS;
window.APPS = APPS;
window.WALLPAPERS = WALLPAPERS;

document.addEventListener('DOMContentLoaded', function () {
  Desktop.build();
});
