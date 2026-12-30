# Hedera NFT pulse

A page of live statistics for NFT projects on Hedera, using SentX market data.

- **Home:** the 20 most traded projects of the week, a strip of recent sales and the best-value listings
- **Help:** what the words mean, in plain English
- **Project:** four plain answers at a glance, then every NFT, sales statistics, period comparisons, listings, suspicious trading, traits, holders and offers
- **Trait:** its NFTs, a time slider and box plots

## Run it

Needs Node 20 or later.

    npm install
    npm run dev

Open http://localhost:5173. This uses **made-up data** (`dev/mock.js`), because the full SentX connection only exists when the page is open in Claude. `npm run snapshot` shows the page as it appears on GitHub Pages, with live rankings, floors, sales, holders and NFT lookups that need no key.

To run the browser test:

    npx playwright install chromium
    npm test

## Work on it in Claude Code

1. Unzip the folder and open a terminal in it.
2. Run `claude`. It reads `CLAUDE.md`, which explains how the project fits together.
3. Motion's animation skills for Claude Code are already set up. Run `npx motion-ai` to update them.

The hosted page is https://claude.ai/artifact/N1gckdFTUPpg3cVK2MX1Cr

Best-buy scores compare prices with recent sales. They are not predictions or financial advice.
