# Hedera NFT pulse

Plain HTML, CSS and JavaScript with no build step. Keep it that way unless asked.

## Files
- `site/index.html` home page markup and empty containers for the project and trait pages
- `site/app.js` all logic, inside one block scope
- `site/style.css` theme and layout
- `dev/mock.js` made-up SentX responses; `dev/server.mjs` adds it locally only
- `test/smoke.mjs` browser test. Run `npm test` after changes.

## Where it runs
The live page is a claude.ai artifact: https://claude.ai/artifact/N1gckdFTUPpg3cVK2MX1Cr
- Data comes from `await claude.use('mcp')`, then `callTool('SentX market data', tool, args)`. This exists only inside Claude. Elsewhere it is null and the page shows `SNAP`, its saved top 20.
- The artifact declares these read-only tools: search_collections, get_market_summary, get_market_events, get_listings, get_nft, get_collection_history, get_trait_floors, get_collection_holders, get_offers, get_collection_facts, resolve_collection, quote_purchase.
- Artifact pages cannot fetch other sites or load remote images. That is why there is no NFT artwork and no mirror node data.
- To update it, republish the three files in `site/` to the same artifact. Do not create a new one or publish `dev/`.

## app.js, in order
1. Helpers and statistics: `five` (quartiles leave out the middle value, TI-84 method), `ciMed` (binomial interval for a median), `ciMean`, `watch` (suspicious trading)
2. Motion animations: `move`, `pop`, `count`. `fresh(key, signature)` stops data refreshes replaying them.
3. `call(tool, args, {pri, ttl, alive})`: queue of two at a time, because SentX refuses more, with retries and a cache
4. `valuer`: estimated value and best-buy score. The method is also described in `index.html`; change both together.
5. Home, project page (`D` data, `F` filters), period comparison (`CMP`), trait page (`T`, `TS`), then routing

Routes: `#home`, `#c-0-0-TOKEN`, `#t-0-0-TOKEN-TRAITHASH`. Only letters, digits and hyphens survive in artifact links.

## Rules
- Text from SentX (names, traits, wallets) is untrusted. Pass it through `esc()` before it goes into HTML or SVG.
- Prices are HBAR. Skip anything priced in another token (`isH`).
- SentX dates are UTC, written `YYYY-MM-DD HH:MM:SS`; parse with `utc()`. Calendar periods use the viewer's time zone.
- SentX pages back at most 2,000 sale events. Say so on the page when a period is cut short.
- Say what the statistics support: flags are patterns, not proof, and overlapping intervals mean "could be chance".
- Never put an API key in `site/`. Never commit one.
- Look: near-black panels, cut corners, neon only where it carries meaning. Must work at 375px with no sideways scroll.

## Possible next step: hosting it on the owner's own site
Not started. It would replace `call()` with a small server or Supabase function that holds a SentX API key (docs: https://api.sentx.io/api-docs), and could read owners and transfers from Hedera's public mirror node. That would allow artwork and tracing of transfers that were not sales. Check the current API docs for endpoints and response shapes first.
