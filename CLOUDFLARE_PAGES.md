# Cloudflare Pages deployment

This repository uses Vite. Cloudflare Pages must build the site before it publishes it.

In the Cloudflare dashboard, open **Workers & Pages** → **stayromax-xps** → **Settings** → **Build** and set:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Root directory:** leave blank (the site is at the repository root)

Leave the production branch as it is currently configured. Save the settings, then retry the latest deployment or push a new commit to the connected branch. A successful build publishes the generated files from `dist/`; serving the source folder directly will leave `/src/app.js` and its JSON imports unprocessed.

The project declares Node.js 20 or later in `package.json`. The local production build is `npm run build`.
