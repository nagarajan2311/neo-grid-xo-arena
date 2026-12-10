import type { BotDifficulty, GridSize } from '../types/game';

export interface ChatRoomBotPlayer {
  id: string;
  username: string;
  rating: number;
  difficulty: BotDifficulty;
  avatarColor: string;
  roomNumber: number; // 1..10
  status: 'online' | 'in_match';
}

export interface ArenaChatRoomInfo {
  roomNumber: number; // 1..10
  roomCode: string; // e.g. 'ROOM-01'
  name: string;
  botPlayers: ChatRoomBotPlayer[];
}

export interface ModerationCheckResult {
  flagged: boolean;
  reason?: 'repeat_words' | 'abusive_words' | 'both';
  sanitizedText: string;
  warningText?: string;
}

const THIRTY_BOT_PROFILES: ReadonlyArray<{
  username: string;
  rating: number;
  difficulty: BotDifficulty;
  avatarColor: string;
}> = [
  { username: 'Vexis_XO', rating: 1840, difficulty: 'hard', avatarColor: '#38BDF8' },
  { username: 'KairoGrid', rating: 1790, difficulty: 'hard', avatarColor: '#F43F5E' },
  { username: 'SoraLine', rating: 1720, difficulty: 'hard', avatarColor: '#10B981' },
  { username: 'Nyx Tactics', rating: 1685, difficulty: 'medium', avatarColor: '#A855F7' },
  { username: 'OrinPrime', rating: 1640, difficulty: 'medium', avatarColor: '#F59E0B' },
  { username: 'MinaStar', rating: 1590, difficulty: 'medium', avatarColor: '#EC4899' },
  { username: 'TalonStrike', rating: 1545, difficulty: 'medium', avatarColor: '#06B6D4' },
  { username: 'ZephPlays', rating: 1510, difficulty: 'easy', avatarColor: '#84CC16' },
  { username: 'AeroKnight', rating: 1760, difficulty: 'hard', avatarColor: '#3B82F6' },
  { username: 'LyraNova', rating: 1620, difficulty: 'medium', avatarColor: '#14B8A6' },
  { username: 'RivenX', rating: 1695, difficulty: 'hard', avatarColor: '#F97316' },
  { username: 'Caelum99', rating: 1480, difficulty: 'easy', avatarColor: '#6366F1' },
  { username: 'NovaPulse', rating: 1740, difficulty: 'hard', avatarColor: '#EC4899' },
  { username: 'DracoBlitz', rating: 1660, difficulty: 'medium', avatarColor: '#EF4444' },
  { username: 'Elenor_O', rating: 1530, difficulty: 'easy', avatarColor: '#22C55E' },
  { username: 'KaelVortex', rating: 1810, difficulty: 'hard', avatarColor: '#0EA5E9' },
  { username: 'MiraCloud', rating: 1495, difficulty: 'easy', avatarColor: '#D946EF' },
  { username: 'ZaneMatrix', rating: 1670, difficulty: 'medium', avatarColor: '#F59E0B' },
  { username: 'ToraBlade', rating: 1715, difficulty: 'hard', avatarColor: '#10B981' },
  { username: 'PyroCube', rating: 1580, difficulty: 'medium', avatarColor: '#F43F5E' },
  { username: 'VanceLogic', rating: 1775, difficulty: 'hard', avatarColor: '#38BDF8' },
  { username: 'SeleneArc', rating: 1610, difficulty: 'medium', avatarColor: '#A855F7' },
  { username: 'BramStone', rating: 1460, difficulty: 'easy', avatarColor: '#84CC16' },
  { username: 'EchoVector', rating: 1650, difficulty: 'medium', avatarColor: '#06B6D4' },
  { username: 'JunoSpark', rating: 1520, difficulty: 'easy', avatarColor: '#F97316' },
  { username: 'KryosZero', rating: 1830, difficulty: 'hard', avatarColor: '#3B82F6' },
  { username: 'AriaCrest', rating: 1575, difficulty: 'medium', avatarColor: '#EC4899' },
  { username: 'DaxHorizon', rating: 1635, difficulty: 'medium', avatarColor: '#14B8A6' },
  { username: 'FreyaDawn', rating: 1490, difficulty: 'easy', avatarColor: '#EAB308' },
  { username: 'ZenithPro', rating: 1865, difficulty: 'hard', avatarColor: '#10B981' },
];

export const TEN_CHAT_ROOM_TITLES: ReadonlyArray<{
  roomNumber: number;
  roomCode: string;
  name: string;
}> = [
  { roomNumber: 1, roomCode: 'ROOM-01', name: 'Room 1 · Main Arena' },
  { roomNumber: 2, roomCode: 'ROOM-02', name: 'Room 2 · Sky Island' },
  { roomNumber: 3, roomCode: 'ROOM-03', name: 'Room 3 · Cyber Grid' },
  { roomNumber: 4, roomCode: 'ROOM-04', name: 'Room 4 · Blitz Duel' },
  { roomNumber: 5, roomCode: 'ROOM-05', name: 'Room 5 · Champions' },
  { roomNumber: 6, roomCode: 'ROOM-06', name: 'Room 6 · Tactical 6×6' },
  { roomNumber: 7, roomCode: 'ROOM-07', name: 'Room 7 · Grandmaster 9×9' },
  { roomNumber: 8, roomCode: 'ROOM-08', name: 'Room 8 · Neon Challengers' },
  { roomNumber: 9, roomCode: 'ROOM-09', name: 'Room 9 · Pro League' },
  { roomNumber: 10, roomCode: 'ROOM-10', name: 'Room 10 · Global Lobby' },
];

export function createRandomizedChatRooms(): ArenaChatRoomInfo[] {
  const shuffled = [...THIRTY_BOT_PROFILES];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }

  const rooms: ArenaChatRoomInfo[] = TEN_CHAT_ROOM_TITLES.map((meta) => ({
    roomNumber: meta.roomNumber,
    roomCode: meta.roomCode,
    name: meta.name,
    botPlayers: [],
  }));

  shuffled.forEach((profile, index) => {
    const targetRoomIdx =
      index < 20 ? index % 10 : Math.floor(Math.random() * 10);
    const room = rooms[targetRoomIdx];
    room.botPlayers.push({
      id: `bot_${index + 1}_${profile.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      username: profile.username,
      rating: profile.rating,
      difficulty: profile.difficulty,
      avatarColor: profile.avatarColor,
      roomNumber: room.roomNumber,
      status: 'online',
    });
  });

  return rooms;
}

const ABUSIVE_WORDS_SET = new Set([
  'idiot',
  'idiots',
  'stupid',
  'fool',
  'fools',
  'noob',
  'noobs',
  'trash',
  'loser',
  'losers',
  'dumb',
  'dumbass',
  'shutup',
  'fuck',
  'fucker',
  'fucking',
  'fck',
  'fuk',
  'shit',
  'bullshit',
  'bitch',
  'asshole',
  'bastard',
  'crap',
  'damn',
  'suck',
  'sucks',
  'sucker',
  'useless',
  'moron',
  'pathetic',
  'garbage',
  'kill',
  'die',
  'abuse',
  'abusive',
  'ugly',
  'brainless',
  'scam',
  'scammer',
  'cheater',
  'hacker',
  'wtf',
  'stfu',
  'hell',
  'jerk',
  'clown',
  'coward',
  'dog',
  'pig',
  'donkey',
  'mad',
  'mental',
  'loosu',
  'poda',
  'podi',
  'naaye',
  'panni',
  'thevdiya',
  'oombu',
  'punda',
  'otha',
  'mairu',
]);

const ABUSIVE_PHRASES = [
  'shut up',
  'go to hell',
  'you suck',
  'get lost',
  'hate you',
];

export function evaluateChatModeration(
  rawText: string,
  senderName: string,
  previousUserMessages: string[],
  currentWarningCount: number
): ModerationCheckResult {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();

  const words = lower
    .replace(/[^a-z0-9\s]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let hasRepeatedWords = false;
  const wordCounts = new Map<string, number>();

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (i > 0 && words[i - 1] === w && w.length >= 2) {
      hasRepeatedWords = true;
    }
    const nextCount = (wordCounts.get(w) || 0) + 1;
    wordCounts.set(w, nextCount);
    if (nextCount >= 3 || (words.length <= 4 && nextCount >= 2 && w.length >= 2)) {
      hasRepeatedWords = true;
    }
  }

  const lastMsg =
    previousUserMessages.length > 0
      ? previousUserMessages[previousUserMessages.length - 1].trim().toLowerCase()
      : '';
  if (lastMsg && lastMsg === lower) {
    hasRepeatedWords = true;
  }

  let hasAbusiveWords = false;
  let sanitizedText = trimmed;

  for (const phrase of ABUSIVE_PHRASES) {
    if (lower.includes(phrase)) {
      hasAbusiveWords = true;
      const regex = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      sanitizedText = sanitizedText.replace(regex, '***');
    }
  }

  for (const w of words) {
    if (ABUSIVE_WORDS_SET.has(w)) {
      hasAbusiveWords = true;
      const regex = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      sanitizedText = sanitizedText.replace(regex, '***');
    }
  }

  if (!hasRepeatedWords && !hasAbusiveWords) {
    return {
      flagged: false,
      sanitizedText: trimmed,
    };
  }

  const nextWarningNum = currentWarningCount + 1;
  const reason: 'repeat_words' | 'abusive_words' | 'both' =
    hasRepeatedWords && hasAbusiveWords
      ? 'both'
      : hasAbusiveWords
        ? 'abusive_words'
        : 'repeat_words';

  let warningText = '';
  if (reason === 'both') {
    warningText = `⚠️ [MOD WARNING #${nextWarningNum}] @${senderName}: Abusive words and repeating the same words are not allowed in Nexora Chat Rooms. Please keep chat clean and avoid spam!`;
  } else if (reason === 'abusive_words') {
    warningText = `🚨 [MOD WARNING #${nextWarningNum}] @${senderName}: Abusive or disrespectful words are strictly prohibited in this chat room. Please stay respectful to all players!`;
  } else {
    warningText = `⚠️ [MOD WARNING #${nextWarningNum}] @${senderName}: Please do not use multiple same words or spam repeated words in the chat room.`;
  }

  return {
    flagged: true,
    reason,
    sanitizedText,
    warningText,
  };
}

export function buildBotChallengeAcceptLine(botName: string, gridSize: GridSize, isPersonal: boolean): string {
  return isPersonal
    ? `Accepted your personal invite for ${gridSize}×${gridSize} (@${botName})! Entering the 3D Arena now — good luck!`
    : `I accept your ${gridSize}×${gridSize} Open Challenge! Let's play!`;
}
