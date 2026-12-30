'use strict';

const QSState = { wifi: true, mobile: true, bt: false, torch: false, plane: false, rotate: true, dark: true };
let notifications = [
  { id: 1, icon: 'weather', bg: 'linear-gradient(135deg,#38BDF8,#1D4ED8)', title: 'Погода', text: 'Ясно, +4°', time: '08:30' },
  { id: 2, icon: 'settings', bg: 'linear-gradient(135deg,#2563EB,#00B4FF)', title: 'HyperGlass OS 2.0', text: 'Sapphire Edition активна', time: '08:00' }
];

const $ = (sel) => document.querySelector(sel);

/* ===================== App Window Spring Engine ===================== */
const AppWindow = {
  current: null,
  el: null,
  open(id, originEl) {
    if (this.current) return;
    const app = APPS.find(a => a.id === id);
    const impl = AppImpl[id];
    if (!app || !impl) return;
    HG.Bridge.vibrate(10);

    const win = document.createElement('div');
    win.className = 'app-window';
    const r = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2 - 28, top: innerHeight / 2 - 28, width: 56, height: 56 };
    win.style.transformOrigin = (r.left + r.width / 2) + 'px ' + (r.top + r.height / 2) + 'px';
    win.innerHTML =
      '<div class="app-head"><button class="icon-btn app-back">' + ICONS.chevL + '</button>' +
      '<b class="app-title"></b><span class="app-spacer"></span></div>' +
      '<div class="app-body"></div>';
    $('#appLayer').appendChild(win);
    $('#desktopRoot').classList.add('app-open');
    win.querySelector('.app-title').textContent = HG.I18N.t('app_' + id);
    impl.render(win.querySelector('.app-body'));
    win.querySelector('.app-back').addEventListener('click', () => { if (!this.back()) this.close(); });
    win.animate(
      [
        { transform: 'scale(0.24)', opacity: 0.25, borderRadius: '44px' },
        { transform: 'scale(1.015)', opacity: 1, borderRadius: '18px', offset: 0.72 },
        { transform: 'scale(1)', opacity: 1, borderRadius: '0px' }
      ],
      { duration: 330, easing: 'cubic-bezier(.16, 1, .3, 1)' }
    );
    this.current = id;
    this.el = win;
  },
  back() {
    if (!this.current) return false;
    if (this.current === 'settings' && AppImpl.settings.back()) return true;
    return this.close();
  },
  close() {
    if (!this.current) return false;
    const win = this.el;
    const impl = AppImpl[this.current];
    if (impl && impl.destroy) try { impl.destroy(); } catch (e) {}
    $('#desktopRoot').classList.remove('app-open');
    const a = win.animate(
      [
        { transform: 'scale(1)', opacity: 1, borderRadius: '0px' },
        { transform: 'scale(0.28)', opacity: 0, borderRadius: '44px' }
      ],
      { duration: 240, easing: 'cubic-bezier(.4, 0, 1, 1)' }
    );
    a.onfinish = () => { if (win.parentNode) win.remove(); };
    this.current = null;
    this.el = null;
    return true;
  }
};

/* ===================== Control Center / Shade ===================== */
const Shade = {
  open: false,
  _el: null,
  _drag: null,
  QS: [
    { id: 'wifi', icon: 'wifi', key: 'qs_wifi' },
    { id: 'mobile', icon: 'mobile', key: 'qs_mobile' },
    { id: 'bt', icon: 'bt', key: 'qs_bt' },
    { id: 'torch', icon: 'torch', key: 'qs_torch' },
    { id: 'plane', icon: 'plane', key: 'qs_plane' },
    { id: 'rotate', icon: 'rotate', key: 'qs_rotate' },
    { id: 'dark', icon: 'moon', key: 'qs_dark' },
    { id: 'lock', icon: 'lock', key: 'qs_lock' }
  ],
  build() {
    this._el = $('#shade');
    const bright = HG.Bridge.getBrightness();
    const boost = HG.Bridge.getVolumeBoost();
    this._el.innerHTML =
      '<div class="shade-inner">' +
      '<div class="shade-head" id="shadeHead">' +
      '<div class="shade-date"><b id="shadeTime">--:--</b><span id="shadeDate"></span></div>' +
      '<div class="shade-actions">' +
      '<button class="icon-btn" id="shadeSettings">' + ICONS.gear + '</button>' +
      '<button class="icon-btn" id="shadePower">' + ICONS.power + '</button></div></div>' +
      '<div class="qs-grid" id="qsGrid"></div>' +
      '<div class="shade-sliders">' +
      '<div class="slider-row">' + ICONS.sun + '<input type="range" class="hg-slider" id="shadeBright" min="2" max="100" value="' + bright + '"><span class="slider-pct" id="sbPct">' + bright + '%</span></div>' +
      '<div class="slider-row">' + ICONS.vol + '<input type="range" class="hg-slider" id="shadeVol" min="0" max="100" value="' + HG.Vol.music + '"><span class="slider-pct" id="svPct">' + HG.Vol.music + '%</span></div>' +
      '<div class="slider-row">' + ICONS.boost + '<input type="range" class="hg-slider boost-slider" id="shadeBoost" min="100" max="500" step="10" value="' + boost + '"><span class="slider-pct' + (boost > 200 ? ' over' : '') + '" id="sbsPct">' + boost + '%</span></div>' +
      '</div>' +
      '<div class="shade-telemetry" id="shadeTel"></div>' +
      '<div class="notif-head"><span>' + HG.I18N.t('shade_notifs') + '</span><button class="btn-ghost small" id="btnClearNotifs">' + HG.I18N.t('shade_clear') + '</button></div>' +
      '<div class="notifs" id="notifs"></div>' +
      '<button class="shade-close" id="shadeCloseBtn">' + ICONS.chevU + '</button>' +
      '</div>';

    this.renderQS();
    this.renderTelemetry();
    this.renderNotifs();

    $('#shadeSettings').addEventListener('click', () => { this.close(); AppWindow.open('settings'); });
    $('#shadePower').addEventListener('click', () => { this.close(); PowerMenu.show(); });
    $('#btnClearNotifs').addEventListener('click', () => { notifications = []; this.renderNotifs(); Desktop.updateStatusbar(); HG.Bridge.vibrate(8); });
    $('#shadeCloseBtn').addEventListener('click', () => this.close());

    $('#shadeBright').addEventListener('input', (e) => {
      $('#sbPct').textContent = e.target.value + '%';
      HG.Bridge.setBrightness(+e.target.value);
    });
    $('#shadeVol').addEventListener('input', (e) => {
      $('#svPct').textContent = e.target.value + '%';
      HG.Vol.music = +e.target.value;
      HG.Bridge.setVolume('music', +e.target.value);
    });
    $('#shadeBoost').addEventListener('input', (e) => {
      const v = +e.target.value;
      const pct = $('#sbsPct');
      pct.textContent = v + '%';
      pct.classList.toggle('over', v > 200);
      HG.Vol.boost = v;
      HG.Store.set('volBoost', v);
      HG.Bridge.setVolumeBoost(v);
      HG.AudioEngine.setBoost(v);
    });

    let sy = 0;
    $('#shadeHead').addEventListener('touchstart', (e) => { sy = e.touches[0].clientY; }, { passive: true });
    $('#shadeHead').addEventListener('touchmove', (e) => { if (e.touches[0].clientY - sy < -48) this.close(); }, { passive: true });

    document.addEventListener('hg-theme', () => this.renderQS());
    document.addEventListener('hg-network', () => { this.renderQS(); this.renderTelemetry(); });
    document.addEventListener('hg-volume', () => {
      if ($('#shadeVol')) { $('#shadeVol').value = HG.Vol.music; $('#svPct').textContent = HG.Vol.music + '%'; }
      if ($('#shadeBoost')) { $('#shadeBoost').value = HG.Vol.boost; $('#sbsPct').textContent = HG.Vol.boost + '%'; }
    });
  },
  renderTelemetry() {
    const box = $('#shadeTel');
    if (!box) return;
    const n = HG.Net;
    const dns = (n.dns && n.dns[0]) || HG.I18N.t('no_dns');
    const wifiLbl = n.wifiConnected ? (n.wifiSsid || 'Wi-Fi') : (n.mobileConnected ? (n.mobileType || 'LTE') : HG.I18N.t('disconnected'));
    box.innerHTML =
      '<button class="tel-chip" data-tel="internet_panel"><span class="tel-dot' + (n.connected ? ' on' : '') + '"></span><div><b>' + HG.esc(wifiLbl) + '</b><span>' + (n.wifiSpeedMbps ? n.wifiSpeedMbps + ' Mbps' : (n.carrier || 'Network')) + '</span></div></button>' +
      '<button class="tel-chip" data-tel="dns"><span class="tel-dot' + (n.dns && n.dns.length ? ' on' : '') + '"></span><div><b>DNS</b><span>' + HG.esc(dns) + '</span></div></button>';
    box.querySelectorAll('[data-tel]').forEach(el => el.addEventListener('click', () => {
      HG.Bridge.openSystemSetting(el.getAttribute('data-tel'));
    }));
  },
  renderQS() {
    const g = $('#qsGrid');
    if (!g) return;
    QSState.wifi = !!HG.Net.wifiConnected || !!HG.Net.wifiEnabled;
    QSState.mobile = !!HG.Net.mobileConnected;
    QSState.bt = !!HG.Net.btEnabled;
    QSState.plane = !!HG.Net.airplane;
    QSState.dark = HG.Theme.current === 'dark';
    g.innerHTML = this.QS.map(q =>
      '<button class="qs-tile' + (QSState[q.id] ? ' on' : '') + '" data-qs="' + q.id + '">' +
      '<span class="qs-ic">' + ICONS[q.icon] + '</span><span>' + HG.I18N.t(q.key) + '</span></button>'
    ).join('');
    g.querySelectorAll('[data-qs]').forEach(el => el.addEventListener('click', () => this.toggle(el.getAttribute('data-qs'))));
  },
  toggle(id) {
    HG.Bridge.vibrate(10);
    if (id === 'dark') {
      const next = HG.Theme.current === 'dark' ? 'light' : 'dark';
      HG.Theme.set(next);
      Desktop.setWallpaper(next === 'light' ? 'porcelain' : 'obsidian');
    } else if (id === 'wifi') {
      HG.Bridge.setWifiEnabled(!QSState.wifi);
    } else if (id === 'mobile') {
      HG.Bridge.openSystemSetting('mobile');
    } else if (id === 'bt') {
      HG.Bridge.openSystemSetting('bluetooth');
    } else if (id === 'plane') {
      HG.Bridge.openSystemSetting('airplane');
    } else if (id === 'rotate') {
      QSState.rotate = !QSState.rotate;
      HG.Bridge.setAutoRotate(QSState.rotate);
    } else if (id === 'torch') {
      const next = !QSState.torch;
      const ok = HG.Bridge.setTorch(next);
      if (ok) {
        QSState.torch = next;
        HG.toast(HG.I18N.t(next ? 'toast_torch_on' : 'toast_torch_off'));
      } else {
        HG.toast(HG.I18N.t('toast_torch_na'));
      }
    } else if (id === 'lock') {
      this.close();
      LockScreen.lock();
    }
    this.renderQS();
  },
  renderNotifs() {
    const box = $('#notifs');
    if (!box) return;
    box.innerHTML = notifications.length ? notifications.map(n =>
      '<div class="notif" data-notif="' + n.id + '"><span class="in-icon" style="background:' + n.bg + '">' + ICONS[n.icon] + '</span>' +
      '<div class="notif-body"><b>' + HG.esc(n.title) + '</b><p>' + HG.esc(n.text) + '</p></div><span class="notif-time">' + n.time + '</span></div>'
    ).join('') : '<div class="empty-state">' + HG.I18N.t('shade_no_notif') + '</div>';
    box.querySelectorAll('[data-notif]').forEach(el => {
      let sx = 0;
      el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchmove', (e) => {
        const dx = Math.min(0, e.touches[0].clientX - sx);
        el.style.transform = 'translateX(' + dx + 'px)';
        el.style.opacity = String(Math.max(0.2, 1 + dx / 220));
      }, { passive: true });
      el.addEventListener('touchend', () => {
        const dx = el.style.transform ? parseFloat(el.style.transform.replace(/[^\d.-]/g, '')) : 0;
        if (dx < -80) {
          notifications = notifications.filter(x => x.id !== +el.getAttribute('data-notif'));
          this.renderNotifs();
          Desktop.updateStatusbar();
          HG.Bridge.vibrate(6);
        } else { el.style.transform = ''; el.style.opacity = ''; }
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
    $('#shadeTime').textContent = HG.fmtTime(new Date());
    $('#shadeDate').textContent = HG.fmtDate(new Date(), 'widget');
    const br = HG.Bridge.getBrightness();
    $('#shadeBright').value = br;
    $('#sbPct').textContent = br + '%';
    const n = HG.Bridge.networkInfo();
    if (n) Object.assign(HG.Net, n);
    this.renderQS();
    this.renderTelemetry();
    this.renderNotifs();
  },
  close() {
    if (!this.open) return false;
    this.open = false;
    this._el.style.transition = '';
    this._el.style.transform = 'translateY(-102%)';
    return true;
  },
  isOpen() { return this.open; }
};

/* ===================== Search Overlay ===================== */
const SearchOverlay = {
  open: false,
  build() {
    this._el = $('#searchOverlay');
    this._el.innerHTML = '<div class="search-panel"><div class="search-box">' + ICONS.search + '<input id="searchInput" placeholder="' + HG.I18N.t('d_search_hint') + '"></div><div id="searchResults"></div></div>';
    const inp = $('#searchInput');
    inp.addEventListener('input', () => this.search(inp.value));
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
    const apps = APPS.filter(a => !q || HG.I18N.t('app_' + a.id).toLowerCase().indexOf(q) >= 0);
    const actions = [
      { id: 'wifi', icon: 'wifi', label: HG.I18N.t('act_wifi'), fn: () => HG.Bridge.openSystemSetting('internet_panel') },
      { id: 'dark', icon: 'moon', label: HG.I18N.t('act_dark'), fn: () => { const n = HG.Theme.current === 'dark' ? 'light' : 'dark'; HG.Theme.set(n); Desktop.setWallpaper(n === 'light' ? 'porcelain' : 'obsidian'); } },
      { id: 'lock', icon: 'lock', label: HG.I18N.t('act_lock'), fn: () => LockScreen.lock() },
      { id: 'reboot', icon: 'rotate', label: HG.I18N.t('act_reboot'), fn: () => PowerMenu.reboot() }
    ].filter(a => !q || a.label.toLowerCase().indexOf(q) >= 0);
    let html = '';
    if (apps.length) {
      html += '<div class="sr-label">' + HG.I18N.t('search_apps') + '</div><div class="sr-apps">' +
        apps.map(a => '<button class="sr-app" data-open-app="' + a.id + '">' + renderAppIcon(a) + '<b>' + HG.I18N.t('app_' + a.id) + '</b></button>').join('') + '</div>';
    }
    if (actions.length) {
      html += '<div class="sr-label">' + HG.I18N.t('search_actions') + '</div>' +
        actions.map(a => '<div class="sr-action tappable" data-action="' + a.id + '"><span class="in-icon" style="background:linear-gradient(135deg,#1D4ED8,#00B4FF)">' + ICONS[a.icon] + '</span><b>' + a.label + '</b></div>').join('');
    }
    box.innerHTML = html || '<div class="empty-state">' + HG.I18N.t('d_no_results') + '</div>';
    box.querySelectorAll('[data-open-app]').forEach(el => el.addEventListener('click', () => { this.close(); AppWindow.open(el.getAttribute('data-open-app')); }));
    box.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', () => { this.close(); actions.find(a => a.id === el.getAttribute('data-action')).fn(); }));
  }
};

/* ===================== Power Menu ===================== */
const PowerMenu = {
  open: false,
  build() {
    this._el = $('#powerMenu');
    this._el.innerHTML = '<div class="pm-card"><div class="pm-title">' + HG.I18N.t('pm_title') + '</div>' +
      '<button class="pm-btn" id="pmLock"><span style="background:linear-gradient(135deg,#2563EB,#00B4FF)">' + ICONS.lock + '</span>' + HG.I18N.t('pm_lock') + '</button>' +
      '<button class="pm-btn" id="pmReboot"><span style="background:linear-gradient(135deg,#0284C7,#38BDF8)">' + ICONS.rotate + '</span>' + HG.I18N.t('pm_reboot') + '</button>' +
      '<button class="pm-btn" id="pmShot"><span style="background:linear-gradient(135deg,#059669,#10B981)">' + ICONS.gallery + '</span>' + HG.I18N.t('pm_shot') + '</button>' +
      '<button class="pm-btn danger" id="pmOff"><span style="background:linear-gradient(135deg,#DC2626,#EF4444)">' + ICONS.power + '</span>' + HG.I18N.t('pm_off') + '</button>' +
      '<button class="pm-btn ghost" id="pmCancel">' + HG.I18N.t('pm_cancel') + '</button></div>';
    $('#pmLock').addEventListener('click', () => { this.hide(); LockScreen.lock(); });
    $('#pmReboot').addEventListener('click', () => this.reboot());
    $('#pmShot').addEventListener('click', () => { this.hide(); Desktop.screenshot(); });
    $('#pmOff').addEventListener('click', () => this.off());
    $('#pmCancel').addEventListener('click', () => this.hide());
    this._el.addEventListener('click', (e) => { if (e.target === this._el) this.hide(); });
  },
  show() { this.open = true; this._el.classList.add('on'); HG.Bridge.vibrate(14); },
  hide() { this.open = false; this._el.classList.remove('on'); },
  closeIfOpen() { if (this.open) { this.hide(); return true; } return false; },
  reboot() {
    this.hide();
    try { sessionStorage.setItem('hg_reboot', '1'); } catch (e) {}
    $('#powerOff').classList.add('on');
    setTimeout(() => location.reload(), 950);
  },
  off() {
    this.hide();
    const po = $('#powerOff');
    po.classList.add('on');
    HG.Bridge.vibrate(25);
    setTimeout(() => {
      po.classList.add('ready');
      const tap = () => {
        po.removeEventListener('click', tap);
        try { sessionStorage.setItem('hg_reboot', '1'); } catch (e) {}
        location.reload();
      };
      po.addEventListener('click', tap);
    }, 1500);
  }
};

/* ===================== Lock Screen ===================== */
const LockScreen = {
  locked: false,
  build() {
    const el = $('#lockScreen');
    el.innerHTML =
      '<div class="ls-clock"><div class="ls-time" id="lsTime">--:--</div><div class="ls-date" id="lsDate"></div>' +
      '<div class="ls-batt" id="lsBatt">100%</div></div>' +
      '<div class="ls-emblem"><img src="img/logo_3d.jpg" alt="HyperGlass OS"></div>' +
      '<div class="ls-unlock"><div class="ls-chevron">' + ICONS.chevU + '</div><div class="ls-hint">' + HG.I18N.t('lock_hint') + '</div></div>';
    let sy = 0;
    el.addEventListener('touchstart', (e) => { sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      const dy = Math.min(0, e.touches[0].clientY - sy);
      el.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dy = e.changedTouches[0].clientY - sy;
      el.style.transform = '';
      if (dy < -80) this.unlock();
    }, { passive: true });
    el.addEventListener('click', (e) => { if (e.target.closest('.ls-unlock')) this.unlock(); });
  },
  update() {
    if (!this.locked) return;
    const now = new Date();
    $('#lsTime').textContent = HG.fmtTime(now);
    $('#lsDate').textContent = HG.fmtDate(now, 'widget');
    const b = HG.Device;
    $('#lsBatt').textContent = (b.charging ? '⚡ ' : '') + (b.batteryLevel >= 0 ? b.batteryLevel : 100) + '%';
  },
  lock(instant) {
    this.locked = true;
    const el = $('#lockScreen');
    if (instant) el.style.transition = 'none';
    el.classList.add('on');
    this.update();
    if (instant) requestAnimationFrame(() => { el.style.transition = ''; });
  },
  unlock() {
    if (!this.locked) return;
    this.locked = false;
    HG.Bridge.vibrate(12);
    $('#lockScreen').classList.remove('on');
  },
  isLocked() { return this.locked; }
};

/* ===================== Desktop ===================== */
const Desktop = {
  page: 0,
  _pages: 1,
  _lpTimer: 0,

  build() {
    const root = document.getElementById('desktopRoot');
    root.innerHTML =
      '<div class="wallpaper" id="wallpaper"></div>' +
      '<div id="statusbar"><div class="sb-left"><span id="sbTime">--:--</span><span class="sb-notif-dot" id="sbDot"></span></div><div class="sb-right" id="sbRight"></div></div>' +
      '<div id="widget"><div class="wg-time" id="wgTime">--:--</div><div class="wg-date" id="wgDate"></div>' +
      '<div class="wg-pills"><div class="wg-pill" id="wgWeather"></div><div class="wg-pill" id="wgNet"></div></div></div>' +
      '<div id="pagesWrap"><div id="pages"></div></div>' +
      '<div id="pageDots"></div>' +
      '<div id="dock"></div>' +
      '<div class="nav-pill"></div>' +
      '<div id="shade"></div>' +
      '<div id="searchOverlay"></div>' +
      '<div id="appLayer"></div>' +
      '<div id="wallpaperSheet"><div class="sheet-inner"><b>' + HG.I18N.t('wp_title') + '</b><div class="wall-row" id="wallThumbs"></div></div></div>' +
      '<div id="powerMenu"></div>' +
      '<div id="lockScreen"></div>' +
      '<div id="screenshotFlash"></div>' +
      '<div id="powerOff"><div class="po-inner"><div class="po-emblem"><img src="img/logo_3d.jpg" alt="HyperGlass OS"></div>' +
      '<div class="po-brand">POWERED BY <b>SyntaxHyperSoft</b></div>' +
      '<div class="po-hint">' + HG.I18N.t('s_tap_continue') + '</div></div></div>';

    this.renderApps();
    this.renderWallThumbs();
    Shade.build();
    SearchOverlay.build();
    PowerMenu.build();
    LockScreen.build();

    $('#wallpaperSheet').addEventListener('click', (e) => {
      if (e.target.id === 'wallpaperSheet') $('#wallpaperSheet').classList.remove('on');
    });

    this._tick = setInterval(() => {
      this.updateStatusbar();
      this.updateWidget();
      this.updateClockIcons();
      LockScreen.update();
    }, 1000);

    this.updateStatusbar();
    this.updateWidget();
    this.updateClockIcons();
    this.bindGestures();
    this.bindWallpaperLongPress();

    document.addEventListener('hg-theme', () => this.updateWidget());
    document.addEventListener('hg-battery', () => { this.updateStatusbar(); LockScreen.update(); });
    document.addEventListener('hg-network', () => { this.updateStatusbar(); this.updateWidget(); });
    document.addEventListener('hg-prefs', (e) => { if (e.detail && e.detail.key === 'gridCols') this.renderApps(); });
  },

  renderApps() {
    const cols = HG.Prefs.get('gridCols', 4);
    const perPage = cols * 4;
    const chunks = [];
    for (let i = 0; i < APPS.length; i += perPage) chunks.push(APPS.slice(i, i + perPage));
    this._pages = chunks.length;
    const pages = $('#pages');
    pages.innerHTML = chunks.map(chunk =>
      '<div class="page' + (cols === 5 ? ' cols-5' : '') + '">' +
      chunk.map(a => '<button class="app-icon" data-app="' + a.id + '">' + renderAppIcon(a) + '<span class="ai-label">' + HG.I18N.t('app_' + a.id) + '</span></button>').join('') +
      '</div>'
    ).join('');
    pages.querySelectorAll('[data-app]').forEach(el =>
      el.addEventListener('click', () => AppWindow.open(el.getAttribute('data-app'), el.querySelector('.ai-img')))
    );
    $('#pageDots').innerHTML = chunks.map((_, i) => '<i class="' + (i === this.page ? 'on' : '') + '"></i>').join('');
    $('#pageDots').style.display = chunks.length <= 1 ? 'none' : 'flex';

    $('#dock').innerHTML = DOCK_APPS.map(id => {
      const a = APPS.find(x => x.id === id);
      return '<button class="dock-app" data-app="' + id + '">' + renderAppIcon(a) + '</button>';
    }).join('');
    document.querySelectorAll('#dock [data-app]').forEach(el =>
      el.addEventListener('click', () => AppWindow.open(el.getAttribute('data-app'), el.querySelector('.ai-img')))
    );
  },

  updateClockIcons() {
    const now = new Date(), h = now.getHours() % 12, m = now.getMinutes(), s = now.getSeconds();
    document.querySelectorAll('.ic-clk-h').forEach(el => el.setAttribute('transform', 'rotate(' + (h * 30 + m * 0.5) + ' 32 32)'));
    document.querySelectorAll('.ic-clk-m').forEach(el => el.setAttribute('transform', 'rotate(' + (m * 6) + ' 32 32)'));
    document.querySelectorAll('.ic-clk-s').forEach(el => el.setAttribute('transform', 'rotate(' + (s * 6) + ' 32 32)'));
  },

  enter() {
    const def = HG.Theme.current === 'light' ? 'porcelain' : 'obsidian';
    this.setWallpaper(HG.Store.get('wallpaper', def));
    this.updateStatusbar();
    this.updateWidget();
    this.updateClockIcons();
  },

  refreshI18n() {
    this.renderApps();
    Shade.build();
    SearchOverlay.build();
    PowerMenu.build();
    LockScreen.build();
    $('#wallpaperSheet .sheet-inner b').textContent = HG.I18N.t('wp_title');
  },

  setWallpaper(id) {
    const w = WALLPAPERS.find(x => x.id === id) || WALLPAPERS[0];
    HG.Store.set('wallpaper', w.id);
    $('#wallpaper').style.background = w.css;
    $('#desktopRoot').classList.toggle('on-light', w.theme === 'light');
    this.renderWallThumbs();
  },

  renderWallThumbs() {
    const box = $('#wallThumbs');
    if (!box) return;
    const cur = HG.Store.get('wallpaper', 'obsidian');
    box.innerHTML = WALLPAPERS.map(w =>
      '<button class="wall-thumb' + (w.id === cur ? ' sel' : '') + '" data-wall="' + w.id + '" style="' + w.thumb + '"><span>' + w.name + '</span></button>'
    ).join('');
    box.querySelectorAll('[data-wall]').forEach(el => el.addEventListener('click', () => {
      this.setWallpaper(el.getAttribute('data-wall'));
      $('#wallpaperSheet').classList.remove('on');
      HG.toast(HG.I18N.t('toast_wall'));
      HG.Bridge.vibrate(10);
    }));
  },

  updateStatusbar() {
    $('#sbTime').textContent = HG.fmtTime(new Date());
    const dot = $('#sbDot');
    if (dot) dot.style.visibility = notifications.length ? 'visible' : 'hidden';
    const D = HG.Device, n = HG.Net;
    const pct = typeof D.batteryLevel === 'number' && D.batteryLevel >= 0 ? D.batteryLevel : 100;
    const lvl = Math.max(5, Math.min(100, pct));
    const batt =
      '<svg viewBox="0 0 28 14" width="26" height="13">' +
      '<rect x="0.8" y="1.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".75"/>' +
      '<rect x="2.6" y="3.3" width="' + (18 * lvl / 100) + '" height="7.4" rx="1.6" fill="' + (D.charging ? '#38BDF8' : 'currentColor') + '"/>' +
      '<path d="M24.5 5h2.4v4h-2.4z" fill="currentColor" opacity=".7"/>' +
      (D.charging ? '<path d="M12.5 2.5 8.5 8h3l-1.5 4 4.5-5.5h-3z" fill="#FDE047"/>' : '') +
      '</svg>';
    const tag = n.wifiConnected ? '<span class="sb-net-tag">Wi-Fi</span>' : (n.mobileConnected ? '<span class="sb-net-tag">' + (n.mobileType || 'LTE') + '</span>' : '');
    $('#sbRight').innerHTML = tag + batt + '<span class="sb-pct">' + pct + '%</span>';
  },

  updateWidget() {
    const now = new Date();
    $('#wgTime').textContent = HG.fmtTime(now);
    $('#wgDate').textContent = HG.fmtDate(now, 'widget');
    const city = HG.Store.get('wCity', 'Москва');
    const temp = AppImpl.weather._temp(city, 0);
    $('#wgWeather').innerHTML = AppImpl.weather._icon() + '<span>' + (temp > 0 ? '+' : '') + temp + '° · ' + city + '</span>';
    const n = HG.Net;
    const netText = n.wifiConnected ? (n.wifiSsid || 'Wi-Fi') : (n.mobileConnected ? (n.carrier || n.mobileType || 'LTE') : HG.I18N.t('disconnected'));
    $('#wgNet').innerHTML = '<span class="tel-dot' + (n.connected ? ' on' : '') + '"></span><span>' + HG.esc(netText) + '</span>';
  },

  bindWallpaperLongPress() {
    const wrap = $('#pagesWrap');
    let sx = 0, sy = 0;
    wrap.addEventListener('touchstart', (e) => {
      if (e.target.closest('.app-icon')) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      clearTimeout(this._lpTimer);
      this._lpTimer = setTimeout(() => { $('#wallpaperSheet').classList.add('on'); HG.Bridge.vibrate(15); }, 560);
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
      if (LockScreen.isLocked() || e.target.closest('#shade,#searchOverlay,#powerMenu,#wallpaperSheet,#powerOff')) return;
      const inApp = !!e.target.closest('#appLayer');
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = performance.now();
      const H = window.innerHeight, W = window.innerWidth;
      if (sy > H - 34) mode = 'home';
      else if (!inApp && sy < 52) mode = 'shade';
      else if (sx < 28 || sx > W - 28) mode = 'back';
      else if (!inApp) mode = 'search';
      else mode = null;
      if (mode === 'shade') Shade._drag = { p: 0 };
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (!mode) return;
      const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (mode === 'shade') {
        const p = Math.max(0, Math.min(1, dy / (window.innerHeight * 0.65)));
        Shade._drag.p = p;
        Shade.setProgress(p);
      } else if (mode === 'search') {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 24 && this._pages > 1) { mode = 'page'; pageStart = this.page; }
        else if (dy > 85 && Math.abs(dx) < 40) { mode = null; SearchOverlay.show(); }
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
        if (Shade._drag && (Shade._drag.p > 0.24 || (dy > 55 && dt < 350))) Shade.openIt();
        else Shade.close();
        Shade._drag = null;
      } else if (mode === 'home' && dy < -48) {
        HG.Bridge.vibrate(8);
        AppWindow.close();
      } else if (mode === 'back' && Math.abs(dx) > 60) {
        HG.Bridge.vibrate(6);
        window.HyperGlassSystem.onBack();
      } else if (mode === 'page') {
        const pages = $('#pages');
        pages.style.transition = '';
        if (dx < -60 && this.page < this._pages - 1) this.page++;
        if (dx > 60 && this.page > 0) this.page--;
        pages.style.transform = 'translateX(' + (-this.page * window.innerWidth) + 'px)';
        document.querySelectorAll('#pageDots i').forEach((d, i) => d.classList.toggle('on', i === this.page));
      }
      mode = null;
    }, { passive: true });

    $('#statusbar').addEventListener('click', () => { if (!Shade.isOpen()) Shade.openIt(); });
  },

  screenshot() {
    const f = $('#screenshotFlash');
    f.classList.add('on');
    setTimeout(() => f.classList.remove('on'), 240);
    HG.Bridge.vibrate(22);
    HG.toast(HG.I18N.t('toast_shot'));
  }
};

window.Desktop = Desktop;
window.Shade = Shade;
window.AppWindow = AppWindow;
window.SearchOverlay = SearchOverlay;
window.PowerMenu = PowerMenu;
window.LockScreen = LockScreen;

document.addEventListener('DOMContentLoaded', function () {
  Desktop.build();
});
