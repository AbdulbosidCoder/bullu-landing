# Ballu landing page

Static `index.html` + `assets/`, and `api/order.js` which sends orders to Telegram.

## Deploy on Vercel (recommended, free, no cold start)
1. vercel.com → Add New → Project → import this repo. Framework Preset: **Other**, leave Build/Output empty.
2. Settings → Environment Variables: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
3. Redeploy. `api/order.js` becomes the `/api/order` function automatically.

## Deploy on Render (still works)
Web Service, start command `npm start` (`server.js`), same env variables.
