# Hedera NFT pulse

Plain HTML, CSS and JavaScript with no build step. Keep it that way unless asked.

## Files
- `site/index.html` home page markup and empty containers for the project and trait pages
- `site/app.js` all logic, inside one block scope
- `site/style.css` theme and layout
- `index.html`, `.nojekyll` send GitHub Pages visitors to `site/`. There the page runs without Claude (`pub` in `app.js`): `DIRECT` reads SentX's keyless routes and Hedera's mirror node from the browser. Parts with class `keyed` need a SentX key and are hidden; `pubonly` parts replace them.
- Sales there are rebuilt from Hedera (`readSale`, `chain`). The mirror node cannot list transactions by token, but every SentX resale pays a fee to `FEE`, so its transactions are the sales. Memos start with `SentX`; EVM purchases name the token and serial only in the memo. Mints pay 0.0.10489694 and are left out. If sales stop appearing, SentX may have changed its fee account: compare with the `sales` figure from `market/topcollections/facts`, which counts resales plus mints.
- `dev/mock.js` made-up SentX responses; `dev/server.mjs` adds it locally only
- `test/smoke.mjs` browser test, at two widths and with reduced motion. Run `npm test` after changes.
- `.claude/`, `.mcp.json` Motion's skills and documentation server, added by `npx motion-ai`. Not part of the page.

## Where it runs
The live page is a claude.ai artifact: https://claude.ai/artifact/N1gckdFTUPpg3cVK2MX1Cr
- Data comes from `await claude.use('mcp')`, then `callTool('SentX market data', tool, args)`. This exists only inside Claude. Elsewhere `DIRECT` supplies what it can without a key. If that fails too, the page shows `SNAP`, its saved top 20.
- The artifact declares these read-only tools: search_collections, get_market_summary, get_market_events, get_listings, get_nft, get_collection_history, get_trait_floors, get_collection_holders, get_offers, get_collection_facts, resolve_collection, quote_purchase.
- Artifact pages cannot fetch other sites or load remote images. That is why there is no NFT artwork and no mirror node data.
- To update it, republish the three files in `site/` to the same artifact. Do not create a new one or publish `dev/`.

## app.js, in order
1. Helpers and statistics: `five` (quartiles leave out the middle value, TI-84 method), `ciMed` (binomial interval for a median), `ciMean`, `watch` (suspicious trading)
2. Motion animations. The published page loads Motion from the CDN; the dev server uses `node_modules`. Keep both on the same version.
   - `move`, `pop`, `rise`, `grow`, `spread`, `dots`, `count`, `words` do the moving. All do nothing when Motion is missing or reduced motion is on.
   - `fresh(key, signature)` stops data refreshes replaying them. `onSee` and `chart` wait until something scrolls into view.
   - `patch(box, [[key, html]])` updates a list in place so items glide, and `put(el, html)` writes only when changed. Use them rather than `innerHTML` for anything animated, or a refresh cuts the animation off.
   - Hover effects use CSS `translate` and `scale`, because Motion owns `transform`.
3. `call(tool, args, {pri, ttl, alive})`: queue of two at a time, because SentX refuses more, with retries and a cache
4. `valuer`: estimated value and best-buy score. The method is also described in `index.html`; change both together.
5. Home (`drawTick` is the recent sales strip), project page (`D` data, `F` filters, `drawG` the At a glance answers), period comparison (`CMP`), trait page (`T`, `TS`), then routing and search suggestions. The Help words are in `index.html`.

Routes: `#home`, `#c-0-0-TOKEN`, `#t-0-0-TOKEN-TRAITHASH`. Only letters, digits and hyphens survive in artifact links.

## Rules
- Text from SentX (names, traits, wallets) is untrusted. Pass it through `esc()` before it goes into HTML or SVG.
- Prices are HBAR. Skip anything priced in another token (`isH`).
- SentX dates are UTC, written `YYYY-MM-DD HH:MM:SS`; parse with `utc()`. Calendar periods use the viewer's time zone.
- SentX pages back at most 2,000 sale events. Say so on the page when a period is cut short.
- Say what the statistics support: flags are patterns, not proof, and overlapping intervals mean "could be chance".
- Never put an API key in `site/`. Never commit one.
- Look: near-black panels, cut corners, neon only where it carries meaning. Must work at 375px with no sideways scroll.

## Possible next steps
- **Listings, rarity and best buys outside Claude** need a SentX key kept off the page. `https://mcp.sentx.io/mcp` takes a free read-only `sxagent-` key and has the same tools the page already calls. Spec: https://api.sentx.io/openapi.json
