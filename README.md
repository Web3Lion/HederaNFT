# Hedera NFT pulse

A page of live statistics for NFT projects on Hedera, using SentX market data.

- **Home:** the 20 most traded projects of the week and the best-value listings
- **Project:** every NFT, sales statistics, period comparisons, listings, suspicious trading, traits, holders and offers
- **Trait:** its NFTs, a time slider and box plots

## Run it

Needs Node 18 or later.

    npm run dev

Open http://localhost:5173. This uses **made-up data** (`dev/mock.js`), because the SentX connection only exists when the page is open in Claude. `npm run snapshot` shows the page with no connection.

To run the browser test:

    npm install
    npx playwright install chromium
    npm test

## Work on it in Claude Code

1. Unzip the folder and open a terminal in it.
2. Run `claude`. It reads `CLAUDE.md`, which explains how the project fits together.
3. Optional: `npx motion-ai` adds Motion's animation skill for Claude Code.

The hosted page is https://claude.ai/artifact/N1gckdFTUPpg3cVK2MX1Cr

Best-buy scores compare prices with recent sales. They are not predictions or financial advice.
