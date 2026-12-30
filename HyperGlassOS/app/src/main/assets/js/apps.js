'use strict';

const AppImpl = {};
const t = (k) => HG.I18N.t(k);

function switchHtml(id, on) {
  return '<button class="hg-switch' + (on ? ' on' : '') + '" id="' + id + '" role="switch" aria-checked="' + (!!on) + '"><i></i></button>';
}
function bindSwitch(root, id, fn) {
  const el = root.querySelector('#' + id);
  if (!el) return;
  el.addEventListener('click', () => {
    const on = !el.classList.contains('on');
    el.classList.toggle('on', on);
    el.setAttribute('aria-checked', String(on));
    HG.Bridge.vibrate(8);
    fn(on);
  });
}
function askConfirm(text, onYes) {
  const ov = document.createElement('div');
  ov.className = 'confirm-overlay';
  ov.innerHTML = '<div class="confirm-card"><p>' + HG.esc(text) + '</p>' +
    '<div class="confirm-row"><button class="btn-ghost c-no">' + t('no') + '</button>' +
    '<button class="btn-small c-yes">' + t('yes') + '</button></div></div>';
  document.body.appendChild(ov);
  ov.querySelector('.c-no').addEventListener('click', () => ov.remove());
  ov.querySelector('.c-yes').addEventListener('click', () => { ov.remove(); onYes(); });
  ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
}

/* ===================== Settings ===================== */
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
    if (this.stack.length > 1) {
      this.stack.pop();
      this.show(this.stack[this.stack.length - 1]);
      return true;
    }
    return false;
  },
  show(page) {
    this.body.innerHTML = '<div class="page-slide">' + this['p_' + page]() + '</div>';
    const back = this.body.querySelector('[data-back]');
    if (back) back.addEventListener('click', () => { HG.Bridge.vibrate(6); this.back(); });
    this.body.querySelectorAll('[data-nav]').forEach(el =>
      el.addEventListener('click', () => { HG.Bridge.vibrate(6); this.go(el.getAttribute('data-nav')); })
    );
    this.body.querySelectorAll('[data-sys]').forEach(el =>
      el.addEventListener('click', () => { HG.Bridge.vibrate(8); HG.Bridge.openSystemSetting(el.getAttribute('data-sys')); })
    );
    if (this['bind_' + page]) this['bind_' + page]();
  },
  _head(title) {
    return '<div class="in-head"><button class="icon-btn" data-back>' + ICONS.chevL + '</button><b>' + title + '</b></div>';
  },
  _rowNav(icon, bg, title, nav, val) {
    return '<div class="in-row tappable" data-nav="' + nav + '"><span class="in-icon" style="background:' + bg + '">' + icon + '</span>' +
      '<b>' + title + '</b><span class="in-val">' + (val ? HG.esc(val) + ' ' : '') + ICONS.chevR + '</span></div>';
  },
  p_root() {
    const n = HG.Bridge.networkInfo() || HG.Net;
    Object.assign(HG.Net, n);
    const wifiVal = n.wifiConnected ? (n.wifiSsid || 'Wi-Fi') : (n.wifiEnabled ? t('disconnected') : t('w_off'));
    const mobVal = n.mobileConnected ? (n.mobileType || t('connected')) : t('w_off');
    const dnsVal = (n.dns && n.dns[0]) || t('no_dns');
    const batt = HG.Device.batteryLevel >= 0 ? (HG.Device.batteryLevel + '%') : '—';
    return '<div class="in-page">' +
      '<div class="in-group">' +
      this._rowNav(ICONS.wifi, 'linear-gradient(135deg,#2563EB,#00B4FF)', t('st_wifi'), 'network', wifiVal) +
      this._rowNav(ICONS.mobile, 'linear-gradient(135deg,#0284C7,#38BDF8)', t('st_mobile'), 'network', mobVal) +
      this._rowNav(ICONS.dns, 'linear-gradient(135deg,#1E40AF,#3B82F6)', t('st_dns'), 'network', dnsVal) +
      '<div class="in-row tappable" data-sys="bluetooth"><span class="in-icon" style="background:linear-gradient(135deg,#4F46E5,#60A5FA)">' + ICONS.bt + '</span><b>' + t('st_bt') + '</b><span class="in-val">' + (n.btEnabled ? t('w_on') : t('w_off')) + ' ' + ICONS.chevR + '</span></div>' +
      '</div>' +
      '<div class="in-group">' +
      this._rowNav(ICONS.sun, 'linear-gradient(135deg,#0EA5E9,#2563EB)', t('st_display'), 'display') +
      this._rowNav(ICONS.layout, 'linear-gradient(135deg,#1D4ED8,#38BDF8)', t('st_desktop'), 'desktop') +
      this._rowNav(ICONS.boost, 'linear-gradient(135deg,#2563EB,#06B6D4)', t('st_sound'), 'sound', HG.Vol.boost + '%') +
      this._rowNav(ICONS.batt, 'linear-gradient(135deg,#059669,#10B981)', t('st_battery'), 'battery', batt) +
      '</div>' +
      '<div class="in-group">' +
      this._rowNav(ICONS.access, 'linear-gradient(135deg,#4F46E5,#3B82F6)', t('st_access'), 'access') +
      this._rowNav(ICONS.gear, 'linear-gradient(135deg,#334155,#64748B)', t('st_system'), 'system') +
      this._rowNav(ICONS.settings, 'linear-gradient(135deg,#1E3A8A,#2563EB)', t('st_about'), 'about') +
      '</div></div>';
  },
  p_network() {
    const n = HG.Bridge.networkInfo() || HG.Net;
    Object.assign(HG.Net, n);
    const kv = (k, v) => '<div class="in-row"><b>' + k + '</b><span class="in-val">' + HG.esc(v || '—') + '</span></div>';
    return '<div class="in-page">' + this._head(t('s_net_title')) +
      '<div class="in-group"><div class="in-label">Wi-Fi</div>' +
      kv(t('st_wifi'), n.wifiConnected ? (n.wifiSsid || t('connected')) : t('disconnected')) +
      kv(t('st_ip'), n.wifiIp) +
      kv(t('st_speed'), n.wifiSpeedMbps ? n.wifiSpeedMbps + ' Mbps' : '—') +
      kv(t('st_freq'), n.wifiFreqMhz ? n.wifiFreqMhz + ' MHz' : '—') +
      kv(t('st_signal'), n.wifiConnected ? (n.wifiRssi + ' dBm') : '—') +
      '</div>' +
      '<div class="in-group"><div class="in-label">' + t('st_mobile') + '</div>' +
      kv(t('st_carrier'), n.carrier) +
      kv(t('st_mobile'), n.mobileConnected ? (n.mobileType || t('connected')) : t('disconnected')) +
      '</div>' +
      '<div class="in-group"><div class="in-label">' + t('st_dns') + '</div>' +
      kv(t('st_dns'), (n.dns && n.dns.length) ? n.dns.join(', ') : t('no_dns')) +
      kv(t('st_pdns'), n.privateDnsHost || n.privateDnsMode) +
      '</div>' +
      '<div class="in-group st-action-grid">' +
      '<button class="btn-primary" data-sys="internet_panel">' + t('s_open_wifi') + '</button>' +
      '<button class="btn-ghost" data-sys="mobile">' + t('s_open_mobile') + '</button>' +
      '<button class="btn-ghost" data-sys="dns">' + t('s_open_dns') + '</button>' +
      '</div></div>';
  },
  p_battery() {
    const b = HG.Bridge.batteryInfo() || HG.Device;
    Object.assign(HG.Device, b);
    const kv = (k, v) => '<div class="in-row"><b>' + k + '</b><span class="in-val">' + HG.esc(v) + '</span></div>';
    return '<div class="in-page">' + this._head(t('st_battery')) +
      '<div class="mon-hero">' +
      '<div class="mon-card"><span>' + t('st_battery') + '</span><b>' + (b.batteryLevel >= 0 ? b.batteryLevel : 100) + '%</b></div>' +
      '<div class="mon-card"><span>' + t('st_temp') + '</span><b>' + (b.tempC ? b.tempC.toFixed(1) : '—') + '°</b></div>' +
      '</div>' +
      '<div class="in-group">' +
      kv(t('st_charging'), b.charging ? (b.plugged ? b.plugged : t('w_on')) : t('st_discharging')) +
      kv(t('st_volt'), b.voltageMv ? b.voltageMv + ' mV' : '—') +
      kv(t('st_tech'), b.tech || 'Li-ion') +
      kv(t('st_health'), b.health || 'good') +
      '</div>' +
      '<div class="in-group st-action-grid"><button class="btn-ghost" data-sys="battery">' + t('st_battery') + ' (Android)</button></div></div>';
  },
  p_display() {
    const curTheme = HG.Theme.current;
    const accents = [
      { c: '#2563EB', c2: '#00B4FF' },
      { c: '#1D4ED8', c2: '#38BDF8' },
      { c: '#0284C7', c2: '#22D3EE' },
      { c: '#4F46E5', c2: '#60A5FA' },
      { c: '#0EA5E9', c2: '#818CF8' }
    ].map(a => '<button class="accent' + (HG.Theme.accent === a.c ? ' sel' : '') + '" data-ac="' + a.c + '" data-ac2="' + a.c2 + '" style="background:linear-gradient(135deg,' + a.c + ',' + a.c2 + ')"></button>').join('');
    const walls = WALLPAPERS.map(w =>
      '<button class="wall-thumb' + (HG.Store.get('wallpaper', 'obsidian') === w.id ? ' sel' : '') + '" data-wall="' + w.id + '" style="' + w.thumb + '"><span>' + w.name + '</span></button>'
    ).join('');
    const rates = (HG.Device.rates && HG.Device.rates.length ? HG.Device.rates : [60, 90, 120]).slice().sort((a, b) => b - a);
    const cur = HG.Bridge.displayRefresh() || HG.Device.refreshRate || 60;
    const opts = rates.map(r => '<option value="' + r + '"' + (Math.round(cur) === r ? ' selected' : '') + '>' + r + ' ' + t('st_hz') + '</option>').join('');
    const bright = HG.Bridge.getBrightness();
    return '<div class="in-page">' + this._head(t('st_display')) +
      '<div class="in-group"><div class="in-row-col"><b><span>' + t('st_brightness') + '</span><span id="dBrVal">' + bright + '%</span></b>' +
      '<input type="range" class="hg-slider" id="stBright" min="2" max="100" value="' + bright + '"></div>' +
      (!HG.Bridge.canWriteSettings() ? '<div class="in-row tappable" data-sys="write_settings"><b>' + t('s_sys_write') + '</b><span class="in-val">' + ICONS.chevR + '</span></div>' : '') +
      '</div>' +
      '<div class="in-group"><div class="in-label">' + t('st_theme') + '</div>' +
      '<div class="theme-row">' +
      '<div class="theme-card' + (curTheme === 'dark' ? ' sel' : '') + '" data-th="dark"><div class="theme-mini theme-mini-dark"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_dark') + '</span></div>' +
      '<div class="theme-card' + (curTheme === 'light' ? ' sel' : '') + '" data-th="light"><div class="theme-mini theme-mini-light"><i></i><i></i><em class="mini-orb"></em></div><span>' + t('s_theme_light') + '</span></div>' +
      '</div>' +
      '<div class="in-label">' + t('s_accent') + '</div><div class="accent-row">' + accents + '</div></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_wallpaper') + '</div><div class="wall-row">' + walls + '</div></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_refresh') + '</div>' +
      '<select class="hg-select" id="stRate"><option value="auto">' + t('st_refresh_auto') + '</option>' + opts + '</select>' +
      '<span class="hint">' + Math.round(cur) + ' ' + t('st_hz') + ' · FPS: <span id="stFps">…</span></span></div></div>';
  },
  bind_display() {
    const br = this.body.querySelector('#stBright');
    const brV = this.body.querySelector('#dBrVal');
    br.addEventListener('input', () => {
      if (brV) brV.textContent = br.value + '%';
      HG.Bridge.setBrightness(+br.value);
    });
    this.body.querySelectorAll('[data-th]').forEach(el =>
      el.addEventListener('click', () => {
        const th = el.getAttribute('data-th');
        HG.Theme.set(th);
        Desktop.setWallpaper(th === 'light' ? 'porcelain' : 'obsidian');
        this.show('display');
      })
    );
    this.body.querySelectorAll('[data-ac]').forEach(el =>
      el.addEventListener('click', () => {
        HG.Theme.setAccent(el.getAttribute('data-ac'), el.getAttribute('data-ac2'));
        this.show('display');
      })
    );
    this.body.querySelectorAll('[data-wall]').forEach(el =>
      el.addEventListener('click', () => {
        Desktop.setWallpaper(el.getAttribute('data-wall'));
        this.show('display');
      })
    );
    const sel = this.body.querySelector('#stRate');
    sel.addEventListener('change', () => {
      HG.Bridge.setRefreshRate(sel.value === 'auto' ? 9999 : +sel.value);
      HG.toast(t('toast_rate'));
    });
    const fpsEl = this.body.querySelector('#stFps');
    if (fpsEl) setTimeout(() => { fpsEl.textContent = HG.Perf.measure() || Math.round(HG.Bridge.displayRefresh() || 60); }, 600);
  },
  p_desktop() {
    const cols = HG.Prefs.get('gridCols', 4);
    const iconSize = HG.Prefs.get('iconSize', 58);
    return '<div class="in-page">' + this._head(t('st_desktop')) +
      '<div class="in-group"><div class="in-label">' + t('s_grid') + '</div>' +
      '<div class="seg-row"><button class="seg-btn' + (cols === 4 ? ' on' : '') + '" data-dcols="4">4 × 4</button>' +
      '<button class="seg-btn' + (cols === 5 ? ' on' : '') + '" data-dcols="5">5 × 4</button></div>' +
      '<div class="in-row-col"><b><span>' + t('s_icon_size') + '</span><span id="dIcVal">' + iconSize + ' px</span></b>' +
      '<input type="range" class="hg-slider" id="dIcRange" min="48" max="66" step="2" value="' + iconSize + '"></div></div>' +
      '<div class="in-group">' +
      '<div class="row-between"><div><b>' + t('s_hide_bars') + '</b><span class="hint">' + t('s_hide_bars_s') + '</span></div>' + switchHtml('dBars', HG.Prefs.get('hideSystemBars', true)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_hide_pill') + '</b><span class="hint">' + t('s_hide_pill_s') + '</span></div>' + switchHtml('dPill', HG.Prefs.get('hideNavPill', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_hide_notifs') + '</b><span class="hint">' + t('s_hide_notifs_s') + '</span></div>' + switchHtml('dNotif', HG.Prefs.get('hideStatusNotifs', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_lock_start') + '</b><span class="hint">' + t('s_lock_start_s') + '</span></div>' + switchHtml('dLock', HG.Prefs.get('lockOnStart', false)) + '</div>' +
      '</div></div>';
  },
  bind_desktop() {
    this.body.querySelectorAll('[data-dcols]').forEach(el =>
      el.addEventListener('click', () => {
        HG.Prefs.set('gridCols', +el.getAttribute('data-dcols'));
        Desktop.renderApps();
        this.show('desktop');
      })
    );
    const r = this.body.querySelector('#dIcRange');
    const v = this.body.querySelector('#dIcVal');
    if (r) r.addEventListener('input', () => { v.textContent = r.value + ' px'; HG.Prefs.set('iconSize', +r.value); });
    bindSwitch(this.body, 'dBars', on => HG.Prefs.set('hideSystemBars', on));
    bindSwitch(this.body, 'dPill', on => HG.Prefs.set('hideNavPill', on));
    bindSwitch(this.body, 'dNotif', on => HG.Prefs.set('hideStatusNotifs', on));
    bindSwitch(this.body, 'dLock', on => HG.Prefs.set('lockOnStart', on));
  },
  p_sound() {
    const v = HG.Bridge.volumeInfo() || HG.Vol;
    Object.assign(HG.Vol, v);
    const boost = HG.Bridge.getVolumeBoost();
    return '<div class="in-page">' + this._head(t('st_sound')) +
      '<div class="in-group">' +
      '<div class="in-row-col"><b><span>' + t('st_media') + '</span><span id="vmVal">' + v.music + '%</span></b><input type="range" class="hg-slider" id="volMedia" min="0" max="100" value="' + v.music + '"></div>' +
      '<div class="in-row-col"><b><span>' + t('st_ring') + '</span><span id="vrVal">' + v.ring + '%</span></b><input type="range" class="hg-slider" id="volRing" min="0" max="100" value="' + v.ring + '"></div>' +
      '<div class="in-row-col"><b><span>' + t('st_alarm') + '</span><span id="vaVal">' + v.alarm + '%</span></b><input type="range" class="hg-slider" id="volAlarm" min="0" max="100" value="' + v.alarm + '"></div>' +
      '</div>' +
      '<div class="in-group">' +
      '<div class="in-row-col"><b><span>' + t('s_boost') + '</span><span id="vbVal" class="' + (boost > 200 ? 'hint warn' : '') + '" style="margin:0">' + boost + '%</span></b>' +
      '<input type="range" class="hg-slider boost-slider" id="volBoost" min="100" max="500" step="10" value="' + boost + '">' +
      '<span class="hint' + (boost > 200 ? ' warn' : '') + '" id="vbHint">' + (boost > 200 ? t('s_boost_warn') : '100% — 500%') + '</span></div>' +
      '<div class="in-row tappable" id="sndTest"><span class="in-icon" style="background:linear-gradient(135deg,#2563EB,#00B4FF)">' + ICONS.boost + '</span><b>' + t('st_sound_test') + '</b></div>' +
      '<div class="in-row tappable" id="vibeTest"><span class="in-icon" style="background:linear-gradient(135deg,#059669,#10B981)">' + ICONS.vol + '</span><b>' + t('st_vibe_test') + '</b></div>' +
      '</div></div>';
  },
  bind_sound() {
    const wire = (id, vid, stream) => {
      const el = this.body.querySelector(id);
      const vl = this.body.querySelector(vid);
      el.addEventListener('input', () => {
        if (vl) vl.textContent = el.value + '%';
        HG.Vol[stream] = +el.value;
        HG.Bridge.setVolume(stream, +el.value);
      });
    };
    wire('#volMedia', '#vmVal', 'music');
    wire('#volRing', '#vrVal', 'ring');
    wire('#volAlarm', '#vaVal', 'alarm');
    const b = this.body.querySelector('#volBoost');
    const bv = this.body.querySelector('#vbVal');
    const bh = this.body.querySelector('#vbHint');
    b.addEventListener('input', () => {
      const val = +b.value;
      bv.textContent = val + '%';
      bh.textContent = val > 200 ? t('s_boost_warn') : '100% — 500%';
      bh.classList.toggle('warn', val > 200);
      HG.Vol.boost = val;
      HG.Store.set('volBoost', val);
      HG.Bridge.setVolumeBoost(val);
      HG.AudioEngine.setBoost(val);
    });
    this.body.querySelector('#sndTest').addEventListener('click', () => {
      HG.AudioEngine.ping(587, 0.25);
      setTimeout(() => HG.AudioEngine.ping(880, 0.35), 140);
      HG.toast(t('toast_sound_test') + ' · ' + HG.Vol.boost + '%');
    });
    this.body.querySelector('#vibeTest').addEventListener('click', () => {
      HG.Bridge.vibrate(220);
      HG.toast(t('toast_vibe'));
    });
  },
  p_access() {
    return '<div class="in-page">' + this._head(t('st_access')) +
      '<div class="in-group">' +
      '<div class="row-between"><div><b>' + t('s_high_contrast') + '</b></div>' + switchHtml('acHC', HG.Prefs.get('highContrast', false)) + '</div>' +
      '<div class="row-between"><div><b>' + t('s_feat_anim') + '</b></div>' + switchHtml('acAnim', HG.Prefs.get('richAnim', true)) + '</div>' +
      '<div class="in-row-col"><b><span>' + t('s_font_size') + '</span><span>' + Math.round(HG.Theme.fontScale * 100) + '%</span></b>' +
      '<input type="range" class="hg-slider" id="acFont" min="85" max="125" step="5" value="' + Math.round(HG.Theme.fontScale * 100) + '"></div>' +
      '</div>' +
      '<div class="in-group st-action-grid">' +
      '<button class="btn-primary" data-sys="accessibility">' + t('s_sys_access') + '</button>' +
      '<button class="btn-ghost" data-sys="display">' + t('st_display') + ' (Android)</button>' +
      '<button class="btn-ghost" data-sys="sound">' + t('st_sound') + ' (Android)</button>' +
      '</div></div>';
  },
  bind_access() {
    bindSwitch(this.body, 'acHC', on => HG.Prefs.set('highContrast', on));
    bindSwitch(this.body, 'acAnim', on => HG.Prefs.set('richAnim', on));
    const f = this.body.querySelector('#acFont');
    if (f) f.addEventListener('input', () => HG.Theme.setFontScale(+f.value / 100));
  },
  p_system() {
    const langs = [{ id: 'ru', label: 'Русский' }, { id: 'en', label: 'English' }].map(l =>
      '<div class="lang-card' + (HG.I18N.lang === l.id ? ' sel' : '') + '" data-set-lang="' + l.id + '"><span>' + l.label + '</span>' +
      (HG.I18N.lang === l.id ? '<i class="check"></i>' : '') + '</div>').join('');
    return '<div class="in-page">' + this._head(t('st_system')) +
      '<div class="in-group"><div class="in-label">' + t('st_lang') + '</div>' + langs + '</div>' +
      '<div class="in-group">' +
      '<div class="in-row tappable" id="sysLock"><span class="in-icon" style="background:linear-gradient(135deg,#2563EB,#00B4FF)">' + ICONS.lock + '</span><b>' + t('pm_lock') + '</b></div>' +
      '<div class="in-row tappable" id="sysReboot"><span class="in-icon" style="background:linear-gradient(135deg,#1D4ED8,#3B82F6)">' + ICONS.rotate + '</span><b>' + t('st_reboot') + '</b></div>' +
      '<div class="in-row tappable" id="sysOff"><span class="in-icon" style="background:linear-gradient(135deg,#DC2626,#EF4444)">' + ICONS.power + '</span><b>' + t('st_shutdown') + '</b></div>' +
      '<div class="in-row tappable" id="sysReset"><span class="in-icon" style="background:linear-gradient(135deg,#D97706,#F59E0B)">' + ICONS.trash + '</span><div><b>' + t('st_reset') + '</b><span class="hint">' + t('st_reset_s') + '</span></div></div>' +
      '</div></div>';
  },
  bind_system() {
    this.body.querySelectorAll('[data-set-lang]').forEach(el =>
      el.addEventListener('click', () => {
        HG.I18N.set(el.getAttribute('data-set-lang'));
        if (window.Desktop) Desktop.refreshI18n();
        this.show('system');
      }));
    this.body.querySelector('#sysLock').addEventListener('click', () => { AppWindow.close(); LockScreen.lock(); });
    this.body.querySelector('#sysReboot').addEventListener('click', () => PowerMenu.reboot());
    this.body.querySelector('#sysOff').addEventListener('click', () => PowerMenu.off());
    this.body.querySelector('#sysReset').addEventListener('click', () =>
      askConfirm(t('confirm_reset'), () => {
        HG.Store.clear();
        HG.toast(t('toast_reset'));
        setTimeout(() => { try { sessionStorage.removeItem('hg_reboot'); } catch (e) {} location.reload(); }, 800);
      }));
  },
  p_about() {
    const D = HG.Device;
    const row = (k, v) => '<div class="in-row"><b>' + k + '</b><span class="in-val">' + HG.esc(v) + '</span></div>';
    return '<div class="in-page">' + this._head(t('st_about')) +
      '<div class="about-logo"><div class="about-emblem"><img src="img/logo_3d.jpg" alt="HyperGlass OS"></div>' +
      '<b>HyperGlass OS</b><span>2.0 · Sapphire</span><span class="hint">In search of technology and speed</span></div>' +
      '<div class="in-group"><div class="in-label">' + t('st_device') + '</div>' +
      row(t('st_model'), D.model) +
      row(t('st_manuf'), D.manufacturer) +
      row(t('st_android'), D.androidVersion + ' (API ' + D.sdkInt + ')') +
      row(t('st_screen'), D.screenW + '×' + D.screenH + ' · ' + (D.density || 2).toFixed(1) + 'x') +
      row(t('st_refresh'), Math.round(HG.Bridge.displayRefresh() || D.refreshRate || 60) + ' ' + t('st_hz')) +
      row(t('st_gpu'), HG.gpuInfo()) +
      row(t('st_ram'), (D.heapMaxMb || 0) + ' MB') +
      '</div><div class="about-footer">POWERED BY <b>SyntaxHyperSoft</b></div></div>';
  }
};

/* ===================== Monitor ===================== */
AppImpl.monitor = {
  _tm: 0,
  render(body) {
    this.body = body;
    this.draw();
    this._tm = setInterval(() => this.draw(), 2000);
  },
  draw() {
    const b = HG.Bridge.batteryInfo() || HG.Device;
    const n = HG.Bridge.networkInfo() || HG.Net;
    const hz = Math.round(HG.Bridge.displayRefresh() || HG.Device.refreshRate || 60);
    const fps = HG.Perf.measure() || hz;
    const kv = (k, v) => '<div class="in-row"><b>' + k + '</b><span class="in-val">' + HG.esc(v || '—') + '</span></div>';
    this.body.innerHTML = '<div class="in-page">' +
      '<div class="mon-hero">' +
      '<div class="mon-card"><span>' + t('st_battery') + '</span><b>' + (b.batteryLevel >= 0 ? b.batteryLevel : 100) + '%</b></div>' +
      '<div class="mon-card"><span>FPS / Hz</span><b>' + fps + '/' + hz + '</b></div>' +
      '<div class="mon-card"><span>' + t('st_temp') + '</span><b>' + (b.tempC ? b.tempC.toFixed(1) : '—') + '°</b></div>' +
      '<div class="mon-card"><span>' + t('s_boost') + '</span><b>' + HG.Vol.boost + '%</b></div>' +
      '</div>' +
      '<div class="in-group"><div class="in-label">' + t('s_net_title') + '</div>' +
      kv('Wi-Fi', n.wifiConnected ? (n.wifiSsid || t('connected')) : t('disconnected')) +
      kv(t('st_ip'), n.wifiIp) +
      kv(t('st_speed'), n.wifiSpeedMbps ? n.wifiSpeedMbps + ' Mbps' : '—') +
      kv(t('st_carrier'), n.carrier + (n.mobileType ? ' · ' + n.mobileType : '')) +
      kv(t('st_dns'), (n.dns && n.dns.length) ? n.dns.join(', ') : t('no_dns')) +
      kv(t('st_pdns'), n.privateDnsHost || n.privateDnsMode) +
      '</div></div>';
  },
  destroy() { clearInterval(this._tm); }
};

/* ===================== Calculator ===================== */
function evalCalc(src) {
  let s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/(\d+\.?\d*)%/g, '($1/100)');
  if (!/^[\d+\-*/.()\s]+$/.test(s) || !s.trim()) return null;
  try {
    const v = Function('"use strict";return (' + s + ')')();
    return typeof v === 'number' && isFinite(v) ? Math.round(v * 1e10) / 1e10 : null;
  } catch (e) { return null; }
}
AppImpl.calc = {
  expr: '',
  render(body) {
    this.expr = '';
    const keys = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', '.', '='];
    body.innerHTML = '<div class="calc"><div class="calc-out"><div class="calc-expr" id="calcExpr"></div><div class="calc-res" id="calcRes">0</div></div><div class="calc-grid">' +
      keys.map(k => '<button class="calc-key' + ('÷×−+='.indexOf(k) >= 0 ? ' op' : '') + ('C⌫%'.indexOf(k) >= 0 ? ' fn' : '') + (k === '=' ? ' eq' : '') + '" data-key="' + k + '">' + k + '</button>').join('') +
      '</div></div>';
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
      if (v === null) HG.toast('Error');
      else this.expr = String(v);
    } else this.expr += k;
    const r = document.getElementById('calcRes'), x = document.getElementById('calcExpr');
    if (r) r.textContent = this.expr || '0';
    if (x) x.textContent = this.expr;
  }
};

/* ===================== Clock ===================== */
AppImpl.clock = {
  render(body) {
    this.body = body;
    body.innerHTML = '<div class="clock-tabs">' +
      ['clock', 'stop', 'timer'].map((x, i) => '<button class="clock-tab' + (i === 0 ? ' on' : '') + '" data-tab="' + x + '">' + t('clock_tab_' + x) + '</button>').join('') +
      '</div><div class="clock-body" id="clockBody"></div>';
    body.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => {
      body.querySelectorAll('.clock-tab').forEach(b => b.classList.remove('on'));
      el.classList.add('on');
      this.tab(el.getAttribute('data-tab'));
    }));
    this.tab('clock');
  },
  tab(x) {
    clearInterval(this._tick);
    clearInterval(this._swInt);
    clearInterval(this._tmInt);
    if (x === 'clock') this.showClock();
    if (x === 'stop') this.showStopwatch();
    if (x === 'timer') this.showTimer();
  },
  showClock() {
    const b = document.getElementById('clockBody');
    const world = [{ name: 'Москва', off: 3 }, { name: 'London', off: 0 }, { name: 'Tokyo', off: 9 }];
    b.innerHTML = '<div class="analog-wrap"><svg viewBox="0 0 100 100" class="analog">' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="var(--accent-2)" stroke-width="2.5"/>' +
      '<g id="anH"><rect x="48.4" y="26" width="3.2" height="26" rx="1.6" fill="currentColor"/></g>' +
      '<g id="anM"><rect x="49" y="16" width="2" height="36" rx="1" fill="currentColor" opacity=".8"/></g>' +
      '<g id="anS"><rect x="49.4" y="13" width="1.2" height="40" rx=".6" fill="#00B4FF"/></g>' +
      '<circle cx="50" cy="50" r="2.8" fill="var(--accent)"/></svg><div class="dig-time" id="digTime"></div></div>' +
      '<div class="in-group">' + world.map(w => '<div class="in-row"><b>' + w.name + '</b><span class="world-time" data-off="' + w.off + '">--:--</span></div>').join('') + '</div>';
    const upd = () => {
      const now = new Date(), h = now.getHours() % 12, m = now.getMinutes(), s = now.getSeconds();
      const ah = document.getElementById('anH'), am = document.getElementById('anM'), as = document.getElementById('anS');
      if (ah) ah.setAttribute('transform', 'rotate(' + (h * 30 + m * 0.5) + ' 50 50)');
      if (am) am.setAttribute('transform', 'rotate(' + (m * 6 + s * 0.1) + ' 50 50)');
      if (as) as.setAttribute('transform', 'rotate(' + s * 6 + ' 50 50)');
      const dg = document.getElementById('digTime');
      if (dg) dg.textContent = HG.fmtTime(now);
      b.querySelectorAll('.world-time').forEach(el => {
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const d = new Date(utc + (+el.getAttribute('data-off')) * 3600000);
        el.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      });
    };
    upd();
    this._tick = setInterval(upd, 1000);
  },
  showStopwatch() {
    const b = document.getElementById('clockBody');
    const st = this._sw = this._sw || { run: false, start: 0, acc: 0, laps: [] };
    b.innerHTML = '<div class="stopwatch"><div class="sw-display" id="swDisp">00:00.0</div><div class="sw-laps" id="swLaps"></div>' +
      '<div class="sw-controls"><button class="btn-ghost" id="swLapBtn">' + t('clock_lap') + '</button>' +
      '<button class="btn-primary" style="width:auto;min-width:110px" id="swStartBtn">' + (st.run ? t('clock_stop') : t('clock_start')) + '</button>' +
      '<button class="btn-ghost" id="swResetBtn">' + t('clock_reset') + '</button></div></div>';
    const fmt = (ms) => ('0' + Math.floor(ms / 60000)).slice(-2) + ':' + ('0' + (Math.floor(ms / 1000) % 60)).slice(-2) + '.' + (Math.floor(ms / 100) % 10);
    const draw = () => {
      const disp = document.getElementById('swDisp');
      if (disp) disp.textContent = fmt(st.acc + (st.run ? performance.now() - st.start : 0));
    };
    draw();
    if (st.run) this._swInt = setInterval(draw, 80);
    b.querySelector('#swStartBtn').addEventListener('click', (e) => {
      if (st.run) { st.acc += performance.now() - st.start; st.run = false; clearInterval(this._swInt); e.target.textContent = t('clock_start'); }
      else { st.start = performance.now(); st.run = true; this._swInt = setInterval(draw, 80); e.target.textContent = t('clock_stop'); }
    });
    b.querySelector('#swLapBtn').addEventListener('click', () => {
      if (!st.run && !st.acc) return;
      st.laps.unshift(fmt(st.acc + (st.run ? performance.now() - st.start : 0)));
      b.querySelector('#swLaps').innerHTML = st.laps.slice(0, 6).map((l, i) => '<div class="sw-lap"><span>#' + (st.laps.length - i) + '</span><b>' + l + '</b></div>').join('');
    });
    b.querySelector('#swResetBtn').addEventListener('click', () => {
      st.run = false; st.acc = 0; st.laps = []; clearInterval(this._swInt);
      b.querySelector('#swStartBtn').textContent = t('clock_start');
      b.querySelector('#swLaps').innerHTML = '';
      draw();
    });
  },
  showTimer() {
    const b = document.getElementById('clockBody');
    let sec = 60, left = 60, run = false;
    b.innerHTML = '<div class="timer"><svg class="timer-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="6"/>' +
      '<circle id="tmArc" cx="60" cy="60" r="52" fill="none" stroke="var(--accent-2)" stroke-width="6" stroke-linecap="round" stroke-dasharray="327" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg>' +
      '<div class="tm-disp" id="tmDisp">01:00</div>' +
      '<div class="tm-chips">' + [1, 3, 5, 10].map(m => '<button class="chip' + (m === 1 ? ' on' : '') + '" data-min="' + m + '">' + m + ' ' + t('clock_min') + '</button>').join('') + '</div>' +
      '<button class="btn-primary" style="max-width:180px;margin:0 auto" id="tmBtn">' + t('clock_start') + '</button></div>';
    const upd = () => {
      const d = document.getElementById('tmDisp'), a = document.getElementById('tmArc');
      if (d) d.textContent = ('0' + Math.floor(left / 60)).slice(-2) + ':' + ('0' + (left % 60)).slice(-2);
      if (a) a.style.strokeDashoffset = String(327 * (1 - left / Math.max(1, sec)));
    };
    b.querySelectorAll('[data-min]').forEach(el => el.addEventListener('click', () => {
      clearInterval(this._tmInt); run = false;
      b.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
      el.classList.add('on');
      sec = left = (+el.getAttribute('data-min')) * 60;
      b.querySelector('#tmBtn').textContent = t('clock_start');
      upd();
    }));
    b.querySelector('#tmBtn').addEventListener('click', (e) => {
      if (run) { clearInterval(this._tmInt); run = false; e.target.textContent = t('clock_start'); }
      else {
        if (left <= 0) left = sec;
        run = true; e.target.textContent = t('clock_stop');
        this._tmInt = setInterval(() => {
          left--;
          if (left <= 0) {
            left = 0; run = false; clearInterval(this._tmInt);
            e.target.textContent = t('clock_start');
            HG.AudioEngine.ping(880, 0.5);
            HG.Bridge.vibrate(280);
          }
          upd();
        }, 1000);
      }
    });
  },
  destroy() { clearInterval(this._tick); clearInterval(this._swInt); clearInterval(this._tmInt); }
};

/* ===================== Calendar ===================== */
AppImpl.calendar = {
  offset: 0,
  render(body) { this.body = body; this.draw(); },
  draw() {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + this.offset, 1);
    const yr = d.getFullYear(), mo = d.getMonth();
    const days = new Date(yr, mo + 1, 0).getDate();
    const first = (d.getDay() + 6) % 7;
    const wk = HG.I18N.lang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    let cells = '';
    for (let i = 0; i < first; i++) cells += '<div class="cal-day empty"></div>';
    for (let i = 1; i <= days; i++) {
      const today = i === now.getDate() && mo === now.getMonth() && yr === now.getFullYear();
      cells += '<div class="cal-day' + (today ? ' today' : '') + '">' + i + (i % 7 === 3 ? '<i></i>' : '') + '</div>';
    }
    this.body.innerHTML = '<div class="cal"><div class="cal-head"><button class="icon-btn" id="cPrev">' + ICONS.chevL + '</button><b>' + HG.fmtDate(d, 'month') + ' ' + yr + '</b><button class="icon-btn" id="cNext">' + ICONS.chevR + '</button></div>' +
      '<div class="cal-week">' + wk.map(x => '<span>' + x + '</span>').join('') + '</div><div class="cal-grid">' + cells + '</div></div>';
    this.body.querySelector('#cPrev').addEventListener('click', () => { this.offset--; this.draw(); });
    this.body.querySelector('#cNext').addEventListener('click', () => { this.offset++; this.draw(); });
  }
};

/* ===================== Notes ===================== */
AppImpl.notes = {
  load() { return HG.Store.get('notes', [{ id: 1, text: 'HyperGlass OS 2.0 · Sapphire', ts: Date.now() }]); },
  save(list) { HG.Store.set('notes', list); },
  render(body) { this.body = body; this.list(); },
  list() {
    const items = this.load();
    this.body.innerHTML = (items.length ? '<div class="notes-list">' + items.map(n =>
      '<div class="note-card tappable" data-id="' + n.id + '"><p>' + HG.esc(n.text.slice(0, 120)) + '</p><span>' + HG.fmtDate(new Date(n.ts), 'short') + '</span></div>'
    ).join('') + '</div>' : '<div class="empty-state">' + t('notes_empty') + '</div>') +
      '<button class="fab" id="nAdd">' + ICONS.plus + '</button>';
    this.body.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () => this.edit(+el.getAttribute('data-id'))));
    this.body.querySelector('#nAdd').addEventListener('click', () => this.edit(null));
  },
  edit(id) {
    const items = this.load();
    const cur = id ? items.find(x => x.id === id) : { id: Date.now(), text: '', ts: Date.now() };
    this.body.innerHTML = '<div class="note-edit"><textarea id="nTxt" placeholder="' + t('notes_new') + '">' + HG.esc(cur.text) + '</textarea>' +
      '<div class="note-actions"><button class="btn-ghost" id="nDel">' + ICONS.trash + ' ' + t('notes_delete') + '</button>' +
      '<span style="flex:1"></span><button class="btn-small" id="nSave">' + t('notes_saved') + '</button></div></div>';
    this.body.querySelector('#nSave').addEventListener('click', () => {
      cur.text = this.body.querySelector('#nTxt').value.trim();
      cur.ts = Date.now();
      const next = items.filter(x => x.id !== cur.id);
      if (cur.text) next.unshift(cur);
      this.save(next);
      this.list();
    });
    this.body.querySelector('#nDel').addEventListener('click', () => {
      this.save(items.filter(x => x.id !== cur.id));
      this.list();
    });
  }
};

/* ===================== Weather ===================== */
AppImpl.weather = {
  cities: { 'Москва': 4, 'Санкт-Петербург': 2, 'Dubai': 29, 'London': 12, 'Tokyo': 16 },
  _temp(c, off) { return (this.cities[c] !== undefined ? this.cities[c] : 10) + Math.round(Math.sin((off + 1) * 0.9) * 3); },
  _icon() { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="9" cy="8.5" r="3"/><path d="M9 19h8a3.8 3.8 0 0 0 .7-7.5A5.5 5.5 0 0 0 6.8 12 3.5 3.5 0 0 0 9 19z"/></svg>'; },
  render(body) {
    this.body = body;
    this.draw();
  },
  draw() {
    const city = HG.Store.get('wCity', 'Москва');
    const temp = this._temp(city, 0);
    const chips = Object.keys(this.cities).map(c => '<button class="chip' + (c === city ? ' on' : '') + '" data-city="' + c + '">' + c + '</button>').join('');
    const hrs = [0, 3, 6, 9, 12, 15].map(h => '<div class="hr-item"><span>+' + h + 'h</span>' + this._icon() + '<b>' + (this._temp(city, h) > 0 ? '+' : '') + this._temp(city, h) + '°</b></div>').join('');
    this.body.innerHTML = '<div class="weather"><div class="city-chips">' + chips + '</div>' +
      '<div class="w-now"><div class="w-temp">' + (temp > 0 ? '+' : '') + temp + '°</div><div class="w-city">' + city + '</div><div class="w-meta">' + t('weather_feels') + ' ' + (temp - 2) + '° · ' + t('weather_wind') + ' 4 m/s · ' + t('weather_hum') + ' 62%</div></div>' +
      '<div class="w-hourly">' + hrs + '</div></div>';
    this.body.querySelectorAll('[data-city]').forEach(el => el.addEventListener('click', () => {
      HG.Store.set('wCity', el.getAttribute('data-city'));
      this.draw();
      if (window.Desktop) Desktop.updateWidget();
    }));
  }
};

/* ===================== Gallery ===================== */
AppImpl.gallery = {
  items: [
    'background:url(img/wall_dark.jpg) center/cover',
    'background:url(img/wall_light.jpg) center/cover',
    'background:url(img/logo_3d.jpg) center/cover',
    'background:radial-gradient(circle at 30% 30%,#00B4FF,#1E3A8A)',
    'background:linear-gradient(135deg,#0EA5E9,#020617)',
    'background:linear-gradient(135deg,#DBEAFE,#2563EB)',
    'background:linear-gradient(135deg,#38BDF8,#312E81)',
    'background:radial-gradient(circle at 70% 25%,#93C5FD,#1D4ED8)',
    'background:linear-gradient(160deg,#02050B,#1D4ED8,#00B4FF)'
  ],
  render(body) {
    body.innerHTML = '<div class="gallery-grid">' + this.items.map((st, i) => '<button class="gal-item" data-gi="' + i + '" style="' + st + '"></button>').join('') + '</div>' +
      '<div class="gallery-info">' + this.items.length + t('gallery_count') + '</div>' +
      '<div class="gal-viewer" id="galView"><button class="icon-btn gal-close" id="galClose">' + ICONS.close + '</button></div>';
    const vw = body.querySelector('#galView');
    body.querySelectorAll('[data-gi]').forEach(el => el.addEventListener('click', () => {
      vw.style.cssText = this.items[+el.getAttribute('data-gi')] + ';background-size:cover;background-position:center';
      vw.classList.add('on');
    }));
    body.querySelector('#galClose').addEventListener('click', () => vw.classList.remove('on'));
  }
};

/* ===================== Music (Real Web Audio + 100-500% Boost) ===================== */
AppImpl.music = {
  tracks: [
    { title: 'Sapphire Pulse', artist: 'SyntaxWave', dur: 192, notes: [261.6, 329.6, 392.0, 493.9], bg: 'linear-gradient(145deg,#1E3A8A,#00B4FF)' },
    { title: 'Obsidian Drift', artist: 'HyperSound', dur: 214, notes: [220.0, 261.6, 329.6, 392.0], bg: 'linear-gradient(145deg,#020617,#2563EB)' },
    { title: 'Pearl Horizon', artist: 'AuraLab', dur: 176, notes: [293.7, 349.2, 440.0, 523.3], bg: 'linear-gradient(145deg,#0284C7,#60A5FA)' }
  ],
  idx: 0, playing: false, pos: 0,
  render(body) {
    this.body = body;
    this.draw();
  },
  draw() {
    const tr = this.tracks[this.idx];
    const fmt = (s) => Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    this.body.innerHTML = '<div class="music">' +
      '<div class="mu-art' + (this.playing ? ' playing' : '') + '" style="background:' + tr.bg + '"><div class="mu-disc"></div></div>' +
      '<div class="mu-title">' + tr.title + '</div><div class="mu-artist">' + tr.artist + ' · ' + HG.Vol.boost + '%</div>' +
      '<div class="mu-progress"><div class="mu-bar"><i id="muBar" style="width:' + (this.pos / tr.dur * 100) + '%"></i></div>' +
      '<div class="mu-times"><span id="muCur">' + fmt(this.pos) + '</span><span>' + fmt(tr.dur) + '</span></div></div>' +
      '<div class="mu-controls"><button class="icon-btn" id="muPrev">' + ICONS.prev + '</button>' +
      '<button class="mu-play" id="muPlay">' + (this.playing ? ICONS.pause : ICONS.play) + '</button>' +
      '<button class="icon-btn" id="muNext">' + ICONS.next + '</button></div>' +
      '<div class="mu-list">' + this.tracks.map((x, i) => '<div class="mu-row' + (i === this.idx ? ' on' : '') + '" data-ti="' + i + '"><i style="background:' + x.bg + '"></i><div><b>' + x.title + '</b><span>' + x.artist + '</span></div><span class="mu-d">' + fmt(x.dur) + '</span></div>').join('') + '</div></div>';
    this.body.querySelector('#muPlay').addEventListener('click', () => this.toggle());
    this.body.querySelector('#muPrev').addEventListener('click', () => { this.idx = (this.idx + this.tracks.length - 1) % this.tracks.length; this.pos = 0; this.draw(); });
    this.body.querySelector('#muNext').addEventListener('click', () => { this.idx = (this.idx + 1) % this.tracks.length; this.pos = 0; this.draw(); });
    this.body.querySelectorAll('[data-ti]').forEach(el => el.addEventListener('click', () => { this.idx = +el.getAttribute('data-ti'); this.pos = 0; this.playing = true; this.startLoop(); this.draw(); }));
  },
  toggle() {
    this.playing = !this.playing;
    if (this.playing) this.startLoop(); else clearInterval(this._tm);
    this.draw();
  },
  startLoop() {
    clearInterval(this._tm);
    let step = 0;
    this._tm = setInterval(() => {
      const tr = this.tracks[this.idx];
      this.pos = (this.pos + 1) % tr.dur;
      HG.AudioEngine.ping(tr.notes[step % tr.notes.length], 0.42);
      step++;
      const bar = document.getElementById('muBar'), cur = document.getElementById('muCur');
      if (bar) bar.style.width = (this.pos / tr.dur * 100) + '%';
      if (cur) cur.textContent = Math.floor(this.pos / 60) + ':' + ('0' + (this.pos % 60)).slice(-2);
    }, 1000);
  },
  destroy() { clearInterval(this._tm); this.playing = false; }
};

/* ===================== Files ===================== */
AppImpl.files = {
  tree: {
    'System': ['HyperGlass 2.0', 'Themes', 'Wallpapers'],
    'Media': ['wall_dark.jpg', 'wall_light.jpg', 'logo_3d.jpg'],
    'Documents': ['Notes.json']
  },
  path: null,
  render(body) { this.body = body; this.path = null; this.draw(); },
  draw() {
    const items = this.path ? (this.tree[this.path] || []) : Object.keys(this.tree);
    this.body.innerHTML = '<div class="crumbs"><span class="link" id="fRoot">' + t('files_internal') + '</span>' + (this.path ? '<em>/</em><span>' + this.path + '</span>' : '') + '</div>' +
      '<div class="file-list">' + items.map(x => '<div class="file-row tappable" data-f="' + x + '"><span class="in-icon" style="background:linear-gradient(135deg,#0EA5E9,#1D4ED8)">' + ICONS.files + '</span><div class="file-info"><b>' + x + '</b><span>' + (this.path ? 'File' : this.tree[x].length + ' items') + '</span></div></div>').join('') + '</div>';
    this.body.querySelector('#fRoot').addEventListener('click', () => { this.path = null; this.draw(); });
    this.body.querySelectorAll('[data-f]').forEach(el => el.addEventListener('click', () => {
      if (!this.path) { this.path = el.getAttribute('data-f'); this.draw(); }
      else HG.toast(el.getAttribute('data-f'));
    }));
  }
};

window.AppImpl = AppImpl;
