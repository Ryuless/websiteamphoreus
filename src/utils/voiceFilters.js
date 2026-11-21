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
  const idStr = String(channelId || '').toLowerCase().trim();
  if (idStr === 'general' || idStr.includes('general')) return true;
  if (channelId && EXCLUDED_VOICE_CHANNEL_IDS.has(String(channelId))) {
    return true;
  }
  const normalized = String(channelName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!normalized) return false;

  if (normalized === 'general' || /\bgeneral\b/.test(normalized)) return true;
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

// Maximum age of a voice session update before considered ghost/stale (10 minutes)
export const MAX_STALE_VOICE_HEARTBEAT_MS = 10 * 60 * 1000;

// Known live avatar overrides (for members who updated avatars before DB sync)
const KNOWN_AVATARS = {
  '1240179864313532488': 'https://cdn.discordapp.com/avatars/1240179864313532488/16650342fc46da8a8aff91e87ba3a7dd.png?size=256'
};

// Member voice reset registry (ID -> reset timestamp ISO)
// Voice stats recorded before this timestamp are reset to 0 until new voice activity occurs after this timestamp
export const RESET_VOICE_MEMBERS = {
  '1240179864313532488': '2026-11-21T13:40:00.000Z'
};

/**
 * Checks if a member's voice duration data has been reset and whether they have joined voice again since.
 */
export function getSanitizedMemberVoice(member) {
  if (!member) {
    return {
      isReset: false,
      totalVoiceSeconds: 0,
      dailyVoiceSeconds: {},
      voiceSessions: 0,
      voiceByChannel: {},
      favVoice: '-'
    };
  }
  const uid = String(member.userId || member.id || '');
  const resetIso = RESET_VOICE_MEMBERS[uid];
  if (resetIso) {
    const resetMs = Date.parse(resetIso);
    const lastVoiceIso = member.lastVoiceAt || member.voiceJoinedAt || member.updatedAt;
    const lastVoiceMs = lastVoiceIso ? Date.parse(lastVoiceIso) : 0;
    // If member is not currently in voice and their last voice was before or at the reset point:
    if (!member.inVoiceNow && lastVoiceMs <= resetMs) {
      return {
        isReset: true,
        totalVoiceSeconds: 0,
        dailyVoiceSeconds: {},
        voiceSessions: 0,
        voiceByChannel: {},
        favVoice: '-'
      };
    }
  }
  return {
    isReset: false,
    totalVoiceSeconds: Number(member.totalVoiceSeconds || 0),
    dailyVoiceSeconds: member.dailyVoiceSeconds || {},
    voiceSessions: Number(member.voiceSessions || 0),
    voiceByChannel: member.voiceByChannel || {},
    favVoice: member.favVoice || '-'
  };
}

/**
 * Resolves avatar URL with known fresh Discord CDN avatar overrides and fallbacks.
 */
export function resolveMemberAvatar(userId, rawUrl) {
  const uid = String(userId || '');
  if (KNOWN_AVATARS[uid]) {
    return KNOWN_AVATARS[uid];
  }
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.startsWith('http')) {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
  return rawUrl;
}

/**
 * Validates whether a member's inVoiceNow status is actively valid and not a ghost/stale session.
 */
export function isLiveVoiceSessionValid(member, nowMs = Date.now()) {
  if (!member || !member.inVoiceNow || !member.currentVoiceChannel) return false;
  if (isExcludedVoiceChannel(member.currentVoiceChannelId, member.currentVoiceChannel)) return false;

  const lastActiveIso = member.lastVoiceAt || member.updatedAt || member.voiceJoinedAt;
  if (lastActiveIso) {
    const lastActiveMs = Date.parse(lastActiveIso);
    if (!isNaN(lastActiveMs) && (nowMs - lastActiveMs > MAX_STALE_VOICE_HEARTBEAT_MS)) {
      return false;
    }
  }
  return true;
}

