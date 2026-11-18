// Voice channels excluded from server analytics, accumulation, and UI display:
// - Custom Voice (Join-to-Create trigger channel)
// - AFK Voice
// - Admin Discussion (private staff voice)
export const EXCLUDED_VOICE_CHANNEL_IDS = new Set([
  '1519285615890530317', // ╰🔊・⌞customㆍvoice⌝
  '1518986100108951583', // ┊🔇・⌞afkㆍvoice⌝
  '1518989716773408860'  // ╰🔒・⌞adminㆍdiscusion⌝
]);

// Text categories excluded from chat analytics tracking & display:
export const EXCLUDED_TEXT_CATEGORY_IDS = new Set([
  '1518987672800989315', // 🔒─── ⋆⋅ADMIN⋅⋆ ───🔒
  '1518974725421007051', // ⛩️─── ⋆⋅GATES⋅⋆ ───⛩️
  '1518988637520527471', // ⚠️─── ⋆⋅INTEGRITAS⋅⋆ ───⚠️
  '1519695718548377680'  // 🤝─── ⋆⋅PARTNERSHIP⋅⋆ ───🤝
]);

// Specific text channels excluded from chat analytics tracking & display:
export const EXCLUDED_TEXT_CHANNEL_IDS = new Set([
  '1518985614106689537', // ╭⚙️・⌞voiceㆍsetup⌝
  '1518985825336037537', // ┊🎧・⌞musicㆍrequest⌝
  // Known channels under excluded categories (fallback before parentId sync)
  '1518987999595991060', // ┊🔒・⌞adminㆍchat⌝
  '1518988135693025390', // ┊🔒・⌞adminㆍshared⌝
  '1520375707593871491', // ┊🔒・⌞adminㆍrules⌝
  '1528812132873932932', // ╭🔒・⌞adminㆍannounce⌝
  '1518989248538087535', // ┊🔒・⌞botㆍsetup⌝
  '1529040902469714051', // ╭🔒・⌞messageㆍlogs⌝
  '1529041122360295635', // ┊🔒・⌞activityㆍlogs⌝
  '1529041225699823797', // ╰🔒・⌞serverㆍlogs⌝
  '1518989007202160711', // ┊⛔・⌞keputusan⌝
  '1518988787630211293', // ╭⚠️・⌞laporan⌝
  '1518974725421007053', // ╭👋・⌞welcome⌝
  '1518977671718240276', // ╰👋・⌞goodbye⌝
  '1518975670858940466', // ┊📕・⌞rules⌝
  '1518977295266611230', // ┊📍・⌞roles⌝
  '1518977629359968399', // ┊💭・⌞feedback⌝
  '1518978522117312552', // ┊❗・⌞announcements⌝
  '1519697574561583204', // ╭📌・⌞infoㆍpartner⌝
  '1519697883815870474', // ┊⭐・⌞eventㆍpartner⌝
  '1519996302182584330'  // ┊💬・⌞chatㆍpartner⌝
]);

export function normalizeVoiceChannelKey(channelName = '') {
  const safe = String(channelName || '')
    .trim()
    .toLowerCase()
    .replace(/[.\s/\\~*[\]]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return safe || 'unknown_voice';
}

export function isExcludedVoiceChannel(channelId, channelName = '') {
  if (channelId && EXCLUDED_VOICE_CHANNEL_IDS.has(String(channelId))) {
    return true;
  }
  const normalized = String(channelName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!normalized) return false;

  if (normalized.includes('custom voice') || normalized.includes('customvoice')) return true;
  if (/\bafk\b/.test(normalized)) return true;
  if (/admin\s*discus+ion/.test(normalized)) return true;

  return false;
}

export function isExcludedTextChannel(channelId, channelName = '', parentId = null) {
  if (parentId && EXCLUDED_TEXT_CATEGORY_IDS.has(String(parentId))) {
    return true;
  }
  if (channelId && EXCLUDED_TEXT_CHANNEL_IDS.has(String(channelId))) {
    return true;
  }
  const normalized = String(channelName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!normalized) return false;

  if (normalized.includes('voice setup') || normalized.includes('music request')) return true;
  if (/\badmin\b/.test(normalized) || /\bpartner\b/.test(normalized)) return true;
  return false;
}
