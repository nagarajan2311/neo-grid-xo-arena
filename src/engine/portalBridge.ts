import {
  EMPTY_STATS,
  type BlitzSeconds,
  type GameSettings,
  type GridSize,
  type MatchSummary,
  type PlayerAccount,
  type PlayerStats,
} from '../types/game';

const ACCOUNT_STORAGE_KEY = 'nexora_neogrid_linked_account_v1';
const UNIFIED_NEXORA_STORAGE_KEYS = [
  'nexora_unified_player_v1',
  'nexora_game_zone_user',
  'nexora_game_zone_auth',
  'nexora_systems_user',
  'nexora_systems_auth',
  'nexora_unified_auth',
  'nexora_user',
  'nexora_auth',
  'nexora_session',
  'nexora_account',
  'nexora_player',
  'nexora_current_user',
  'gamezone_user',
  'nexoraUser',
  'currentUser',
  ACCOUNT_STORAGE_KEY,
];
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

function tryDecodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.trim().split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function extractAccountFromUnknownObject(
  rawObj: unknown,
  defaultSource: 'portal' | 'local-demo' = 'portal'
): PlayerAccount | null {
  if (!rawObj || typeof rawObj !== 'object') return null;
  const obj = rawObj as Record<string, unknown>;

  // Explicit logged-out state
  if (obj.isLoggedIn === false || obj.authenticated === false || obj.loggedIn === false) {
    return null;
  }

  // Unwrap nested user/player/account/session containers if present
  const candidate =
    (obj.player && typeof obj.player === 'object' ? (obj.player as Record<string, unknown>) : null) ||
    (obj.user && typeof obj.user === 'object' ? (obj.user as Record<string, unknown>) : null) ||
    (obj.account && typeof obj.account === 'object' ? (obj.account as Record<string, unknown>) : null) ||
    (obj.profile && typeof obj.profile === 'object' ? (obj.profile as Record<string, unknown>) : null) ||
    (obj.session && typeof obj.session === 'object' ? (obj.session as Record<string, unknown>) : null) ||
    (obj.data && typeof obj.data === 'object' ? (obj.data as Record<string, unknown>) : null) ||
    obj;

  if (
    candidate.isLoggedIn === false ||
    candidate.authenticated === false ||
    candidate.loggedIn === false
  ) {
    return null;
  }

  const rawEmail =
    typeof candidate.email === 'string' && candidate.email.includes('@')
      ? candidate.email.split('@')[0]
      : '';

  const rawName =
    (typeof candidate.username === 'string' && candidate.username) ||
    (typeof candidate.displayName === 'string' && candidate.displayName) ||
    (typeof candidate.name === 'string' && candidate.name) ||
    (typeof candidate.playerName === 'string' && candidate.playerName) ||
    (typeof candidate.gamerTag === 'string' && candidate.gamerTag) ||
    (typeof candidate.handle === 'string' && candidate.handle) ||
    (typeof candidate.nickname === 'string' && candidate.nickname) ||
    rawEmail ||
    '';

  const rawId =
    (typeof candidate.id === 'string' && candidate.id) ||
    (typeof candidate.userId === 'string' && candidate.userId) ||
    (typeof candidate.uid === 'string' && candidate.uid) ||
    (typeof candidate.playerId === 'string' && candidate.playerId) ||
    (typeof candidate.nexoraId === 'string' && candidate.nexoraId) ||
    (typeof candidate.sub === 'string' && candidate.sub) ||
    (typeof candidate.id === 'number' && String(candidate.id)) ||
    (typeof candidate.userId === 'number' && String(candidate.userId)) ||
    '';

  if (!rawName && !rawId) {
    // Check if there is a JWT token inside the object
    const tokenStr =
      (typeof candidate.token === 'string' && candidate.token) ||
      (typeof candidate.accessToken === 'string' && candidate.accessToken) ||
      (typeof candidate.idToken === 'string' && candidate.idToken) ||
      '';
    if (tokenStr) {
      const decoded = tryDecodeJwtPayload(tokenStr);
      if (decoded) {
        return extractAccountFromUnknownObject(decoded, 'portal');
      }
    }
    return null;
  }

  // Ignore guest placeholders
  if (
    (rawId.toLowerCase() === 'guest' || rawName.toLowerCase() === 'guest player') &&
    candidate.isLoggedIn !== true
  ) {
    return null;
  }

  const username = sanitizeUsername(rawName || rawId);
  const id = sanitizeId(rawId, username);
  const avatarVal = Number(candidate.avatarIndex ?? candidate.avatar ?? 0);
  const source: 'portal' | 'local-demo' =
    candidate.source === 'local-demo' ? 'local-demo' : defaultSource;

  return {
    isLoggedIn: true,
    source,
    id,
    username,
    avatarIndex: Number.isFinite(avatarVal) ? Math.abs(avatarVal) % 6 : username.length % 6,
  };
}

function readUnifiedNexoraStorageAccount(): PlayerAccount | null {
  if (typeof window === 'undefined') return null;

  const storages: Storage[] = [];
  try {
    if (window.localStorage) storages.push(window.localStorage);
  } catch {
    // ignore
  }
  try {
    if (window.sessionStorage) storages.push(window.sessionStorage);
  } catch {
    // ignore
  }
  // If embedded in a same-origin Nexora Systems Game Zone parent frame, also check parent storage & globals
  try {
    if (window.parent && window.parent !== window) {
      const parentWin = window.parent as Window & Record<string, unknown>;
      const parentGlobalUser =
        parentWin.NEXORA_USER ||
        parentWin.nexoraUser ||
        parentWin.NEXORA_AUTH ||
        parentWin.nexoraAuth ||
        parentWin.GAME_ZONE_USER;
      if (parentGlobalUser) {
        const fromParentGlobal = extractAccountFromUnknownObject(parentGlobalUser, 'portal');
        if (fromParentGlobal) return fromParentGlobal;
      }
      if (window.parent.localStorage) {
        storages.unshift(window.parent.localStorage);
      }
    }
  } catch {
    // Cross-origin parent frame; postMessage handles this
  }

  // Check window globals injected by Nexora Systems Game Zone wrapper
  try {
    const selfWin = window as unknown as Record<string, unknown>;
    const globalUser =
      selfWin.NEXORA_USER ||
      selfWin.nexoraUser ||
      selfWin.NEXORA_AUTH ||
      selfWin.nexoraAuth ||
      selfWin.GAME_ZONE_USER;
    if (globalUser) {
      const fromGlobal = extractAccountFromUnknownObject(globalUser, 'portal');
      if (fromGlobal) return fromGlobal;
    }
  } catch {
    // ignore
  }

  for (const storage of storages) {
    for (const key of UNIFIED_NEXORA_STORAGE_KEYS) {
      try {
        const raw = storage.getItem(key);
        if (!raw) continue;
        const trimmed = raw.trim();
        if (trimmed.startsWith('{')) {
          const parsed = JSON.parse(trimmed);
          const defaultSource = key === ACCOUNT_STORAGE_KEY ? 'local-demo' : 'portal';
          const acct = extractAccountFromUnknownObject(parsed, defaultSource);
          if (acct) return acct;
        } else if (trimmed.split('.').length === 3) {
          const decoded = tryDecodeJwtPayload(trimmed);
          const acct = extractAccountFromUnknownObject(decoded, 'portal');
          if (acct) return acct;
        }
      } catch {
        // ignore malformed storage entry
      }
    }
  }

  return null;
}

export function detectInitialAccount(): PlayerAccount {
  if (typeof window === 'undefined') return GUEST_ACCOUNT;

  // 1. Check URL query params & hash params supplied by Nexora Systems Game Zone portal
  const searchStr = window.location.search || '';
  const hashQueryIdx = window.location.hash.indexOf('?');
  const hashStr = hashQueryIdx >= 0 ? window.location.hash.slice(hashQueryIdx) : '';
  const params = new URLSearchParams(searchStr || hashStr);

  const urlToken =
    params.get('nexoraToken') ||
    params.get('authToken') ||
    params.get('token') ||
    params.get('jwt');

  const urlUser =
    params.get('username') ||
    params.get('nexoraUser') ||
    params.get('player') ||
    params.get('user') ||
    params.get('displayName') ||
    params.get('handle') ||
    params.get('gamerTag') ||
    params.get('name');
  const urlId =
    params.get('userId') ||
    params.get('nexoraId') ||
    params.get('uid') ||
    params.get('playerId') ||
    params.get('accountId') ||
    params.get('id');
  const urlAvatar = Number(params.get('avatar') || params.get('avatarIndex') || 0);

  if (urlUser || urlId) {
    const username = sanitizeUsername(urlUser || urlId);
    const detected: PlayerAccount = {
      isLoggedIn: true,
      source: 'portal',
      id: sanitizeId(urlId, username),
      username,
      avatarIndex: Number.isFinite(urlAvatar) ? Math.abs(urlAvatar) % 6 : 0,
    };
    persistLinkedAccount(detected);
    return detected;
  }

  if (urlToken) {
    const decoded = tryDecodeJwtPayload(urlToken);
    const fromJwt = extractAccountFromUnknownObject(decoded, 'portal');
    if (fromJwt) {
      persistLinkedAccount(fromJwt);
      return fromJwt;
    }
  }

  // 2. Check Nexora Systems Game Zone unified login storage keys & previously linked account
  const storedAccount = readUnifiedNexoraStorageAccount();
  if (storedAccount) {
    return storedAccount;
  }

  return GUEST_ACCOUNT;
}

export function persistLinkedAccount(account: PlayerAccount | null): void {
  try {
    if (!account || !account.isLoggedIn) {
      window.localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      window.localStorage.removeItem('nexora_unified_player_v1');
    } else {
      const serialized = JSON.stringify(account);
      window.localStorage.setItem(ACCOUNT_STORAGE_KEY, serialized);
      window.localStorage.setItem('nexora_unified_player_v1', serialized);
    }
  } catch {
    // Ignore storage errors
  }

  // Broadcast across tabs/games in Nexora Systems Game Zone
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('nexora_unified_auth');
      bc.postMessage({
        type: account && account.isLoggedIn ? 'NEXORA_AUTH' : 'NEXORA_LOGOUT',
        gameId: 'nexus-xo-arena',
        player: account && account.isLoggedIn ? account : null,
      });
      bc.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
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
  const hexRegex = /^#[0-9a-fA-F]{6}$/;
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
      customXColor:
        typeof parsed.customXColor === 'string' && hexRegex.test(parsed.customXColor)
          ? parsed.customXColor
          : undefined,
      customOColor:
        typeof parsed.customOColor === 'string' && hexRegex.test(parsed.customOColor)
          ? parsed.customOColor
          : undefined,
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
    if (typeof window !== 'undefined' && window.opener) {
      window.opener.postMessage(payload, '*');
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
    supportsUnifiedAuth: true,
  });
  // Request current unified login session from Nexora Systems Game Zone host
  postToPortal({
    type: 'NEXORA_GET_AUTH',
    gameId: 'nexus-xo-arena',
  });
  postToPortal({
    type: 'NEXORA_REQUEST_SESSION',
    gameId: 'nexus-xo-arena',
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

const LOGOUT_MESSAGE_TYPES = new Set([
  'NEXORA_LOGOUT',
  'PLAYER_LOGOUT',
  'GAME_ZONE_LOGOUT',
  'NEXORA_GAME_ZONE_LOGOUT',
  'NEXORA_SIGNOUT',
  'USER_LOGGED_OUT',
  'AUTH_LOGOUT',
  'UNIFIED_LOGOUT',
]);

const AUTH_MESSAGE_TYPES = new Set([
  'NEXORA_AUTH',
  'NEXORA_LOGIN_SUCCESS',
  'NEXORA_USER',
  'NEXORA_SESSION',
  'NEXORA_AUTH_STATE',
  'NEXORA_UNIFIED_AUTH',
  'NEXORA_SYNC_USER',
  'NEXORA_PLAYER',
  'NEXORA_GAME_ZONE_AUTH',
  'GAME_ZONE_AUTH',
  'GAME_ZONE_USER',
  'PLAYER_SESSION',
  'AUTH_STATE',
  'USER_LOGGED_IN',
  'SET_USER',
  'SYNC_AUTH',
  'PORTAL_AUTH',
  'UNIFIED_LOGIN',
]);

export function subscribePortalAuth(
  onAuthChange: (account: PlayerAccount | null, remoteProgress?: Partial<PlayerStats>) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handlePayload = (data: Record<string, unknown> | null) => {
    if (!data || typeof data !== 'object') return;

    const rawType = typeof data.type === 'string' ? data.type.trim().toUpperCase() : '';

    if (LOGOUT_MESSAGE_TYPES.has(rawType)) {
      onAuthChange(null);
      return;
    }

    const isKnownAuthType =
      AUTH_MESSAGE_TYPES.has(rawType) ||
      (rawType.startsWith('NEXORA_') &&
        (rawType.includes('AUTH') ||
          rawType.includes('USER') ||
          rawType.includes('LOGIN') ||
          rawType.includes('SESSION') ||
          rawType.includes('PLAYER')));

    if (!isKnownAuthType) return;

    // If explicitly marked logged out inside an auth state sync message
    if (
      data.isLoggedIn === false ||
      data.authenticated === false ||
      (data.user === null && data.player === undefined) ||
      (data.player === null && data.user === undefined)
    ) {
      onAuthChange(null);
      return;
    }

    const account = extractAccountFromUnknownObject(data, 'portal');
    if (!account) return;

    const progress =
      data.progress && typeof data.progress === 'object'
        ? (data.progress as Partial<PlayerStats>)
        : undefined;

    onAuthChange(account, progress);
  };

  const messageHandler = (event: MessageEvent) => {
    let payload: Record<string, unknown> | null = null;
    if (typeof event.data === 'string' && event.data.trim().startsWith('{')) {
      try {
        payload = JSON.parse(event.data) as Record<string, unknown>;
      } catch {
        return;
      }
    } else if (event.data && typeof event.data === 'object') {
      payload = event.data as Record<string, unknown>;
    }
    handlePayload(payload);
  };

  // Cross-tab / same-origin Nexora Systems Game Zone storage listener
  const storageHandler = (event: StorageEvent) => {
    if (!event.key || !UNIFIED_NEXORA_STORAGE_KEYS.includes(event.key)) return;
    const synced = readUnifiedNexoraStorageAccount();
    onAuthChange(synced);
  };

  // Re-check unified storage whenever window/tab regains focus
  const focusHandler = () => {
    const synced = readUnifiedNexoraStorageAccount();
    if (synced) {
      onAuthChange(synced);
    }
  };

  // BroadcastChannel listener for Nexora Systems Game Zone unified login
  let bc1: BroadcastChannel | null = null;
  let bc2: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc1 = new BroadcastChannel('nexora_unified_auth');
      bc1.onmessage = (ev) => {
        if (ev.data && typeof ev.data === 'object') {
          handlePayload(ev.data as Record<string, unknown>);
        }
      };
      bc2 = new BroadcastChannel('nexora_game_zone');
      bc2.onmessage = (ev) => {
        if (ev.data && typeof ev.data === 'object') {
          handlePayload(ev.data as Record<string, unknown>);
        }
      };
    }
  } catch {
    // ignore BroadcastChannel errors
  }

  window.addEventListener('message', messageHandler);
  window.addEventListener('storage', storageHandler);
  window.addEventListener('focus', focusHandler);

  return () => {
    window.removeEventListener('message', messageHandler);
    window.removeEventListener('storage', storageHandler);
    window.removeEventListener('focus', focusHandler);
    bc1?.close();
    bc2?.close();
  };
}

export interface PortalRoomContext {
  roomCode: string | null;
  gridSize: GridSize | null;
  blitzSeconds: BlitzSeconds | null;
  role: 'host' | 'guest' | 'auto';
  inviterName: string | null;
}

export function detectPortalRoomContext(): PortalRoomContext {
  if (typeof window === 'undefined') {
    return { roomCode: null, gridSize: null, blitzSeconds: null, role: 'auto', inviterName: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawRoom =
    params.get('room') ||
    params.get('roomId') ||
    params.get('chatRoom') ||
    params.get('chatRoomId') ||
    params.get('invite') ||
    params.get('matchId') ||
    params.get('code');

  const rawGrid = Number(params.get('grid') || params.get('gridSize') || 0);
  const gridSize: GridSize | null = rawGrid === 6 ? 6 : rawGrid === 9 ? 9 : rawGrid === 3 ? 3 : null;

  const rawBlitz = Number(params.get('blitz') || params.get('timer') || -1);
  const blitzSeconds: BlitzSeconds | null =
    rawBlitz === 5 || rawBlitz === 10 || rawBlitz === 30 || rawBlitz === 0
      ? (rawBlitz as BlitzSeconds)
      : null;

  const rawRole = (params.get('role') || '').toLowerCase();
  const role: 'host' | 'guest' | 'auto' =
    rawRole === 'host' || rawRole === 'x'
      ? 'host'
      : rawRole === 'guest' || rawRole === 'o'
        ? 'guest'
        : 'auto';

  const inviterName = params.get('inviter') || params.get('host') || params.get('opponent');

  return {
    roomCode: rawRoom ? rawRoom.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24) : null,
    gridSize,
    blitzSeconds,
    role,
    inviterName: inviterName ? sanitizeUsername(inviterName) : null,
  };
}

export function buildInviteShareLink(
  roomCode: string,
  gridSize: GridSize,
  blitzSeconds: BlitzSeconds,
  inviterUsername: string
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('room', roomCode);
  url.searchParams.set('grid', String(gridSize));
  if (blitzSeconds > 0) {
    url.searchParams.set('blitz', String(blitzSeconds));
  }
  url.searchParams.set('inviter', inviterUsername);
  return url.toString();
}

export function sendPortalPvPInvite(
  account: PlayerAccount,
  roomCode: string,
  gridSize: GridSize,
  blitzSeconds: BlitzSeconds,
  targetPlayer?: string
): void {
  const inviteUrl = buildInviteShareLink(roomCode, gridSize, blitzSeconds, account.username);
  postToPortal({
    type: 'NEXORA_PVP_INVITE',
    action: 'INVITE_TO_MATCH',
    gameId: 'nexus-xo-arena',
    roomCode,
    chatRoomId: roomCode,
    gridSize,
    blitzSeconds,
    hostId: account.id,
    hostUsername: account.username,
    targetPlayer: targetPlayer || null,
    inviteUrl,
    timestamp: Date.now(),
  });
}

export function requestPortalInviteDialog(
  account: PlayerAccount,
  roomCode: string,
  gridSize: GridSize,
  blitzSeconds: BlitzSeconds
): void {
  const inviteUrl = buildInviteShareLink(roomCode, gridSize, blitzSeconds, account.username);
  postToPortal({
    type: 'NEXORA_OPEN_INVITE_MODAL',
    gameId: 'nexus-xo-arena',
    roomCode,
    chatRoomId: roomCode,
    gridSize,
    blitzSeconds,
    hostId: account.id,
    hostUsername: account.username,
    inviteUrl,
  });
}

export function sendPortalPvPMove(
  account: PlayerAccount,
  roomCode: string,
  index: number,
  mark: 'X' | 'O'
): void {
  postToPortal({
    type: 'NEXORA_PVP_MOVE',
    gameId: 'nexus-xo-arena',
    roomCode,
    chatRoomId: roomCode,
    playerId: account.id,
    username: account.username,
    index,
    mark,
    timestamp: Date.now(),
  });
}

export interface IncomingPortalPvPEvent {
  kind: 'join_room' | 'invite_received' | 'remote_move' | 'rematch';
  roomCode: string;
  gridSize?: GridSize;
  blitzSeconds?: BlitzSeconds;
  fromUsername?: string;
  moveIndex?: number;
  mark?: 'X' | 'O';
}

export function subscribePortalPvP(
  onEvent: (ev: IncomingPortalPvPEvent) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: MessageEvent) => {
    const data = event.data as Record<string, unknown> | null;
    if (!data || typeof data !== 'object') return;

    const msgType = typeof data.type === 'string' ? data.type : '';

    // 1. Parent portal tells the game to join/sync an existing chat room or accepted invitation
    if (
      msgType === 'NEXORA_JOIN_ROOM' ||
      msgType === 'NEXORA_CHAT_ROOM' ||
      msgType === 'NEXORA_INVITE_ACCEPTED' ||
      msgType === 'ARENA_JOIN_ROOM' ||
      msgType === 'JOIN_CHAT_ROOM'
    ) {
      const rawCode =
        (typeof data.roomCode === 'string' && data.roomCode) ||
        (typeof data.chatRoomId === 'string' && data.chatRoomId) ||
        (typeof data.roomId === 'string' && data.roomId) ||
        (typeof data.room === 'string' && data.room) ||
        '';
      if (!rawCode) return;
      const roomCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
      const rawGrid = Number(data.gridSize ?? data.grid ?? 3);
      const gridSize: GridSize = rawGrid === 6 ? 6 : rawGrid === 9 ? 9 : 3;
      const rawBlitz = Number(data.blitzSeconds ?? data.blitz ?? 0);
      const blitzSeconds: BlitzSeconds =
        rawBlitz === 5 || rawBlitz === 10 || rawBlitz === 30 ? (rawBlitz as BlitzSeconds) : 0;

      onEvent({
        kind: 'join_room',
        roomCode,
        gridSize,
        blitzSeconds,
        fromUsername:
          typeof data.opponentUsername === 'string'
            ? sanitizeUsername(data.opponentUsername)
            : typeof data.hostUsername === 'string'
              ? sanitizeUsername(data.hostUsername)
              : undefined,
      });
      return;
    }

    // 2. Incoming PvP invitation inside the chat room / portal
    if (
      msgType === 'NEXORA_PVP_INVITE' ||
      msgType === 'ARENA_PVP_INVITE' ||
      msgType === 'CHAT_ROOM_INVITE'
    ) {
      const rawCode =
        (typeof data.roomCode === 'string' && data.roomCode) ||
        (typeof data.chatRoomId === 'string' && data.chatRoomId) ||
        (typeof data.roomId === 'string' && data.roomId) ||
        '';
      if (!rawCode) return;
      const roomCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
      const rawGrid = Number(data.gridSize ?? data.grid ?? 3);
      const gridSize: GridSize = rawGrid === 6 ? 6 : rawGrid === 9 ? 9 : 3;
      const rawBlitz = Number(data.blitzSeconds ?? data.blitz ?? 0);
      const blitzSeconds: BlitzSeconds =
        rawBlitz === 5 || rawBlitz === 10 || rawBlitz === 30 ? (rawBlitz as BlitzSeconds) : 0;

      onEvent({
        kind: 'invite_received',
        roomCode,
        gridSize,
        blitzSeconds,
        fromUsername:
          typeof data.hostUsername === 'string'
            ? sanitizeUsername(data.hostUsername)
            : typeof data.from === 'string'
              ? sanitizeUsername(data.from)
              : 'Arena Player',
      });
      return;
    }

    // 3. Portal-relayed move inside chat room
    if (msgType === 'NEXORA_PVP_MOVE' || msgType === 'ARENA_PVP_MOVE') {
      const rawCode =
        (typeof data.roomCode === 'string' && data.roomCode) ||
        (typeof data.chatRoomId === 'string' && data.chatRoomId) ||
        '';
      const index = Number(data.index);
      if (!Number.isInteger(index) || index < 0) return;
      onEvent({
        kind: 'remote_move',
        roomCode: rawCode.trim().toUpperCase(),
        moveIndex: index,
        mark: data.mark === 'O' ? 'O' : 'X',
        fromUsername: typeof data.username === 'string' ? sanitizeUsername(data.username) : undefined,
      });
    }
  };

  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}

export function sendPortalChatMessage(
  account: PlayerAccount,
  text: string,
  roomCode?: string | null
): void {
  if (!account.isLoggedIn) return;
  postToPortal({
    type: 'NEXORA_CHAT_MESSAGE',
    gameId: 'nexus-xo-arena',
    roomCode: roomCode || null,
    chatRoomId: roomCode || null,
    playerId: account.id,
    username: account.username,
    text,
    timestamp: Date.now(),
  });
}

export function subscribePortalChat(
  onIncomingChat: (
    sender: string,
    text: string,
    timestamp: number,
    inviteRoomCode?: string,
    inviteGridSize?: GridSize
  ) => void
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
    const inviteCode =
      typeof data.inviteRoomCode === 'string'
        ? data.inviteRoomCode.trim().toUpperCase()
        : undefined;
    const rawGrid = Number(data.inviteGridSize || 0);
    const inviteGrid: GridSize | undefined =
      rawGrid === 3 || rawGrid === 6 || rawGrid === 9 ? (rawGrid as GridSize) : undefined;

    onIncomingChat(sanitizeUsername(rawSender), rawText, ts, inviteCode, inviteGrid);
  };

  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}
