// Opens every view with made-up data at desktop and phone widths. Fails on a page error, sideways scroll or missing content.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../dev/server.mjs';

const server = await serve(5199);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
for (const width of [1280, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const noOverflow = async (at) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at} scrolls sideways at ${width}px`);

  await page.goto('http://127.0.0.1:5199/');
  await page.waitForFunction(() => document.querySelector('#scan').textContent.startsWith('All'), null, { timeout: 30000 });
  assert.equal(await page.locator('.row').count(), 20);
  assert.ok(await page.locator('#deals .card').count() > 0);
  await noOverflow('Home');

  await page.locator('.row').first().click();
  await page.waitForSelector('#sbody .five');
  await page.waitForFunction(() => /^600 NFTs$/.test(document.querySelector('#xn').textContent));
  await page.selectOption('#xs', 'rup');
  assert.match(await page.locator('.nft').first().innerText(), /Rank 1\b/);
  await page.selectOption('#cmp', 'm2');
  await page.waitForSelector('#cmps text');
  await noOverflow('Project');

  await page.locator('#traits td a').first().click();
  await page.waitForSelector('#tbody2 .five');
  await page.waitForSelector('#tgrid .nft');
  await noOverflow('Trait');
  assert.deepEqual(errors, []);
  console.log(`ok at ${width}px`);
}
await browser.close();
server.close();
