// Discord OAuth2 Authentication Helper for Amphoreus Universe SPA (Vercel & Localhost)

export const DISCORD_CLIENT_ID =
  import.meta.env.VITE_DISCORD_CLIENT_ID || '1563855771563991050';

const OAUTH_STATE_KEY = 'amphoreus_discord_oauth_state';

export function getDiscordRedirectUri() {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/auth/discord/callback`;
}

function generateRandomState() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Builds the Discord OAuth2 Implicit Grant authorize URL and saves CSRF state in sessionStorage.
 * Works directly on static SPA hosting (Vercel / localhost) without exposing any Client Secret.
 */
export function buildDiscordAuthUrl({ returnTo = '/', mode = 'public' } = {}) {
  const state = generateRandomState();
  const redirectUri = getDiscordRedirectUri();

  sessionStorage.setItem(
    OAUTH_STATE_KEY,
    JSON.stringify({
      state,
      returnTo,
      mode,
      createdAt: Date.now()
    })
  );

  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    response_type: 'token',
    redirect_uri: redirectUri,
    scope: 'identify email guilds',
    state
  });

  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

/**
 * Validates and consumes the stored OAuth2 state payload.
 */
export function consumeDiscordOAuthState(returnedState) {
  try {
    const raw = sessionStorage.getItem(OAUTH_STATE_KEY);
    sessionStorage.removeItem(OAUTH_STATE_KEY);
    if (!raw) return { valid: false, returnTo: '/', mode: 'public' };
    const parsed = JSON.parse(raw);
    const isFresh = Date.now() - (parsed.createdAt || 0) < 15 * 60 * 1000;
    const valid = Boolean(returnedState && parsed.state === returnedState && isFresh);
    return {
      valid,
      returnTo: parsed.returnTo || '/',
      mode: parsed.mode || 'public'
    };
  } catch {
    return { valid: false, returnTo: '/', mode: 'public' };
  }
}

/**
 * Parses OAuth2 parameters from window.location.hash or search string.
 */
export function parseDiscordCallbackParams(hash, search) {
  const hashParams = new URLSearchParams((hash || '').replace(/^#/, ''));
  const searchParams = new URLSearchParams((search || '').replace(/^\?/, ''));

  return {
    accessToken: hashParams.get('access_token'),
    tokenType: hashParams.get('token_type') || 'Bearer',
    expiresIn: Number(hashParams.get('expires_in') || 604800),
    state: hashParams.get('state') || searchParams.get('state'),
    error: hashParams.get('error') || searchParams.get('error'),
    errorDescription:
      hashParams.get('error_description') || searchParams.get('error_description')
  };
}

/**
 * Builds high-resolution Discord avatar URL with fallback to Discord default avatar.
 */
export function getDiscordAvatarUrl(user) {
  if (!user) return 'https://cdn.discordapp.com/embed/avatars/0.png';
  if (user.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
  }
  const index = Number((BigInt(user.id || '0') >> 22n) % 6n);
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

export function getDiscordBannerUrl(user) {
  if (!user?.banner) return null;
  const ext = user.banner.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=600`;
}

/**
 * Fetches Discord user identity and guild list using the OAuth2 Bearer token.
 */
export async function fetchDiscordProfile(accessToken) {
  const headers = {
    Authorization: `Bearer ${accessToken}`
  };

  const userRes = await fetch('https://discord.com/api/v10/users/@me', { headers });
  if (!userRes.ok) {
    throw new Error('Gagal mengambil data profil Discord. Token mungkin kedaluwarsa.');
  }
  const user = await userRes.json();

  let guilds = [];
  try {
    const guildsRes = await fetch('https://discord.com/api/v10/users/@me/guilds', { headers });
    if (guildsRes.ok) {
      guilds = await guildsRes.json();
    }
  } catch {
    // Guild fetch is optional enhancement
  }

  return {
    id: user.id,
    username: user.username,
    globalName: user.global_name || user.username,
    displayName: user.global_name || user.username,
    email: user.email || null,
    avatarUrl: getDiscordAvatarUrl(user),
    bannerUrl: getDiscordBannerUrl(user),
    accentColor: user.accent_color ? `#${user.accent_color.toString(16).padStart(6, '0')}` : null,
    guilds: Array.isArray(guilds)
      ? guilds.map((g) => ({ id: g.id, name: g.name, owner: g.owner }))
      : []
  };
}
