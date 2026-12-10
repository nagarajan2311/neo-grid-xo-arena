export type Mark = 'X' | 'O';
export type CellValue = Mark | null;

export type GridSize = 3 | 6 | 9;
export type GameMode = 'bot' | 'local' | 'online';
export type BotDifficulty = 'easy' | 'medium' | 'hard';
export type BlitzSeconds = 0 | 5 | 10 | 30;
export type ArenaThemeId = 'nexora' | 'arcade' | 'mint' | 'amber';
export type MusicTrackId = 'off' | 'eternal' | 'lullaby' | 'serene' | 'yoga';
export type ScreenState = 'TITLE_MENU' | 'GRID_SELECT' | 'PLAYING';
export type CameraPreset = 'isometric' | 'top' | 'angled';

export interface WinResult {
  winner: Mark;
  line: number[];
  reason?: 'line' | 'timeout' | 'forfeit';
}

export interface MoveRecord {
  index: number;
  mark: Mark;
  coord: string;
  moveNumber: number;
}

export interface PublicRoomSummary {
  roomCode: string;
  hostUsername: string;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
}

export interface OnlinePvPRoomState {
  roomCode: string;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
  status: 'waiting' | 'playing' | 'finished';
  myMark: Mark;
  players: {
    X: { username: string; avatarIndex: number; connected: boolean } | null;
    O: { username: string; avatarIndex: number; connected: boolean } | null;
  };
  board: CellValue[];
  currentTurn: Mark;
  moves: MoveRecord[];
  lastMoveIndex: number | null;
  winResult: WinResult | null;
  isDraw: boolean;
  sessionScore: { X: number; O: number; draws: number };
  rematchVotes: Mark[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole: 'self' | 'opponent' | 'system' | 'moderator';
  mark?: Mark;
  text: string;
  timestamp: number;
  roomNumber?: number;
  inviteRoomCode?: string;
  inviteGridSize?: GridSize;
  inviteBlitzSeconds?: BlitzSeconds;
  challengeType?: 'open' | 'personal';
  targetPlayerName?: string;
  targetBotId?: string;
  acceptedBy?: string;
}

export interface MatchSummary {
  id: string;
  timestamp: number;
  mode: GameMode;
  gridSize: GridSize;
  difficulty: BotDifficulty;
  outcome: 'win' | 'loss' | 'draw';
  winnerLabel: string;
  moves: number;
  pointsEarned: number;
}

export interface PlayerStats {
  wins: number;
  losses: number;
  draws: number;
  plays: number;
  streak: number;
  bestStreak: number;
  points: number;
  recentMatches: MatchSummary[];
}

export interface PlayerAccount {
  isLoggedIn: boolean;
  source: 'guest' | 'portal' | 'local-demo';
  id: string;
  username: string;
  avatarIndex: number;
}

export interface GameSettings {
  theme: ArenaThemeId;
  customXColor?: string;
  customOColor?: string;
  soundEnabled: boolean;
  soundVolume: number;
  musicTrack: MusicTrackId;
  musicVolume: number;
}

export interface MatchConfig {
  mode: GameMode;
  gridSize: GridSize;
  difficulty: BotDifficulty;
  blitzSeconds: BlitzSeconds;
  playerMark: Mark;
  player2Name: string;
}

export const EMPTY_STATS: PlayerStats = {
  wins: 0,
  losses: 0,
  draws: 0,
  plays: 0,
  streak: 0,
  bestStreak: 0,
  points: 0,
  recentMatches: [],
};

export interface PlasticThemePalette {
  id: ArenaThemeId;
  label: string;
  sceneBg: string;
  tableColor: string;
  frameColor: string;
  trayColor: string;
  tileLightColor: string;
  tileDarkColor: string;
  tileHoverColor: string;
  xPlastic: string;
  oPlastic: string;
  accentColor: string;
  xLabelClass: string;
  oLabelClass: string;
}

export const PLASTIC_THEMES: Record<ArenaThemeId, PlasticThemePalette> = {
  nexora: {
    id: 'nexora',
    label: 'Cartoon Blue & Berry',
    sceneBg: '#07142B',
    tableColor: '#0A1935',
    frameColor: '#162440',
    trayColor: '#0A1224',
    tileLightColor: '#D6E2F0',
    tileDarkColor: '#667B99',
    tileHoverColor: '#38BDF8',
    xPlastic: '#1678DD',
    oPlastic: '#F02C64',
    accentColor: '#00E5FF',
    xLabelClass: 'text-sky-400',
    oLabelClass: 'text-rose-400',
  },
  arcade: {
    id: 'arcade',
    label: 'Royal Blue & Crimson',
    sceneBg: '#080D1B',
    tableColor: '#0C1324',
    frameColor: '#141C2E',
    trayColor: '#070B14',
    tileLightColor: '#B5C2D6',
    tileDarkColor: '#222F4D',
    tileHoverColor: '#3D507A',
    xPlastic: '#1D4ED8',
    oPlastic: '#DC2626',
    accentColor: '#38BDF8',
    xLabelClass: 'text-blue-400',
    oLabelClass: 'text-red-400',
  },
  mint: {
    id: 'mint',
    label: 'Mint & Tangerine',
    sceneBg: '#061110',
    tableColor: '#091A17',
    frameColor: '#10221E',
    trayColor: '#06110E',
    tileLightColor: '#9EC5B9',
    tileDarkColor: '#16352F',
    tileHoverColor: '#2B5B51',
    xPlastic: '#059669',
    oPlastic: '#EA580C',
    accentColor: '#34D399',
    xLabelClass: 'text-emerald-400',
    oLabelClass: 'text-orange-400',
  },
  amber: {
    id: 'amber',
    label: 'Amber & Violet',
    sceneBg: '#0D0B14',
    tableColor: '#141020',
    frameColor: '#1C1728',
    trayColor: '#0B0812',
    tileLightColor: '#C9BFA8',
    tileDarkColor: '#2B2240',
    tileHoverColor: '#4A3C6B',
    xPlastic: '#D97706',
    oPlastic: '#9333EA',
    accentColor: '#FBBF24',
    xLabelClass: 'text-amber-400',
    oLabelClass: 'text-purple-400',
  },
};
