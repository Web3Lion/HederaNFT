// Opens every view with made-up data at desktop and phone widths. Fails on a page error, sideways scroll or missing content.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../dev/server.mjs';

const server = await serve(5199);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
// The last run asks for reduced motion, which must show everything without animating.
await Promise.all([[1280], [375], [1280, 'reduce']].map(async ([width, reducedMotion]) => {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const noOverflow = async (at) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at} scrolls sideways at ${width}px`);

  await page.goto('http://127.0.0.1:5199/');
  await page.waitForFunction(() => document.querySelector('#scan').textContent.startsWith('All'), null, { timeout: 30000 });
  assert.ok(await page.evaluate(() => typeof window.Motion?.animate === 'function'), 'Motion did not load');
  assert.equal(await page.locator('.row').count(), 20);
  assert.ok(await page.locator('#run a').count() > 0);
  assert.ok(await page.locator('#deals .card').count() > 0);
  await noOverflow('Home');

  await page.click('#help');
  await noOverflow('Help');
  await page.click('#gx');
  await page.fill('#q', 'project 1');
  await page.waitForSelector('#hits [role=option]');
  await noOverflow('Search');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#sbody .five');
  await page.waitForFunction(() => /^600 NFTs$/.test(document.querySelector('#xn').textContent));
  await page.selectOption('#xs', 'rup');
  assert.match(await page.locator('.nft').first().innerText(), /Rank 1\b/);
  await page.selectOption('#cmp', 'm2');
  await page.waitForSelector('#cmps text');
  assert.equal(await page.locator('#gbody .card').count(), 4);
  await noOverflow('Project');
  // Animations and hidden-until-seen charts must end fully visible.
  for (const id of ['sc', 'hi', 'hf', 'holdb']) {
    await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), id);
    await page.waitForFunction((i) => { const e = document.getElementById(i); return [e, ...e.querySelectorAll('*')].every((x) => !x.style.opacity && !x.style.transform); }, id, { timeout: 8000 });
  }

  await page.locator('#traits td a').first().click();
  await page.waitForSelector('#tbody2 .five');
  await page.waitForSelector('#tgrid .nft');
  await noOverflow('Trait');
  assert.deepEqual(errors, []);
  console.log(`ok at ${width}px${reducedMotion ? ', reduced motion' : ''}`);
}));
await browser.close();
server.close();
