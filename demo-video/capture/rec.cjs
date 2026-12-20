// Enregistre des parcours du site (local) en vidéo haute qualité via le screencast CDP de Chrome.
// Usage : node capture/rec.cjs [nomDuClip...]
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const C = require('./creds.cjs');

const BASE = 'http://localhost:5173';
const OUT = path.join(__dirname, '..', 'public', 'clips');
const W = 1920, H = 1080;

const CURSOR_JS = `
(() => {
  const install = () => {
    if (document.getElementById('__demo_cursor')) return;
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.style.cssText = 'position:fixed;left:-100px;top:-100px;width:26px;height:26px;z-index:2147483647;pointer-events:none;transition:transform .12s ease;';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.5 L12 13.5 L19 13.5 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    window.addEventListener('mousemove', e => { c.style.left = e.clientX - 4 + 'px'; c.style.top = e.clientY - 2 + 'px'; }, true);
    window.addEventListener('mousedown', e => {
      c.style.transform = 'scale(0.85)';
      const r = document.createElement('div');
      r.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;border-radius:50%;border:3px solid #C174F2;background:rgba(193,116,242,.25);width:12px;height:12px;left:'+(e.clientX-6)+'px;top:'+(e.clientY-6)+'px;transition:all .45s ease-out;opacity:1';
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.width = r.style.height = '56px'; r.style.left = (e.clientX-28)+'px'; r.style.top = (e.clientY-28)+'px'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 600);
    }, true);
    window.addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install();
})();`;

class Rec {
  constructor(page, cdp, dir) { this.page = page; this.cdp = cdp; this.dir = dir; this.frames = []; this.marks = []; this.t0 = null; this.mouse = {x: W / 2, y: H / 2}; }
  async start() {
    fs.mkdirSync(this.dir, {recursive: true});
    this.cdp.on('Page.screencastFrame', async f => {
      const t = f.metadata.timestamp * 1000;
      if (this.t0 === null) this.t0 = t;
      const file = path.join(this.dir, `f${String(this.frames.length).padStart(6, '0')}.jpg`);
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      this.frames.push({file, t: t - this.t0});
      try { await this.cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}); } catch {}
    });
    await this.cdp.send('Page.startScreencast', {format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1});
    this.wall0 = Date.now();
  }
  mark(label) { this.marks.push({label, t: (Date.now() - this.wall0) / 1000}); }
  async stop() { await this.page.waitForTimeout(400); await this.cdp.send('Page.stopScreencast'); }
  wait(ms) { return this.page.waitForTimeout(ms); }
  async moveTo(x, y, steps = 28) {
    const {x: x0, y: y0} = this.mouse;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      await this.page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e);
      await this.page.waitForTimeout(12);
    }
    this.mouse = {x, y};
  }
  async hover(loc) { const l = typeof loc === 'string' ? this.page.locator(loc).first() : loc; await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await this.moveTo(b.x + b.width / 2, b.y + b.height / 2); return l; }
  async click(loc, pause = 500) { const l = await this.hover(loc); await this.wait(180); await this.page.mouse.down(); await this.page.mouse.up(); await this.wait(pause); return l; }
  async type(loc, text, delay = 55) { await this.click(loc, 150); await this.page.keyboard.type(text, {delay}); await this.wait(300); }
  async scroll(dy, steps = 30) { for (let i = 0; i < steps; i++) { await this.page.mouse.wheel(0, dy / steps); await this.page.waitForTimeout(22); } }
  async goto(u) { await this.page.goto(BASE + u, {waitUntil: 'networkidle'}); await this.wait(700); }
}

async function encode(rec, name) {
  const list = path.join(rec.dir, 'list.txt');
  const end = rec.frames.length ? rec.frames[rec.frames.length - 1].t + 500 : 0;
  let s = '';
  rec.frames.forEach((f, i) => {
    const next = i + 1 < rec.frames.length ? rec.frames[i + 1].t : end;
    s += `file '${f.file}'\nduration ${Math.max(0.001, (next - f.t) / 1000).toFixed(3)}\n`;
  });
  s += `file '${rec.frames[rec.frames.length - 1].file}'\n`;
  fs.writeFileSync(list, s);
  const mp4 = path.join(OUT, name + '.mp4');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=white,fps=30,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-movflags', '+faststart', mp4]);
  fs.rmSync(rec.dir, {recursive: true, force: true});
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString());
  return {file: `clips/${name}.mp4`, duration: dur, marks: rec.marks};
}

async function login(r, who, {wrong = false} = {}) {
  await r.goto('/login');
  await r.type('input[type=email]', C[who].email, 35);
  await r.type('input[type=password]', wrong ? 'WrongPass99' : C[who].password, 35);
  await r.click('button[type=submit]', 1800);
}

// ---------- Les parcours ----------
const CLIPS = {
  async home(r) {
    await r.goto('/'); r.mark('Landing page'); await r.wait(2200);
    await r.scroll(900); r.mark('Value proposition'); await r.wait(2200);
    await r.scroll(1100); await r.wait(2000);
    await r.scroll(1400); r.mark('Footer'); await r.wait(1500);
  },
  async catalog(r) {
    await r.goto('/projects-catalog'); r.mark('Catalog: 10 startups'); await r.wait(1500);
    r.mark('Search'); await r.type('input[placeholder*="Search"]', 'health', 90); await r.wait(1800);
    await r.page.fill('input[placeholder*="Search"]', ''); await r.wait(900);
    r.mark('Filter by sector'); await r.click('button:has-text("Secteurs")', 700);
    await r.click('label:has-text("HealthTech")', 1400);
    await r.click('h1, h2', 500);
    r.mark('Filter by maturity'); await r.click('button:has-text("Maturité")', 700);
    await r.click('label:has-text("Prototype")', 1500);
    await r.click('h1, h2', 700);
    r.mark('Open a startup'); await r.click(r.page.getByText('See more').first(), 1800);
    await r.scroll(500); await r.wait(1800);
  },
  async newsEvents(r) {
    await r.goto('/news-catalog'); r.mark('News feed'); await r.wait(1300);
    r.mark('Filter by category'); await r.click(r.page.getByRole('button', {name: 'Funding', exact: true}), 1500);
    await r.click(r.page.getByRole('button', {name: 'All', exact: true}), 900);
    await r.scroll(700); await r.wait(1200);
    r.mark('Read an article'); await r.click(r.page.getByText('read more').first(), 2200);
    await r.scroll(500); await r.wait(1200);
    await r.goto('/events-calendar'); r.mark('Events calendar'); await r.wait(1500);
    r.mark('Agenda view'); await r.click(r.page.getByRole('button', {name: 'Agenda'}), 2200);
    await r.click(r.page.getByRole('button', {name: 'Month'}), 1500);
  },
  async errors(r) {
    r.mark('Wrong password'); await login(r, 'investor', {wrong: true}); await r.wait(1800);
    await r.goto('/register'); r.mark('Register: 7-char password');
    await r.type('input[placeholder="Your last name"]', 'Martin', 40);
    await r.type('input[type=email]', 'lina.test@example.com', 30);
    const pw = r.page.locator('input[type=password]');
    await r.type(pw.nth(0), 'abc1234', 70); await r.type(pw.nth(1), 'abc1234', 50);
    const cb = r.page.locator('input[type=checkbox]').first(); if (await cb.count()) await r.click(cb, 300);
    await r.click(r.page.getByRole('button', {name: /Create My Account/i}), 2200);
    r.mark('Clear message, no data lost'); await r.wait(1500);
  },
  async investor(r) {
    r.mark('Marc logs in'); await login(r, 'investor');
    await r.goto('/projects-catalog'); await r.wait(600);
    await r.type('input[placeholder*="Search"]', 'PetCare', 70); await r.wait(800);
    r.mark('Contact the founder'); await r.click(r.page.getByText('Contacter').first(), 1200);
    r.mark('Write a message'); await r.type('textarea', 'Hello Lina! Could you show me how your app works?', 28);
    const send = r.page.locator('form button[type=submit], button:has-text("Envoyer"), button:has-text("Send")').last();
    await r.click(send, 2200);
    if (!r.page.url().includes('/messages')) { await r.goto('/messages'); }
    r.mark('Conversation created'); await r.wait(1200);
    await r.wait(1500);
  },
  async founder(r) {
    r.mark('Lina logs in'); await login(r, 'founder');
    await r.goto('/messages'); r.mark('New message from Marc'); await r.wait(1000);
    const conv = r.page.getByText('Marc', {exact: false}).first(); if (await conv.count()) await r.click(conv, 1500);
    r.mark('Lina replies'); const box = r.page.locator('textarea, input[placeholder*="message" i]').last();
    await r.type(box, 'Hi Marc! Sure, see you at the Demo Day.', 30);
    await r.page.keyboard.press('Enter'); await r.wait(2200);
    await r.goto('/startup'); r.mark('My startups'); await r.wait(1200);
    await r.click(r.page.getByText('PetCare+').first(), 1500);
    r.mark('Update the profile'); await r.click(r.page.getByRole('button', {name: 'Modifier'}).first(), 1000);
    const mat = r.page.locator('select[name=maturity]');
    if (await mat.count()) { await r.hover(mat); const opts = await mat.locator('option').allTextContents(); const target = 'MVP'; await mat.selectOption({label: target}); await r.wait(900); }
    await r.click(r.page.getByRole('button', {name: /Sauvegarder|Enregistrer|Save/}).first(), 2200);
    r.mark('Saved: everyone sees it'); await r.wait(1500);
  },
  async admin(r) {
    r.mark('Sofia logs in'); await login(r, 'admin');
    await r.goto('/admin'); r.mark('Admin dashboard'); await r.wait(2200);
    await r.goto('/admin/startups'); r.mark('Manage startups'); await r.wait(1000);
    await r.type('input[placeholder*="Search startups"]', 'Green', 80); await r.wait(1300);
    await r.goto('/admin/events'); r.mark('Manage events'); await r.wait(1600);
    await r.goto('/admin/users'); r.mark('Manage users and roles'); await r.wait(1000);
    const role = r.page.locator('select').first(); await r.hover(role); await role.selectOption({index: 2}).catch(() => {}); await r.wait(1600);
    await r.goto('/admin/news'); r.mark('Publish news'); await r.wait(900);
    await r.click(r.page.getByRole('button', {name: /Add News/}), 1500);
    await r.wait(1500);
  },
};

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
  fs.mkdirSync(OUT, {recursive: true});
  const metaFile = path.join(OUT, 'clips.json');
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
  const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--hide-scrollbars']});
  for (const name of names) {
    const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1});
    await ctx.addInitScript(CURSOR_JS);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    const r = new Rec(page, cdp, path.join(__dirname, 'frames', name));
    // page blanche de départ, pour démarrer proprement
    await page.goto(BASE + '/', {waitUntil: 'networkidle'});
    await r.start();
    try { await CLIPS[name](r); }
    catch (e) { await page.screenshot({path: path.join(__dirname, `fail_${name}.png`)}); console.error(`[${name}] FAIL:`, e.message.split('\n')[0]); }
    await r.stop();
    meta[name] = await encode(r, name);
    console.log(`[${name}] ${meta[name].duration.toFixed(1)}s, ${meta[name].marks.length} marks`);
    await ctx.close();
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
  await browser.close();
})();
