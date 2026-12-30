'use strict';
/* ============================================================
   HyperGlass OS — core.js
   Ядро: хранилище, мост к Kotlin, фазы, i18n, тема, FPS-метрика.
   ============================================================ */
window.HG = (function () {

  /* ---------- Хранилище ---------- */
  const Store = {
    get(k, d) { try { const v = localStorage.getItem('hg_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('hg_' + k, JSON.stringify(v)); } catch (e) {} },
    clear() { try { Object.keys(localStorage).forEach(k => { if (k.indexOf('hg_') === 0) localStorage.removeItem(k); }); } catch (e) {} }
  };

  /* ---------- Мост к Kotlin (window.HyperGlass) с фолбэком для браузера ---------- */
  const native = window.HyperGlass || null;
  const call = (name, ...args) => { try { return native && typeof native[name] === 'function' ? native[name].apply(native, args) : undefined; } catch (e) { return undefined; } };

  const Bridge = {
    available: !!native,
    deviceInfo() { const s = call('getDeviceInfo'); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } },
    vibrate(ms) { call('vibrate', ms === undefined ? 12 : ms | 0); },
    setBrightness(p) { call('setBrightness', p | 0); },
    getBrightness() { const v = call('getBrightness'); return typeof v === 'number' ? v : 70; },
    insets() { const s = call('getInsets'); try { return JSON.parse(s) || { top: 0, bottom: 0 }; } catch (e) { return { top: 0, bottom: 0 }; } },
    refreshRates() { const s = call('getSupportedRefreshRates'); try { return JSON.parse(s) || []; } catch (e) { return []; } },
    setRefreshRate(hz) { call('setPreferredRefreshRate', +hz); },
    displayRefresh() { const v = call('getRefreshRate'); return typeof v === 'number' ? v : 0; },
    exit() { call('exitApp'); },
    keepScreenOn(on) { call('keepScreenOn', !!on); }
  };

  const Device = Bridge.deviceInfo() || {
    model: 'HyperGlass Dev', manufacturer: 'SyntaxHyperSoft', brand: 'SyntaxHyperSoft',
    androidVersion: '—', sdkInt: 0, screenW: 0, screenH: 0, density: 2,
    refreshRate: 60, rates: [60, 90, 120], batteryLevel: 76, charging: false,
    heapMaxMb: 256, poweredBy: 'SyntaxHyperSoft'
  };

  /* ---------- Производительность ---------- */
  const Perf = {
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    lowPerf: false,
    reducedMotion: false,
    _deltas: [], _last: 0, fps: 0,
    init() {
      try { this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      const loop = (t) => {
        if (this._last) { const d = t - this._last; if (d > 1 && d < 400) { this._deltas.push(d); if (this._deltas.length > 40) this._deltas.shift(); } }
        this._last = t;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      // адаптация: при низком FPS включаем облегчённый режим
      setTimeout(() => {
        setInterval(() => {
          const f = this.measure();
          if (f > 0 && f < 42 && !this.lowPerf) { this.lowPerf = true; document.body.classList.add('lowperf'); }
        }, 2500);
      }, 6000);
    },
    measure() {
      if (this._deltas.length < 12) return 0;
      const s = this._deltas.slice().sort((a, b) => a - b);
      return Math.round(1000 / s[(s.length / 2) | 0]);
    }
  };

  /* ---------- Интернационализация ---------- */
  const I18N = {
    lang: Store.get('lang', 'ru'),
    dict: {
      ru: {
        s_welcome_title: 'Добро пожаловать',
        s_welcome_sub: 'Настройте HyperGlass OS за несколько шагов',
        s_get_started: 'Начать настройку',
        s_language: 'Язык',
        s_next: 'Далее',
        s_back: 'Назад',
        s_skip: 'Пропустить',
        s_wifi_title: 'Подключение к сети',
        s_wifi_sub: 'Выберите сеть Wi-Fi для загрузки обновлений',
        s_wifi_password: 'Пароль',
        s_connect: 'Подключиться',
        s_connected: 'Подключено',
        s_connecting: 'Подключение…',
        s_time_title: 'Дата и время',
        s_time_sub: 'Часовой пояс и формат часов',
        s_24h: '24-часовой формат',
        s_timezone: 'Часовой пояс',
        s_look_title: 'Внешний вид',
        s_look_sub: 'Тема, акцент и размер шрифта',
        s_theme_dark: 'Тёмная',
        s_theme_light: 'Светлая',
        s_accent: 'Цвет акцента',
        s_font_size: 'Размер шрифта',
        s_features_title: 'Дополнительно',
        s_features_sub: 'Системные функции',
        s_feat_loc: 'Геолокация для погоды',
        s_feat_loc_s: 'Автоматический город в приложении «Погода»',
        s_feat_diag: 'Отправлять диагностику',
        s_feat_diag_s: 'Анонимные отчёты о работе системы',
        s_feat_anim: 'Расширенные анимации',
        s_feat_anim_s: 'Плавные эффекты частиц и стекла',
        s_finish_title: 'Всё готово!',
        s_finish_sub: 'HyperGlass OS настроена и готова к работе',
        s_start: 'Начать работу',
        s_tap_continue: 'Коснитесь, чтобы продолжить',
        d_search_hint: 'Поиск приложений и настроек',
        d_no_results: 'Ничего не найдено',
        shade_notifs: 'Уведомления',
        shade_clear: 'Очистить',
        shade_no_notif: 'Нет уведомлений',
        shade_bright: 'Яркость',
        shade_vol: 'Громкость',
        qs_wifi: 'Wi-Fi', qs_bt: 'Bluetooth', qs_torch: 'Фонарик', qs_plane: 'Авиарежим',
        qs_rotate: 'Автоповорот', qs_dark: 'Тёмная тема', qs_save: 'Экономия', qs_hot: 'Точка доступа',
        pm_title: 'Питание',
        pm_off: 'Выключить',
        pm_reboot: 'Перезагрузка',
        pm_shot: 'Скриншот',
        pm_cancel: 'Отмена',
        wp_title: 'Обои',
        w_on: 'Включено', w_off: 'Выключено',
        toast_shot: 'Скриншот сохранён',
        toast_vibe: 'Проверка вибрации',
        toast_rate: 'Частота обновления применена',
        toast_wall: 'Обои изменены',
        toast_reset: 'Сброс выполнен, перезапуск…',
        toast_torch_on: 'Фонарик включён',
        toast_torch_off: 'Фонарик выключен',
        st_wifi: 'Wi-Fi', st_bt: 'Bluetooth', st_display: 'Экран', st_sound: 'Звук',
        st_system: 'Система', st_about: 'О системе',
        st_brightness: 'Яркость', st_theme: 'Тема', st_wallpaper: 'Обои',
        st_refresh: 'Частота обновления', st_refresh_auto: 'Авто (максимум)',
        st_media: 'Мультимедиа', st_ring: 'Рингтон',
        st_vibe_test: 'Проверить вибрацию',
        st_lang: 'Язык системы',
        st_reboot: 'Перезагрузить',
        st_shutdown: 'Выключить',
        st_reset: 'Сброс до заводских',
        st_reset_s: 'Удалит все настройки этой демонстрации',
        st_device: 'Устройство', st_model: 'Модель', st_manuf: 'Производитель',
        st_android: 'Версия Android', st_screen: 'Экран', st_gpu: 'Графика (GPU)',
        st_ram: 'Память', st_ver: 'Версия ОС', st_hz: 'Гц',
        app_settings: 'Настройки', app_calc: 'Калькулятор', app_clock: 'Часы',
        app_calendar: 'Календарь', app_notes: 'Заметки', app_weather: 'Погода',
        app_gallery: 'Галерея', app_music: 'Музыка', app_files: 'Файлы',
        calc_title: 'Калькулятор', clock_tab_clock: 'Часы', clock_tab_stop: 'Секундомер',
        clock_tab_timer: 'Таймер', clock_start: 'Старт', clock_stop: 'Стоп',
        clock_reset: 'Сброс', clock_lap: 'Круг', clock_min: 'мин',
        notes_empty: 'Нет заметок. Создайте первую!',
        notes_new: 'Новая заметка', notes_delete: 'Удалить', notes_saved: 'Сохранено',
        weather_feels: 'Ощущается как', weather_wind: 'Ветер', weather_hum: 'Влажность',
        gallery_count: ' материалов',
        music_now: 'Сейчас играет',
        files_internal: 'Внутренняя память',
        search_apps: 'Приложения', search_actions: 'Действия',
        act_reboot: 'Перезагрузка системы', act_dark: 'Переключить тему',
        confirm_reset: 'Сбросить все настройки HyperGlass OS?',
        yes: 'Да', no: 'Отмена'
      },
      en: {
        s_welcome_title: 'Welcome',
        s_welcome_sub: 'Set up HyperGlass OS in a few steps',
        s_get_started: 'Get started',
        s_language: 'Language',
        s_next: 'Next',
        s_back: 'Back',
        s_skip: 'Skip',
        s_wifi_title: 'Connect to network',
        s_wifi_sub: 'Choose a Wi-Fi network for updates',
        s_wifi_password: 'Password',
        s_connect: 'Connect',
        s_connected: 'Connected',
        s_connecting: 'Connecting…',
        s_time_title: 'Date & time',
        s_time_sub: 'Time zone and clock format',
        s_24h: '24-hour format',
        s_timezone: 'Time zone',
        s_look_title: 'Appearance',
        s_look_sub: 'Theme, accent and font size',
        s_theme_dark: 'Dark',
        s_theme_light: 'Light',
        s_accent: 'Accent color',
        s_font_size: 'Font size',
        s_features_title: 'Extra features',
        s_features_sub: 'System functions',
        s_feat_loc: 'Location for weather',
        s_feat_loc_s: 'Automatic city in the Weather app',
        s_feat_diag: 'Send diagnostics',
        s_feat_diag_s: 'Anonymous system reports',
        s_feat_anim: 'Rich animations',
        s_feat_anim_s: 'Smooth particle and glass effects',
        s_finish_title: 'All set!',
        s_finish_sub: 'HyperGlass OS is ready to go',
        s_start: 'Start',
        s_tap_continue: 'Tap to continue',
        d_search_hint: 'Search apps and settings',
        d_no_results: 'No results',
        shade_notifs: 'Notifications',
        shade_clear: 'Clear',
        shade_no_notif: 'No notifications',
        shade_bright: 'Brightness',
        shade_vol: 'Volume',
        qs_wifi: 'Wi-Fi', qs_bt: 'Bluetooth', qs_torch: 'Torch', qs_plane: 'Airplane',
        qs_rotate: 'Auto-rotate', qs_dark: 'Dark theme', qs_save: 'Saver', qs_hot: 'Hotspot',
        pm_title: 'Power',
        pm_off: 'Power off',
        pm_reboot: 'Restart',
        pm_shot: 'Screenshot',
        pm_cancel: 'Cancel',
        wp_title: 'Wallpapers',
        w_on: 'On', w_off: 'Off',
        toast_shot: 'Screenshot saved',
        toast_vibe: 'Vibration test',
        toast_rate: 'Refresh rate applied',
        toast_wall: 'Wallpaper changed',
        toast_reset: 'Reset done, restarting…',
        toast_torch_on: 'Torch on',
        toast_torch_off: 'Torch off',
        st_wifi: 'Wi-Fi', st_bt: 'Bluetooth', st_display: 'Display', st_sound: 'Sound',
        st_system: 'System', st_about: 'About device',
        st_brightness: 'Brightness', st_theme: 'Theme', st_wallpaper: 'Wallpaper',
        st_refresh: 'Refresh rate', st_refresh_auto: 'Auto (max)',
        st_media: 'Media', st_ring: 'Ringtone',
        st_vibe_test: 'Test vibration',
        st_lang: 'System language',
        st_reboot: 'Restart',
        st_shutdown: 'Power off',
        st_reset: 'Factory reset',
        st_reset_s: 'Removes all settings of this demo',
        st_device: 'Device', st_model: 'Model', st_manuf: 'Manufacturer',
        st_android: 'Android version', st_screen: 'Screen', st_gpu: 'Graphics (GPU)',
        st_ram: 'Memory', st_ver: 'OS version', st_hz: 'Hz',
        app_settings: 'Settings', app_calc: 'Calculator', app_clock: 'Clock',
        app_calendar: 'Calendar', app_notes: 'Notes', app_weather: 'Weather',
        app_gallery: 'Gallery', app_music: 'Music', app_files: 'Files',
        calc_title: 'Calculator', clock_tab_clock: 'Clock', clock_tab_stop: 'Stopwatch',
        clock_tab_timer: 'Timer', clock_start: 'Start', clock_stop: 'Stop',
        clock_reset: 'Reset', clock_lap: 'Lap', clock_min: 'min',
        notes_empty: 'No notes yet. Create the first one!',
        notes_new: 'New note', notes_delete: 'Delete', notes_saved: 'Saved',
        weather_feels: 'Feels like', weather_wind: 'Wind', weather_hum: 'Humidity',
        gallery_count: ' items',
        music_now: 'Now playing',
        files_internal: 'Internal storage',
        search_apps: 'Apps', search_actions: 'Actions',
        act_reboot: 'Restart system', act_dark: 'Toggle theme',
        confirm_reset: 'Reset all HyperGlass OS settings?',
        yes: 'Yes', no: 'Cancel'
      }
    },
    t(k) { const d = this.dict[this.lang] || this.dict.ru; return (k in d) ? d[k] : (this.dict.ru[k] || k); },
    apply(root) { (root || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = this.t(el.getAttribute('data-i18n')); }); },
    set(lang) { this.lang = lang; Store.set('lang', lang); document.documentElement.lang = lang; this.apply(); }
  };

  /* ---------- Тема ---------- */
  const Theme = {
    current: Store.get('theme', 'dark'),
    accent: Store.get('accent', '#3B82F6'),
    fontScale: Store.get('fontScale', 1),
    apply() {
      const r = document.documentElement;
      r.setAttribute('data-theme', this.current);
      r.style.setProperty('--accent', this.accent);
      r.style.setProperty('--font-scale', this.fontScale);
    },
    set(t) { this.current = t; Store.set('theme', t); this.apply(); document.dispatchEvent(new CustomEvent('hg-theme')); },
    setAccent(c) { this.accent = c; Store.set('accent', c); this.apply(); },
    setFontScale(v) { this.fontScale = v; Store.set('fontScale', v); this.apply(); },
    toggle() { this.set(this.current === 'dark' ? 'light' : 'dark'); }
  };

  /* ---------- Фазы ---------- */
  const Phase = {
    current: null, _els: {},
    init() {
      ['logo', 'particles', 'orbs', 'setup', 'desktop'].forEach(id => { this._els[id] = document.getElementById('phase-' + id); });
      // insets из Kotlin
      try {
        const ins = Bridge.insets();
        document.documentElement.style.setProperty('--inset-top', (ins.top || 0) + 'px');
        document.documentElement.style.setProperty('--inset-bottom', (ins.bottom || 0) + 'px');
      } catch (e) {}
    },
    go(name, keep) {
      Object.keys(this._els).forEach(k => {
        const el = this._els[k]; if (!el) return;
        const on = !!(k === name) || !!(keep && keep.indexOf(k) >= 0);
        el.classList.toggle('active', on);
      });
      this.current = name;
      document.body.setAttribute('data-phase', name);
    }
  };

  /* ---------- Утилиты ---------- */
  const RU_WEEK = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const RU_MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const RU_MON = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const EN_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const EN_MON_G = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const EN_MON = EN_MON_G;

  function fmtTime(d, use24) {
    d = d || new Date();
    if (use24 === undefined) use24 = Store.get('use24', true);
    let h = d.getHours(), m = d.getMinutes();
    if (use24) return h + ':' + (m < 10 ? '0' + m : m);
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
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
    if (style === 'month') { return ru ? RU_MON[d.getMonth()] : EN_MON[d.getMonth()]; }
    return fmtTime(d);
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- Toast ---------- */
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
  }

  /* ---------- Кнопка "Назад" от Kotlin ---------- */
  window.HyperGlassSystem = {
    setInsets(top, bottom) {
      document.documentElement.style.setProperty('--inset-top', (top || 0) + 'px');
      document.documentElement.style.setProperty('--inset-bottom', (bottom || 0) + 'px');
    },
    onBack() {
      try {
        if (window.PowerMenu && PowerMenu.closeIfOpen()) return;
        if (window.Shade && Shade.isOpen() && Shade.close()) return;
        if (window.SearchOverlay && SearchOverlay.closeIfOpen()) return;
        if (window.AppWindow && AppWindow.close()) return;
        if (Phase.current === 'setup' && window.Setup) { Setup.back(); return; }
        // на рабочем столе "назад" ничего не делает — как настоящий лаунчер
      } catch (e) {}
    }
  };

  /* ---------- GPU ---------- */
  function gpuInfo() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return '—';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return String(r || '—').slice(0, 90);
    } catch (e) { return '—'; }
  }

  return { Store, Bridge, Device, Perf, I18N, Theme, Phase, toast, fmtTime, fmtDate, esc, gpuInfo, RU_MON, RU_WEEK };
})();

/* ---------- Инициализация ядра ---------- */
document.addEventListener('DOMContentLoaded', function () {
  HG.Theme.apply();
  HG.I18N.apply();
  document.documentElement.lang = HG.I18N.lang;
  HG.Phase.init();
  HG.Perf.init();
  HG.Bridge.keepScreenOn(true);
});
