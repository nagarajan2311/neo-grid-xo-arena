import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  Lock,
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
  onUndo: () => void;
  onResetRound: () => void;
  onBackToLobby: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onCycleCamera: () => void;
  onToggleChat: () => void;
  onOpenLogin: () => void;
}

function getParticipantNames(config: MatchConfig, account: PlayerAccount) {
  const player1Name = account.username;
  const opponentName =
    config.mode === 'bot'
      ? getBotLabel(config.difficulty)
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
}) => {
  const { nameForX, nameForO } = getParticipantNames(config, account);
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

  return (
    <div className="shrink-0 z-10 w-full px-3 sm:px-5 pt-2 pb-1">
      <div className="w-full max-w-2xl mx-auto rounded-2xl bg-[#0A1E44]/92 border-2 border-sky-400/55 px-3.5 sm:px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
          {/* Player X */}
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-3.5 h-3.5 rounded-sm shrink-0 border border-white/40"
              style={{ backgroundColor: theme.xPlastic }}
            />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {nameForX}
              </div>
              <div className="text-[10px] sm:text-[11px] text-sky-200/80">
                X {!isRoundOver && currentTurn === 'X' ? '· Turn' : ''}
              </div>
            </div>
            <span className="ml-auto font-mono-num text-base sm:text-xl font-black text-amber-300">
              {sessionScore.X}
            </span>
          </div>

          {/* Center Status */}
          <div className="text-center px-1.5 sm:px-2.5 border-x border-sky-400/25 min-w-0">
            <div className="text-[11px] sm:text-sm font-display font-extrabold text-white truncate max-w-[130px] sm:max-w-none mx-auto">
              {statusText}
            </div>
            <div className="text-[10px] sm:text-[11px] text-sky-200/80 font-mono-num whitespace-nowrap">
              {config.gridSize}×{config.gridSize} · {getWinLength(config.gridSize)} in a row
              {config.blitzSeconds > 0 && !isRoundOver && (
                <span
                  className={`ml-1.5 inline-flex items-center gap-0.5 ${
                    blitzRemainingMs <= 2500 ? 'text-rose-300 font-bold' : 'text-amber-300'
                  }`}
                >
                  <Clock className="w-3 h-3 inline" />
                  {(blitzRemainingMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
          </div>

          {/* Player O */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-num text-base sm:text-xl font-black text-amber-300">
              {sessionScore.O}
            </span>
            <div className="min-w-0 text-right ml-auto">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {nameForO}
              </div>
              <div className="text-[10px] sm:text-[11px] text-sky-200/80">
                {!isRoundOver && currentTurn === 'O' ? 'Turn · ' : ''}O
              </div>
            </div>
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40"
              style={{ backgroundColor: theme.oPlastic }}
            />
          </div>
        </div>

        {/* Slim Blitz Timer Bar */}
        {config.blitzSeconds > 0 && !isRoundOver && (
          <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#061128] overflow-hidden">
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
  const canUndo = moves.length > 0 && !isBotThinking && !isRoundOver;

  const cameraLabel =
    cameraPreset === 'isometric'
      ? 'Iso'
      : cameraPreset === 'top'
        ? 'Top'
        : 'Angle';

  return (
    <div className="shrink-0 z-10 w-full px-3 sm:px-6 pb-2.5 sm:pb-3.5 pt-1 flex flex-col items-center gap-2">
      {isRoundOver && (
        <div className="w-full max-w-xl rounded-2xl bg-[#0A1E44]/96 border-2 border-amber-300/70 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.55)] flex flex-col sm:flex-row items-center justify-between gap-3 animate-panel-in">
          <div className="text-center sm:text-left">
            <div className="text-[11px] font-bold text-amber-300">
              {winResult
                ? winResult.reason === 'timeout'
                  ? 'Time Expired'
                  : `${getWinLength(config.gridSize)} in a row!`
                : 'Board Full'}
            </div>
            <div className="font-display font-black text-base sm:text-lg text-white">
              {winResult ? `${winnerName} Wins the Round` : 'Match Drawn'}
            </div>
            <div className="text-xs text-sky-200/80 font-mono-num">
              {moves.length} moves
              {lastPointsEarned > 0 ? ` · +${lastPointsEarned} pts` : ''}
              {stats.streak > 1 ? ` · ${stats.streak} streak` : ''}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!account.isLoggedIn && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Login to Save</span>
              </button>
            )}
            <button
              type="button"
              onClick={onResetRound}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-b from-lime-400 via-emerald-500 to-green-600 hover:from-lime-300 hover:to-green-500 text-white font-display font-black text-sm border border-lime-200/80 shadow-[0_0_20px_rgba(34,197,94,0.5)] whitespace-nowrap transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Row: High Score (xl) | Armored Arcade Control Dock | Best Streak (xl) */}
      <div className="w-full max-w-[1360px] flex items-end justify-center xl:justify-between gap-3">
        <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0A1E44]/92 border-2 border-sky-400/50 shadow-lg shrink-0">
          <Trophy className="w-5 h-5 text-amber-300 fill-amber-400" />
          <div className="leading-tight">
            <div className="text-[10px] font-semibold text-sky-200">High Score</div>
            <div className="font-display font-black text-lg text-amber-300 font-mono-num">
              {stats.points}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center max-w-full">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-0.5 rounded-t-lg bg-[#0A1E44]/92 border border-b-0 border-sky-400/50 text-[11px] font-semibold text-sky-200 hover:text-white transition-colors cursor-pointer"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-2xl bg-gradient-to-b from-[#0C224A]/95 to-[#06132B]/96 border-2 border-sky-400/60 shadow-[0_10px_28px_rgba(0,0,0,0.5)]">
              <button
                type="button"
                onClick={onBackToLobby}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/30 text-sky-100 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-sky-300" />
                <span>Lobby</span>
              </button>

              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/40 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5 text-sky-300" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                onClick={onResetRound}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091939] hover:bg-[#102A5C] border border-sky-400/40 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-sky-300" />
                <span>Reset</span>
              </button>

              <div className="w-px h-4 bg-sky-400/25 mx-0.5 hidden sm:block" aria-hidden="true" />

              <button
                type="button"
                onClick={onCycleCamera}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#102A5C] text-sky-100 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-300" />
                <span>{cameraLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#102A5C] text-sky-100 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
              </button>

              {/* In-Game Chat Button (Unlocked for Logged-In Players) */}
              <button
                type="button"
                onClick={onToggleChat}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                  chatOpen
                    ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/70'
                    : account.isLoggedIn
                      ? 'bg-[#091939] hover:bg-[#102A5C] text-white border-sky-400/40'
                      : 'bg-[#07132B] hover:bg-[#102A5C] text-sky-200/75 border-sky-400/25'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-300" />
                <span>Chat</span>
                {!account.isLoggedIn && <Lock className="w-3 h-3 text-amber-300" />}
                {account.isLoggedIn && unreadChatCount > 0 && !chatOpen && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 font-mono-num font-black text-[10px] leading-tight">
                    {unreadChatCount > 9 ? '9+' : unreadChatCount}
                  </span>
                )}
              </button>

              {!account.isLoggedIn && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login to Save</span>
                </button>
              )}

              {/* Prominent Settings Gear Button */}
              <button
                type="button"
                onClick={onOpenSettings}
                title="Game Settings"
                aria-label="Open Game Settings"
                className="group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-300/60 text-sky-100 hover:text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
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
