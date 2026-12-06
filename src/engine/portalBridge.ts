import {
  EMPTY_STATS,
  type GameSettings,
  type MatchSummary,
  type PlayerAccount,
  type PlayerStats,
} from '../types/game';

const ACCOUNT_STORAGE_KEY = 'nexora_neogrid_linked_account_v1';
const SETTINGS_STORAGE_KEY = 'nexora_neogrid_settings_v1';
const STATS_PREFIX = 'nexora_neogrid_progress_v1_';

export const GUEST_ACCOUNT: PlayerAccount = {
  isLoggedIn: false,
  source: 'guest',
  id: 'guest',
  username: 'Guest Player',
  avatarIndex: 0,
};

export function isEmbeddedInPortal(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

function sanitizeUsername(raw: string | null | undefined): string {
  const cleaned = (raw || '').trim().replace(/\s+/g, ' ').slice(0, 20);
  return cleaned || 'Player';
}

function sanitizeId(raw: string | null | undefined, fallbackName: string): string {
  const cleaned = (raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  if (cleaned) return cleaned;
  return `user_${fallbackName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'player'}`;
}

export function detectInitialAccount(): PlayerAccount {
  if (typeof window === 'undefined') return GUEST_ACCOUNT;

  // 1. Check URL query params supplied by the parent portal (e.g., ?userId=...&username=...)
  const params = new URLSearchParams(window.location.search);
  const urlUser =
    params.get('username') ||
    params.get('player') ||
    params.get('user') ||
    params.get('name');
  const urlId = params.get('userId') || params.get('uid') || params.get('id');
  const urlAvatar = Number(params.get('avatar') || 0);

  if (urlUser || urlId) {
    const username = sanitizeUsername(urlUser || urlId);
    return {
      isLoggedIn: true,
      source: 'portal',
      id: sanitizeId(urlId, username),
      username,
      avatarIndex: Number.isFinite(urlAvatar) ? Math.abs(urlAvatar) % 6 : 0,
    };
  }

  // 2. Check previously linked standalone/portal account in localStorage
  try {
    const raw = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerAccount>;
      if (parsed && parsed.isLoggedIn && parsed.id && parsed.username) {
        return {
          isLoggedIn: true,
          source: parsed.source === 'portal' ? 'portal' : 'local-demo',
          id: sanitizeId(parsed.id, parsed.username),
          username: sanitizeUsername(parsed.username),
          avatarIndex: typeof parsed.avatarIndex === 'number' ? parsed.avatarIndex % 6 : 0,
        };
      }
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }

  return GUEST_ACCOUNT;
}

export function persistLinkedAccount(account: PlayerAccount | null): void {
  try {
    if (!account || !account.isLoggedIn) {
      window.localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadAccountProgress(accountId: string): PlayerStats {
  try {
    const raw = window.localStorage.getItem(`${STATS_PREFIX}${accountId}`);
    if (!raw) return { ...EMPTY_STATS, recentMatches: [] };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      wins: Number(parsed.wins) || 0,
      losses: Number(parsed.losses) || 0,
      draws: Number(parsed.draws) || 0,
      plays: Number(parsed.plays) || 0,
      streak: Number(parsed.streak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      points: Number(parsed.points) || 0,
      recentMatches: Array.isArray(parsed.recentMatches) ? parsed.recentMatches.slice(0, 12) : [],
    };
  } catch {
    return { ...EMPTY_STATS, recentMatches: [] };
  }
}

export function saveAccountProgress(account: PlayerAccount, stats: PlayerStats): void {
  if (!account.isLoggedIn) return;
  try {
    window.localStorage.setItem(`${STATS_PREFIX}${account.id}`, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }

  postToPortal({
    type: 'NEXORA_SAVE_PROGRESS',
    gameId: 'nexus-xo-arena',
    playerId: account.id,
    username: account.username,
    progress: stats,
  });
}

export function mergeGuestStatsIntoAccount(saved: PlayerStats, guest: PlayerStats): PlayerStats {
  if (guest.plays === 0) return saved;
  const combinedMatches = [...guest.recentMatches, ...saved.recentMatches].slice(0, 12);
  return {
    wins: saved.wins + guest.wins,
    losses: saved.losses + guest.losses,
    draws: saved.draws + guest.draws,
    plays: saved.plays + guest.plays,
    streak: guest.streak > 0 ? saved.streak + guest.streak : 0,
    bestStreak: Math.max(saved.bestStreak, guest.bestStreak, saved.streak + guest.streak),
    points: saved.points + guest.points,
    recentMatches: combinedMatches,
  };
}

export function loadSettings(): GameSettings {
  const validThemes = new Set(['nexora', 'arcade', 'mint', 'amber']);
  const defaults: GameSettings = {
    theme: 'nexora',
    soundEnabled: true,
    soundVolume: 0.55,
    musicTrack: 'off',
    musicVolume: 0.3,
  };
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      theme: parsed.theme && validThemes.has(parsed.theme) ? parsed.theme : defaults.theme,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      soundVolume: typeof parsed.soundVolume === 'number' ? parsed.soundVolume : defaults.soundVolume,
      musicTrack: parsed.musicTrack || defaults.musicTrack,
      musicVolume: typeof parsed.musicVolume === 'number' ? parsed.musicVolume : defaults.musicVolume,
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function postToPortal(payload: Record<string, unknown>): void {
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(payload, '*');
    }
  } catch {
    // Cross-origin safety
  }
}

export function notifyPortalGameReady(): void {
  postToPortal({
    type: 'NEXORA_GAME_READY',
    gameId: 'nexus-xo-arena',
    title: 'NEXUS XO ARENA',
    supportsGuestPlay: true,
  });
}

export function notifyPortalMatchComplete(
  account: PlayerAccount,
  summary: MatchSummary,
  stats: PlayerStats
): void {
  postToPortal({
    type: 'NEXORA_MATCH_COMPLETE',
    gameId: 'nexus-xo-arena',
    isLoggedIn: account.isLoggedIn,
    playerId: account.isLoggedIn ? account.id : null,
    username: account.username,
    match: summary,
    totals: {
      wins: stats.wins,
      plays: stats.plays,
      streak: stats.streak,
      bestStreak: stats.bestStreak,
      points: stats.points,
    },
  });
}

export function requestPortalLogin(guestStats: PlayerStats): void {
  postToPortal({
    type: 'NEXORA_REQUEST_LOGIN',
    gameId: 'nexus-xo-arena',
    reason: 'save_progress',
    pendingGuestProgress: guestStats,
  });
}

export function subscribePortalAuth(
  onAuthChange: (account: PlayerAccount | null, remoteProgress?: Partial<PlayerStats>) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: MessageEvent) => {
    const data = event.data as Record<string, unknown> | null;
    if (!data || typeof data !== 'object') return;

    const msgType = typeof data.type === 'string' ? data.type : '';

    if (msgType === 'NEXORA_LOGOUT' || msgType === 'PLAYER_LOGOUT') {
      onAuthChange(null);
      return;
    }

    if (
      msgType === 'NEXORA_AUTH' ||
      msgType === 'NEXORA_LOGIN_SUCCESS' ||
      msgType === 'PLAYER_SESSION'
    ) {
      const playerObj = (data.player || data.user || data) as Record<string, unknown>;
      const rawName =
        (typeof playerObj.username === 'string' && playerObj.username) ||
        (typeof playerObj.name === 'string' && playerObj.name) ||
        (typeof playerObj.displayName === 'string' && playerObj.displayName) ||
        '';
      const rawId =
        (typeof playerObj.id === 'string' && playerObj.id) ||
        (typeof playerObj.userId === 'string' && playerObj.userId) ||
        (typeof playerObj.uid === 'string' && playerObj.uid) ||
        '';

      if (!rawName && !rawId) return;

      const username = sanitizeUsername(rawName || rawId);
      const id = sanitizeId(rawId, username);
      const avatarVal = Number(playerObj.avatar ?? playerObj.avatarIndex ?? 0);

      const account: PlayerAccount = {
        isLoggedIn: true,
        source: 'portal',
        id,
        username,
        avatarIndex: Number.isFinite(avatarVal) ? Math.abs(avatarVal) % 6 : 0,
      };

      const progress =
        data.progress && typeof data.progress === 'object'
          ? (data.progress as Partial<PlayerStats>)
          : undefined;

      onAuthChange(account, progress);
    }
  };

  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}

export function sendPortalChatMessage(account: PlayerAccount, text: string): void {
  if (!account.isLoggedIn) return;
  postToPortal({
    type: 'NEXORA_CHAT_MESSAGE',
    gameId: 'nexus-xo-arena',
    playerId: account.id,
    username: account.username,
    text,
    timestamp: Date.now(),
  });
}

export function subscribePortalChat(
  onIncomingChat: (sender: string, text: string, timestamp: number) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: MessageEvent) => {
    const data = event.data as Record<string, unknown> | null;
    if (!data || typeof data !== 'object') return;
    if (data.type !== 'NEXORA_CHAT_MESSAGE' && data.type !== 'ARENA_CHAT_MESSAGE') return;

    const rawText = typeof data.text === 'string' ? data.text.trim().slice(0, 140) : '';
    if (!rawText) return;

    const rawSender =
      (typeof data.username === 'string' && data.username) ||
      (typeof data.sender === 'string' && data.sender) ||
      'Arena Player';

    const ts = typeof data.timestamp === 'number' ? data.timestamp : Date.now();
    onIncomingChat(sanitizeUsername(rawSender), rawText, ts);
  };

  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}
