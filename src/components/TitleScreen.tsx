import React from 'react';
import {
  Bot,
  Crown,
  Gamepad2,
  Globe,
  Grid3x3,
  Play,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import type { GameMode, GridSize, PlayerStats } from '../types/game';

const GRID_OPTIONS: Array<{ size: GridSize; label: string }> = [
  { size: 3, label: '3 x 3' },
  { size: 6, label: '6 x 6' },
  { size: 9, label: '9 x 9' },
];

export const TitleTopBanner: React.FC = () => {
  return (
    <div className="shrink-0 z-10 flex flex-col items-center justify-center px-3 pt-1.5 sm:pt-2 pb-0.5 [@media(max-height:540px)]:pt-1 [@media(max-height:540px)]:pb-0 select-none animate-panel-in">
      {/* Compact Single-Line Crest for Short Mobile Landscape Screens */}
      <div className="hidden [@media(max-height:540px)]:flex items-center gap-2 px-4 py-1 rounded-full bg-gradient-to-b from-[#0E244D]/92 to-[#061128]/95 border border-sky-400/60 shadow-lg">
        <Crown className="w-4 h-4 text-amber-300 fill-amber-400 shrink-0" />
        <span className="font-display font-black text-sm tracking-wide text-white">
          NEXUS <span className="text-sky-400">XO</span>{' '}
          <span className="text-emerald-400">ARENA</span>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-display font-extrabold text-[9px] whitespace-nowrap">
          Think · Play · Win
        </span>
      </div>

      {/* Full Crowned Arcade Crest for Portrait & Normal/Desktop Heights */}
      <div className="flex flex-col items-center [@media(max-height:540px)]:hidden">
        <div className="flex items-center justify-center -mb-1.5 z-10">
          <Crown className="w-5 h-5 sm:w-7 sm:h-7 text-amber-300 fill-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.75)]" />
        </div>

        <div className="relative flex flex-col items-center px-5 sm:px-7 py-1.5 rounded-2xl bg-gradient-to-b from-[#0E244D]/92 via-[#091836]/92 to-[#061128]/95 border-2 border-sky-400/60 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
          <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 fill-amber-400 absolute -left-2 top-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
          <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 fill-amber-400 absolute -right-2 top-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]" />

          <div className="font-display font-black text-lg sm:text-3xl tracking-wider leading-none bg-gradient-to-b from-white via-sky-100 to-slate-300 bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            NEXUS
          </div>
          <div className="font-display font-black text-xl sm:text-4xl tracking-tight leading-none mt-0.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]">
            <span className="bg-gradient-to-b from-cyan-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              XO{' '}
            </span>
            <span className="bg-gradient-to-b from-lime-300 via-emerald-400 to-green-500 bg-clip-text text-transparent">
              ARENA
            </span>
          </div>
        </div>

        <div className="-mt-1.5 z-10 px-3.5 sm:px-4 py-0.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 border border-amber-200/80 shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
          <span className="font-display font-extrabold text-[10px] sm:text-xs tracking-wide text-slate-950 whitespace-nowrap">
            Think · Play · Win
          </span>
        </div>
      </div>
    </div>
  );
};

interface DashboardLeftPanelProps {
  selectedGridSize: GridSize;
  onSelectGridSize: (size: GridSize) => void;
}

export const DashboardLeftPanel: React.FC<DashboardLeftPanelProps> = ({
  selectedGridSize,
  onSelectGridSize,
}) => {
  return (
    <aside className="hidden sm:flex landscape:flex pointer-events-auto absolute top-2 sm:top-2.5 lg:top-3.5 left-2 sm:left-3 lg:left-5 xl:left-6 [@media(max-height:540px)]:top-1.5 [@media(max-height:540px)]:left-2 z-20 items-start">
      <div className="w-24 sm:w-32 md:w-36 lg:w-44 xl:w-48 [@media(max-height:540px)]:w-24 rounded-xl lg:rounded-2xl bg-[#0A1E44]/90 border lg:border-2 border-sky-300/60 shadow-[0_10px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] p-1.5 sm:p-2 lg:p-2.5 [@media(max-height:540px)]:p-1 space-y-1 lg:space-y-1.5 [@media(max-height:540px)]:space-y-1 animate-panel-in">
        <div className="flex items-center justify-center gap-1 lg:gap-1.5 text-[9px] sm:text-[10px] lg:text-xs [@media(max-height:540px)]:text-[9px] font-display font-bold text-white tracking-wide pb-0.5 lg:pb-1 border-b border-sky-400/25 whitespace-nowrap">
          <Grid3x3 className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 text-sky-300 shrink-0" />
          <span className="sm:hidden [@media(max-height:540px)]:inline">Grid</span>
          <span className="hidden sm:inline [@media(max-height:540px)]:hidden">Select Grid Size</span>
        </div>

        <div className="space-y-1 lg:space-y-1.5 [@media(max-height:540px)]:space-y-1">
          {GRID_OPTIONS.map((opt) => {
            const active = selectedGridSize === opt.size;
            return (
              <button
                key={opt.size}
                type="button"
                onClick={() => onSelectGridSize(opt.size)}
                className={`w-full flex items-center justify-between px-1.5 sm:px-2 lg:px-3 [@media(max-height:540px)]:px-1.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg lg:rounded-xl font-display font-extrabold text-[10px] sm:text-xs lg:text-sm [@media(max-height:540px)]:text-[10px] transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-slate-950 border lg:border-2 border-yellow-100 shadow-[0_0_16px_rgba(251,191,36,0.65)] scale-[1.02]'
                    : 'bg-[#081736]/90 hover:bg-[#0F2758] text-sky-100 border border-sky-400/35'
                }`}
              >
                <Grid3x3
                  className={`w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 shrink-0 ${
                    active ? 'text-amber-950' : 'text-sky-300'
                  }`}
                />
                <span className="flex-1 text-center font-mono-num">{opt.label}</span>
                <span className="w-2.5 sm:w-3 lg:w-3.5 [@media(max-height:540px)]:w-2.5 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

interface DashboardRightPanelProps {
  mode: GameMode;
  onSelectMode: (mode: GameMode) => void;
}

export const DashboardRightPanel: React.FC<DashboardRightPanelProps> = ({
  mode,
  onSelectMode,
}) => {
  return (
    <aside className="hidden sm:flex landscape:flex pointer-events-auto absolute top-2 sm:top-2.5 lg:top-3.5 right-2 sm:right-3 lg:right-5 xl:right-6 [@media(max-height:540px)]:top-1.5 [@media(max-height:540px)]:right-2 z-20 items-start">
      <div className="w-24 sm:w-32 md:w-36 lg:w-44 xl:w-48 [@media(max-height:540px)]:w-24 rounded-xl lg:rounded-2xl bg-[#0A1E44]/90 border lg:border-2 border-sky-300/60 shadow-[0_10px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] p-1.5 sm:p-2 lg:p-2.5 [@media(max-height:540px)]:p-1 space-y-1 lg:space-y-1.5 [@media(max-height:540px)]:space-y-1 animate-panel-in">
        <div className="flex items-center justify-center gap-1 lg:gap-1.5 text-[9px] sm:text-[10px] lg:text-xs [@media(max-height:540px)]:text-[9px] font-display font-bold text-white tracking-wide pb-0.5 lg:pb-1 border-b border-sky-400/25 whitespace-nowrap">
          <Gamepad2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 text-sky-300 shrink-0" />
          <span className="sm:hidden [@media(max-height:540px)]:inline">Mode</span>
          <span className="hidden sm:inline [@media(max-height:540px)]:hidden">Game Mode</span>
        </div>

        <div className="space-y-1 lg:space-y-1.5 [@media(max-height:540px)]:space-y-1">
          <button
            type="button"
            onClick={() => onSelectMode('bot')}
            className={`w-full flex items-center gap-1 sm:gap-1.5 lg:gap-2 [@media(max-height:540px)]:gap-1 px-1.5 sm:px-2 lg:px-3 [@media(max-height:540px)]:px-1.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg lg:rounded-xl font-display font-bold text-[10px] sm:text-[11px] lg:text-xs xl:text-sm [@media(max-height:540px)]:text-[10px] whitespace-nowrap transition-all cursor-pointer ${
              mode === 'bot'
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border lg:border-2 border-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.65)] scale-[1.02]'
                : 'bg-[#081736]/90 hover:bg-[#0F2758] text-sky-100 border border-sky-400/35'
            }`}
          >
            <Bot className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 shrink-0" />
            <span className="md:hidden [@media(max-height:540px)]:inline truncate">vs Bot</span>
            <span className="hidden md:inline [@media(max-height:540px)]:hidden truncate">Player vs Bot</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('local')}
            className={`w-full flex items-center gap-1 sm:gap-1.5 lg:gap-2 [@media(max-height:540px)]:gap-1 px-1.5 sm:px-2 lg:px-3 [@media(max-height:540px)]:px-1.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg lg:rounded-xl font-display font-bold text-[10px] sm:text-[11px] lg:text-xs xl:text-sm [@media(max-height:540px)]:text-[10px] whitespace-nowrap transition-all cursor-pointer ${
              mode === 'local'
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border lg:border-2 border-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.65)] scale-[1.02]'
                : 'bg-[#081736]/90 hover:bg-[#0F2758] text-sky-100 border border-sky-400/35'
            }`}
          >
            <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 shrink-0" />
            <span className="md:hidden [@media(max-height:540px)]:inline truncate">2 Players</span>
            <span className="hidden md:inline [@media(max-height:540px)]:hidden truncate">Two Players</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('online')}
            className={`w-full flex items-center gap-1 sm:gap-1.5 lg:gap-2 [@media(max-height:540px)]:gap-1 px-1.5 sm:px-2 lg:px-3 [@media(max-height:540px)]:px-1.5 py-1 sm:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-lg lg:rounded-xl font-display font-bold text-[10px] sm:text-[11px] lg:text-xs xl:text-sm [@media(max-height:540px)]:text-[10px] whitespace-nowrap transition-all cursor-pointer ${
              mode === 'online'
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border lg:border-2 border-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.65)] scale-[1.02]'
                : 'bg-[#081736]/90 hover:bg-[#0F2758] text-sky-100 border border-sky-400/35'
            }`}
          >
            <Globe className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5 [@media(max-height:540px)]:w-2.5 [@media(max-height:540px)]:h-2.5 shrink-0" />
            <span className="md:hidden [@media(max-height:540px)]:inline truncate">Online</span>
            <span className="hidden md:inline [@media(max-height:540px)]:hidden truncate">Online PvP</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

interface DashboardBottomBarProps {
  selectedGridSize: GridSize;
  mode: GameMode;
  stats: PlayerStats;
  onSelectGridSize: (size: GridSize) => void;
  onSelectMode: (mode: GameMode) => void;
  onStartMatch: () => void;
  onOpenLeaderboard: () => void;
}

export const DashboardBottomBar: React.FC<DashboardBottomBarProps> = ({
  selectedGridSize,
  mode,
  stats,
  onSelectGridSize,
  onSelectMode,
  onStartMatch,
  onOpenLeaderboard,
}) => {
  return (
    <div className="shrink-0 z-10 w-full px-2.5 sm:px-5 pb-2 sm:pb-3 pt-1">
      {/* SMALL PHONE PORTRAIT LAYOUT (< sm & portrait): Stacked compact dock with zero clipping */}
      <div className="hidden portrait:block sm:portrait:hidden w-full max-w-md mx-auto space-y-2">
        {/* Row 1: Full-Width Generous Grid Size & Game Mode Pill Selectors */}
        <div className="w-full flex items-center gap-2">
          <div className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0A1E44]/94 border-2 border-sky-400/60 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
            {GRID_OPTIONS.map((opt) => {
              const active = selectedGridSize === opt.size;
              return (
                <button
                  key={opt.size}
                  type="button"
                  onClick={() => onSelectGridSize(opt.size)}
                  className={`py-2 px-1.5 sm:px-2.5 rounded-xl font-mono-num text-xs sm:text-sm font-extrabold leading-tight transition-all cursor-pointer whitespace-nowrap text-center ${
                    active
                      ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.55)]'
                      : 'text-sky-100 hover:bg-sky-900/60'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="shrink-0 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0A1E44]/94 border-2 border-sky-400/60 shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
            <button
              type="button"
              onClick={() => onSelectMode('bot')}
              className={`inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold leading-tight transition-all cursor-pointer whitespace-nowrap ${
                mode === 'bot'
                  ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                  : 'text-sky-100 hover:bg-sky-900/60'
              }`}
            >
              <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Bot</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('local')}
              className={`inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold leading-tight transition-all cursor-pointer whitespace-nowrap ${
                mode === 'local'
                  ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                  : 'text-sky-100 hover:bg-sky-900/60'
              }`}
            >
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>2P</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('online')}
              className={`inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold leading-tight transition-all cursor-pointer whitespace-nowrap ${
                mode === 'online'
                  ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                  : 'text-sky-100 hover:bg-sky-900/60'
              }`}
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>PvP</span>
            </button>
          </div>
        </div>

        {/* Row 2: Armored Play Command Deck */}
        <div className="w-full flex items-center justify-center px-2.5 py-1.5 rounded-2xl bg-gradient-to-b from-[#0C224A]/95 to-[#06132B]/96 border-2 border-sky-400/65 shadow-[0_10px_28px_rgba(0,0,0,0.5)]">
          <button
            type="button"
            onClick={onStartMatch}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-6 rounded-xl bg-gradient-to-b from-lime-400 via-emerald-500 to-green-600 hover:from-lime-300 hover:via-emerald-400 hover:to-green-500 active:scale-[0.98] text-white font-display font-black text-lg sm:text-xl tracking-wide border-2 border-lime-200/90 shadow-[0_0_24px_rgba(34,197,94,0.6),inset_0_2px_0_rgba(255,255,255,0.45)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current drop-shadow" />
            <span className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]">Play</span>
          </button>
        </div>

        {/* Row 3: High Score & Best Streak (2-column grid — zero horizontal overflow) */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#0E244D]/94 to-[#071530]/96 border border-sky-400/55 shadow-md hover:border-amber-300/70 transition-colors cursor-pointer min-w-0"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Trophy className="w-4 h-4 text-amber-300 fill-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-semibold text-sky-200 truncate">
                High Score
              </span>
            </span>
            <span className="font-display font-black text-sm sm:text-base text-amber-300 font-mono-num shrink-0">
              {stats.points}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#0E244D]/94 to-[#071530]/96 border border-sky-400/55 shadow-md hover:border-amber-300/70 transition-colors cursor-pointer min-w-0"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Star className="w-4 h-4 text-amber-300 fill-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-semibold text-sky-200 truncate">
                Best Streak
              </span>
            </span>
            <span className="font-display font-black text-sm sm:text-base text-amber-300 font-mono-num shrink-0">
              {stats.bestStreak}
            </span>
          </button>
        </div>
      </div>

      {/* TABLET PORTRAIT, TABLET LANDSCAPE, MOBILE LANDSCAPE & DESKTOP: Single compact bottom row */}
      <div className="hidden sm:flex landscape:flex max-w-[1360px] mx-auto items-end justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="flex items-center gap-2 lg:gap-3 px-2.5 lg:px-4 py-1.5 lg:py-2 rounded-xl lg:rounded-2xl bg-gradient-to-b from-[#0E244D]/94 to-[#071530]/96 border-2 border-sky-400/55 shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-amber-300/70 transition-colors cursor-pointer shrink-0"
        >
          <div className="w-7 h-7 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4 lg:w-6 lg:h-6 text-amber-300 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
          </div>
          <div className="text-left leading-tight">
            <div className="text-[10px] lg:text-xs font-semibold text-sky-200 whitespace-nowrap">
              High Score
            </div>
            <div className="font-display font-black text-sm lg:text-2xl text-amber-300 font-mono-num drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
              {stats.points}
            </div>
          </div>
        </button>

        <div className="flex items-center justify-center px-2.5 sm:px-3.5 lg:px-4 py-1.5 lg:py-2 rounded-xl lg:rounded-2xl bg-gradient-to-b from-[#0C224A]/94 to-[#06132B]/96 border-2 border-sky-400/65 shadow-[0_12px_32px_rgba(0,0,0,0.55),0_0_24px_rgba(14,165,233,0.22)]">
          <button
            type="button"
            onClick={onStartMatch}
            className="inline-flex items-center justify-center gap-2 lg:gap-2.5 px-8 sm:px-11 lg:px-14 py-1.5 lg:py-3 rounded-lg lg:rounded-xl bg-gradient-to-b from-lime-400 via-emerald-500 to-green-600 hover:from-lime-300 hover:via-emerald-400 hover:to-green-500 active:scale-[0.98] text-white font-display font-black text-base sm:text-xl lg:text-2xl tracking-wide border-2 border-lime-200/90 shadow-[0_0_28px_rgba(34,197,94,0.65),inset_0_2px_0_rgba(255,255,255,0.45)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 fill-current drop-shadow" />
            <span className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]">Play</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="flex items-center gap-2 lg:gap-3 px-2.5 lg:px-4 py-1.5 lg:py-2 rounded-xl lg:rounded-2xl bg-gradient-to-b from-[#0E244D]/94 to-[#071530]/96 border-2 border-sky-400/55 shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-amber-300/70 transition-colors cursor-pointer shrink-0"
        >
          <div className="w-7 h-7 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 lg:w-6 lg:h-6 text-amber-300 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
          </div>
          <div className="text-left leading-tight">
            <div className="text-[10px] lg:text-xs font-semibold text-sky-200 whitespace-nowrap">
              Best Streak
            </div>
            <div className="font-display font-black text-sm lg:text-2xl text-amber-300 font-mono-num drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
              {stats.bestStreak}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
