// Lanceur de la démo live JEB Incubator.
// Ouvre UNE fenêtre Chrome avec 4 onglets, chacun avec sa propre session :
//   1. Visiteur (non connecté)   2. Marc · Investor   3. Lina · Founder   4. Sofia · Admin
// Les identifiants sont lus dans DEMO_ACCOUNTS.md (fichier local, jamais commité).
//
//   node demo-live/launch.cjs            -> site en ligne
//   node demo-live/launch.cjs --local    -> http://localhost:5173 (docker compose)

const path = require('path');
const fs = require('fs');
const os = require('os');
const { chromium } = require(path.join(__dirname, '../demo-video/node_modules/playwright'));

const LOCAL = process.argv.includes('--local');
const WEB = LOCAL ? 'http://localhost:5173' : 'https://finalproject-jeb.netlify.app';
const API = LOCAL ? 'http://localhost:8001' : 'https://finalproject-api-cxoj.onrender.com';

// ---- identifiants ----
const ACCOUNTS = path.join(__dirname, '../DEMO_ACCOUNTS.md');
if (!fs.existsSync(ACCOUNTS)) {
  console.log('✗ Fichier DEMO_ACCOUNTS.md introuvable à la racine du projet (demande-le à Elias).');
  process.exit(1);
}
const md = fs.readFileSync(ACCOUNTS, 'utf8');
const creds = {};
for (const l of md.split('\n')) {
  const m = l.match(/\|\s*([^|]+?)\s*\|\s*(\S+@example\.com)\s*\|\s*`([^`]+)`/);
  if (m) creds[m[2].split('@')[0]] = { email: m[2], password: m[3] };
}

const WINDOWS = [
  { key: 'visitor', label: '1 · Visiteur', color: '#64748b', start: '/' },
  { key: 'investor', label: '2 · Marc · Investor', color: '#2563eb', start: '/projects-catalog' },
  { key: 'founder', label: '3 · Lina · Founder', color: '#db2777', start: '/messages' },
  { key: 'admin', label: '4 · Sofia · Admin', color: '#d97706', start: '/admin' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wakeApi() {
  process.stdout.write('Réveil du serveur (Render gratuit, jusqu’à 60 s)');
  const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    try {
      const r = await fetch(API + '/api/jeb/startups', { signal: AbortSignal.timeout(60000) });
      if (r.ok) { console.log(` OK (${Math.round((Date.now() - t0) / 1000)} s)`); return; }
    } catch {}
    process.stdout.write('.');
    await sleep(3000);
  }
  console.log('\n⚠ Le serveur ne répond pas. Vérifie ta connexion internet.');
}

// Le site garde le token dans localStorage (partagé entre onglets). Ici, 'token' et 'user'
// sont redirigés vers sessionStorage, qui est propre à chaque onglet : 4 comptes en même temps.
const perTabSession = `
  (() => {
    const KEYS = new Set(['token', 'user']);
    const P = Storage.prototype, get = P.getItem, set = P.setItem, rem = P.removeItem;
    const isLocal = (s) => { try { return s === window.localStorage; } catch { return false; } };
    P.getItem = function (k) { return isLocal(this) && KEYS.has(k) ? get.call(sessionStorage, k) : get.call(this, k); };
    P.setItem = function (k, v) { return isLocal(this) && KEYS.has(k) ? set.call(sessionStorage, k, v) : set.call(this, k, v); };
    P.removeItem = function (k) { return isLocal(this) && KEYS.has(k) ? rem.call(sessionStorage, k) : rem.call(this, k); };
  })();`;

// petit badge en bas à gauche + nom dans le titre de la fenêtre
const badgeScript = (label, color) => `
  (() => {
    const L = ${JSON.stringify(label)}, C = ${JSON.stringify(color)};
    const apply = () => {
      if (!document.title.startsWith('[')) document.title = '[' + L + '] ' + document.title;
      if (!document.body || document.getElementById('__demo_badge')) return;
      const b = document.createElement('div');
      b.id = '__demo_badge'; b.textContent = L;
      b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483647;padding:6px 14px;border-radius:999px;' +
        'background:' + C + ';color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;opacity:.92';
      document.body.appendChild(b);
    };
    new MutationObserver(apply).observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', apply);
  })();`;

async function openTab(ctx, w, first) {
  const page = first || (await ctx.newPage());
  await page.addInitScript(perTabSession);
  await page.addInitScript(badgeScript(w.label, w.color));
  if (w.key !== 'visitor') {
    const c = creds[w.key];
    if (!c) throw new Error('Compte ' + w.key + ' introuvable dans DEMO_ACCOUNTS.md');
    await page.goto(WEB + '/login', { waitUntil: 'domcontentloaded' });
    await page.fill('input[type=email]', c.email);
    await page.fill('input[type=password]', c.password);
    await page.click('button[type=submit]');
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 60000 });
  }
  await page.goto(WEB + w.start, { waitUntil: 'domcontentloaded' });
  console.log('✓ ' + w.label + '  →  ' + w.start);
  return page;
}

(async () => {
  console.log('Démo JEB Incubator — ' + WEB + '\n');
  await wakeApi();
  // Un profil Chrome neuf à chaque lancement : si une ancienne fenêtre de démo est encore ouverte,
  // les deux ne se gênent pas (sinon Chrome refuse d'ouvrir les onglets).
  for (const d of fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith('jeb-demo-'))) {
    try { if (!fs.existsSync(path.join(os.tmpdir(), d, 'SingletonLock'))) fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true }); } catch {}
  }
  const dir = path.join(os.tmpdir(), 'jeb-demo-' + Date.now());
  const ctx = await chromium.launchPersistentContext(dir, {
    channel: 'chrome', // Google Chrome installé (Windows, Mac ou Linux)
    headless: false,
    viewport: null,
    args: ['--start-maximized', '--no-first-run', '--no-default-browser-check'],
    ignoreDefaultArgs: ['--enable-automation'],
  });
  const pages = [];
  for (const [i, w] of WINDOWS.entries()) {
    let ok = false;
    for (let attempt = 1; attempt <= 2 && !ok; attempt++) {
      try { pages.push(await openTab(ctx, w, i === 0 && attempt === 1 ? ctx.pages()[0] : null)); ok = true; }
      catch (e) { console.log((attempt === 1 ? '… nouvel essai ' : '✗ ') + w.label + ' : ' + e.message.split('\n')[0]); }
    }
  }
  if (pages[0]) await pages[0].bringToFront();
  console.log('\nPrêt : une fenêtre, 4 onglets. Ctrl+1 Visiteur · Ctrl+2 Marc · Ctrl+3 Lina · Ctrl+4 Sofia.');
  console.log('Ferme la fenêtre (ou Ctrl+C ici) pour quitter.');
  await new Promise((r) => ctx.on('close', r));
})();
