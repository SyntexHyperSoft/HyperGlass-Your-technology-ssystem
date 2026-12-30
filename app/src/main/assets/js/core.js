'use strict';
window.HG = (function () {

  const Store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('hg_' + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('hg_' + k, JSON.stringify(v)); } catch (e) {}
    },
    clear() {
      try {
        Object.keys(localStorage).forEach(k => {
          if (k.indexOf('hg_') === 0) localStorage.removeItem(k);
        });
      } catch (e) {}
    }
  };

  const native = window.HyperGlass || null;
  const call = (name, ...args) => {
    try {
      return native && typeof native[name] === 'function' ? native[name].apply(native, args) : undefined;
    } catch (e) { return undefined; }
  };
  const parse = (s, fallback) => {
    if (!s) return fallback;
    try { return JSON.parse(s); } catch (e) { return fallback; }
  };

  const Bridge = {
    available: !!native,
    deviceInfo() { return parse(call('getDeviceInfo'), null); },
    systemStatus() { return parse(call('getSystemStatus'), null); },
    networkInfo() { return parse(call('getNetworkInfo'), null); },
    batteryInfo() { return parse(call('getBatteryInfo'), null); },
    volumeInfo() { return parse(call('getVolumeInfo'), null); },
    setVolume(stream, p) { call('setVolume', String(stream), p | 0); },
    setVolumeBoost(p) { call('setVolumeBoost', p | 0); },
    getVolumeBoost() {
      const v = call('getVolumeBoost');
      return typeof v === 'number' ? v : Store.get('volBoost', 100);
    },
    setTorch(on) { return !!call('setTorch', !!on); },
    setAutoRotate(on) { call('setAutoRotate', !!on); },
    setSystemBarsHidden(h) { call('setSystemBarsHidden', !!h); },
    setWifiEnabled(on) { return !!call('setWifiEnabled', !!on); },
    openSystemSetting(type) { return !!call('openSystemSetting', String(type)); },
    canWriteSettings() { return !!call('canWriteSettings'); },
    vibrate(ms) { call('vibrate', ms === undefined ? 10 : ms | 0); },
    setBrightness(p) { call('setBrightness', p | 0); },
    getBrightness() {
      const v = call('getBrightness');
      return typeof v === 'number' ? v : 75;
    },
    insets() { return parse(call('getInsets'), { top: 0, bottom: 0 }); },
    refreshRates() { return parse(call('getSupportedRefreshRates'), []); },
    setRefreshRate(hz) { call('setPreferredRefreshRate', +hz); },
    displayRefresh() {
      const v = call('getRefreshRate');
      return typeof v === 'number' ? v : 0;
    },
    exit() { call('exitApp'); },
    keepScreenOn(on) { call('keepScreenOn', !!on); }
  };

  const Device = Bridge.deviceInfo() || {
    model: 'HyperGlass',
    manufacturer: 'SyntaxHyperSoft',
    brand: 'SyntaxHyperSoft',
    androidVersion: '15',
    sdkInt: 35,
    screenW: window.innerWidth,
    screenH: window.innerHeight,
    density: window.devicePixelRatio || 2,
    refreshRate: 120,
    rates: [60, 90, 120],
    batteryLevel: 88,
    charging: false,
    plugged: '',
    tempC: 29.5,
    voltageMv: 4120,
    tech: 'Li-ion',
    health: 'good',
    heapMaxMb: 512,
    hasFlash: false,
    canWriteSettings: false,
    poweredBy: 'SyntaxHyperSoft'
  };

  const Net = Bridge.networkInfo() || {
    wifiEnabled: true,
    connected: navigator.onLine !== false,
    validated: navigator.onLine !== false,
    wifiConnected: false,
    mobileConnected: false,
    wifiSsid: '',
    wifiRssi: 0,
    wifiLevel: 0,
    wifiSpeedMbps: 0,
    wifiFreqMhz: 0,
    wifiIp: '',
    dns: [],
    privateDnsMode: 'opportunistic',
    privateDnsHost: '',
    carrier: '',
    mobileType: '',
    btEnabled: false,
    airplane: false,
    downKbps: 0,
    upKbps: 0
  };

  const Vol = Bridge.volumeInfo() || {
    music: Store.get('volMusic', 70),
    ring: Store.get('volRing', 60),
    alarm: Store.get('volAlarm', 80),
    notif: Store.get('volNotif', 65),
    boost: Store.get('volBoost', 100),
    enhancerReady: false
  };

  const Prefs = {
    get(k, d) { return Store.get('pref_' + k, d); },
    set(k, v) {
      Store.set('pref_' + k, v);
      this.apply();
      document.dispatchEvent(new CustomEvent('hg-prefs', { detail: { key: k, value: v } }));
    },
    apply() {
      const b = document.body;
      b.classList.toggle('hide-nav-pill', !!this.get('hideNavPill', false));
      b.classList.toggle('hide-sb-notifs', !!this.get('hideStatusNotifs', false));
      b.classList.toggle('high-contrast', !!this.get('highContrast', false));
      b.classList.toggle('no-anim', this.get('richAnim', true) === false);
      document.documentElement.style.setProperty('--icon-size', (this.get('iconSize', 58)) + 'px');
      const hideBars = this.get('hideSystemBars', true);
      Bridge.setSystemBarsHidden(hideBars);
    }
  };

  const AudioEngine = {
    ctx: null,
    masterGain: null,
    boostFactor: Math.max(1, (Vol.boost || 100) / 100),
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.boostFactor;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -8;
      comp.ratio.value = 6;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);
      return this.ctx;
    },
    setBoost(percent) {
      this.boostFactor = Math.max(1, Math.min(5, percent / 100));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.boostFactor, this.ctx.currentTime, 0.04);
      }
    },
    ping(freq, dur) {
      const ctx = this.ensure();
      if (!ctx || !this.masterGain) return;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 520;
      const vol = Math.min(0.45, (Vol.music / 100) * 0.16);
      env.gain.setValueAtTime(0.0001, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), ctx.currentTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.24));
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.24) + 0.03);
    }
  };

  const Perf = {
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    lowPerf: false,
    reducedMotion: false,
    _deltas: [],
    _last: 0,
    fps: 0,
    init() {
      try {
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) {}
      const loop = (t) => {
        if (this._last) {
          const d = t - this._last;
          if (d > 1 && d < 350) {
            this._deltas.push(d);
            if (this._deltas.length > 40) this._deltas.shift();
          }
        }
        this._last = t;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      setTimeout(() => {
        setInterval(() => {
          const f = this.measure();
          this.fps = f;
          if (f > 0 && f < 34 && !this.lowPerf) {
            this.lowPerf = true;
            document.body.classList.add('lowperf');
          }
        }, 3000);
      }, 6500);
    },
    measure() {
      if (this._deltas.length < 12) return 0;
      const s = this._deltas.slice().sort((a, b) => a - b);
      return Math.round(1000 / s[(s.length / 2) | 0]);
    }
  };

  const I18N = {
    lang: Store.get('lang', 'ru'),
    dict: {
      ru: {
        s_welcome_title: 'HyperGlass OS',
        s_welcome_sub: 'Выберите язык и визуальную тему системы',
        s_get_started: 'Начать настройку',
        s_language: 'Язык системы',
        s_next: 'Продолжить',
        s_back: 'Назад',
        s_skip: 'Пропустить',
        s_net_title: 'Сеть и DNS',
        s_net_sub: 'Состояние Wi-Fi, мобильной сети и DNS-серверов',
        s_open_wifi: 'Настройки Wi-Fi',
        s_open_dns: 'Частный DNS',
        s_open_mobile: 'Мобильная сеть',
        s_desk_title: 'Рабочий стол и панель',
        s_desk_sub: 'Сетка иконок, навигация, уведомления и блокировка',
        s_grid: 'Сетка приложений',
        s_icon_size: 'Размер иконок',
        s_hide_bars: 'Скрывать нижнюю панель Android',
        s_hide_bars_s: 'Полноэкранный режим без системных кнопок',
        s_hide_pill: 'Скрыть индикатор жестов',
        s_hide_pill_s: 'Чистый край экрана на рабочем столе',
        s_hide_notifs: 'Скрыть уведомления в статус-баре',
        s_hide_notifs_s: 'Минималистичная верхняя строка',
        s_lock_start: 'Экран блокировки при входе',
        s_lock_start_s: 'Запуск через свайп-разблокировку',
        s_look_title: 'Тема и неон',
        s_look_sub: 'Глубокий синий свет в тёмной или белой оболочке',
        s_theme_dark: 'Глубокая тёмная',
        s_theme_light: 'Белая светлая',
        s_accent: 'Оттенок неона',
        s_font_size: 'Масштаб текста',
        s_access_title: 'Звук и доступность',
        s_access_sub: 'Усиление громкости до 500%, яркость и удобство',
        s_boost: 'Усиление звука',
        s_boost_warn: 'Высокий уровень усиления может искажать звук',
        s_high_contrast: 'Высокий контраст',
        s_feat_anim: 'Живые анимации и орбы',
        s_sys_access: 'Спец. возможности Android',
        s_sys_write: 'Разрешить системную яркость',
        s_finish_title: 'Система готова',
        s_finish_sub: 'HyperGlass OS 2.0 настроена под ваше устройство',
        s_start: 'Открыть рабочий стол',
        s_tap_continue: 'Коснитесь, чтобы продолжить',
        d_search_hint: 'Поиск приложений и действий',
        d_no_results: 'Ничего не найдено',
        shade_notifs: 'Уведомления',
        shade_clear: 'Очистить',
        shade_no_notif: 'Нет новых уведомлений',
        shade_bright: 'Яркость',
        shade_vol: 'Громкость',
        shade_boost: 'Усиление',
        qs_wifi: 'Wi-Fi',
        qs_mobile: 'Сеть',
        qs_bt: 'Bluetooth',
        qs_torch: 'Фонарик',
        qs_plane: 'Полёт',
        qs_rotate: 'Поворот',
        qs_dark: 'Тёмная',
        qs_lock: 'Блок.',
        pm_title: 'Питание',
        pm_lock: 'Заблокировать',
        pm_off: 'Выключить',
        pm_reboot: 'Перезагрузка',
        pm_shot: 'Скриншот',
        pm_cancel: 'Отмена',
        wp_title: 'Обои',
        w_on: 'Вкл',
        w_off: 'Выкл',
        toast_shot: 'Скриншот сохранён',
        toast_vibe: 'Проверка отклика',
        toast_rate: 'Частота экрана обновлена',
        toast_wall: 'Обои применены',
        toast_reset: 'Выполняется сброс…',
        toast_torch_on: 'Фонарик включён',
        toast_torch_off: 'Фонарик выключен',
        toast_torch_na: 'Вспышка недоступна',
        toast_sound_test: 'Тест звука',
        st_wifi: 'Wi-Fi',
        st_mobile: 'Мобильная сеть',
        st_dns: 'DNS-серверы',
        st_bt: 'Bluetooth',
        st_battery: 'Аккумулятор',
        st_display: 'Экран и тема',
        st_desktop: 'Рабочий стол и панель',
        st_sound: 'Звук и усиление',
        st_access: 'Доступность',
        st_system: 'Система',
        st_about: 'О системе',
        st_brightness: 'Яркость экрана',
        st_theme: 'Оформление',
        st_wallpaper: 'Обои',
        st_refresh: 'Частота обновления',
        st_refresh_auto: 'Максимум (Авто)',
        st_media: 'Мультимедиа',
        st_ring: 'Звонок',
        st_alarm: 'Будильник',
        st_notif: 'Уведомления',
        st_vibe_test: 'Тест виброотклика',
        st_sound_test: 'Тест громкости',
        st_lang: 'Язык системы',
        st_reboot: 'Перезагрузить',
        st_shutdown: 'Выключить',
        st_reset: 'Сброс настроек',
        st_reset_s: 'Очистка локальных параметров оболочки',
        st_device: 'Оборудование',
        st_model: 'Модель',
        st_manuf: 'Производитель',
        st_android: 'Android',
        st_screen: 'Дисплей',
        st_gpu: 'Графика',
        st_ram: 'Память',
        st_hz: 'Гц',
        st_ip: 'IP-адрес',
        st_speed: 'Скорость канала',
        st_freq: 'Частота',
        st_signal: 'Сигнал',
        st_carrier: 'Оператор',
        st_pdns: 'Частный DNS',
        st_temp: 'Температура',
        st_volt: 'Напряжение',
        st_health: 'Состояние',
        st_tech: 'Тип батареи',
        st_charging: 'Зарядка',
        st_discharging: 'Разрядка',
        app_settings: 'Настройки',
        app_calc: 'Калькулятор',
        app_clock: 'Часы',
        app_calendar: 'Календарь',
        app_notes: 'Заметки',
        app_weather: 'Погода',
        app_gallery: 'Галерея',
        app_music: 'Музыка',
        app_files: 'Файлы',
        app_monitor: 'Монитор',
        calc_title: 'Калькулятор',
        clock_tab_clock: 'Часы',
        clock_tab_stop: 'Секундомер',
        clock_tab_timer: 'Таймер',
        clock_start: 'Старт',
        clock_stop: 'Стоп',
        clock_reset: 'Сброс',
        clock_lap: 'Круг',
        clock_min: 'мин',
        notes_empty: 'Нет заметок',
        notes_new: 'Новая заметка',
        notes_delete: 'Удалить',
        notes_saved: 'Сохранено',
        weather_feels: 'Ощущается',
        weather_wind: 'Ветер',
        weather_hum: 'Влажность',
        gallery_count: ' эл.',
        music_now: 'Сейчас играет',
        files_internal: 'Внутреннее хранилище',
        search_apps: 'Приложения',
        search_actions: 'Действия',
        act_reboot: 'Перезагрузка',
        act_dark: 'Сменить тему',
        act_lock: 'Заблокировать экран',
        act_wifi: 'Открыть Wi-Fi',
        confirm_reset: 'Сбросить настройки HyperGlass OS?',
        yes: 'Сбросить',
        no: 'Отмена',
        lock_hint: 'Свайп вверх для разблокировки',
        no_dns: 'Авто (DHCP)',
        connected: 'Подключено',
        disconnected: 'Нет подключения'
      },
      en: {
        s_welcome_title: 'HyperGlass OS',
        s_welcome_sub: 'Choose your language and visual theme',
        s_get_started: 'Get started',
        s_language: 'System language',
        s_next: 'Continue',
        s_back: 'Back',
        s_skip: 'Skip',
        s_net_title: 'Network & DNS',
        s_net_sub: 'Live Wi-Fi, mobile data, and DNS servers',
        s_open_wifi: 'Wi-Fi settings',
        s_open_dns: 'Private DNS',
        s_open_mobile: 'Mobile network',
        s_desk_title: 'Desktop & navigation',
        s_desk_sub: 'Icon grid, system bars, notifications, and lock screen',
        s_grid: 'App grid',
        s_icon_size: 'Icon size',
        s_hide_bars: 'Hide Android navigation bar',
        s_hide_bars_s: 'Immersive fullscreen mode',
        s_hide_pill: 'Hide gesture pill',
        s_hide_pill_s: 'Clean bottom edge on desktop',
        s_hide_notifs: 'Hide status bar notifications',
        s_hide_notifs_s: 'Minimal top status bar',
        s_lock_start: 'Lock screen on launch',
        s_lock_start_s: 'Require swipe unlock on startup',
        s_look_title: 'Theme & neon',
        s_look_sub: 'Deep sapphire glow in obsidian dark or pearl light',
        s_theme_dark: 'Deep dark',
        s_theme_light: 'Pearl light',
        s_accent: 'Neon accent',
        s_font_size: 'Text scale',
        s_access_title: 'Audio & accessibility',
        s_access_sub: 'Sound boost up to 500%, brightness, and comfort',
        s_boost: 'Audio boost',
        s_boost_warn: 'High boost levels may distort audio output',
        s_high_contrast: 'High contrast',
        s_feat_anim: 'Live animations & orbs',
        s_sys_access: 'Android Accessibility',
        s_sys_write: 'Allow system brightness',
        s_finish_title: 'Ready',
        s_finish_sub: 'HyperGlass OS 2.0 is tuned for your device',
        s_start: 'Enter desktop',
        s_tap_continue: 'Tap to continue',
        d_search_hint: 'Search apps and actions',
        d_no_results: 'No results',
        shade_notifs: 'Notifications',
        shade_clear: 'Clear',
        shade_no_notif: 'No notifications',
        shade_bright: 'Brightness',
        shade_vol: 'Volume',
        shade_boost: 'Boost',
        qs_wifi: 'Wi-Fi',
        qs_mobile: 'Data',
        qs_bt: 'Bluetooth',
        qs_torch: 'Torch',
        qs_plane: 'Airplane',
        qs_rotate: 'Rotate',
        qs_dark: 'Dark',
        qs_lock: 'Lock',
        pm_title: 'Power',
        pm_lock: 'Lock screen',
        pm_off: 'Power off',
        pm_reboot: 'Restart',
        pm_shot: 'Screenshot',
        pm_cancel: 'Cancel',
        wp_title: 'Wallpapers',
        w_on: 'On',
        w_off: 'Off',
        toast_shot: 'Screenshot saved',
        toast_vibe: 'Haptic test',
        toast_rate: 'Refresh rate updated',
        toast_wall: 'Wallpaper applied',
        toast_reset: 'Resetting…',
        toast_torch_on: 'Torch on',
        toast_torch_off: 'Torch off',
        toast_torch_na: 'Flash unavailable',
        toast_sound_test: 'Sound test',
        st_wifi: 'Wi-Fi',
        st_mobile: 'Mobile network',
        st_dns: 'DNS servers',
        st_bt: 'Bluetooth',
        st_battery: 'Battery',
        st_display: 'Display & theme',
        st_desktop: 'Desktop & navigation',
        st_sound: 'Sound & boost',
        st_access: 'Accessibility',
        st_system: 'System',
        st_about: 'About',
        st_brightness: 'Screen brightness',
        st_theme: 'Appearance',
        st_wallpaper: 'Wallpaper',
        st_refresh: 'Refresh rate',
        st_refresh_auto: 'Max (Auto)',
        st_media: 'Media',
        st_ring: 'Ring',
        st_alarm: 'Alarm',
        st_notif: 'Notifications',
        st_vibe_test: 'Test haptics',
        st_sound_test: 'Test volume',
        st_lang: 'System language',
        st_reboot: 'Restart',
        st_shutdown: 'Power off',
        st_reset: 'Reset settings',
        st_reset_s: 'Clear local shell preferences',
        st_device: 'Hardware',
        st_model: 'Model',
        st_manuf: 'Manufacturer',
        st_android: 'Android',
        st_screen: 'Display',
        st_gpu: 'Graphics',
        st_ram: 'Memory',
        st_hz: 'Hz',
        st_ip: 'IP address',
        st_speed: 'Link speed',
        st_freq: 'Frequency',
        st_signal: 'Signal',
        st_carrier: 'Carrier',
        st_pdns: 'Private DNS',
        st_temp: 'Temperature',
        st_volt: 'Voltage',
        st_health: 'Health',
        st_tech: 'Technology',
        st_charging: 'Charging',
        st_discharging: 'Discharging',
        app_settings: 'Settings',
        app_calc: 'Calculator',
        app_clock: 'Clock',
        app_calendar: 'Calendar',
        app_notes: 'Notes',
        app_weather: 'Weather',
        app_gallery: 'Gallery',
        app_music: 'Music',
        app_files: 'Files',
        app_monitor: 'Monitor',
        calc_title: 'Calculator',
        clock_tab_clock: 'Clock',
        clock_tab_stop: 'Stopwatch',
        clock_tab_timer: 'Timer',
        clock_start: 'Start',
        clock_stop: 'Stop',
        clock_reset: 'Reset',
        clock_lap: 'Lap',
        clock_min: 'min',
        notes_empty: 'No notes yet',
        notes_new: 'New note',
        notes_delete: 'Delete',
        notes_saved: 'Saved',
        weather_feels: 'Feels like',
        weather_wind: 'Wind',
        weather_hum: 'Humidity',
        gallery_count: ' items',
        music_now: 'Now playing',
        files_internal: 'Internal storage',
        search_apps: 'Apps',
        search_actions: 'Actions',
        act_reboot: 'Restart',
        act_dark: 'Switch theme',
        act_lock: 'Lock screen',
        act_wifi: 'Open Wi-Fi',
        confirm_reset: 'Reset HyperGlass OS preferences?',
        yes: 'Reset',
        no: 'Cancel',
        lock_hint: 'Swipe up to unlock',
        no_dns: 'Auto (DHCP)',
        connected: 'Connected',
        disconnected: 'Offline'
      }
    },
    t(k) {
      const d = this.dict[this.lang] || this.dict.ru;
      return (k in d) ? d[k] : (this.dict.ru[k] || k);
    },
    apply(root) {
      (root || document).querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = this.t(el.getAttribute('data-i18n'));
      });
    },
    set(lang) {
      this.lang = lang;
      Store.set('lang', lang);
      document.documentElement.lang = lang;
      this.apply();
    }
  };

  const Theme = {
    current: Store.get('theme', 'dark'),
    accent: Store.get('accent', '#2563EB'),
    accent2: Store.get('accent2', '#00B4FF'),
    fontScale: Store.get('fontScale', 1),
    apply() {
      const r = document.documentElement;
      r.setAttribute('data-theme', this.current);
      r.style.setProperty('--accent', this.accent);
      r.style.setProperty('--accent-2', this.accent2);
      r.style.setProperty('--font-scale', this.fontScale);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', this.current === 'dark' ? '#02050B' : '#F4F7FE');
    },
    set(t) {
      this.current = t;
      Store.set('theme', t);
      this.apply();
      document.dispatchEvent(new CustomEvent('hg-theme', { detail: t }));
    },
    setAccent(c, c2) {
      this.accent = c;
      if (c2) { this.accent2 = c2; Store.set('accent2', c2); }
      Store.set('accent', c);
      this.apply();
      document.dispatchEvent(new CustomEvent('hg-theme', { detail: this.current }));
    },
    setFontScale(v) {
      this.fontScale = v;
      Store.set('fontScale', v);
      this.apply();
    },
    toggle() {
      this.set(this.current === 'dark' ? 'light' : 'dark');
    }
  };

  const Phase = {
    current: null,
    _els: {},
    init() {
      ['logo', 'particles', 'orbs', 'setup', 'desktop'].forEach(id => {
        this._els[id] = document.getElementById('phase-' + id);
      });
      try {
        const ins = Bridge.insets();
        document.documentElement.style.setProperty('--inset-top', (ins.top || 0) + 'px');
        document.documentElement.style.setProperty('--inset-bottom', (ins.bottom || 0) + 'px');
      } catch (e) {}
    },
    go(name) {
      Object.keys(this._els).forEach(k => {
        const el = this._els[k];
        if (!el) return;
        el.classList.toggle('active', k === name);
      });
      this.current = name;
      document.body.setAttribute('data-phase', name);
    }
  };

  const RU_WEEK = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const RU_MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const RU_MON = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const EN_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const EN_MON_G = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function fmtTime(d, use24) {
    d = d || new Date();
    if (use24 === undefined) use24 = Store.get('use24', true);
    let h = d.getHours();
    const m = d.getMinutes();
    if (use24) return h + ':' + (m < 10 ? '0' + m : m);
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return h + ':' + (m < 10 ? '0' + m : m) + ' ' + ap;
  }

  function fmtDate(d, style) {
    d = d || new Date();
    const ru = I18N.lang !== 'en';
    if (style === 'widget') {
      return ru ? RU_WEEK[d.getDay()] + ', ' + d.getDate() + ' ' + RU_MON_G[d.getMonth()]
                : EN_WEEK[d.getDay()] + ', ' + EN_MON_G[d.getMonth()] + ' ' + d.getDate();
    }
    if (style === 'short') {
      return ru ? d.getDate() + ' ' + RU_MON_G[d.getMonth()] : EN_MON_G[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
    }
    if (style === 'month') return ru ? RU_MON[d.getMonth()] : EN_MON_G[d.getMonth()];
    return fmtTime(d);
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'hg-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  window.HyperGlassSystem = {
    setInsets(top, bottom) {
      document.documentElement.style.setProperty('--inset-top', (top || 0) + 'px');
      document.documentElement.style.setProperty('--inset-bottom', (bottom || 0) + 'px');
    },
    onBattery(data) {
      try {
        Object.assign(Device, data || {});
        document.dispatchEvent(new CustomEvent('hg-battery', { detail: Device }));
      } catch (e) {}
    },
    onNetwork(data) {
      try {
        Object.assign(Net, data || {});
        document.dispatchEvent(new CustomEvent('hg-network', { detail: Net }));
      } catch (e) {}
    },
    onVolume(data) {
      try {
        Object.assign(Vol, data || {});
        AudioEngine.setBoost(Vol.boost || 100);
        document.dispatchEvent(new CustomEvent('hg-volume', { detail: Vol }));
      } catch (e) {}
    },
    onBack() {
      try {
        if (window.LockScreen && LockScreen.isLocked()) return;
        if (window.PowerMenu && PowerMenu.closeIfOpen()) return;
        if (window.Shade && Shade.isOpen() && Shade.close()) return;
        if (window.SearchOverlay && SearchOverlay.closeIfOpen()) return;
        if (window.AppWindow && AppWindow.back()) return;
        if (Phase.current === 'setup' && window.Setup) { Setup.back(); return; }
      } catch (e) {}
    }
  };

  function gpuInfo() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return 'Skia / OpenGL ES';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return String(r || 'OpenGL ES').slice(0, 80);
    } catch (e) { return 'OpenGL ES'; }
  }

  function ripple(e) {
    const target = e.target.closest('button, .tappable, .app-icon, .dock-app, .qs-tile, .theme-card, .lang-card');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = 'hg-ripple';
    const size = Math.max(rect.width, rect.height) * 1.4;
    el.style.width = el.style.height = size + 'px';
    const cx = (e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX) || (rect.left + rect.width / 2)) - rect.left;
    const cy = (e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY) || (rect.top + rect.height / 2)) - rect.top;
    el.style.left = (cx - size / 2) + 'px';
    el.style.top = (cy - size / 2) + 'px';
    const pos = getComputedStyle(target).position;
    if (pos === 'static') target.style.position = 'relative';
    target.appendChild(el);
    setTimeout(() => el.remove(), 520);
  }

  return { Store, Bridge, Device, Net, Vol, Prefs, AudioEngine, Perf, I18N, Theme, Phase, toast, fmtTime, fmtDate, esc, gpuInfo, RU_MON, RU_WEEK, ripple };
})();

document.addEventListener('DOMContentLoaded', function () {
  HG.Theme.apply();
  HG.I18N.apply();
  document.documentElement.lang = HG.I18N.lang;
  HG.Phase.init();
  HG.Prefs.apply();
  HG.Perf.init();
  HG.Bridge.keepScreenOn(true);
  if (HG.Vol.boost && HG.Vol.boost > 100) {
    HG.Bridge.setVolumeBoost(HG.Vol.boost);
  }
  document.addEventListener('pointerdown', HG.ripple, { passive: true });
});
