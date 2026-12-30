'use strict';

window.ICONS = {
  settings: '<svg viewBox="0 0 64 64"><defs><linearGradient id="sg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2EEFF"/><stop offset="1" stop-color="#64748B"/></linearGradient></defs><circle cx="32" cy="32" r="21" fill="none" stroke="url(#sg1)" stroke-width="7" stroke-dasharray="9 6"/><circle cx="32" cy="32" r="14" fill="rgba(15,23,42,.38)" stroke="#fff" stroke-width="2.5"/><circle cx="32" cy="32" r="6.5" fill="#fff"/></svg>',
  calc: '<svg viewBox="0 0 64 64"><rect x="11" y="9" width="42" height="17" rx="5" fill="rgba(255,255,255,.92)"/><rect x="33" y="13" width="14" height="9" rx="2" fill="#059669" opacity=".3"/><rect x="11" y="31" width="12" height="10" rx="3" fill="rgba(255,255,255,.88)"/><rect x="26" y="31" width="12" height="10" rx="3" fill="rgba(255,255,255,.88)"/><rect x="41" y="31" width="12" height="10" rx="3" fill="#FDE68A"/><rect x="11" y="45" width="12" height="10" rx="3" fill="rgba(255,255,255,.88)"/><rect x="26" y="45" width="12" height="10" rx="3" fill="rgba(255,255,255,.88)"/><rect x="41" y="45" width="12" height="10" rx="3" fill="#0EA5E9"/></svg>',
  clock: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="23" fill="#FFFFFF"/><circle cx="32" cy="32" r="21" fill="none" stroke="#DBEAFE" stroke-width="2"/><g stroke="#334155" stroke-width="2" stroke-linecap="round"><line x1="32" y1="14" x2="32" y2="17"/><line x1="32" y1="47" x2="32" y2="50"/><line x1="14" y1="32" x2="17" y2="32"/><line x1="47" y1="32" x2="50" y2="32"/></g><line class="ic-clk-h" x1="32" y1="32" x2="32" y2="21" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round"/><line class="ic-clk-m" x1="32" y1="32" x2="43" y2="25" stroke="#1E40AF" stroke-width="2.6" stroke-linecap="round"/><line class="ic-clk-s" x1="32" y1="35" x2="32" y2="15" stroke="#EF4444" stroke-width="1.4" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#0F172A"/><circle cx="32" cy="32" r="1.4" fill="#EF4444"/></svg>',
  calendar: '<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="10" fill="#FFFFFF"/><path d="M10 20a10 10 0 0 1 10-10h24a10 10 0 0 1 10 10v5H10z" fill="#EF4444"/><rect x="20" y="7" width="4" height="8" rx="2" fill="#E2E8F0"/><rect x="40" y="7" width="4" height="8" rx="2" fill="#E2E8F0"/></svg>',
  notes: '<svg viewBox="0 0 64 64"><rect x="11" y="9" width="42" height="46" rx="8" fill="#FFFBEB"/><path d="M11 17a8 8 0 0 1 8-8h26a8 8 0 0 1 8 8v5H11z" fill="#F59E0B"/><g stroke="#D97706" stroke-width="2.6" stroke-linecap="round" opacity=".6"><line x1="18" y1="30" x2="46" y2="30"/><line x1="18" y1="38" x2="46" y2="38"/><line x1="18" y1="46" x2="36" y2="46"/></g></svg>',
  weather: '<svg viewBox="0 0 64 64"><defs><radialGradient id="sunG" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#FEF08A"/><stop offset="1" stop-color="#F59E0B"/></radialGradient><linearGradient id="cldG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DBEAFE"/></linearGradient></defs><circle cx="26" cy="23" r="12" fill="url(#sunG)"/><path d="M18 46h27a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 21 28a9.2 9.2 0 0 0-3 18z" fill="url(#cldG)"/></svg>',
  gallery: '<svg viewBox="0 0 64 64"><defs><linearGradient id="galSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38BDF8"/><stop offset="1" stop-color="#1E3A8A"/></linearGradient></defs><rect x="9" y="10" width="46" height="44" rx="10" fill="url(#galSky)"/><circle cx="23" cy="24" r="6" fill="#FDE047"/><path d="M9 46l13-14 10 11 9-10 14 16v5H9z" fill="#60A5FA" opacity=".88"/><path d="M9 50l16-12 12 10 18-10v16H9z" fill="#1D4ED8"/></svg>',
  music: '<svg viewBox="0 0 64 64"><defs><linearGradient id="muG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#BAE6FD"/></linearGradient></defs><path d="M25 41V18l24-6v24" fill="none" stroke="url(#muG)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="20" cy="43" rx="7.5" ry="6" fill="url(#muG)"/><ellipse cx="44" cy="37" rx="7.5" ry="6" fill="url(#muG)"/></svg>',
  files: '<svg viewBox="0 0 64 64"><path d="M9 20a6 6 0 0 1 6-6h12l5 6h17a6 6 0 0 1 6 6v4H9z" fill="#38BDF8"/><rect x="9" y="23" width="46" height="28" rx="7" fill="#FFFFFF" opacity=".95"/><rect x="15" y="29" width="34" height="5" rx="2.5" fill="#93C5FD"/></svg>',
  monitor: '<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="40" rx="10" fill="rgba(2,6,23,.5)" stroke="#7DD3FC" stroke-width="2.5"/><polyline points="15,36 23,36 28,22 35,44 41,30 49,30" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.2" r="1.4" fill="currentColor" stroke="none"/></svg>',
  mobile: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="14" width="3.2" height="6" rx="1"/><rect x="8.2" y="10.5" width="3.2" height="9.5" rx="1"/><rect x="13.4" y="7" width="3.2" height="13" rx="1"/><rect x="18.6" y="3.5" width="3.2" height="16.5" rx="1"/></svg>',
  bt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/></svg>',
  torch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h6v3l-2 3v12a1 1 0 0 1-2 0V8L9 5z"/><path d="M9.5 12h5"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',
  rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v5.5h-5.5"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3v9"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  chevU: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z" fill="#fff"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 4h3.4v16H7zM13.6 4H17v16h-3.4z" fill="#fff"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5v14L8 12z" fill="#fff"/><rect x="5" y="5" width="2" height="14" fill="#fff"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5v14l10-7z" fill="#fff"/><rect x="17" y="5" width="2" height="14" fill="#fff"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
  sunMax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5"/></svg>',
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  boost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  dns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>',
  batt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M21 10v4"/><path d="M11 9.5 8.5 12h3l-1.5 2.5" stroke-width="1.8"/></svg>',
  access: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5.5" r="2"/><path d="M5 9.5h14M12 9.5v5M9.5 20.5 12 14.5l2.5 6"/></svg>',
  layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>'
};

window.WALLPAPERS = [
  { id: 'obsidian', name: 'Sapphire', theme: 'dark', css: 'url(img/wall_dark.jpg) center/cover no-repeat', thumb: 'background:url(img/wall_dark.jpg) center/cover no-repeat' },
  { id: 'porcelain', name: 'Pearl', theme: 'light', css: 'url(img/wall_light.jpg) center/cover no-repeat', thumb: 'background:url(img/wall_light.jpg) center/cover no-repeat' },
  { id: 'cobalt', name: 'Cobalt', theme: 'dark', css: 'radial-gradient(120% 90% at 15% 15%,#00B4FF 0%,transparent 52%),radial-gradient(110% 100% at 88% 82%,#1E3A8A 0%,transparent 56%),linear-gradient(160deg,#02050B,#0A1C46)', thumb: 'background:radial-gradient(circle at 20% 20%,#00B4FF,transparent 55%),linear-gradient(160deg,#02050B,#1D4ED8)' },
  { id: 'frost', name: 'Frost', theme: 'light', css: 'radial-gradient(110% 85% at 80% 12%,#93C5FD 0%,transparent 52%),radial-gradient(95% 95% at 15% 88%,#38BDF8 0%,transparent 56%),linear-gradient(165deg,#FFFFFF,#EAF2FF)', thumb: 'background:radial-gradient(circle at 80% 20%,#60A5FA,transparent 55%),linear-gradient(165deg,#FFFFFF,#DCEAFF)' },
  { id: 'abyss', name: 'Abyss', theme: 'dark', css: 'radial-gradient(90% 70% at 50% 45%,#1D4ED8 0%,transparent 58%),linear-gradient(180deg,#010308,#06112B)', thumb: 'background:radial-gradient(circle at 50% 45%,#1D4ED8,#010308)' },
  { id: 'ice', name: 'Ice', theme: 'light', css: 'linear-gradient(165deg,#F8FBFF 0%,#DBEAFE 50%,#BFDBFE 100%)', thumb: 'background:linear-gradient(165deg,#FFFFFF,#93C5FD)' }
];

window.APPS = [
  { id: 'settings', icon: 'settings', bg: 'linear-gradient(145deg,#3B82F6,#1E3A8A)' },
  { id: 'monitor', icon: 'monitor', bg: 'linear-gradient(145deg,#0EA5E9,#0F172A)' },
  { id: 'calc', icon: 'calc', bg: 'linear-gradient(145deg,#10B981,#065F46)' },
  { id: 'clock', icon: 'clock', bg: 'linear-gradient(145deg,#1E40AF,#0F172A)' },
  { id: 'calendar', icon: 'calendar', bg: 'linear-gradient(145deg,#F8FAFC,#CBD5E1)' },
  { id: 'notes', icon: 'notes', bg: 'linear-gradient(145deg,#FBBF24,#B45309)' },
  { id: 'weather', icon: 'weather', bg: 'linear-gradient(145deg,#38BDF8,#1D4ED8)' },
  { id: 'gallery', icon: 'gallery', bg: 'linear-gradient(145deg,#2563EB,#312E81)' },
  { id: 'music', icon: 'music', bg: 'linear-gradient(145deg,#0284C7,#1E1B4B)' },
  { id: 'files', icon: 'files', bg: 'linear-gradient(145deg,#0EA5E9,#0369A1)' }
];

window.DOCK_APPS = ['weather', 'monitor', 'music', 'settings'];

window.renderAppIcon = function (app) {
  if (app.id === 'calendar') {
    const d = new Date();
    const mon = HG.I18N.lang === 'en'
      ? ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()]
      : ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'][d.getMonth()];
    return '<span class="ai-img" style="background:' + app.bg + '"><span class="ai-cal-badge"><span>' + mon + '</span><b>' + d.getDate() + '</b></span></span>';
  }
  return '<span class="ai-img" style="background:' + app.bg + '">' + ICONS[app.icon] + '</span>';
};
