import React from 'react';
import {
  Cloud,
  Gamepad2,
  HelpCircle,
  Home,
  Settings,
  ShieldCheck,
  Trophy,
  User,
} from 'lucide-react';
import type { PlayerAccount, ScreenState } from '../types/game';

interface TopBarProps {
  screen: ScreenState;
  account: PlayerAccount;
  onGoHome: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenAccount: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  account,
  onGoHome,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenAccount,
}) => {
  return (
    <header className="w-full border-b border-sky-400/35 bg-gradient-to-r from-[#061026] via-[#0B1B3B] to-[#061026] shadow-[0_4px_24px_rgba(0,0,0,0.45)] relative z-30 shrink-0">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 h-12 sm:h-14 [@media(max-height:540px)]:h-11 flex items-center justify-between gap-2 sm:gap-3">
        {/* Zone 1: NEXUS SYSTEMS + NEXUS XO ARENA Brand Badge */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600 flex items-center justify-center text-white font-display font-extrabold text-lg leading-none shadow-[0_0_16px_rgba(56,189,248,0.5)]">
              N
            </span>
            <span className="hidden sm:flex flex-col leading-none">
              <span className="font-display font-extrabold text-sm tracking-wider text-white">
                NEXUS
              </span>
              <span className="text-[9px] font-semibold tracking-[0.22em] text-sky-300">
                SYSTEMS
              </span>
            </span>
          </button>

          <span className="hidden sm:block w-px h-6 bg-sky-400/25 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#07132B]/90 border border-sky-400/30 hover:border-sky-400/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="font-display font-extrabold text-xs sm:text-sm tracking-tight text-white">
              NEXUS <span className="text-emerald-400">XO ARENA</span>
            </span>
          </button>
        </div>

        {/* Zone 2: Arcade Pill Navigation (Lobby | Leaderboard | How to Play) */}
        <nav
          className="hidden lg:flex items-center gap-2 text-xs font-semibold"
          aria-label="Game navigation"
        >
          <button
            type="button"
            onClick={onGoHome}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              screen !== 'PLAYING'
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_0_16px_rgba(56,189,248,0.5)] border border-sky-300/60'
                : 'bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Lobby</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20 hover:border-sky-400/45 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>Leaderboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20 hover:border-sky-400/45 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-300" />
            <span>How to Play</span>
          </button>
        </nav>

        {/* Zone 3: Prominent Settings Gear Icon + Help (mobile/tablet) + Avatar + Login to Save Progress */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHowToPlay}
            title="How to Play"
            aria-label="How to Play"
            className="hidden sm:inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-full bg-[#08152E]/90 hover:bg-[#0E2248] text-sky-200 border border-sky-400/35 transition-colors cursor-pointer shrink-0"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Game Settings"
            aria-label="Game Settings"
            className="group inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 hover:text-white border border-sky-300/50 shadow-[0_0_14px_rgba(56,189,248,0.28)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 cursor-pointer shrink-0"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-45" />
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Player profile"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-sky-400/30 to-indigo-500/30 border-2 border-sky-300/60 text-white font-display font-bold text-xs hover:border-emerald-400 transition-colors cursor-pointer shrink-0"
          >
            {account.isLoggedIn ? (
              account.username.charAt(0).toUpperCase()
            ) : (
              <User className="w-4 h-4 text-sky-200" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
              account.isLoggedIn
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/60 shadow-[0_0_14px_rgba(16,185,129,0.25)]'
                : 'bg-gradient-to-r from-emerald-600/35 to-green-500/30 hover:from-emerald-500/45 hover:to-green-500/40 text-emerald-100 border border-emerald-400/80 shadow-[0_0_18px_rgba(16,185,129,0.35)]'
            }`}
          >
            {account.isLoggedIn ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 shrink-0" />
                <span className="max-w-[90px] sm:max-w-[120px] truncate">{account.username}</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 shrink-0" />
                <span className="hidden md:inline">Login to Save Progress</span>
                <span className="md:hidden">Login · Save</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
