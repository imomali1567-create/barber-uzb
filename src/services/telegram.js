export function getDefaultTelegramConfig() {
  const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '';
  const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID || '8231522120';
  return {
    enabled: Boolean(botToken && chatId),
    botToken,
    chatId,
  };
}

export async function sendTelegramMessage(botToken, chatId, text) {
  const token = (botToken || '').trim();
  const targetId = (chatId || '').trim();

  if (!token || !targetId) {
    return { ok: false, error: 'Missing bot token or chat ID' };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetId,
          text,
          parse_mode: 'HTML',
        }),
      }
    );

    const data = await response.json();
    if (!response.ok || !data.ok) {
      return {
        ok: false,
        error: data?.description || `HTTP ${response.status}`,
      };
    }

    return { ok: true, result: data.result };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function sendBookingToTelegram({
  config,
  booking,
  barberName,
  styleName,
  stylePrice,
}) {
  if (!config?.enabled || !config?.botToken || !config?.chatId) {
    return { skipped: true };
  }

  const formattedPrice = new Intl.NumberFormat('ru-RU').format(stylePrice || 0);
  const text = [
    '💈 <b>YANGI JOY BAND QILISH — IMPERIAL CUT</b>',
    '',
    `👤 <b>Mijoz:</b> ${escapeHtml(booking.clientName)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(booking.clientPhone)}`,
    `✂️ <b>Sartarosh:</b> ${escapeHtml(barberName)}`,
    `💇‍♂️ <b>Soch turmagi:</b> ${escapeHtml(styleName)} (${formattedPrice} so'm)`,
    `📅 <b>Sana:</b> ${escapeHtml(booking.date)}`,
    `⏰ <b>Vaqt:</b> ${escapeHtml(booking.time)}`,
  ].join('\n');

  return sendTelegramMessage(config.botToken, config.chatId, text);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
