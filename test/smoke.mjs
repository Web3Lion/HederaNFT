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

// Outside Claude: made-up SentX and Hedera answers check that sales are rebuilt from transactions correctly.
{
  const site = await serve(5198, false);
  const page = await browser.newPage({ viewport: { width: 375, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const at = Date.now() / 1000 - 3600, T = '0.0.700', H = 1e8;
  const tx = (i, memo, transfers, nfts = [], fee = 0) => ({ consensus_timestamp: (at - i).toFixed(9), transaction_id: `0.0.5-${i}-0`, charged_tx_fee: fee, memo_base64: Buffer.from(memo).toString('base64'),
    transfers: transfers.map(([account, hbar]) => ({ account, amount: Math.round(hbar * H) })), nft_transfers: nfts.map(([serial_number, sender_account_id, receiver_account_id]) => ({ token_id: T, serial_number, sender_account_id, receiver_account_id })) });
  const transactions = [
    tx(1, 'SentX NFT Purchase (HBAR): 0.0.700 #1', [['0.0.5', -100.5], ['0.0.11', 98]], [[1, '0.0.11', '0.0.5']], 0.5 * H), // the buyer also paid the network fee
    tx(2, 'SentX Bulk Purchase of 3 NFTs (1/1)', [['0.0.20', -400], ['0.0.21', 98], ['0.0.22', 294]], [[2, '0.0.21', '0.0.20'], [3, '0.0.22', '0.0.20'], [4, '0.0.22', '0.0.20']]),
    tx(3, 'SentX EVM NFT Purchase: 0.0.700 #5', [['0.0.30', -200], ['0.0.31', 196]]),
    tx(4, 'SentX Instant Sell ', [['0.0.40', -300], ['0.0.41', 294]], [[6, '0.0.41', '0.0.40']]),
    tx(5, 'SentX Forever Mint - PRNG: 1', [['0.0.50', -999], ['0.0.51', 990]], [[7, '0.0.51', '0.0.50']]),
    tx(6, 'CollaFi: Loan repaid', [['0.0.60', -999], ['0.0.61', 990]], [[8, '0.0.61', '0.0.60']]),
  ];
  const facts = { token: T, name: 'Test <b>Project', floor: 90, volume: 900, sales: 6, volumeAllTime: 1, owners: 3, supply: 10 };
  const json = (r, body) => r.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
  await page.route('https://api.sentx.io/**', (r) => json(r, r.request().url().includes('topcollections') ? { collections: [facts] } : { ...facts, volume24h: 1, sales24h: 1 }));
  await page.route('https://mainnet.mirrornode.hedera.com/**', (r) => {
    const u = new URL(r.request().url()), from = u.searchParams.getAll('timestamp').map((t) => +t.split(':')[1]);
    if (u.pathname.endsWith('/transactions')) return json(r, { transactions: transactions.filter((t) => +t.consensus_timestamp >= from[0] && +t.consensus_timestamp < from[1]), links: { next: null } });
    return json(r, u.pathname.endsWith('/balances') ? { timestamp: String(at), balances: [{ account: '0.0.5', balance: 4 }], links: { next: null } } : { total_supply: '10', treasury_account_id: '0.0.1' });
  });
  await page.goto('http://127.0.0.1:5198/#c-0-0-700');
  await page.waitForSelector('#sbody tbody tr');
  const prices = await page.locator('#sbody tbody tr').evaluateAll((rows) => rows.map((r) => [r.cells[0].textContent.split('#')[1], r.cells[1].textContent]));
  assert.deepEqual(Object.fromEntries(prices), { 1: '100', 2: '100', 3: '150', 4: '150', 5: '200', 6: '300' });
  await page.waitForSelector('#holdb .hb');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'The site outside Claude scrolls sideways');
  assert.deepEqual(errors, []);
  console.log('ok outside Claude');
  site.close();
}
await browser.close();
server.close();
