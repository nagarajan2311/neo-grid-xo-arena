import { useCallback, useEffect, useRef, useState } from 'react';
import arenaBackdropUrl from './assets/images/nexus_arena_pink_o_1796620454680.jpg';
import { ArenaBottomDock, ArenaTopBar } from './components/ArenaHud';
import { InGameChat, MAX_PUBLIC_CHATS } from './components/InGameChat';
import {
  AccountModal,
  HowToPlayModal,
  LeaderboardModal,
  SettingsModal,
} from './components/Modals';
import {
  DashboardBottomBar,
  DashboardLeftPanel,
  DashboardRightPanel,
  TitleTopBanner,
} from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { computeBotMove } from './engine/botAI';
import {
  buildBotChallengeAcceptLine,
  createRandomizedChatRooms,
  evaluateChatModeration,
  type ArenaChatRoomInfo,
  type ChatRoomBotPlayer,
} from './engine/chatRoomsArena';
import {
  calculateMatchPoints,
  checkWinner,
  createEmptyBoard,
  formatCoord,
  getBotLabel,
  isBoardFull,
} from './engine/gameLogic';
import { getOrCreatePvPClientId, OnlinePvPClient } from './engine/onlinePvp';
import {
  detectInitialAccount,
  detectPortalRoomContext,
  GUEST_ACCOUNT,
  loadAccountProgress,
  loadSettings,
  mergeGuestStatsIntoAccount,
  notifyPortalGameReady,
  notifyPortalMatchComplete,
  persistLinkedAccount,
  requestPortalInviteDialog,
  requestPortalLogin,
  saveAccountProgress,
  saveSettings,
  sendPortalChatMessage,
  sendPortalPvPInvite,
  sendPortalPvPMove,
  subscribePortalAuth,
  subscribePortalChat,
  subscribePortalPvP,
} from './engine/portalBridge';
import { soundEngine } from './engine/soundEngine';
import { useThemedArenaBackdrop } from './engine/themedBackdrop';
import { Board3D } from './three/Board3D';
import {
  EMPTY_STATS,
  PLASTIC_THEMES,
  type CameraPreset,
  type CellValue,
  type ChatMessage,
  type GameSettings,
  type GridSize,
  type Mark,
  type MatchConfig,
  type MatchSummary,
  type MoveRecord,
  type OnlinePvPRoomState,
  type PlayerAccount,
  type PlayerStats,
  type PublicRoomSummary,
  type ScreenState,
  type WinResult,
} from './types/game';

type ActiveModal = 'none' | 'account' | 'settings' | 'leaderboard' | 'howto';
const CAMERA_CYCLE: CameraPreset[] = ['isometric', 'top', 'angled'];

function buildBotChatReply(userText: string, difficulty: MatchConfig['difficulty']): string {
  const lower = userText.toLowerCase();
  if (lower.includes('who wants') || lower.includes('challenge') || lower.includes('play')) {
    return 'Press Open Challenge or tap Invite next to my name and pick a grid size!';
  }
  if (lower.includes('luck') || lower.includes('gl') || lower.includes('hi') || lower.includes('hello')) {
    return difficulty === 'hard'
      ? 'Good luck! Every square counts on this board.'
      : 'Good luck and have fun!';
  }
  if (lower.includes('rematch') || lower.includes('again')) {
    return 'Ready anytime — hit Reset or Play Again!';
  }
  if (lower.includes('nice') || lower.includes('well played') || lower.includes('gg')) {
    return 'Thanks! Sharp eyes on your side too.';
  }
  if (lower.includes('close')) {
    return 'That line was razor close!';
  }
  const pool =
    difficulty === 'hard'
      ? [
          'Calculating the next fork...',
          'Watch the diagonals.',
          'Solid defense — let us see what you spot next.',
        ]
      : [
          'Good move! My turn.',
          'Let us see how this board opens up.',
          'Fun round so far!',
        ];
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function App() {
  const [account, setAccount] = useState<PlayerAccount>(() => detectInitialAccount());
  const [stats, setStats] = useState<PlayerStats>(() => {
    const initial = detectInitialAccount();
    return initial.isLoggedIn
      ? loadAccountProgress(initial.id)
      : { ...EMPTY_STATS, recentMatches: [] };
  });
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [screen, setScreen] = useState<ScreenState>('TITLE_MENU');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraResetSignal, setCameraResetSignal] = useState(0);

  const [config, setConfig] = useState<MatchConfig>({
    mode: 'bot',
    gridSize: 3,
    difficulty: 'medium',
    blitzSeconds: 0,
    playerMark: 'X',
    player2Name: 'Player 2',
  });

  const [board, setBoard] = useState<CellValue[]>(() => createEmptyBoard(3));
  const [currentTurn, setCurrentTurn] = useState<Mark>('X');
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [lastMoveIndex, setLastMoveIndex] = useState<number | null>(null);
  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [sessionScore, setSessionScore] = useState({ X: 0, O: 0, draws: 0 });
  const [blitzRemainingMs, setBlitzRemainingMs] = useState(0);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);

  // 10 Chat Rooms + 30 Randomly Loaded Bot Players + Auto-Erase Public Chat Box (Max 30 chats) + Chat Moderator
  const [arenaRooms] = useState<ArenaChatRoomInfo[]>(() => createRandomizedChatRooms());
  const [activeChatRoomNumber, setActiveChatRoomNumber] = useState<number>(1);
  const [activeChatBotOpponent, setActiveChatBotOpponent] = useState<ChatRoomBotPlayer | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [hasPendingInvite, setHasPendingInvite] = useState(false);
  const [matchStartBanner, setMatchStartBanner] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const now = Date.now();
    const starterLines = [
      'Ready for a Sky Pedestal XO duel! Invite me anytime.',
      'Who wants to play a fast 3×3 or tactical 6×6 match in this room?',
      'Controlling the center squares is the key on 6×6 and 9×9 boards!',
      'Just finished an intense 9×9 thriller. Good luck all!',
      'Tap Invite next to my name or press Open Challenge to start.',
    ];
    const seeded: ChatMessage[] = [];
    arenaRooms.forEach((room) => {
      const bots = room.botPlayers;
      if (bots.length === 0) return;
      for (let i = 0; i < 5; i++) {
        const bot = bots[i % bots.length];
        seeded.push({
          id: `seed_r${room.roomNumber}_${i}`,
          sender: bot.username,
          senderRole: 'opponent',
          roomNumber: room.roomNumber,
          text: starterLines[i % starterLines.length],
          timestamp: now - (5 - i) * 45000,
        });
      }
    });
    return seeded;
  });
  const [autoErasedByRoom, setAutoErasedByRoom] = useState<Record<number, number>>({});
  const [moderatorWarnings, setModeratorWarnings] = useState(0);
  const recentUserTextsRef = useRef<string[]>([]);
  const challengeTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  // Real-time Online PvP State (via existing Chat Rooms & Invitations)
  const [pvpConnected, setPvpConnected] = useState(false);
  const [pvpOnlineCount, setPvpOnlineCount] = useState(1);
  const [pvpOpenRooms, setPvpOpenRooms] = useState<PublicRoomSummary[]>([]);
  const [onlineRoom, setOnlineRoom] = useState<OnlinePvPRoomState | null>(null);
  const pvpClientRef = useRef<OnlinePvPClient | null>(null);
  const prevOnlineRoomRef = useRef<OnlinePvPRoomState | null>(null);

  const statsRef = useRef(stats);
  statsRef.current = stats;
  const accountRef = useRef(account);
  accountRef.current = account;
  const chatOpenRef = useRef(chatOpen);
  chatOpenRef.current = chatOpen;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const configRef = useRef(config);
  configRef.current = config;
  const activeChatRoomRef = useRef(activeChatRoomNumber);
  activeChatRoomRef.current = activeChatRoomNumber;
  const onlineRoomRef = useRef(onlineRoom);
  onlineRoomRef.current = onlineRoom;

  const baseTheme = PLASTIC_THEMES[settings.theme] || PLASTIC_THEMES.nexora;
  const theme = {
    ...baseTheme,
    xPlastic: settings.customXColor || baseTheme.xPlastic,
    oPlastic: settings.customOColor || baseTheme.oPlastic,
  };
  const themedBackdrop = useThemedArenaBackdrop(
    arenaBackdropUrl,
    theme.xPlastic,
    theme.oPlastic
  );

  // Compute display username (logged-in Nexora name or unique Guest #ID)
  const clientId = getOrCreatePvPClientId(account);
  const displayUsername = account.isLoggedIn
    ? account.username
    : `Guest #${clientId.slice(-3).toUpperCase()}`;

  /**
   * Appends chat messages to a specific Chat Room (1..10).
   * Enforces the strict rule: Public Chat Box contains maximum 30 chats;
   * once it exceeds 30 chats, the room's public chat box is automatically erased!
   */
  const appendRoomMessages = useCallback(
    (targetRoomNum: number, incoming: ChatMessage[]) => {
      setChatMessages((prev) => {
        const otherRooms = prev.filter(
          (m) => m.roomNumber && m.roomNumber !== targetRoomNum
        );
        const currentRoomMsgs = prev.filter(
          (m) => !m.roomNumber || m.roomNumber === targetRoomNum
        );
        const normalizedIncoming = incoming.map((m) => ({
          ...m,
          roomNumber: m.roomNumber || targetRoomNum,
        }));
        const combinedRoom = [...currentRoomMsgs, ...normalizedIncoming];

        if (combinedRoom.length > MAX_PUBLIC_CHATS) {
          setAutoErasedByRoom((counts) => ({
            ...counts,
            [targetRoomNum]: (counts[targetRoomNum] || 0) + 1,
          }));
          const resetNotice: ChatMessage = {
            id: `auto_erase_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            sender: 'Arena',
            senderRole: 'system',
            roomNumber: targetRoomNum,
            text: `♻️ Public Chat Box reached ${MAX_PUBLIC_CHATS} chats and was auto-erased.`,
            timestamp: Date.now(),
          };
          const freshRoomMsgs = [resetNotice, ...normalizedIncoming].slice(-MAX_PUBLIC_CHATS);
          return [...otherRooms, ...freshRoomMsgs];
        }

        return [...otherRooms, ...combinedRoom];
      });
    },
    []
  );

  const announceAndShowBoard = useCallback((bannerText: string) => {
    setChatOpen(false);
    setUnreadChatCount(0);
    setHasPendingInvite(false);
    setMatchStartBanner(bannerText);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setMatchStartBanner(null);
    }, 4500);
  }, []);

  // Send a welcome play invitation from one of the online room players after 3.2s so the notification dot on the Message icon is visible right away
  useEffect(() => {
    const firstRoomBot = arenaRooms[0]?.botPlayers[0];
    if (!firstRoomBot) return;
    const timer = window.setTimeout(() => {
      appendRoomMessages(1, [
        {
          id: `incoming_bot_inv_${Date.now()}`,
          sender: firstRoomBot.username,
          senderRole: 'opponent',
          roomNumber: 1,
          challengeType: 'personal',
          targetBotId: firstRoomBot.id,
          targetPlayerName: displayUsername,
          inviteGridSize: 3,
          inviteBlitzSeconds: 0,
          text: `@${firstRoomBot.username} invited you to play a 3×3 match in Room 1! Tap Accept & Play to start.`,
          timestamp: Date.now(),
        },
      ]);
      setHasPendingInvite(true);
      if (!chatOpenRef.current) {
        setUnreadChatCount((n) => n + 1);
      }
      soundEngine.play('ui');
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [appendRoomMessages, arenaRooms, displayUsername]);

  // Sync sound engine & persist settings
  useEffect(() => {
    soundEngine.configure(
      settings.soundEnabled,
      settings.soundVolume,
      settings.musicTrack,
      settings.musicVolume
    );
    saveSettings(settings);
  }, [settings]);

  // Unified website portal login bridge (no Firebase Auth required)
  useEffect(() => {
    notifyPortalGameReady();
    const unsubscribe = subscribePortalAuth((incomingAccount, remoteProgress) => {
      if (!incomingAccount) {
        if (!accountRef.current.isLoggedIn) return;
        persistLinkedAccount(null);
        setAccount(GUEST_ACCOUNT);
        setStats({ ...EMPTY_STATS, recentMatches: [] });
        return;
      }

      if (
        accountRef.current.isLoggedIn &&
        accountRef.current.id === incomingAccount.id &&
        accountRef.current.username === incomingAccount.username &&
        !remoteProgress
      ) {
        return;
      }

      const stored = loadAccountProgress(incomingAccount.id);
      const baseSaved: PlayerStats = remoteProgress
        ? {
            wins: Math.max(stored.wins, Number(remoteProgress.wins) || 0),
            losses: Math.max(stored.losses, Number(remoteProgress.losses) || 0),
            draws: Math.max(stored.draws, Number(remoteProgress.draws) || 0),
            plays: Math.max(stored.plays, Number(remoteProgress.plays) || 0),
            streak: Number(remoteProgress.streak) || stored.streak,
            bestStreak: Math.max(stored.bestStreak, Number(remoteProgress.bestStreak) || 0),
            points: Math.max(stored.points, Number(remoteProgress.points) || 0),
            recentMatches: stored.recentMatches,
          }
        : stored;

      const merged = !accountRef.current.isLoggedIn
        ? mergeGuestStatsIntoAccount(baseSaved, statsRef.current)
        : baseSaved;

      persistLinkedAccount(incomingAccount);
      setAccount(incomingAccount);
      setStats(merged);
      saveAccountProgress(incomingAccount, merged);
      setActiveModal((prev) => (prev === 'account' ? 'none' : prev));
    });

    const unsubscribeChat = subscribePortalChat(
      (sender, text, timestamp, inviteRoomCode, inviteGridSize) => {
        appendRoomMessages(activeChatRoomRef.current, [
          {
            id: `portal_${timestamp}_${Math.random().toString(36).slice(2, 6)}`,
            sender,
            senderRole: 'opponent',
            text,
            timestamp,
            roomNumber: activeChatRoomRef.current,
            inviteRoomCode,
            inviteGridSize,
          },
        ]);
        if (!chatOpenRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
      }
    );

    const unsubscribePvP = subscribePortalPvP((ev) => {
      if (ev.kind === 'join_room') {
        const gSize = ev.gridSize || configRef.current.gridSize;
        const bSec = ev.blitzSeconds ?? configRef.current.blitzSeconds;
        setActiveChatBotOpponent(null);
        setConfig((prev) => ({
          ...prev,
          mode: 'online',
          gridSize: gSize,
          blitzSeconds: bSec,
          player2Name: ev.fromUsername || prev.player2Name,
        }));
        pvpClientRef.current?.joinRoom(ev.roomCode, gSize, bSec, true);
        return;
      }

      if (ev.kind === 'invite_received') {
        const inviter = ev.fromUsername || 'Arena Player';
        const gSize = ev.gridSize || 3;
        appendRoomMessages(activeChatRoomRef.current, [
          {
            id: `portal_inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            sender: inviter,
            senderRole: 'opponent',
            text: `${inviter} invited you to an Online PvP match (${gSize}×${gSize}) in Chat Room ${ev.roomCode}!`,
            timestamp: Date.now(),
            roomNumber: activeChatRoomRef.current,
            inviteRoomCode: ev.roomCode,
            inviteGridSize: gSize,
            inviteBlitzSeconds: ev.blitzSeconds ?? 0,
            challengeType: 'open',
          },
        ]);
        setHasPendingInvite(true);
        if (!chatOpenRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
        return;
      }

      if (ev.kind === 'remote_move' && typeof ev.moveIndex === 'number') {
        pvpClientRef.current?.sendMove(ev.moveIndex);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeChat();
      unsubscribePvP();
    };
  }, [appendRoomMessages]);

  const concludeMatch = useCallback(
    (
      outcomeWinner: Mark | null,
      totalMoves: number,
      reason: 'line' | 'timeout' | 'draw'
    ) => {
      const isLocal = config.mode === 'local';
      let outcome: 'win' | 'loss' | 'draw' = 'draw';
      if (outcomeWinner) {
        outcome = outcomeWinner === config.playerMark ? 'win' : 'loss';
      }

      setSessionScore((prev) => ({
        X: prev.X + (outcomeWinner === 'X' ? 1 : 0),
        O: prev.O + (outcomeWinner === 'O' ? 1 : 0),
        draws: prev.draws + (outcomeWinner === null ? 1 : 0),
      }));

      const currStats = statsRef.current;
      const nextStreak = outcome === 'win' ? currStats.streak + 1 : 0;
      const nextBestStreak = Math.max(currStats.bestStreak, nextStreak);
      const pointsEarned = calculateMatchPoints(
        outcome,
        config.gridSize,
        config.difficulty,
        nextStreak,
        isLocal
      );

      setLastPointsEarned(pointsEarned);

      const opponentLabel =
        config.mode === 'online'
          ? config.player2Name.trim() || 'Online Opponent'
          : isLocal
            ? config.player2Name.trim() || 'Player 2'
            : getBotLabel(config.difficulty);
      const winnerLabel =
        outcomeWinner === null
          ? 'Draw'
          : outcomeWinner === config.playerMark
            ? accountRef.current.username
            : opponentLabel;

      const summary: MatchSummary = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        mode: config.mode,
        gridSize: config.gridSize,
        difficulty: config.difficulty,
        outcome,
        winnerLabel,
        moves: totalMoves,
        pointsEarned,
      };

      const nextStats: PlayerStats = {
        wins: currStats.wins + (outcome === 'win' ? 1 : 0),
        losses: currStats.losses + (outcome === 'loss' ? 1 : 0),
        draws: currStats.draws + (outcome === 'draw' ? 1 : 0),
        plays: currStats.plays + 1,
        streak: nextStreak,
        bestStreak: nextBestStreak,
        points: currStats.points + pointsEarned,
        recentMatches: [summary, ...currStats.recentMatches].slice(0, 12),
      };

      setStats(nextStats);
      if (accountRef.current.isLoggedIn) {
        saveAccountProgress(accountRef.current, nextStats);
      }
      notifyPortalMatchComplete(accountRef.current, summary, nextStats);

      if (reason === 'timeout') {
        soundEngine.play('timeout');
      } else if (outcomeWinner) {
        soundEngine.play('win');
      } else {
        soundEngine.play('draw');
      }
    },
    [config.difficulty, config.gridSize, config.mode, config.player2Name, config.playerMark]
  );

  // Real-time WebSocket Online PvP Connection
  const concludeMatchRef = useRef(concludeMatch);
  concludeMatchRef.current = concludeMatch;

  useEffect(() => {
    const initialRoomCtx = detectPortalRoomContext();
    let autoJoinedInitialRoom = false;

    const client = new OnlinePvPClient(accountRef.current, {
      onConnectionChange: (connected) => {
        setPvpConnected(connected);
        if (connected && initialRoomCtx.roomCode && !autoJoinedInitialRoom) {
          autoJoinedInitialRoom = true;
          const gSize = initialRoomCtx.gridSize || configRef.current.gridSize;
          const bSec = initialRoomCtx.blitzSeconds ?? configRef.current.blitzSeconds;
          setConfig((prev) => ({
            ...prev,
            mode: 'online',
            gridSize: gSize,
            blitzSeconds: bSec,
          }));
          client.joinRoom(initialRoomCtx.roomCode, gSize, bSec, true);
        }
      },
      onLobbyUpdate: (onlineCount, openRooms) => {
        setPvpOnlineCount(onlineCount);
        setPvpOpenRooms(openRooms);
      },
      onRoomState: (room, startedNewRound) => {
        const prev = prevOnlineRoomRef.current;
        prevOnlineRoomRef.current = room;
        setOnlineRoom(room);

        if (room.status === 'playing') {
          // A real human opponent joined on WebSocket — clear any pending bot timer
          if (challengeTimerRef.current !== null) {
            window.clearTimeout(challengeTimerRef.current);
            challengeTimerRef.current = null;
          }
          setActiveChatBotOpponent(null);
        }

        const opponentMark: Mark = room.myMark === 'X' ? 'O' : 'X';
        const opponentName =
          room.players[opponentMark]?.username || 'Waiting for Accept...';

        setConfig((c) => ({
          ...c,
          mode: 'online',
          gridSize: room.gridSize,
          blitzSeconds: room.blitzSeconds,
          playerMark: room.myMark,
          player2Name: opponentName,
        }));

        setBoard(room.board);
        setCurrentTurn(room.currentTurn);
        setMoves(room.moves);
        setLastMoveIndex(room.lastMoveIndex);
        setWinResult(room.winResult);
        setIsDraw(room.isDraw);
        setSessionScore(room.sessionScore);

        if (startedNewRound && room.status === 'playing') {
          setLastPointsEarned(0);
          setBlitzRemainingMs(room.blitzSeconds * 1000);
          if (screenRef.current !== 'PLAYING') {
            setScreen('PLAYING');
            setCameraPreset('isometric');
            setCameraResetSignal((n) => n + 1);
          } else {
            soundEngine.play('reset');
          }
          // Automatically minimize chat window and reveal the 3D game board on acceptance!
          announceAndShowBoard(
            `⚔️ ${opponentName} accepted your ${room.gridSize}×${room.gridSize} match — You are ${room.myMark}!`
          );
          appendRoomMessages(activeChatRoomRef.current, [
            {
              id: `sys_pvp_${Date.now()}`,
              sender: 'Arena',
              senderRole: 'system',
              roomNumber: activeChatRoomRef.current,
              text: `Online PvP Match Started · You are ${room.myMark} vs ${opponentName} (${room.gridSize}×${room.gridSize})`,
              timestamp: Date.now(),
            },
          ]);
          return;
        }

        // Play move sound when a new move arrives from server
        if (prev && room.moves.length > prev.moves.length) {
          const latest = room.moves[room.moves.length - 1];
          soundEngine.play(latest.mark === 'X' ? 'click-x' : 'click-o');
          if (room.blitzSeconds > 0 && !room.winResult && !room.isDraw) {
            setBlitzRemainingMs(room.blitzSeconds * 1000);
          }
        }

        // Conclude match stats once when round transitions to win or draw
        const wasFinished = Boolean(prev?.winResult) || Boolean(prev?.isDraw);
        const nowFinished = Boolean(room.winResult) || room.isDraw;
        if (!wasFinished && nowFinished) {
          concludeMatchRef.current(
            room.winResult ? room.winResult.winner : null,
            room.moves.length,
            room.winResult?.reason === 'timeout' ? 'timeout' : room.winResult ? 'line' : 'draw'
          );
        }
      },
      onOpponentLeft: (room, message) => {
        const prev = prevOnlineRoomRef.current;
        prevOnlineRoomRef.current = room;
        setOnlineRoom(room);
        setWinResult(room.winResult);
        setSessionScore(room.sessionScore);
        appendRoomMessages(activeChatRoomRef.current, [
          {
            id: `sys_left_${Date.now()}`,
            sender: 'Arena',
            senderRole: 'system',
            roomNumber: activeChatRoomRef.current,
            text: message,
            timestamp: Date.now(),
          },
        ]);
        const wasFinished = Boolean(prev?.winResult) || Boolean(prev?.isDraw);
        if (!wasFinished && room.winResult) {
          concludeMatchRef.current(room.winResult.winner, room.moves.length, 'line');
        }
      },
      onChatMessage: (payload) => {
        const myClientId = client.getClientId();
        const isSelf = payload.senderClientId === myClientId;
        if (isSelf) return; // Self messages already appended with moderation check
        appendRoomMessages(activeChatRoomRef.current, [
          {
            id: payload.id,
            sender: payload.sender,
            senderRole: 'opponent',
            mark: payload.mark,
            text: payload.text,
            timestamp: payload.timestamp,
            roomNumber: activeChatRoomRef.current,
          },
        ]);
        if (!chatOpenRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
      },
      onPublicChatMessage: (payload) => {
        const myClientId = client.getClientId();
        if (payload.senderClientId === myClientId) return;
        appendRoomMessages(payload.chatRoomNumber, [
          {
            id: payload.id,
            sender: payload.sender,
            senderRole: 'opponent',
            text: payload.text,
            timestamp: payload.timestamp,
            roomNumber: payload.chatRoomNumber,
          },
        ]);
        if (!chatOpenRef.current && payload.chatRoomNumber === activeChatRoomRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
      },
      onInviteReceived: (payload) => {
        const myClientId = client.getClientId();
        if (payload.senderClientId === myClientId) return;
        appendRoomMessages(payload.chatRoomNumber, [
          {
            id: payload.id,
            sender: payload.sender,
            senderRole: 'opponent',
            text: payload.text,
            timestamp: payload.timestamp,
            roomNumber: payload.chatRoomNumber,
            inviteRoomCode: payload.roomCode,
            inviteGridSize: payload.gridSize,
            inviteBlitzSeconds: payload.blitzSeconds,
            challengeType: payload.challengeType,
            targetPlayerName: payload.targetPlayer || undefined,
          },
        ]);
        setHasPendingInvite(true);
        if (!chatOpenRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
      },
      onError: (msg) => {
        appendRoomMessages(activeChatRoomRef.current, [
          {
            id: `sys_err_${Date.now()}`,
            sender: 'Arena',
            senderRole: 'system',
            roomNumber: activeChatRoomRef.current,
            text: msg,
            timestamp: Date.now(),
          },
        ]);
      },
    });

    pvpClientRef.current = client;
    return () => {
      if (challengeTimerRef.current !== null) {
        window.clearTimeout(challengeTimerRef.current);
      }
      client.dispose();
      pvpClientRef.current = null;
    };
  }, [appendRoomMessages]);

  useEffect(() => {
    pvpClientRef.current?.updateIdentity(account);
  }, [account]);

  const resetBoardState = useCallback(
    (targetGridSize: GridSize, playResetSfx = true) => {
      setBoard(createEmptyBoard(targetGridSize));
      setCurrentTurn('X');
      setMoves([]);
      setLastMoveIndex(null);
      setWinResult(null);
      setIsDraw(false);
      setIsBotThinking(false);
      setLastPointsEarned(0);
      setBlitzRemainingMs(config.blitzSeconds * 1000);
      if (playResetSfx) {
        soundEngine.play('reset');
      }
    },
    [config.blitzSeconds]
  );

  const applyMove = useCallback(
    (index: number, mark: Mark, currentBoard: CellValue[], currentMoves: MoveRecord[]) => {
      if (currentBoard[index] !== null) return;

      const nextBoard = [...currentBoard];
      nextBoard[index] = mark;
      const moveRecord: MoveRecord = {
        index,
        mark,
        coord: formatCoord(index, config.gridSize),
        moveNumber: currentMoves.length + 1,
      };
      const nextMoves = [...currentMoves, moveRecord];

      setBoard(nextBoard);
      setMoves(nextMoves);
      setLastMoveIndex(index);
      soundEngine.play(mark === 'X' ? 'click-x' : 'click-o');

      const win = checkWinner(nextBoard, config.gridSize);
      if (win) {
        setWinResult(win);
        concludeMatch(win.winner, nextMoves.length, 'line');
        return;
      }

      if (isBoardFull(nextBoard)) {
        setIsDraw(true);
        concludeMatch(null, nextMoves.length, 'draw');
        return;
      }

      const nextTurn: Mark = mark === 'X' ? 'O' : 'X';
      setCurrentTurn(nextTurn);
      if (config.blitzSeconds > 0) {
        setBlitzRemainingMs(config.blitzSeconds * 1000);
      }
    },
    [config.blitzSeconds, config.gridSize, concludeMatch]
  );

  // Automated turn loop for both Player vs Bot mode AND Online PvP matches accepted by one of the 30 Chat Room Bot Players
  const isPlayingChatRoomBot =
    config.mode === 'online' && activeChatBotOpponent !== null;

  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      (config.mode !== 'bot' && !isPlayingChatRoomBot) ||
      winResult ||
      isDraw
    ) {
      setIsBotThinking(false);
      return;
    }

    const botMark: Mark = config.playerMark === 'X' ? 'O' : 'X';
    if (currentTurn !== botMark) {
      setIsBotThinking(false);
      return;
    }

    const effectiveDifficulty = isPlayingChatRoomBot
      ? activeChatBotOpponent.difficulty
      : config.difficulty;

    setIsBotThinking(true);
    const delayMs = moves.length === 0 ? 420 : 520;
    const timer = window.setTimeout(() => {
      const moveIdx = computeBotMove(
        board,
        config.gridSize,
        effectiveDifficulty,
        botMark,
        config.playerMark
      );
      setIsBotThinking(false);
      if (moveIdx !== null) {
        applyMove(moveIdx, botMark, board, moves);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    screen,
    config.mode,
    config.playerMark,
    config.gridSize,
    config.difficulty,
    isPlayingChatRoomBot,
    activeChatBotOpponent,
    currentTurn,
    winResult,
    isDraw,
    board,
    moves,
    applyMove,
  ]);

  // Blitz turn timer loop (paused while modal open)
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      activeModal !== 'none' ||
      config.blitzSeconds <= 0 ||
      winResult ||
      isDraw ||
      isBotThinking
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setBlitzRemainingMs((prev) => {
        const next = prev - 100;
        return next <= 0 ? 0 : next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [screen, activeModal, config.blitzSeconds, winResult, isDraw, isBotThinking, currentTurn]);

  // Resolve blitz timeout cleanly
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      activeModal !== 'none' ||
      config.blitzSeconds <= 0 ||
      winResult ||
      isDraw ||
      isBotThinking ||
      blitzRemainingMs > 0
    ) {
      return;
    }

    if (config.mode === 'online' && !isPlayingChatRoomBot) {
      pvpClientRef.current?.sendTimeout();
      return;
    }

    const winner: Mark = currentTurn === 'X' ? 'O' : 'X';
    setWinResult({ winner, line: [], reason: 'timeout' });
    concludeMatch(winner, moves.length, 'timeout');
  }, [
    screen,
    activeModal,
    config.mode,
    config.blitzSeconds,
    isPlayingChatRoomBot,
    winResult,
    isDraw,
    isBotThinking,
    blitzRemainingMs,
    currentTurn,
    moves.length,
    concludeMatch,
  ]);

  const handleCellClick = (index: number) => {
    if (screen !== 'PLAYING' || activeModal !== 'none' || winResult || isDraw || isBotThinking) {
      return;
    }
    if (config.mode === 'online' && !isPlayingChatRoomBot) {
      if (!onlineRoom || onlineRoom.status !== 'playing') return;
      if (currentTurn !== onlineRoom.myMark) return;
      if (board[index] !== null) return;
      pvpClientRef.current?.sendMove(index);
      sendPortalPvPMove(account, onlineRoom.roomCode, index, onlineRoom.myMark);
      return;
    }
    if ((config.mode === 'bot' || isPlayingChatRoomBot) && currentTurn !== config.playerMark) {
      return;
    }
    applyMove(index, currentTurn, board, moves);
  };

  /**
   * Starts a live 3D Arena match against a Chat Room Bot Player who accepted an Open Challenge or Personal Invite.
   */
  const launchAcceptedChatRoomMatch = useCallback(
    (acceptedBot: ChatRoomBotPlayer, chosenGridSize: GridSize, challengeMsgId: string, isPersonal: boolean) => {
      // Leave any waiting WebSocket room so the board is clean
      pvpClientRef.current?.leaveRoom();
      setOnlineRoom(null);
      prevOnlineRoomRef.current = null;
      setActiveChatBotOpponent(acceptedBot);

      // Mark challenge message as accepted
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === challengeMsgId ? { ...m, acceptedBy: acceptedBot.username } : m
        )
      );

      appendRoomMessages(activeChatRoomRef.current, [
        {
          id: `bot_acc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sender: acceptedBot.username,
          senderRole: 'opponent',
          mark: 'O',
          roomNumber: activeChatRoomRef.current,
          text: buildBotChallengeAcceptLine(acceptedBot.username, chosenGridSize, isPersonal),
          timestamp: Date.now(),
        },
      ]);

      setConfig((prev) => ({
        ...prev,
        mode: 'online',
        gridSize: chosenGridSize,
        difficulty: acceptedBot.difficulty,
        playerMark: 'X',
        player2Name: acceptedBot.username,
      }));
      setSessionScore({ X: 0, O: 0, draws: 0 });
      setBoard(createEmptyBoard(chosenGridSize));
      setCurrentTurn('X');
      setMoves([]);
      setLastMoveIndex(null);
      setWinResult(null);
      setIsDraw(false);
      setIsBotThinking(false);
      setLastPointsEarned(0);
      setBlitzRemainingMs(configRef.current.blitzSeconds * 1000);
      setScreen('PLAYING');
      setCameraPreset('isometric');
      setCameraResetSignal((n) => n + 1);
      // Automatically minimize chat window and reveal the 3D game board on acceptance!
      announceAndShowBoard(
        `⚔️ @${acceptedBot.username} accepted your ${chosenGridSize}×${chosenGridSize} ${
          isPersonal ? 'Personal Invite' : 'Open Challenge'
        } — Your Turn (X)!`
      );
      soundEngine.play('ui');
    },
    [announceAndShowBoard, appendRoomMessages]
  );

  const handleAcceptBotInvite = useCallback(
    (inviteMsg: ChatMessage) => {
      const chosenGrid = inviteMsg.inviteGridSize || configRef.current.gridSize;
      const roomInfo =
        arenaRooms.find((r) => r.roomNumber === (inviteMsg.roomNumber || activeChatRoomRef.current)) ||
        arenaRooms[0];
      const bot =
        roomInfo?.botPlayers.find((b) => b.id === inviteMsg.targetBotId) ||
        roomInfo?.botPlayers[0];
      if (!bot) return;
      launchAcceptedChatRoomMatch(bot, chosenGrid, inviteMsg.id, true);
    },
    [arenaRooms, launchAcceptedChatRoomMatch]
  );

  /**
   * Flow 1: Open Challenge button in Main Chat Window.
   * Broadcasts an Open Challenge in the current Chat Room; whoever accepts plays against the user.
   */
  const handlePostOpenChallenge = useCallback(
    (chosenGridSize: GridSize) => {
      soundEngine.play('ui');
      const bSec = configRef.current.blitzSeconds;
      const roomNum = activeChatRoomRef.current;
      const challengeMsgId = `open_chal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      setConfig((prev) => ({ ...prev, mode: 'online', gridSize: chosenGridSize }));

      appendRoomMessages(roomNum, [
        {
          id: challengeMsgId,
          sender: displayUsername,
          senderRole: 'self',
          roomNumber: roomNum,
          challengeType: 'open',
          inviteGridSize: chosenGridSize,
          inviteBlitzSeconds: bSec,
          text: `${displayUsername} posted an OPEN CHALLENGE (${chosenGridSize}×${chosenGridSize}) in Room ${roomNum}! First player to accept plays!`,
          timestamp: Date.now(),
        },
      ]);

      pvpClientRef.current?.sendInvite(
        chosenGridSize,
        bSec,
        undefined,
        undefined,
        roomNum,
        'open'
      );
      sendPortalPvPInvite(accountRef.current, `ROOM-${String(roomNum).padStart(2, '0')}`, chosenGridSize, bSec);

      // One of the randomly loaded Bot Players in this Chat Room accepts the Open Challenge if no human accepts within 1.4s
      const roomInfo = arenaRooms.find((r) => r.roomNumber === roomNum) || arenaRooms[0];
      if (roomInfo && roomInfo.botPlayers.length > 0) {
        const randomBot =
          roomInfo.botPlayers[Math.floor(Math.random() * roomInfo.botPlayers.length)];
        if (challengeTimerRef.current !== null) {
          window.clearTimeout(challengeTimerRef.current);
        }
        challengeTimerRef.current = window.setTimeout(() => {
          if (onlineRoomRef.current?.status === 'playing') return;
          launchAcceptedChatRoomMatch(randomBot, chosenGridSize, challengeMsgId, false);
        }, 1350);
      }
    },
    [appendRoomMessages, arenaRooms, displayUsername, launchAcceptedChatRoomMatch]
  );

  /**
   * Flow 2: Personal Invite button next to an online player in the Chat Room -> Choose Grid Size (3x3, 6x6, 9x9).
   */
  const handleSendPersonalInvite = useCallback(
    (targetBot: ChatRoomBotPlayer, chosenGridSize: GridSize) => {
      soundEngine.play('ui');
      const bSec = configRef.current.blitzSeconds;
      const roomNum = activeChatRoomRef.current;
      const inviteMsgId = `pers_inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      setConfig((prev) => ({ ...prev, mode: 'online', gridSize: chosenGridSize }));

      appendRoomMessages(roomNum, [
        {
          id: inviteMsgId,
          sender: displayUsername,
          senderRole: 'self',
          roomNumber: roomNum,
          challengeType: 'personal',
          targetPlayerName: targetBot.username,
          targetBotId: targetBot.id,
          inviteGridSize: chosenGridSize,
          inviteBlitzSeconds: bSec,
          text: `${displayUsername} personally invited @${targetBot.username} to a ${chosenGridSize}×${chosenGridSize} match!`,
          timestamp: Date.now(),
        },
      ]);

      pvpClientRef.current?.sendInvite(
        chosenGridSize,
        bSec,
        undefined,
        targetBot.username,
        roomNum,
        'personal'
      );
      sendPortalPvPInvite(
        accountRef.current,
        `ROOM-${String(roomNum).padStart(2, '0')}`,
        chosenGridSize,
        bSec,
        targetBot.username
      );
      requestPortalInviteDialog(
        accountRef.current,
        `ROOM-${String(roomNum).padStart(2, '0')}`,
        chosenGridSize,
        bSec
      );

      if (challengeTimerRef.current !== null) {
        window.clearTimeout(challengeTimerRef.current);
      }
      challengeTimerRef.current = window.setTimeout(() => {
        if (onlineRoomRef.current?.status === 'playing') return;
        launchAcceptedChatRoomMatch(targetBot, chosenGridSize, inviteMsgId, true);
      }, 1100);
    },
    [appendRoomMessages, displayUsername, launchAcceptedChatRoomMatch]
  );

  const handleJoinChatRoom = useCallback(
    (roomCode: string, targetGrid?: GridSize, targetBlitz?: MatchConfig['blitzSeconds']) => {
      soundEngine.play('ui');
      const gSize = targetGrid || configRef.current.gridSize;
      const bSec = targetBlitz ?? configRef.current.blitzSeconds;
      setActiveChatBotOpponent(null);
      setChatOpen(false);
      setUnreadChatCount(0);
      setHasPendingInvite(false);
      setConfig((prev) => ({
        ...prev,
        mode: 'online',
        gridSize: gSize,
        blitzSeconds: bSec,
      }));
      pvpClientRef.current?.joinRoom(roomCode, gSize, bSec, true);
    },
    []
  );

  const handleStartMatch = () => {
    soundEngine.play('ui');
    if (config.mode === 'online') {
      // Pressing Online PvP / Play leads directly to the 10 Chat Rooms window!
      const urlCtx = detectPortalRoomContext();
      if (urlCtx.roomCode) {
        setActiveChatBotOpponent(null);
        pvpClientRef.current?.joinRoom(urlCtx.roomCode, config.gridSize, config.blitzSeconds, true);
        setScreen('PLAYING');
      }
      setChatOpen(true);
      setUnreadChatCount(0);
      return;
    }
    setActiveChatBotOpponent(null);
    setSessionScore({ X: 0, O: 0, draws: 0 });
    setScreen('PLAYING');
    setCameraPreset('isometric');
    setCameraResetSignal((n) => n + 1);
    setChatOpen(false);
    setUnreadChatCount(0);
    resetBoardState(config.gridSize, false);
  };

  const handleToggleChat = () => {
    soundEngine.play('ui');
    setChatOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnreadChatCount(0);
        setHasPendingInvite(false);
      }
      return next;
    });
  };

  /**
   * Public Chat Box message handler with Auto-Moderator (checks repeated same words & abusive words)
   * and automatic 30-chat erase limit.
   */
  const handleSendChat = (text: string, asPlayer2 = false) => {
    const cleaned = text.trim().slice(0, 140);
    if (!cleaned) return;

    const roomNum = activeChatRoomRef.current;
    const p2Mark: Mark = config.playerMark === 'X' ? 'O' : 'X';
    const senderName = asPlayer2
      ? config.player2Name.trim() || 'Player 2'
      : displayUsername;
    const senderMark: Mark = asPlayer2 ? p2Mark : config.playerMark;

    // Run Chat Moderator inspection for repeated same words or abusive words
    const modCheck = evaluateChatModeration(
      cleaned,
      senderName,
      recentUserTextsRef.current,
      moderatorWarnings
    );
    recentUserTextsRef.current = [...recentUserTextsRef.current.slice(-8), cleaned];

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: senderName,
      senderRole: asPlayer2 ? 'opponent' : 'self',
      mark: senderMark,
      roomNumber: roomNum,
      text: modCheck.sanitizedText,
      timestamp: Date.now(),
    };

    if (modCheck.flagged && modCheck.warningText) {
      setModeratorWarnings((w) => w + 1);
      const modMsg: ChatMessage = {
        id: `mod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'Chat Moderator',
        senderRole: 'moderator',
        roomNumber: roomNum,
        text: modCheck.warningText,
        timestamp: Date.now() + 1,
      };
      appendRoomMessages(roomNum, [userMsg, modMsg]);
      soundEngine.play('timeout');
      return;
    }

    appendRoomMessages(roomNum, [userMsg]);
    soundEngine.play('ui');

    if (config.mode === 'online' && onlineRoom) {
      pvpClientRef.current?.sendChat(modCheck.sanitizedText);
    } else {
      pvpClientRef.current?.sendPublicChat(modCheck.sanitizedText, roomNum);
    }

    if (!asPlayer2) {
      sendPortalChatMessage(
        account,
        modCheck.sanitizedText,
        onlineRoom?.roomCode || `ROOM-${String(roomNum).padStart(2, '0')}`
      );
    }

    // Friendly reply from active bot or one of the online bot players in this Chat Room
    if (config.mode === 'bot' || isPlayingChatRoomBot || config.mode === 'online') {
      const currentRoomObj =
        arenaRooms.find((r) => r.roomNumber === roomNum) || arenaRooms[0];
      const replyingBotName = isPlayingChatRoomBot
        ? activeChatBotOpponent.username
        : config.mode === 'bot'
          ? getBotLabel(config.difficulty)
          : currentRoomObj?.botPlayers[0]?.username || 'Vexis_XO';
      const botMark: Mark = config.playerMark === 'X' ? 'O' : 'X';
      const replyText = buildBotChatReply(cleaned, config.difficulty);
      window.setTimeout(() => {
        appendRoomMessages(roomNum, [
          {
            id: `bot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            sender: replyingBotName,
            senderRole: 'opponent',
            mark: botMark,
            roomNumber: roomNum,
            text: replyText,
            timestamp: Date.now(),
          },
        ]);
        if (!chatOpenRef.current) {
          setUnreadChatCount((n) => n + 1);
        }
        soundEngine.play('ui');
      }, 650);
    }
  };

  const handleUpdateConfig = (patch: Partial<MatchConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      if (patch.blitzSeconds !== undefined) {
        setBlitzRemainingMs(patch.blitzSeconds * 1000);
      }
      if (patch.playerMark !== undefined && patch.playerMark !== prev.playerMark && screen === 'PLAYING') {
        setBoard(createEmptyBoard(next.gridSize));
        setCurrentTurn('X');
        setMoves([]);
        setLastMoveIndex(null);
        setWinResult(null);
        setIsDraw(false);
        setIsBotThinking(false);
        setBlitzRemainingMs(next.blitzSeconds * 1000);
      }
      return next;
    });
  };

  const handleUndo = () => {
    if (moves.length === 0 || isBotThinking || winResult || isDraw) return;

    const isVsAi = config.mode === 'bot' || isPlayingChatRoomBot;
    const stepsToPop = isVsAi ? (moves.length >= 2 ? 2 : 0) : 1;
    if (stepsToPop === 0) return;

    const nextMoves = moves.slice(0, moves.length - stepsToPop);
    const nextBoard = createEmptyBoard(config.gridSize);
    for (const m of nextMoves) {
      nextBoard[m.index] = m.mark;
    }

    const lastMove = nextMoves.length > 0 ? nextMoves[nextMoves.length - 1] : null;
    const nextTurn: Mark = lastMove ? (lastMove.mark === 'X' ? 'O' : 'X') : 'X';

    setBoard(nextBoard);
    setMoves(nextMoves);
    setLastMoveIndex(lastMove ? lastMove.index : null);
    setCurrentTurn(nextTurn);
    if (config.blitzSeconds > 0) {
      setBlitzRemainingMs(config.blitzSeconds * 1000);
    }
    soundEngine.play('ui');
  };

  const handleCycleCamera = () => {
    soundEngine.play('ui');
    setCameraPreset((prev) => {
      const idx = CAMERA_CYCLE.indexOf(prev);
      return CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length];
    });
    setCameraResetSignal((n) => n + 1);
  };

  const handleLocalSignIn = (username: string) => {
    const cleanName = username.trim().slice(0, 20);
    if (!cleanName) return;
    const id = `player_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}`;
    const nextAccount: PlayerAccount = {
      isLoggedIn: true,
      source: 'local-demo',
      id,
      username: cleanName,
      avatarIndex: cleanName.length % 6,
    };

    const existingSaved = loadAccountProgress(id);
    const merged = mergeGuestStatsIntoAccount(existingSaved, stats);

    persistLinkedAccount(nextAccount);
    setAccount(nextAccount);
    setStats(merged);
    saveAccountProgress(nextAccount, merged);
  };

  const handleSignOut = () => {
    persistLinkedAccount(null);
    setAccount(GUEST_ACCOUNT);
    setStats({ ...EMPTY_STATS, recentMatches: [] });
  };

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden select-none bg-gradient-to-b from-[#1796F6] via-[#4BB9FF] to-[#0B1E38]"
      style={{ backgroundColor: theme.sceneBg }}
    >
      {/* Full-viewport ambient backdrop so even tall emulated frames have seamless sky/arena fill */}
      <img
        src={themedBackdrop.landscapeUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover object-center blur-2xl scale-110 opacity-75 select-none"
      />

      {/* Active Game Stage — capped at 756px on Tablet Portrait (768x1024 emulator) so all menus fit in the visible window with zero scrolling */}
      <div className="relative z-10 w-full h-[100dvh] [@media(min-width:600px)_and_(max-width:1023px)_and_(orientation:portrait)]:h-[min(100dvh,756px)] overflow-hidden flex flex-col">
      <TopBar
        screen={screen}
        account={account}
        chatOpen={chatOpen}
        unreadChatCount={unreadChatCount}
        hasPendingInvite={hasPendingInvite}
        onGoHome={() => {
          soundEngine.play('ui');
          if (config.mode === 'online') {
            pvpClientRef.current?.leaveRoom();
            setOnlineRoom(null);
            prevOnlineRoomRef.current = null;
            setActiveChatBotOpponent(null);
          }
          setChatOpen(false);
          setScreen('TITLE_MENU');
        }}
        onOpenLeaderboard={() => {
          soundEngine.play('ui');
          setActiveModal('leaderboard');
        }}
        onOpenSettings={() => {
          soundEngine.play('ui');
          setActiveModal('settings');
        }}
        onOpenHowToPlay={() => {
          soundEngine.play('ui');
          setActiveModal('howto');
        }}
        onOpenAccount={() => {
          soundEngine.play('ui');
          setActiveModal('account');
        }}
        onToggleChat={handleToggleChat}
      />

      {/* Full-Bleed Vibrant Sky-Island Fantasy Backdrop + Unobstructed 3D Board Stage */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-gradient-to-b from-[#0673DC] via-[#27A6F8] to-[#07132B]">
        {/* Wide / 16:9+ Landscape Theme-Recolored Arena Backdrop */}
        <img
          src={themedBackdrop.landscapeUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none hidden [@media(min-aspect-ratio:16/9)]:block absolute inset-0 w-full h-full object-cover object-center select-none"
        />
        {/* Portrait & Narrower-than-16:9 Tall-Sky Expanded + Theme-Recolored Arena Backdrop (expands sky seamlessly up to the game title while keeping X and O cartoons uncropped & unstretched) */}
        <img
          src={themedBackdrop.portraitUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none block [@media(min-aspect-ratio:16/9)]:hidden absolute inset-x-0 top-[44%] [@media(min-width:600px)_and_(max-width:1023px)_and_(orientation:portrait)]:top-[47%] -translate-y-1/2 w-full h-auto select-none"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            screen === 'PLAYING' ? 'bg-[#040D22]/45 opacity-100' : 'bg-[#040D22]/8 opacity-100'
          }`}
        />

        {/* Upper-Sky Left Grid Size Card & Right Game Mode Card (positioned in upper sky above X & O cartoon mascots so mascots are never truncated) */}
        {screen !== 'PLAYING' && (
          <>
            <DashboardLeftPanel
              selectedGridSize={config.gridSize}
              onSelectGridSize={(size) => {
                soundEngine.play('ui');
                setConfig((prev) => ({ ...prev, gridSize: size }));
              }}
            />
            <DashboardRightPanel
              mode={config.mode}
              onSelectMode={(mode) => {
                soundEngine.play('ui');
                setConfig((prev) => ({ ...prev, mode }));
                if (mode === 'online') {
                  setChatOpen(true);
                  setUnreadChatCount(0);
                  setHasPendingInvite(false);
                }
              }}
            />
          </>
        )}

        {/* Top Strip (never overlaps 3D board) */}
        {screen !== 'PLAYING' ? (
          <TitleTopBanner />
        ) : (
          <ArenaTopBar
            config={config}
            currentTurn={currentTurn}
            isBotThinking={isBotThinking}
            winResult={winResult}
            isDraw={isDraw}
            sessionScore={sessionScore}
            blitzRemainingMs={blitzRemainingMs}
            account={account}
            theme={theme}
            onlineRoom={onlineRoom}
          />
        )}

        {/* Prominent Match Started Banner when Chat Minimizes after Invite Acceptance */}
        {screen === 'PLAYING' && matchStartBanner && (
          <div className="pointer-events-auto z-20 mx-auto mt-1 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-slate-950 font-display font-black text-xs sm:text-sm shadow-[0_6px_24px_rgba(16,185,129,0.55)] border border-emerald-200 flex items-center gap-2 animate-panel-in">
            <span>{matchStartBanner}</span>
            <button
              type="button"
              onClick={() => setMatchStartBanner(null)}
              className="px-2 py-0.5 rounded-full bg-slate-950/20 hover:bg-slate-950/35 text-slate-950 text-[10px] font-bold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Middle Row: Dedicated Unobstructed 3D Board Stage */}
        <div className="relative flex-1 min-h-0 w-full flex items-stretch overflow-hidden">
          {/* Dedicated Center 3D Board Stage — 100% Unobstructed over Stone Pedestal between X & O Mascots */}
          <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
            <Board3D
              board={board}
              gridSize={config.gridSize}
              currentTurn={currentTurn}
              screen={screen}
              isLocked={
                isBotThinking ||
                Boolean(winResult) ||
                isDraw ||
                activeModal !== 'none' ||
                (config.mode === 'online' &&
                  !isPlayingChatRoomBot &&
                  (!onlineRoom ||
                    onlineRoom.status !== 'playing' ||
                    currentTurn !== config.playerMark)) ||
                (isPlayingChatRoomBot && currentTurn !== config.playerMark)
              }
              lastMoveIndex={lastMoveIndex}
              winResult={winResult}
              theme={theme}
              cameraPreset={cameraPreset}
              cameraResetSignal={cameraResetSignal}
              onCellClick={handleCellClick}
            />
          </div>
        </div>

        {/* Bottom Command Strip (never overlaps 3D board) */}
        {screen !== 'PLAYING' ? (
          <DashboardBottomBar
            selectedGridSize={config.gridSize}
            mode={config.mode}
            stats={stats}
            onSelectGridSize={(size) => {
              soundEngine.play('ui');
              setConfig((prev) => ({ ...prev, gridSize: size }));
            }}
            onSelectMode={(mode) => {
              soundEngine.play('ui');
              setConfig((prev) => ({ ...prev, mode }));
              if (mode === 'online') {
                setChatOpen(true);
                setUnreadChatCount(0);
                setHasPendingInvite(false);
              }
            }}
            onStartMatch={handleStartMatch}
            onOpenLeaderboard={() => {
              soundEngine.play('ui');
              setActiveModal('leaderboard');
            }}
          />
        ) : (
          <ArenaBottomDock
            config={config}
            isBotThinking={isBotThinking}
            winResult={winResult}
            isDraw={isDraw}
            moves={moves}
            lastPointsEarned={lastPointsEarned}
            account={account}
            stats={stats}
            soundEnabled={settings.soundEnabled}
            cameraPreset={cameraPreset}
            chatOpen={chatOpen}
            unreadChatCount={unreadChatCount}
            hasPendingInvite={hasPendingInvite}
            onUndo={handleUndo}
            onResetRound={() => {
              if (config.mode === 'online' && !isPlayingChatRoomBot) {
                if (onlineRoom && (!onlineRoom.players.X || !onlineRoom.players.O)) {
                  setChatOpen(true);
                  return;
                }
                pvpClientRef.current?.requestRematch();
              } else {
                resetBoardState(config.gridSize, true);
              }
            }}
            onBackToLobby={() => {
              soundEngine.play('ui');
              if (config.mode === 'online') {
                pvpClientRef.current?.leaveRoom();
                setOnlineRoom(null);
                prevOnlineRoomRef.current = null;
                setActiveChatBotOpponent(null);
              }
              setChatOpen(false);
              setScreen('TITLE_MENU');
            }}
            onToggleSound={() =>
              setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onOpenSettings={() => {
              soundEngine.play('ui');
              setActiveModal('settings');
            }}
            onCycleCamera={handleCycleCamera}
            onToggleChat={handleToggleChat}
            onOpenLogin={() => {
              soundEngine.play('ui');
              setActiveModal('account');
            }}
          />
        )}

        {/* Main Chat Rooms Window (10 Chat Rooms, 30 Randomly Loaded Bots, Open Challenge, Personal Invite -> Grid Size, Moderator & 30-Chat Auto-Erase) */}
        <InGameChat
          isOpen={chatOpen}
          account={account}
          displayUsername={displayUsername}
          mode={config.mode}
          gridSize={config.gridSize}
          blitzSeconds={config.blitzSeconds}
          playerMark={config.playerMark}
          player2Name={config.player2Name}
          arenaRooms={arenaRooms}
          activeRoomNumber={activeChatRoomNumber}
          messages={chatMessages}
          autoErasedCount={autoErasedByRoom[activeChatRoomNumber] || 0}
          moderatorWarnings={moderatorWarnings}
          onlineConnected={pvpConnected}
          onlineCount={pvpOnlineCount}
          openRooms={pvpOpenRooms}
          currentRoom={onlineRoom}
          onSelectChatRoom={(roomNum) => {
            soundEngine.play('ui');
            setActiveChatRoomNumber(roomNum);
          }}
          onSendMessage={handleSendChat}
          onPostOpenChallenge={handlePostOpenChallenge}
          onSendPersonalInvite={handleSendPersonalInvite}
          onAcceptBotInvite={handleAcceptBotInvite}
          onJoinChatRoom={handleJoinChatRoom}
          onLeaveChatRoom={() => {
            soundEngine.play('ui');
            pvpClientRef.current?.leaveRoom();
            setOnlineRoom(null);
            prevOnlineRoomRef.current = null;
            setActiveChatBotOpponent(null);
          }}
          onClose={() => setChatOpen(false)}
          onOpenLogin={() => {
            soundEngine.play('ui');
            setActiveModal('account');
          }}
        />
      </main>

      {/* Modals */}
      {activeModal === 'account' && (
        <AccountModal
          account={account}
          stats={stats}
          onClose={() => setActiveModal('none')}
          onRequestWebsiteLogin={() => requestPortalLogin(stats)}
          onLocalSignIn={handleLocalSignIn}
          onSignOut={handleSignOut}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          config={config}
          settings={settings}
          onUpdateConfig={(patch) => {
            soundEngine.play('ui');
            handleUpdateConfig(patch);
          }}
          onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'leaderboard' && (
        <LeaderboardModal
          account={account}
          stats={stats}
          onOpenLogin={() => setActiveModal('account')}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'howto' && (
        <HowToPlayModal onClose={() => setActiveModal('none')} />
      )}
      </div>
    </div>
  );
}
