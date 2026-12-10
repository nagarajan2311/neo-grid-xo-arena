import React from 'react';
import {
  Cloud,
  Gamepad2,
  HelpCircle,
  Home,
  MessageSquare,
  Settings,
  ShieldCheck,
  Trophy,
  User,
} from 'lucide-react';
import type { PlayerAccount, ScreenState } from '../types/game';

interface TopBarProps {
  screen: ScreenState;
  account: PlayerAccount;
  chatOpen: boolean;
  unreadChatCount: number;
  hasPendingInvite?: boolean;
  onGoHome: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenAccount: () => void;
  onToggleChat: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  account,
  chatOpen,
  unreadChatCount,
  hasPendingInvite = false,
  onGoHome,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenAccount,
  onToggleChat,
}) => {
  return (
    <header className="w-full border-b border-sky-400/35 bg-gradient-to-r from-[#061026] via-[#0B1B3B] to-[#061026] shadow-[0_4px_24px_rgba(0,0,0,0.45)] relative z-30 shrink-0 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-1.5 sm:px-2.5 lg:px-5 h-11 sm:h-12 lg:h-14 [@media(max-height:540px)]:h-10 flex items-center justify-between gap-1 sm:gap-1.5 lg:gap-2 min-w-0">
        {/* Zone 1: NEXUS SYSTEMS + NEXUS XO ARENA Brand Badge */}
        <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-1.5 sm:gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg cursor-pointer"
          >
            <span className="w-7 h-7 lg:w-8 lg:h-8 [@media(max-height:540px)]:w-6 [@media(max-height:540px)]:h-6 rounded-lg bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-600 flex items-center justify-center text-white font-display font-extrabold text-sm lg:text-lg leading-none shadow-[0_0_16px_rgba(56,189,248,0.5)]">
              N
            </span>
            <span className="hidden xl:flex flex-col leading-none">
              <span className="font-display font-extrabold text-sm tracking-wider text-white">
                NEXUS
              </span>
              <span className="text-[9px] font-semibold tracking-[0.22em] text-sky-300">
                SYSTEMS
              </span>
            </span>
          </button>

          <span className="hidden xl:block w-px h-6 bg-sky-400/25 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-1 lg:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-full bg-[#07132B]/90 border border-sky-400/30 hover:border-sky-400/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-sky-300 shrink-0" />
            <span className="font-display font-extrabold text-[11px] lg:text-sm tracking-tight text-white">
              NEXUS <span className="text-emerald-400">XO ARENA</span>
            </span>
          </button>
        </div>

        {/* Zone 2: Arcade Pill Navigation (Lobby | Leaderboard | How to Play) — compact on md (768px) so right buttons never overflow */}
        <nav
          className="hidden md:flex items-center gap-1 lg:gap-2 text-[11px] lg:text-xs font-semibold min-w-0 shrink-0"
          aria-label="Game navigation"
        >
          <button
            type="button"
            onClick={onGoHome}
            title="Lobby"
            className={`inline-flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3.5 py-1 lg:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              screen !== 'PLAYING'
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_0_16px_rgba(56,189,248,0.5)] border border-sky-300/60'
                : 'bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>Lobby</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            title="Leaderboard"
            className="inline-flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3.5 py-1 lg:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-full bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20 hover:border-sky-400/45 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Leaderboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            title="How to Play"
            className="inline-flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3.5 py-1 lg:py-1.5 [@media(max-height:540px)]:py-0.5 rounded-full bg-[#08152E]/85 hover:bg-[#0E2248] text-slate-200 border border-sky-400/20 hover:border-sky-400/45 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>How to Play</span>
          </button>
        </nav>

        {/* Zone 3: Help (mobile/sm) + Chat Rooms + Settings Gear + Login · Save (fits 360px phone & 768px tablet portrait with zero clipping) */}
        <div className="flex items-center gap-1 lg:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenHowToPlay}
            title="How to Play"
            aria-label="How to Play"
            className="inline-flex md:hidden items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#08152E]/90 hover:bg-[#0E2248] text-sky-200 border border-sky-400/35 transition-colors cursor-pointer shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleChat}
            title="Arena Chat Rooms & PvP Invitations"
            aria-label="Arena Chat Rooms & PvP Invitations"
            className={`relative inline-flex items-center justify-center gap-1.5 px-2 lg:px-3 h-7 sm:h-8 lg:h-9 [@media(max-height:540px)]:h-7 rounded-full text-[11px] lg:text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
              chatOpen
                ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/75 shadow-[0_0_14px_rgba(16,185,129,0.3)]'
                : hasPendingInvite
                  ? 'bg-rose-500/20 hover:bg-rose-500/30 text-white border-rose-400/80 shadow-[0_0_16px_rgba(244,63,94,0.45)]'
                  : 'bg-[#08152E]/90 hover:bg-[#0E2248] text-sky-100 border-sky-400/40'
            }`}
          >
            <span className="relative inline-flex items-center">
              <MessageSquare className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-emerald-300 shrink-0" />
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
            <span className="hidden xl:inline">
              {hasPendingInvite && !chatOpen ? 'Invite!' : 'Chat Rooms (10)'}
            </span>
            <span className="hidden sm:inline xl:hidden">
              {hasPendingInvite && !chatOpen ? 'Invite!' : 'Chat (10)'}
            </span>
            {unreadChatCount > 0 && !chatOpen && (
              <span className="px-1 py-0.2 rounded-full bg-rose-500 text-white font-mono-num font-black text-[9px] leading-none">
                {unreadChatCount > 9 ? '9+' : unreadChatCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Game Settings"
            aria-label="Game Settings"
            className="group inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 [@media(max-height:540px)]:w-7 [@media(max-height:540px)]:h-7 rounded-full bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 hover:text-white border border-sky-300/50 shadow-[0_0_14px_rgba(56,189,248,0.28)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 cursor-pointer shrink-0"
          >
            <Settings className="w-3.5 h-3.5 lg:w-4.5 lg:h-4.5 transition-transform duration-300 group-hover:rotate-45" />
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Player profile"
            className="hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-sky-400/30 to-indigo-500/30 border-2 border-sky-300/60 text-white font-display font-bold text-xs hover:border-emerald-400 transition-colors cursor-pointer shrink-0"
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
            className={`inline-flex items-center gap-1 lg:gap-1.5 px-2 sm:px-2.5 lg:px-3.5 h-7 sm:h-8 lg:h-9 [@media(max-height:540px)]:h-7 rounded-full text-[10px] sm:text-[11px] lg:text-xs font-bold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
              account.isLoggedIn
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/60 shadow-[0_0_14px_rgba(16,185,129,0.25)]'
                : 'bg-gradient-to-r from-emerald-600/35 to-green-500/30 hover:from-emerald-500/45 hover:to-green-500/40 text-emerald-100 border border-emerald-400/80 shadow-[0_0_18px_rgba(16,185,129,0.35)]'
            }`}
          >
            {account.isLoggedIn ? (
              <>
                <ShieldCheck className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-emerald-300 shrink-0" />
                <span className="max-w-[72px] sm:max-w-[110px] truncate">{account.username}</span>
              </>
            ) : (
              <>
                <Cloud className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-emerald-300 shrink-0" />
                <span className="hidden 2xl:inline">Login to Save Progress</span>
                <span className="2xl:hidden">Login · Save</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
