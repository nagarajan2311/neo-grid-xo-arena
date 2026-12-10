import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  LogIn,
  MessageSquare,
  Play,
  RotateCcw,
  Save,
  Settings,
  Star,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getBotLabel, getWinLength } from '../engine/gameLogic';
import type {
  CameraPreset,
  Mark,
  MatchConfig,
  MoveRecord,
  OnlinePvPRoomState,
  PlasticThemePalette,
  PlayerAccount,
  PlayerStats,
  WinResult,
} from '../types/game';

interface ArenaTopBarProps {
  config: MatchConfig;
  currentTurn: Mark;
  isBotThinking: boolean;
  winResult: WinResult | null;
  isDraw: boolean;
  sessionScore: { X: number; O: number; draws: number };
  blitzRemainingMs: number;
  account: PlayerAccount;
  theme: PlasticThemePalette;
  onlineRoom?: OnlinePvPRoomState | null;
}

interface ArenaBottomDockProps {
  config: MatchConfig;
  isBotThinking: boolean;
  winResult: WinResult | null;
  isDraw: boolean;
  moves: MoveRecord[];
  lastPointsEarned: number;
  account: PlayerAccount;
  stats: PlayerStats;
  soundEnabled: boolean;
  cameraPreset: CameraPreset;
  chatOpen: boolean;
  unreadChatCount: number;
  hasPendingInvite?: boolean;
  onUndo: () => void;
  onResetRound: () => void;
  onBackToLobby: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onCycleCamera: () => void;
  onToggleChat: () => void;
  onOpenLogin: () => void;
}

function getParticipantNames(
  config: MatchConfig,
  account: PlayerAccount,
  onlineRoom?: OnlinePvPRoomState | null
) {
  if (config.mode === 'online' && onlineRoom) {
    return {
      nameForX: onlineRoom.players.X?.username || 'Player X',
      nameForO: onlineRoom.players.O?.username || 'Waiting...',
    };
  }
  const player1Name = account.username;
  const opponentName =
    config.mode === 'bot'
      ? getBotLabel(config.difficulty)
      : config.mode === 'online'
        ? config.player2Name.trim() || 'Online Opponent'
        : config.player2Name.trim() || 'Player 2';
  return {
    nameForX: config.playerMark === 'X' ? player1Name : opponentName,
    nameForO: config.playerMark === 'O' ? player1Name : opponentName,
  };
}

export const ArenaTopBar: React.FC<ArenaTopBarProps> = ({
  config,
  currentTurn,
  isBotThinking,
  winResult,
  isDraw,
  sessionScore,
  blitzRemainingMs,
  account,
  theme,
  onlineRoom,
}) => {
  const { nameForX, nameForO } = getParticipantNames(config, account, onlineRoom);
  const isRoundOver = Boolean(winResult) || isDraw;
  const activeTurnName = currentTurn === 'X' ? nameForX : nameForO;
  const winnerName = winResult
    ? winResult.winner === 'X'
      ? nameForX
      : nameForO
    : '';

  const statusText = winResult
    ? winResult.reason === 'timeout'
      ? `${winnerName} wins on time`
      : winResult.reason === 'forfeit'
        ? `${winnerName} wins (opponent left)`
        : `${winnerName} wins!`
    : isDraw
      ? 'Draw — board full'
      : isBotThinking
        ? `${activeTurnName} thinking...`
        : `${activeTurnName}'s turn (${currentTurn})`;

  const blitzPct =
    config.blitzSeconds > 0
      ? Math.max(0, Math.min(100, (blitzRemainingMs / (config.blitzSeconds * 1000)) * 100))
      : 100;

  const isXActive = !isRoundOver && currentTurn === 'X';
  const isOActive = !isRoundOver && currentTurn === 'O';

  return (
    <div className="shrink-0 z-10 w-full px-2 sm:px-5 pt-1.5 sm:pt-2 pb-0.5 [@media(max-height:540px)]:pt-1 [@media(max-height:540px)]:pb-0">
      <div className="w-full max-w-2xl mx-auto rounded-xl sm:rounded-2xl bg-[#0A1E44]/92 border sm:border-2 border-sky-400/55 px-1.5 sm:px-3.5 py-1.5 sm:py-2 [@media(max-height:540px)]:py-1 [@media(max-height:540px)]:px-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3">
          {/* Player X Profile Card with Pulsating Neon Ring when Active */}
          <div
            className={`relative flex items-center gap-1.5 sm:gap-2 min-w-0 px-1.5 sm:px-3 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 [@media(max-height:540px)]:px-2 rounded-lg sm:rounded-xl border transition-all duration-300 ${
              isXActive
                ? 'bg-gradient-to-r from-sky-500/30 via-blue-600/25 to-[#0B2352]/95 border-cyan-300 animate-neon-ring-x scale-[1.01]'
                : winResult?.winner === 'X'
                  ? 'bg-emerald-500/25 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.55)]'
                  : 'bg-[#06132E]/75 border-sky-400/20 opacity-80'
            }`}
          >
            {isXActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-0.5 rounded-lg sm:rounded-xl border-2 border-cyan-300/80 animate-pulse"
              />
            )}
            <span
              className={`w-5 h-5 sm:w-7 sm:h-7 [@media(max-height:540px)]:w-5 [@media(max-height:540px)]:h-5 rounded-md sm:rounded-lg shrink-0 border flex items-center justify-center font-display font-black text-[10px] sm:text-sm text-white shadow ${
                isXActive ? 'border-white shadow-[0_0_12px_rgba(56,189,248,0.9)]' : 'border-white/40'
              }`}
              style={{ backgroundColor: theme.xPlastic }}
            >
              X
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] sm:text-sm [@media(max-height:540px)]:text-xs font-bold text-white truncate leading-tight">
                {nameForX}
              </div>
              <div
                className={`text-[9px] sm:text-[11px] [@media(max-height:540px)]:hidden font-bold flex items-center gap-1 whitespace-nowrap leading-tight ${
                  isXActive ? 'text-cyan-200' : 'text-sky-200/75'
                }`}
              >
                {isXActive ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-ping shrink-0" />
                    <span className="hidden sm:inline">ACTIVE TURN</span>
                    <span className="sm:hidden">TURN</span>
                  </>
                ) : (
                  <span>Player X</span>
                )}
              </div>
            </div>
            <span className="ml-auto font-mono-num text-sm sm:text-xl [@media(max-height:540px)]:text-sm font-black text-amber-300 shrink-0">
              {sessionScore.X}
            </span>
          </div>

          {/* Center Status */}
          <div className="text-center px-1 sm:px-2.5 min-w-0">
            <div className="text-[10px] sm:text-sm [@media(max-height:540px)]:text-xs font-display font-extrabold text-white truncate max-w-[105px] sm:max-w-none mx-auto leading-tight">
              {statusText}
            </div>
            <div className="text-[9px] sm:text-[11px] [@media(max-height:540px)]:text-[9px] text-sky-200/80 font-mono-num whitespace-nowrap leading-tight">
              {config.mode === 'online' && onlineRoom ? (
                <span className="text-emerald-300 font-bold mr-1 hidden sm:inline">
                  ROOM {onlineRoom.roomCode} ·
                </span>
              ) : null}
              {config.gridSize}×{config.gridSize} · {getWinLength(config.gridSize)} in a row
              {config.blitzSeconds > 0 && !isRoundOver && (
                <span
                  className={`ml-1 inline-flex items-center gap-0.5 ${
                    blitzRemainingMs <= 2500 ? 'text-rose-300 font-bold' : 'text-amber-300'
                  }`}
                >
                  <Clock className="w-2.5 h-2.5 inline" />
                  {(blitzRemainingMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
          </div>

          {/* Player O Profile Card with Pulsating Neon Ring when Active */}
          <div
            className={`relative flex items-center gap-1.5 sm:gap-2 min-w-0 px-1.5 sm:px-3 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 [@media(max-height:540px)]:px-2 rounded-lg sm:rounded-xl border transition-all duration-300 ${
              isOActive
                ? 'bg-gradient-to-l from-pink-500/30 via-rose-600/25 to-[#0B2352]/95 border-pink-300 animate-neon-ring-o scale-[1.01]'
                : winResult?.winner === 'O'
                  ? 'bg-emerald-500/25 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.55)]'
                  : 'bg-[#06132E]/75 border-sky-400/20 opacity-80'
            }`}
          >
            {isOActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-0.5 rounded-lg sm:rounded-xl border-2 border-pink-300/80 animate-pulse"
              />
            )}
            <span className="font-mono-num text-sm sm:text-xl [@media(max-height:540px)]:text-sm font-black text-amber-300 shrink-0">
              {sessionScore.O}
            </span>
            <div className="min-w-0 flex-1 text-right ml-auto">
              <div className="text-[11px] sm:text-sm [@media(max-height:540px)]:text-xs font-bold text-white truncate leading-tight">
                {nameForO}
              </div>
              <div
                className={`text-[9px] sm:text-[11px] [@media(max-height:540px)]:hidden font-bold flex items-center justify-end gap-1 whitespace-nowrap leading-tight ${
                  isOActive ? 'text-pink-200' : 'text-sky-200/75'
                }`}
              >
                {isOActive ? (
                  <>
                    <span className="hidden sm:inline">ACTIVE TURN</span>
                    <span className="sm:hidden">TURN</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-300 animate-ping shrink-0" />
                  </>
                ) : (
                  <span>Player O</span>
                )}
              </div>
            </div>
            <span
              className={`w-5 h-5 sm:w-7 sm:h-7 [@media(max-height:540px)]:w-5 [@media(max-height:540px)]:h-5 rounded-full shrink-0 border flex items-center justify-center font-display font-black text-[10px] sm:text-sm text-white shadow ${
                isOActive ? 'border-white shadow-[0_0_12px_rgba(244,114,182,0.9)]' : 'border-white/40'
              }`}
              style={{ backgroundColor: theme.oPlastic }}
            >
              O
            </span>
          </div>
        </div>

        {/* Slim Blitz Timer Bar */}
        {config.blitzSeconds > 0 && !isRoundOver && (
          <div className="mt-1 w-full h-1 rounded-full bg-[#061128] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${blitzPct}%`,
                backgroundColor:
                  blitzRemainingMs <= 2500 ? '#FB7185' : theme.accentColor,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export const ArenaBottomDock: React.FC<ArenaBottomDockProps> = ({
  config,
  isBotThinking,
  winResult,
  isDraw,
  moves,
  lastPointsEarned,
  account,
  stats,
  soundEnabled,
  cameraPreset,
  chatOpen,
  unreadChatCount,
  hasPendingInvite = false,
  onUndo,
  onResetRound,
  onBackToLobby,
  onToggleSound,
  onOpenSettings,
  onCycleCamera,
  onToggleChat,
  onOpenLogin,
}) => {
  const [dockOpen, setDockOpen] = useState(true);

  const { nameForX, nameForO } = getParticipantNames(config, account);
  const isRoundOver = Boolean(winResult) || isDraw;
  const winnerName = winResult
    ? winResult.winner === 'X'
      ? nameForX
      : nameForO
    : '';
  const canUndo =
    config.mode !== 'online' && moves.length > 0 && !isBotThinking && !isRoundOver;

  const cameraLabel =
    cameraPreset === 'isometric'
      ? 'Iso'
      : cameraPreset === 'top'
        ? 'Top'
        : 'Angle';

  return (
    <div className="shrink-0 z-10 w-full px-2 sm:px-5 pb-1.5 sm:pb-2.5 [@media(max-height:540px)]:pb-1 pt-0.5 flex flex-col items-center gap-1">
      {isRoundOver && (
        <div className="w-full max-w-xl rounded-xl sm:rounded-2xl bg-[#0A1E44]/96 border sm:border-2 border-amber-300/70 px-2.5 sm:px-4 py-1.5 sm:py-2 [@media(max-height:540px)]:py-1 [@media(max-height:540px)]:px-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.55)] flex items-center justify-between gap-2 animate-panel-in">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display font-black text-xs sm:text-base [@media(max-height:540px)]:text-xs text-white truncate">
                {winResult ? `${winnerName} Wins the Round` : 'Match Drawn'}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-amber-300 whitespace-nowrap">
                ·{' '}
                {winResult
                  ? winResult.reason === 'timeout'
                    ? 'Time Expired'
                    : winResult.reason === 'forfeit'
                      ? 'Forfeit'
                      : `${getWinLength(config.gridSize)} in a row`
                  : 'Board Full'}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs text-sky-200/80 font-mono-num [@media(max-height:540px)]:hidden">
              {moves.length} moves
              {lastPointsEarned > 0 ? ` · +${lastPointsEarned} pts` : ''}
              {stats.streak > 1 ? ` · ${stats.streak} streak` : ''}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onBackToLobby}
              className="hidden [@media(max-height:540px)]:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#091939] hover:bg-[#102A5C] border border-sky-400/35 text-sky-100 text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer"
            >
              <Home className="w-3 h-3 text-sky-300 shrink-0" />
              <span>Lobby</span>
            </button>
            {!account.isLoggedIn && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1 px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-1 rounded-lg sm:rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Save className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span>Login to Save</span>
              </button>
            )}
            <button
              type="button"
              onClick={onResetRound}
              className="inline-flex items-center gap-1 px-3.5 sm:px-5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-1 rounded-lg sm:rounded-xl bg-gradient-to-b from-lime-400 via-emerald-500 to-green-600 hover:from-lime-300 hover:to-green-500 text-white font-display font-black text-xs sm:text-sm border border-lime-200/80 shadow-[0_0_16px_rgba(34,197,94,0.5)] whitespace-nowrap transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Row: High Score (xl) | Armored Arcade Control Dock | Best Streak (xl) */}
      <div
        className={`w-full max-w-[1360px] flex items-end justify-center xl:justify-between gap-2 sm:gap-3 min-w-0 ${
          isRoundOver ? '[@media(max-height:540px)]:hidden' : ''
        }`}
      >
        <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0A1E44]/92 border-2 border-sky-400/50 shadow-lg shrink-0">
          <Trophy className="w-5 h-5 text-amber-300 fill-amber-400" />
          <div className="leading-tight">
            <div className="text-[10px] font-semibold text-sky-200">High Score</div>
            <div className="font-display font-black text-lg text-amber-300 font-mono-num">
              {stats.points}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center max-w-full min-w-0">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-t-lg bg-[#0A1E44]/92 border border-b-0 border-sky-400/50 text-[10px] sm:text-[11px] font-semibold text-sky-200 hover:text-white transition-colors cursor-pointer"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="max-w-full overflow-x-auto no-scrollbar flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 [@media(max-height:540px)]:py-1 rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#0C224A]/95 to-[#06132B]/96 border sm:border-2 border-sky-400/60 shadow-[0_10px_28px_rgba(0,0,0,0.5)]">
              <button
                type="button"
                onClick={onBackToLobby}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/30 text-sky-100 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                <Home className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Lobby</span>
              </button>

              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/40 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                onClick={onResetRound}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/40 text-white text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Reset</span>
              </button>

              <div className="w-px h-4 bg-sky-400/25 mx-0.5 hidden sm:block shrink-0" aria-hidden="true" />

              <button
                type="button"
                onClick={onCycleCamera}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl hover:bg-[#102A5C] text-sky-100 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{cameraLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl hover:bg-[#102A5C] text-sky-100 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
              </button>

              {/* In-Game Chat & Invitations Button */}
              <button
                type="button"
                onClick={onToggleChat}
                className={`relative inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border shrink-0 ${
                  chatOpen
                    ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/70'
                    : hasPendingInvite
                      ? 'bg-rose-500/25 hover:bg-rose-500/35 text-white border-rose-400/85 shadow-[0_0_14px_rgba(244,63,94,0.45)]'
                      : 'bg-[#091939] hover:bg-[#102A5C] text-white border-sky-400/40'
                }`}
              >
                <span className="relative inline-flex items-center">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  {(hasPendingInvite || (unreadChatCount > 0 && !chatOpen)) && (
                    <span
                      aria-label="New Play Invitation Notification"
                      className="absolute -top-1.5 -right-1.5 flex h-2.5 w-2.5"
                    >
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-90" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 border border-white" />
                    </span>
                  )}
                </span>
                <span>{hasPendingInvite && !chatOpen ? 'Invite!' : 'Chat'}</span>
                {unreadChatCount > 0 && !chatOpen && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-rose-500 text-white font-mono-num font-black text-[10px] leading-tight">
                    {unreadChatCount > 9 ? '9+' : unreadChatCount}
                  </span>
                )}
              </button>

              {!account.isLoggedIn && !isRoundOver && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">Login to Save</span>
                  <span className="md:hidden">Save</span>
                </button>
              )}

              {/* Prominent Settings Gear Button */}
              <button
                type="button"
                onClick={onOpenSettings}
                title="Game Settings"
                aria-label="Open Game Settings"
                className="group inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg sm:rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-300/60 text-sky-100 hover:text-white text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:rotate-45 shrink-0" />
                <span className="hidden sm:inline">Settings</span>
              </button>
            </div>
          )}
        </div>

        <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0A1E44]/92 border-2 border-sky-400/50 shadow-lg shrink-0">
          <Star className="w-5 h-5 text-amber-300 fill-amber-400" />
          <div className="leading-tight">
            <div className="text-[10px] font-semibold text-sky-200">Best Streak</div>
            <div className="font-display font-black text-lg text-amber-300 font-mono-num">
              {stats.bestStreak}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
