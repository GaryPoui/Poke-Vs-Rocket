import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';

const legacyAssets = ['/index.html', '/assets/legacy-field-q128.js'];
const legacyWorker = `
const assets = ${JSON.stringify(legacyAssets)};
const cache = 'pvr-kanto-legacy';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cache).then((store) => store.addAll(assets)));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const path = new URL(event.request.url).pathname;
  if (event.request.mode === 'navigate' || assets.includes(path)) {
    event.respondWith(caches.open(cache).then((store) =>
      store.match(event.request.mode === 'navigate' ? '/index.html' : path)));
  }
});
`;

test('a previously installed version updates with another tab open', async ({ page, context }) => {
  let published = false;
  let online = false;
  const types: Record<string, string> = {
    html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', png: 'image/png',
    webp: 'image/webp', webmanifest: 'application/manifest+json',
  };
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    const file = path === '/' ? '/index.html' : path;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', types[file.split('.').at(-1) ?? ''] ?? 'application/octet-stream');
    if (!published) {
      if (file === '/index.html') response.end('<h1>Edición anterior</h1>');
      else if (file === '/sw.js') response.end(legacyWorker);
      else if (file === legacyAssets[1]) response.end('export const legacy = true;');
      else response.writeHead(404).end();
      return;
    }
    if (!/^\/(?:assets\/)?[\w.-]+$/.test(file)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(new URL(`../../dist${file}`, import.meta.url));
      response.end(file === '/index.html' && online
        ? body.toString().replace('</body>', '<p>Portada servida por la red</p></body>')
        : body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;

  try {
    await page.goto(url);
    await page.evaluate(async () => {
      await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('pvr-guest', 2);
        request.onupgradeneeded = () => {
          request.result.createObjectStore('results', { keyPath: 'result.attemptId' });
          request.result.createObjectStore('progress', { keyPath: 'id' });
          request.result.createObjectStore('gearOperations', { keyPath: 'id' });
        };
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction('progress', 'readwrite');
          transaction.objectStore('progress').put({
            id: 'local', coins: 60, eevee: true,
            wonLevels: Array.from({ length: 10 }, (_, index) => `kanto-${String(index + 1).padStart(2, '0')}`),
          });
          transaction.onabort = () => reject(transaction.error);
          transaction.oncomplete = () => { db.close(); resolve(); };
        };
      });
    });
    const existingTab = await context.newPage();
    await existingTab.goto(url);
    await expect(existingTab.getByRole('heading', { name: 'Edición anterior' })).toBeVisible();
    await existingTab.evaluate(() => {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        document.documentElement.dataset.updated = 'true';
      });
    });
    await page.evaluate(async () => { await caches.open('pvr-kanto-already-waiting'); });
    published = true;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    });

    await expect(existingTab.locator('html')).toHaveAttribute('data-updated', 'true', { timeout: 10_000 });
    await expect(existingTab.getByRole('heading', { name: 'Edición anterior' })).toBeVisible();
    expect(await existingTab.evaluate(async (path) => (await fetch(path)).text(), legacyAssets[1]))
      .toBe('export const legacy = true;');

    online = true;
    await page.reload();
    await expect(page.getByText('Portada servida por la red')).toBeVisible();
    await expect(page.getByText('10/15 misiones completadas')).toBeVisible();
    await page.getByRole('button', { name: 'Pokédex' }).tap();
    await expect(page.locator('.dex-entries > li[data-unit="attacker"] > .dex-portrait img'))
      .toHaveJSProperty('naturalWidth', 34);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText('Portada servida por la red')).toHaveCount(0);
    await expect(page.getByText('10/15 misiones completadas')).toBeVisible();
    await page.clock.install();
    await page.getByRole('button', { name: 'Pokédex' }).tap();
    await page.getByText('Evoluciones de Eevee', { exact: true }).tap();
    await expect(page.getByText('Piedra Trueno disponible', { exact: true })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Jolteon' }).last().locator('img'))
      .toHaveJSProperty('naturalWidth', 14);
    await page.getByRole('button', { name: 'Elegir a Eevee' }).tap();
    await page.getByRole('button', { name: 'Jugar como invitado' }).tap();
    await page.getByRole('button', { name: /Eevee · Atacante/ }).tap();
    await page.getByRole('button', { name: 'Carril 5, casilla 1', exact: true }).tap();
    const unit = page.getByRole('button', { name: 'Carril 5, casilla 1 ocupada' });
    await unit.tap();
    await page.clock.runFor(18_500);
    await page.getByRole('button', { name: /Evolucionar a Jolteon/ }).tap();
    await expect(unit).toHaveAttribute('title', 'Jolteon');
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
