const { test, expect } = require('@playwright/test');

const api = 'http://api:8000/api';
const web = 'http://web:5173';
const inbox = 'http://mail:8025/api/v1';
const threads = '/jeb/direct-messages';

test.use({ launchOptions: { executablePath: '/usr/bin/chromium' } });

async function call(request, method, path, status, session, data) {
  const headers = { Accept: 'application/json' };
  if (session) headers.Authorization = 'Bearer ' + session.token;
  const response = await request.fetch(api + path, { method, headers, data });
  expect(response.status(), method + ' ' + path.split('?')[0]).toBe(status);
  return response.json();
}

async function register(request, role, name) {
  const email = name.toLowerCase() + '@example.test';
  const password = 'local-test-123';
  const account = await call(request, 'POST', '/register', 201, null, {
    name, email, password, password_confirmation: password, role,
  });

  // Use the actual link sent by Laravel to the isolated SMTP server.
  const mailbox = await (await request.get(inbox + '/messages')).json();
  const letter = mailbox.messages.find(m => m.To.some(to => to.Address === email));
  expect(letter, 'Verification email for ' + role).toBeDefined();
  const message = await (await request.get(inbox + '/message/' + letter.ID)).json();
  const link = message.HTML.match(/href="([^"]+\/api\/email\/verify\/[^"]+)"/);
  expect(link).toBeTruthy();
  const url = new URL(link[1].replaceAll('&amp;', '&'));
  expect(url.origin).toBe('http://api:8000');
  expect((await request.get(url.href)).status()).toBe(200);

  const { data } = await call(request, 'POST', '/login', 200, null, { email, password });
  expect(data.user).toMatchObject({ id: account.data.user.id, email, role });
  expect(data.token).toBeTruthy();
  return data;
}

test('API | publish, find by sector and stage, contact the founder, read, reply and log out', async ({ request }) => {
  const founder = await register(request, 'founder', 'Lina');
  const startup = {
    name: 'Atelier Nova', sector: 'EdTech', maturity: 'MVP', email: 'contact@nova.example.test',
    founders: [{ userId: founder.user.id, name: founder.user.name, email: founder.user.email }],
  };
  const invalid = await call(request, 'POST', '/jeb/startups', 422, founder, { ...startup, name: '' });
  expect(invalid.errors.name).toBeDefined();
  const created = await call(request, 'POST', '/jeb/startups', 201, founder, startup);

  const investor = await register(request, 'investor', 'Marc');
  const catalog = await call(request, 'GET', '/jeb/startups?sector=EdTech&maturity=MVP', 200, investor);
  expect(catalog.data).toHaveLength(1);
  const project = catalog.data[0];
  expect(project).toMatchObject({ jeb_id: created.data.jeb_id, name: startup.name, founders: [{ id: founder.user.id }] });

  const thread = await call(request, 'POST', threads, 201, investor, { user_id: project.founders[0].id });
  const path = threads + '/' + thread.id;
  const question = 'Peut-on voir une démo ?';
  const reply = 'Oui, demain.';
  await call(request, 'POST', path + '/messages', 201, investor, { content: question });
  const unread = async session => {
    const list = await call(request, 'GET', threads, 200, session);
    return list.find(item => item.id === thread.id).unread_count;
  };
  expect(await unread(founder)).toBe(1);
  expect(await unread(investor)).toBe(0);
  await call(request, 'POST', path + '/read', 200, founder);
  expect(await unread(founder)).toBe(0);
  await call(request, 'POST', path + '/messages', 201, founder, { content: reply });
  expect(await unread(investor)).toBe(1);
  const history = await call(request, 'GET', path + '/messages', 200, investor);
  expect(history).toMatchObject([
    { content: question, sender_id: investor.user.id, receiver_id: founder.user.id },
    { content: reply, sender_id: founder.user.id, receiver_id: investor.user.id },
  ]);
  await call(request, 'POST', '/logout', 200, founder);
  await call(request, 'GET', '/user', 401, founder);
  await call(request, 'GET', '/user', 200, investor);
});

test('Chromium | investor filters the demo catalog and is redirected away from /admin', async ({ request, page }) => {
  // The test network is local. Avoid waiting for external images and web fonts.
  await page.route('https://**/*', route => route.abort());
  const investor = await register(request, 'investor', 'Sasha');
  await page.addInitScript(session => {
    localStorage.setItem('token', session.token);
    localStorage.setItem('user', JSON.stringify(session.user));
  }, investor);

  await page.goto(web + '/projects-catalog', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'MediTrack' })).toBeVisible();
  await page.getByRole('button', { name: 'Secteurs' }).click();
  await page.getByRole('checkbox', { name: 'HealthTech' }).check();
  await expect(page.getByRole('heading', { name: 'GreenLoop' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'PetCare+' })).toBeVisible();
  await page.getByRole('button', { name: 'Maturité' }).click();
  await page.getByRole('checkbox', { name: 'Series A' }).check();
  await expect(page.getByRole('heading', { name: 'PetCare+' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'MediTrack' })).toBeVisible();

  await page.goto(web + '/admin', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(web + '/');
});

test('Chromium | founder signs in, publishes a startup, edits it and reopens the catalog', async ({ request, page }) => {
  await page.route('https://**/*', route => route.abort());
  const founder = await register(request, 'founder', 'Nora');
  await page.goto(web + '/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#email').fill(founder.user.email);
  await page.locator('#password').fill('local-test-123');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(web + '/');
  await page.goto(web + '/startup/create', { waitUntil: 'domcontentloaded' });
  await page.locator('#name').fill('Sunflower');
  await page.locator('#email').fill('team@sunflower.example.test');
  await page.locator('#sector').selectOption('EdTech');
  await page.locator('#maturity').selectOption('Prototype');
  const posted = page.waitForResponse(r => r.url() === api + '/jeb/startups' && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Create Startup', exact: true }).click();
  const response = await posted;
  expect(response.status()).toBe(201);
  const { data } = await response.json();
  await expect(page).toHaveURL(web + '/startup');
  await page.goto(web + '/startup/' + data.jeb_id, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await page.locator('input[name="name"]').fill('Sunflower Lab');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();
  await expect(page.getByRole('heading', { name: 'Sunflower Lab' })).toBeVisible();
  await page.goto(web + '/projects-catalog', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Sunflower Lab' })).toBeVisible();
});
