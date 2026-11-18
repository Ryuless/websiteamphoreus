// Voice channels excluded from server analytics, accumulation, and UI display:
// - Custom Voice (Join-to-Create trigger channel)
// - AFK Voice
// - Admin Discussion (private staff voice)
export const EXCLUDED_VOICE_CHANNEL_IDS = new Set([
  '1519285615890530317', // ╰🔊・⌞customㆍvoice⌝
  '1518986100108951583', // ┊🔇・⌞afkㆍvoice⌝
  '1518989716773408860'  // ╰🔒・⌞adminㆍdiscusion⌝
]);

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
