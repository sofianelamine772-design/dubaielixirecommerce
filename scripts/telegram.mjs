// Aide à la mise en place de Telegram.  Usage : npm run telegram
// 1. Sans TELEGRAM_CHAT_ID : affiche l'identifiant des conversations qui ont écrit au bot.
// 2. Avec TELEGRAM_CHAT_ID : envoie un message d'essai.
const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN est vide dans le fichier .env');
  process.exit(1);
}
const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }).then((r) => r.json());

if (!chatId) {
  const res = await api('getUpdates');
  if (!res.ok) {
    console.error('Telegram refuse le jeton :', res.description);
    process.exit(1);
  }
  const chats = new Map();
  for (const u of res.result) {
    const chat = (u.message ?? u.channel_post ?? u.my_chat_member)?.chat;
    if (chat) chats.set(chat.id, chat.title ?? [chat.first_name, chat.last_name].filter(Boolean).join(' '));
  }
  if (chats.size === 0) {
    console.log('Aucune conversation trouvée. Ouvrez Telegram, envoyez un message à votre bot, puis relancez.');
  } else {
    console.log('Conversations trouvées. Copiez l’identifiant voulu dans TELEGRAM_CHAT_ID :\n');
    for (const [id, name] of chats) console.log(`  ${id}   ${name}`);
  }
} else {
  const res = await api('sendMessage', { chat_id: chatId, text: '✅ Dubai Elixir : les commandes arriveront ici.' });
  console.log(res.ok ? 'Message d’essai envoyé. Vérifiez Telegram.' : `Échec : ${res.description}`);
  if (!res.ok) process.exit(1);
}
