// Order handler: forwards an order from the landing page to a Telegram channel.
// On Vercel this file is a serverless function at /api/order; on Render it is used by server.js.
// Set these as environment variables on the host (Vercel → Project → Settings → Environment Variables,
// or Render → Environment), never commit them:
//   TELEGRAM_BOT_TOKEN  — the bot token from @BotFather
//   TELEGRAM_CHAT_ID    — the channel id, e.g. -100xxxxxxxxxx (the bot must be an admin of the channel)

function escapeHtml(s) {
  return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: 'Telegram is not configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  const name = String(body.name || '').trim().slice(0, 100);
  const phone = String(body.phone || '').trim().slice(0, 30);
  const digits = phone.replace(/\D/g, '');
  if (!name || digits.length !== 12 || !digits.startsWith('998')) {
    return res.status(400).json({ ok: false, error: 'Invalid name or phone' });
  }

  const source = String(body.source || '').slice(0, 50);
  const time = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' });
  const text =
    '🛒 <b>Yangi buyurtma</b>\n' +
    '📦 Ballu Home BEC/EM-2000 — 1 200 000 soʻm\n' +
    '👤 Ism: ' + escapeHtml(name) + '\n' +
    '📞 Telefon: ' + escapeHtml(phone) + '\n' +
    (source ? '📍 Forma: ' + escapeHtml(source) + '\n' : '') +
    '🕒 ' + time;

  try {
    const tg = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
    const data = await tg.json();
    if (!data.ok) {
      console.error('Telegram error', data);
      return res.status(502).json({ ok: false, error: 'Telegram error' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ ok: false, error: 'Network error' });
  }
};
