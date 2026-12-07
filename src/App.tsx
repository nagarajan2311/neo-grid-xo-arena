import { useCallback, useEffect, useRef, useState } from 'react';
import arenaBackdropUrl from './assets/images/nexus_arena_pink_o_1796620454680.jpg';
import { ArenaBottomDock, ArenaTopBar } from './components/ArenaHud';
import { InGameChat } from './components/InGameChat';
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
  calculateMatchPoints,
  checkWinner,
  createEmptyBoard,
  formatCoord,
  getBotLabel,
  isBoardFull,
} from './engine/gameLogic';
import {
  detectInitialAccount,
  GUEST_ACCOUNT,
  loadAccountProgress,
  loadSettings,
  mergeGuestStatsIntoAccount,
  notifyPortalGameReady,
  notifyPortalMatchComplete,
  persistLinkedAccount,
  requestPortalLogin,
  saveAccountProgress,
  saveSettings,
  sendPortalChatMessage,
  subscribePortalAuth,
  subscribePortalChat,
} from './engine/portalBridge';
import { soundEngine } from './engine/soundEngine';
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
  type PlayerAccount,
  type PlayerStats,
  type ScreenState,
  type WinResult,
} from './types/game';

type ActiveModal = 'none' | 'account' | 'settings' | 'leaderboard' | 'howto';
const CAMERA_CYCLE: CameraPreset[] = ['isometric', 'top', 'angled'];

function buildBotChatReply(userText: string, difficulty: MatchConfig['difficulty']): string {
  const lower = userText.toLowerCase();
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
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const statsRef = useRef(stats);
  statsRef.current = stats;
  const accountRef = useRef(account);
  accountRef.current = account;
  const chatOpenRef = useRef(chatOpen);
  chatOpenRef.current = chatOpen;

  const theme = PLASTIC_THEMES[settings.theme] || PLASTIC_THEMES.nexora;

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
        persistLinkedAccount(null);
        setAccount(GUEST_ACCOUNT);
        setStats({ ...EMPTY_STATS, recentMatches: [] });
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

    const unsubscribeChat = subscribePortalChat((sender, text, timestamp) => {
      if (!accountRef.current.isLoggedIn) return;
      setChatMessages((prev) =>
        [
          ...prev,
          {
            id: `portal_${timestamp}_${Math.random().toString(36).slice(2, 6)}`,
            sender,
            senderRole: 'opponent' as const,
            text,
            timestamp,
          },
        ].slice(-50)
      );
      if (!chatOpenRef.current) {
        setUnreadChatCount((n) => n + 1);
      }
      soundEngine.play('ui');
    });

    return () => {
      unsubscribe();
      unsubscribeChat();
    };
  }, []);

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

      const opponentLabel = isLocal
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

  // Bot automated turn loop
  useEffect(() => {
    if (screen !== 'PLAYING' || config.mode !== 'bot' || winResult || isDraw) {
      setIsBotThinking(false);
      return;
    }

    const botMark: Mark = config.playerMark === 'X' ? 'O' : 'X';
    if (currentTurn !== botMark) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);
    const delayMs = moves.length === 0 ? 380 : 460;
    const timer = window.setTimeout(() => {
      const moveIdx = computeBotMove(
        board,
        config.gridSize,
        config.difficulty,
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

    const winner: Mark = currentTurn === 'X' ? 'O' : 'X';
    setWinResult({ winner, line: [], reason: 'timeout' });
    concludeMatch(winner, moves.length, 'timeout');
  }, [
    screen,
    activeModal,
    config.blitzSeconds,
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
    if (config.mode === 'bot' && currentTurn !== config.playerMark) return;
    applyMove(index, currentTurn, board, moves);
  };

  const handleStartMatch = () => {
    soundEngine.play('ui');
    setSessionScore({ X: 0, O: 0, draws: 0 });
    setScreen('PLAYING');
    setCameraPreset('isometric');
    setCameraResetSignal((n) => n + 1);
    setChatOpen(false);
    setUnreadChatCount(0);
    setChatMessages([
      {
        id: `sys_${Date.now()}`,
        sender: 'Arena',
        senderRole: 'system',
        text: `Match started · ${config.gridSize}×${config.gridSize} ${
          config.mode === 'bot' ? `vs ${getBotLabel(config.difficulty)}` : 'Local 2-Player'
        }`,
        timestamp: Date.now(),
      },
    ]);
    resetBoardState(config.gridSize, false);
  };

  const handleToggleChat = () => {
    soundEngine.play('ui');
    setChatOpen((prev) => {
      const next = !prev;
      if (next) setUnreadChatCount(0);
      return next;
    });
  };

  const handleSendChat = (text: string, asPlayer2 = false) => {
    if (!account.isLoggedIn) return;
    const cleaned = text.trim().slice(0, 140);
    if (!cleaned) return;

    const p2Mark: Mark = config.playerMark === 'X' ? 'O' : 'X';
    const senderName = asPlayer2 ? config.player2Name.trim() || 'Player 2' : account.username;
    const senderMark: Mark = asPlayer2 ? p2Mark : config.playerMark;

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: senderName,
      senderRole: asPlayer2 ? 'opponent' : 'self',
      mark: senderMark,
      text: cleaned,
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, newMsg].slice(-50));
    soundEngine.play('ui');
    if (!asPlayer2) {
      sendPortalChatMessage(account, cleaned);
    }

    if (config.mode === 'bot') {
      const botLabel = getBotLabel(config.difficulty);
      const botMark: Mark = config.playerMark === 'X' ? 'O' : 'X';
      const replyText = buildBotChatReply(cleaned, config.difficulty);
      window.setTimeout(() => {
        setChatMessages((prev) =>
          [
            ...prev,
            {
              id: `bot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              sender: botLabel,
              senderRole: 'opponent' as const,
              mark: botMark,
              text: replyText,
              timestamp: Date.now(),
            },
          ].slice(-50)
        );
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
      // If blitz time changed mid-match, refresh current clock
      if (patch.blitzSeconds !== undefined) {
        setBlitzRemainingMs(patch.blitzSeconds * 1000);
      }
      // If player mark changed mid-match, reset cleanly so turns stay consistent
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

    const stepsToPop = config.mode === 'bot' ? (moves.length >= 2 ? 2 : 0) : 1;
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
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden flex flex-col select-none"
      style={{ backgroundColor: theme.sceneBg }}
    >
      <TopBar
        screen={screen}
        account={account}
        onGoHome={() => {
          soundEngine.play('ui');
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
      />

      {/* Full-Bleed Vibrant Sky-Island Fantasy Backdrop + Unobstructed 3D Board Stage */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-gradient-to-b from-[#1796F6] via-[#4BB9FF] to-[#0B1E38]">
        {/* Stylized Sky-Island Pedestal & Mascot Artwork Layer:
            landscape -> edge-to-edge cover; portrait -> contain with feathered top/bottom mask so both X & O cartoon mascots are 100% visible with zero truncation or seam */}
        <img
          src={arenaBackdropUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute select-none landscape:inset-0 landscape:w-full landscape:h-full landscape:object-cover landscape:object-center portrait:inset-x-0 portrait:top-[56%] portrait:-translate-y-1/2 portrait:w-full portrait:h-auto portrait:[mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_86%,transparent_100%)]"
        />
        {/* Subtle atmospheric tint during active match so live 3D tiles and pieces pop clearly */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            screen === 'PLAYING' ? 'bg-[#040D22]/45 opacity-100' : 'bg-[#040D22]/8 opacity-100'
          }`}
        />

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
          />
        )}

        {/* Middle Row: Left Grid Size Card | Dedicated Unobstructed 3D Board Stage | Right Game Mode Card */}
        <div className="relative flex-1 min-h-0 w-full flex items-stretch overflow-hidden">
          {screen !== 'PLAYING' && (
            <DashboardLeftPanel
              selectedGridSize={config.gridSize}
              onSelectGridSize={(size) => {
                soundEngine.play('ui');
                setConfig((prev) => ({ ...prev, gridSize: size }));
              }}
            />
          )}

          {/* Dedicated Center 3D Board Stage — 100% Unobstructed over Stone Pedestal */}
          <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
            <Board3D
              board={board}
              gridSize={config.gridSize}
              currentTurn={currentTurn}
              screen={screen}
              isLocked={isBotThinking || Boolean(winResult) || isDraw || activeModal !== 'none'}
              lastMoveIndex={lastMoveIndex}
              winResult={winResult}
              theme={theme}
              cameraPreset={cameraPreset}
              cameraResetSignal={cameraResetSignal}
              onCellClick={handleCellClick}
            />
          </div>

          {screen !== 'PLAYING' && (
            <DashboardRightPanel
              mode={config.mode}
              onSelectMode={(mode) => {
                soundEngine.play('ui');
                setConfig((prev) => ({ ...prev, mode }));
              }}
            />
          )}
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
            }}
            onStartMatch={handleStartMatch}
            onResetShowcase={() => {
              soundEngine.play('reset');
              setCameraPreset('isometric');
              setCameraResetSignal((n) => n + 1);
            }}
            onOpenLeaderboard={() => {
              soundEngine.play('ui');
              setActiveModal('leaderboard');
            }}
          />
        ) : (
          <>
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
              onUndo={handleUndo}
              onResetRound={() => resetBoardState(config.gridSize, true)}
              onBackToLobby={() => {
                soundEngine.play('ui');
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

            <InGameChat
              isOpen={chatOpen}
              account={account}
              mode={config.mode}
              playerMark={config.playerMark}
              player2Name={config.player2Name}
              messages={chatMessages}
              onSendMessage={handleSendChat}
              onClose={() => setChatOpen(false)}
              onOpenLogin={() => {
                soundEngine.play('ui');
                setActiveModal('account');
              }}
            />
          </>
        )}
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
  );
}
