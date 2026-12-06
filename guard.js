/* =========================================================================
   guard.js — 118 capas de protección
   Uso: <script src="./guard.js"></script> al final del <body>
   Opcional: window.GUARD_CFG = { mirrors:[...], idleMinutes:4, ... }
   ========================================================================= */
(function () {
'use strict';

/* ================= 001-010: CONFIGURACIÓN ================= */
const V = '1.0.0';
const CFG = Object.assign({
  /* 002 */ decoyTitle: 'Classes',
  /* 003 */ decoyTitleIdle: 'Classes – Documentos de Google',
  /* 004 */ decoyFavicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='3' fill='%234285f4'/%3E%3C/svg%3E",
  /* 005 */ classroomUrl: 'https://classroom.google.com/',
  /* 006 */ panicKey: 'x',
  /* 007 */ idleMinutes: 4,
  /* 008 */ idlePanic: true,
  /* 009 */ backTrap: true,
  /* 010 */ wakeLock: true,
  /* 011 */ selfHeal: true,
  /* 012 */ probe: true,
  /* 013 */ probeTimeout: 2600,
  /* 014 */ rotate: true,
  /* 015 */ rotateTimeout: 4200,
  /* 016 */ maxRotations: 10,
  /* 017 */ referrerStrip: true,
  /* 018 */ csp: true,
  /* 019 */ keyboardLock: false,
  /* 020 */ cloakOnStart: true,
  /* 021 */ mirrors: []
}, window.GUARD_CFG || {});

/* ================= 022-026: ESTADO INTERNO ================= */
let locked = false;          /* 022 */
let panicked = false;        /* 023 */
let idleTimer = null;        /* 024 */
let rotIdx = 0;              /* 025 */
const LOG = [];              /* 026 */

const $ = s => document.querySelector(s);
function log(m) {
  LOG.push({ t: Date.now(), m });
  if (LOG.length > 200) LOG.shift();
  const h = $('#hud');
  if (h) h.textContent = m;
  return m;
}
function ls(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function ss(k, d) { try { const v = sessionStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function sss(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

/* ================= 027-034: CAMUFLAJE ================= */
function setFav(url) {
  /* 028 */ let l = document.getElementById('fav');
  if (!l) { l = document.createElement('link'); l.id = 'fav'; l.rel = 'icon'; document.head.appendChild(l); }
  l.href = url;
}
function cloak() {
  /* 029 */ document.title = CFG.decoyTitle;
  /* 030 */ setFav(CFG.decoyFavicon);
  /* 031 */ lss('g_cloak', '1');
}
function decloak() {
  /* 032 */ document.title = 'Roblox';
  /* 033 */ setFav("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' fill='%23e2231a'/%3E%3C/svg%3E");
  /* 034 */ lss('g_cloak', '0');
}
function isCloaked() { return ls('g_cloak', '0') === '1'; }

/* 035-037: el título cambia al perder el foco */
addEventListener('blur', () => { if (isCloaked() && !panicked) document.title = CFG.decoyTitleIdle; });
addEventListener('focus', () => { if (isCloaked() && !panicked) document.title = CFG.decoyTitle; });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && isCloaked()) document.title = CFG.decoyTitleIdle;
  if (document.visibilityState === 'visible') {
    if (isCloaked() && !panicked) document.title = CFG.decoyTitle;
    /* 038 */ if (CFG.wakeLock) acquireWake();
  }
});

/* ================= 039-048: PÁNICO ================= */
function buildDecoy() {
  if (document.getElementById('g_panic')) return;
  const d = document.createElement('div');
  d.id = 'g_panic';
  d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;color:#202124;font:14px/1.6 Arial,Helvetica,sans-serif;display:none;flex-direction:column;overflow:auto';
  d.innerHTML =
    '<div style="background:#f1f3f4;border-bottom:1px solid #dadce0;padding:10px 16px;display:flex;gap:14px;align-items:center">' +
    '<b style="font-weight:400;font-size:15px;color:#3c4043">Sin título</b>' +
    '<span style="font-size:11px;color:#5f6368">Archivo &nbsp; Editar &nbsp; Ver &nbsp; Insertar &nbsp; Formato</span></div>' +
    '<div style="padding:26px 18px;max-width:760px">' +
    '<h2 style="font-size:17px;font-weight:400;margin:0 0 14px">Apuntes de clase</h2>' +
    '<p style="margin:0 0 11px">La célula es la unidad estructural y funcional de los seres vivos. En 1665 Robert Hooke describió por primera vez células en el corcho.</p>' +
    '<p style="margin:0 0 11px">La membrana plasmática regula el intercambio de sustancias. El núcleo contiene el material genético.</p>' +
    '<p style="margin:0 0 11px">Mitocondrias: respiración celular y síntesis de ATP. Ribosomas: síntesis de proteínas.</p>' +
    '<p style="margin:0 0 11px">Fotosíntesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, con luz y clorofila.</p>' +
    '<p style="margin:0 0 11px">Para el examen: repasar diferencias entre célula procariota y eucariota.</p></div>' +
    '<div style="position:fixed;right:12px;bottom:10px;font-size:11px;color:#80868b">Esc para volver</div>';
  document.body.appendChild(d);
}
function panic(force) {
  buildDecoy();
  const d = document.getElementById('g_panic');
  panicked = force === undefined ? !panicked : force;
  d.style.display = panicked ? 'flex' : 'none';
  document.title = panicked ? 'Sin título - Google Docs' : (isCloaked() ? CFG.decoyTitle : 'Roblox');
  touchIdle();
}
/* 049-051: pánico a Classroom real */
function panicReal() { location.href = CFG.classroomUrl; }

/* ================= 052-058: TECLADO ================= */
addEventListener('keydown', e => {
  if (e.key === 'Escape' && panicked) { e.preventDefault(); panic(false); }
  /* 053 */ if (e.altKey && e.key.toLowerCase() === CFG.panicKey) { e.preventDefault(); panic(); }
  /* 054 */ if (e.altKey && e.shiftKey && e.key.toLowerCase() === CFG.panicKey) { e.preventDefault(); panicReal(); }
  /* 055 */ if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); rotate(true); }
  /* 056 */ if (e.altKey && e.key.toLowerCase() === 'b') { e.preventDefault(); shield(); }
  /* 057 */ if (e.altKey && e.key.toLowerCase() === 'f') { e.preventDefault(); fullscreen(); }
  /* 058 */ if (e.altKey && e.key.toLowerCase() === 'c') { e.preventDefault(); isCloaked() ? decloak() : cloak(); }
}, true);

/* ================= 059-066: INACTIVIDAD ================= */
function touchIdle() {
  clearTimeout(idleTimer);
  if (!CFG.idlePanic) return;
  idleTimer = setTimeout(() => {
    if (!panicked) { panic(true); log('pánico por inactividad'); }
  }, CFG.idleMinutes * 60000);
}
['mousemove', 'keydown', 'click', 'touchstart', 'scroll', 'pointerdown'].forEach(ev =>
  addEventListener(ev, touchIdle, { passive: true }));

/* ================= 067-074: ANTI-CIERRE ================= */
addEventListener('beforeunload', e => {
  if (locked || panicked) return;
  e.preventDefault(); e.returnValue = '';
});
addEventListener('pagehide', () => sss('g_pos', String(rotIdx)));

let guardTimer = null;
function shield() {
  const u = location.pathname + location.search;
  const w = window.open(u, '_blank');
  if (!w) return log('popup bloqueado');
  clearInterval(guardTimer);
  guardTimer = setInterval(() => {
    try { if (w && w.closed) window.open(u, '_blank'); } catch (e) { clearInterval(guardTimer); }
  }, 1400);
  log('blindado');
}

/* ================= 075-080: PANTALLA Y VIGILIA ================= */
function fullscreen() {
  const el = $('#stage') || document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else el.requestFullscreen().catch(() => log('pantalla completa denegada'));
}
let wakeSentinel = null;
async function acquireWake() {
  try {
    if (!('wakeLock' in navigator) || wakeSentinel) return;
    wakeSentinel = await navigator.wakeLock.request('screen');
    wakeSentinel.addEventListener('release', () => { wakeSentinel = null; });
  } catch (e) { wakeSentinel = null; }
}

/* ================= 081-088: DETECCIÓN DE FILTRO ================= */
const VENDORS = [
  [/goguardian|gguardian/i, 'GoGuardian'],
  [/securly/i, 'Securly'],
  [/lightspeed|lsaccess/i, 'Lightspeed'],
  [/contentkeeper|ckfilter/i, 'ContentKeeper'],
  [/blocksi/i, 'Blocksi'],
  [/classwize|linewize/i, 'Classwize'],
  [/iboss/i, 'iBoss'],
  [/prisma|paloaltonetworks/i, 'Prisma'],
  [/fortiguard|fortinet/i, 'FortiGuard'],
  [/smoothwall/i, 'Smoothwall'],
  [/aristotle/i, 'Aristotle']
];
function detectFilter() {
  const srcs = [].concat(
    [...document.querySelectorAll('script[src]')].map(e => e.src),
    [...document.querySelectorAll('iframe[src]')].map(e => e.src),
    [...document.querySelectorAll('link[href]')].map(e => e.href)
  ).join(' ').toLowerCase();
  const hits = [];
  VENDORS.forEach(([re, name]) => { if (re.test(srcs)) hits.push(name); });
  if (window.__ggExt || window.ggExt) hits.push('GoGuardian');
  if (window.securly) hits.push('Securly');
  return hits;
}

/* ================= 089-096: SONDA DE RED Y ROTACIÓN ================= */
function probeHost(host, ms) {
  return new Promise(res => {
    const img = new Image();
    const t = setTimeout(() => { img.src = ''; res(false); }, ms);
    img.onload = () => { clearTimeout(t); res(true); };
    img.onerror = () => { clearTimeout(t); res(false); };
    img.src = 'https://' + host + '/favicon.ico?_=' + Date.now();
  });
}
async function fastest() {
  const hosts = [...new Set(CFG.mirrors.map(m => { try { return new URL(m).hostname; } catch (e) { return null; } }).filter(Boolean))];
  if (!hosts.length) return null;
  const results = await Promise.all(hosts.map(h => probeHost(h, CFG.probeTimeout).then(ok => ({ h, ok }))));
  const good = results.filter(r => r.ok).map(r => r.h);
  if (!good.length) return null;
  return CFG.mirrors.find(m => good.includes(new URL(m).hostname)) || null;
}
let rotTimer = null;
async function rotate(force) {
  if (!CFG.rotate || !CFG.mirrors.length) return;
  if (rotIdx >= CFG.maxRotations) return log('espejos agotados');
  let url = null;
  /* 093 */ if (CFG.probe && !force) url = await fastest();
  if (!url) url = CFG.mirrors[rotIdx];
  rotIdx++;
  lss('g_last', url);
  locked = true;
  log('salto ' + rotIdx);
  clearTimeout(rotTimer);
  /* 095 */ rotTimer = setTimeout(() => { if (document.visibilityState === 'visible') { locked = false; rotate(true); } }, CFG.rotateTimeout);
  location.assign(url);
}

/* ================= 097-104: DUREZA DE MARCO ================= */
/* 098: salir de iframes ajenos */
try {
  if (window.top !== window.self && !location.hash.includes('inner')) {
    window.top.location.href = location.href;
  }
} catch (e) {}
/* 099: endurecer sandbox de cualquier iframe de contenido */
function hardenFrames() {
  document.querySelectorAll('iframe').forEach(f => {
    if (f.id === 'g_probe') return;
    if (!f.hasAttribute('sandbox')) {
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-orientation-lock allow-presentation allow-downloads');
    }
    f.setAttribute('referrerpolicy', 'no-referrer');
    f.setAttribute('loading', 'eager');
  });
}
/* 100: quitar el referrer de todos los enlaces */
function stripRefs() {
  if (!CFG.referrerStrip) return;
  document.querySelectorAll('a[href^="http"]').forEach(a => {
    a.rel = 'noopener noreferrer';
    a.referrerPolicy = 'no-referrer';
  });
}
/* 101-102: CSP propia si no existe */
function injectCSP() {
  if (!CFG.csp || document.querySelector('meta[http-equiv="Content-Security-Policy"]')) return;
  const m = document.createElement('meta');
  m.httpEquiv = 'Content-Security-Policy';
  m.content = "default-src 'self'; base-uri 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; frame-src https:; connect-src 'self' https:";
  document.head.prepend(m);
}
/* 103: meta referrer */
function injectRefMeta() {
  if (document.querySelector('meta[name="referrer"]')) return;
  const m = document.createElement('meta');
  m.name = 'referrer'; m.content = 'no-referrer';
  document.head.appendChild(m);
}
/* 104: calentar DNS de todos los espejos */
function warm() {
  [...new Set(CFG.mirrors.map(m => { try { return new URL(m).hostname; } catch (e) { return null; } }).filter(Boolean))]
    .forEach(h => {
      const l = document.createElement('link');
      l.rel = 'dns-prefetch'; l.href = 'https://' + h;
      document.head.appendChild(l);
    });
}

/* ================= 105-112: AUTORREPARACIÓN ================= */
let healTimer = null;
function selfHeal() {
  if (!CFG.selfHeal) return;
  clearInterval(healTimer);
  healTimer = setInterval(() => {
    /* 106 */ if (document.body && !document.body.contains(document.getElementById('g_panic')) && panicked) buildDecoy();
    /* 107 */ if (isCloaked() && !panicked && document.title !== CFG.decoyTitle && document.visibilityState === 'visible') document.title = CFG.decoyTitle;
    /* 108 */ const bar = document.querySelector('.bar');
    if (bar && !bar.isConnected && document.body) document.body.prepend(bar);
    /* 109 */ if (document.querySelector('meta[name="referrer"]') === null) injectRefMeta();
    hardenFrames();
    stripRefs();
  }, 2000);
}
/* 110-111: MutationObserver sobre el body */
function observe() {
  try {
    new MutationObserver(() => { if (panicked) { const d = document.getElementById('g_panic'); if (!d) buildDecoy(); } })
      .observe(document.documentElement, { childList: true, subtree: false });
  } catch (e) {}
}

/* ================= 113-118: ARRANQUE ================= */
function status() {
  const f = detectFilter();
  return {
    version: V,
    cloaked: isCloaked(),
    panicked,
    rotIdx,
    last: ls('g_last', null),
    filter: f.length ? f.join(', ') : 'no detectado',
    mirrors: CFG.mirrors.length,
    log: LOG.slice(-20)
  };
}

function init() {
  injectRefMeta();
  injectCSP();
  buildDecoy();
  if (CFG.cloakOnStart) cloak();
  hardenFrames();
  stripRefs();
  warm();
  observe();
  selfHeal();
  if (CFG.wakeLock) acquireWake();
  touchIdle();
  rotIdx = Number(ss('g_pos', 0)) || 0;
  const f = detectFilter();
  log(f.length ? 'filtro: ' + f.join(', ') : 'guard ' + V + ' activo');
}

window.Guard = { init, cloak, decloak, panic, panicReal, rotate, shield, fullscreen, status, log, cfg: CFG };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
