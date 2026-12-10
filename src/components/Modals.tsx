import React, { useState } from 'react';
import { LogOut, Music, ShieldCheck, Trophy, Volume2, X } from 'lucide-react';
import {
  PLASTIC_THEMES,
  type ArenaThemeId,
  type BlitzSeconds,
  type BotDifficulty,
  type GameSettings,
  type Mark,
  type MatchConfig,
  type MusicTrackId,
  type PlayerAccount,
  type PlayerStats,
} from '../types/game';
import { isEmbeddedInPortal } from '../engine/portalBridge';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#040814]/82 animate-panel-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[calc(100%-1.5rem)] flex flex-col rounded-2xl bg-[#0D1527] border border-slate-700/80 shadow-2xl overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-800 shrink-0">
          <h2 className="font-display font-bold text-lg text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

/* ---------- PORTAL LOGIN / ACCOUNT MODAL ---------- */

interface AccountModalProps {
  account: PlayerAccount;
  stats: PlayerStats;
  onClose: () => void;
  onRequestWebsiteLogin: () => void;
  onLocalSignIn: (username: string) => void;
  onSignOut: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  account,
  stats,
  onClose,
  onRequestWebsiteLogin,
  onLocalSignIn,
  onSignOut,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [portalNotice, setPortalNotice] = useState(false);
  const embedded = isEmbeddedInPortal();

  const handlePortalClick = () => {
    onRequestWebsiteLogin();
    setPortalNotice(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onLocalSignIn(trimmed);
    onClose();
  };

  if (account.isLoggedIn) {
    const winRate = stats.plays > 0 ? Math.round((stats.wins / stats.plays) * 100) : 0;
    return (
      <ModalShell title="Nexora Systems Unified Account" onClose={onClose} maxWidthClass="max-w-md">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 font-display font-bold text-lg">
              {account.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-display font-bold text-lg text-white">
                {account.username}
              </div>
              <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {account.source === 'portal'
                    ? 'Synced with Nexora Systems Game Zone Unified Login'
                    : 'Linked to Nexora Systems Unified Profile'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono-num">
            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Matches Won</div>
              <div className="text-xl font-bold text-sky-400 mt-0.5">{stats.wins}</div>
            </div>
            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Win Rate</div>
              <div className="text-xl font-bold text-white mt-0.5">{winRate}%</div>
            </div>
            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Best Streak</div>
              <div className="text-xl font-bold text-rose-400 mt-0.5">{stats.bestStreak}</div>
            </div>
            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Total Points</div>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">{stats.points}</div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-400 text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch to Guest</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell title="Nexora Systems Unified Login" onClose={onClose} maxWidthClass="max-w-md">
      <div className="space-y-5">
        <p className="text-sm text-slate-300 leading-relaxed">
          If you are logged in to <strong className="text-white">Nexora Systems Game Zone</strong>, your unified player profile and Online PvP identity sync automatically. You can also play as a Guest anytime or link your Nexora handle below.
        </p>

        {stats.plays > 0 && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-200 font-mono-num">
            Pending guest session: {stats.wins} wins · {stats.plays} plays · {stats.points} pts will merge automatically on sign-in.
          </div>
        )}

        {embedded && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={handlePortalClick}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Sync with Nexora Systems Game Zone Login
            </button>
            {portalNotice && (
              <p className="text-xs text-sky-300 text-center">
                Unified login sync requested from Nexora Systems Game Zone portal.
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-slate-800">
          <label
            htmlFor="portal-username-input"
            className="block text-xs font-medium text-slate-400"
          >
            {embedded
              ? 'Or sign in with your Nexora Systems Handle'
              : 'Sign in with your Nexora Systems Handle (shared across all games)'}
          </label>
          <input
            id="portal-username-input"
            type="text"
            maxLength={20}
            required
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Enter Nexora player handle"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
            >
              Continue as Guest
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              Sign In &amp; Sync
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
};

/* ---------- SETTINGS MODAL (Difficulty, Blitz Timer, Mark, P2 Name, Plastic Colors, Audio) ---------- */

interface SettingsModalProps {
  config: MatchConfig;
  settings: GameSettings;
  onUpdateConfig: (patch: Partial<MatchConfig>) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

const DIFFICULTY_OPTIONS: Array<{ value: BotDifficulty; label: string }> = [
  { value: 'easy', label: 'Casual' },
  { value: 'medium', label: 'Tactical' },
  { value: 'hard', label: 'Grandmaster' },
];

const BLITZ_OPTIONS: Array<{ value: BlitzSeconds; label: string }> = [
  { value: 0, label: 'Off' },
  { value: 5, label: '5s' },
  { value: 10, label: '10s' },
  { value: 30, label: '30s' },
];

const MUSIC_TRACKS: Array<{ id: MusicTrackId; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'eternal', label: 'Eternal' },
  { id: 'lullaby', label: 'Lullaby' },
  { id: 'serene', label: 'Serene' },
  { id: 'yoga', label: 'Focus' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  config,
  settings,
  onUpdateConfig,
  onUpdateSettings,
  onClose,
}) => {
  return (
    <ModalShell title="Game Settings" onClose={onClose} maxWidthClass="max-w-lg">
      <div className="space-y-5">
        {/* Bot AI Difficulty */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-slate-200">Bot Difficulty</span>
            <span>
              {config.difficulty === 'easy'
                ? 'Relaxed play'
                : config.difficulty === 'medium'
                  ? 'Blocks & attacks'
                  : 'Optimal AI'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
            {DIFFICULTY_OPTIONS.map((opt) => {
              const active = config.difficulty === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateConfig({ difficulty: opt.value })}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Blitz Turn Timer & Starting Mark */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-200">Blitz Turn Timer</span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
              {BLITZ_OPTIONS.map((opt) => {
                const active = config.blitzSeconds === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateConfig({ blitzSeconds: opt.value })}
                    className={`py-2 rounded-lg text-xs font-semibold font-mono-num whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-200">Your Mark</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
              {(['X', 'O'] as Mark[]).map((mark) => {
                const active = config.playerMark === mark;
                return (
                  <button
                    key={mark}
                    type="button"
                    onClick={() => onUpdateConfig({ playerMark: mark })}
                    className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? mark === 'X'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    Play {mark}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Local Player 2 Name */}
        <div className="space-y-2">
          <label htmlFor="settings-p2-name" className="block text-xs font-medium text-slate-200">
            Local Player 2 Name
          </label>
          <input
            id="settings-p2-name"
            type="text"
            maxLength={18}
            value={config.player2Name}
            onChange={(e) => onUpdateConfig({ player2Name: e.target.value })}
            placeholder="Player 2"
            className="w-full rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
        </div>

        {/* 3D Plastic Color Palette & Custom X / O Neon Piece Hue Pickers */}
        <div className="space-y-3 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-200">
              Plastic Piece Themes &amp; Custom Neon Hues
            </span>
            {(settings.customXColor || settings.customOColor) && (
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ customXColor: undefined, customOColor: undefined })
                }
                className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
              >
                Reset to Theme Default
              </button>
            )}
          </div>

          {/* Theme Presets */}
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PLASTIC_THEMES) as ArenaThemeId[]).map((id) => {
              const t = PLASTIC_THEMES[id];
              const active =
                settings.theme === id && !settings.customXColor && !settings.customOColor;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      theme: id,
                      customXColor: undefined,
                      customOColor: undefined,
                    })
                  }
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 border-sky-400/50 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="truncate">{t.label}</span>
                  <span className="flex items-center gap-1.5 shrink-0 ml-2">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-white/20"
                      style={{ backgroundColor: t.xPlastic }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: t.oPlastic }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Individual X and O Neon Plastic Hue Color Pickers */}
          {(() => {
            const basePalette = PLASTIC_THEMES[settings.theme] || PLASTIC_THEMES.nexora;
            const activeXHex = (settings.customXColor || basePalette.xPlastic).toUpperCase();
            const activeOHex = (settings.customOColor || basePalette.oPlastic).toUpperCase();
            const xNeonSwatches = [
              '#1678DD',
              '#00E5FF',
              '#10B981',
              '#8B5CF6',
              '#3B82F6',
              '#F59E0B',
            ];
            const oNeonSwatches = [
              '#F02C64',
              '#FF2A85',
              '#EC4899',
              '#F97316',
              '#EF4444',
              '#EAB308',
            ];

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* X Piece Neon Color Picker Card */}
                <div className="rounded-xl bg-slate-900/85 border border-slate-800 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-lg border border-white/40 flex items-center justify-center font-display font-black text-xs text-white shadow"
                        style={{
                          backgroundColor: activeXHex,
                          boxShadow: `0 0 12px ${activeXHex}88`,
                        }}
                      >
                        X
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">X Piece Hue</div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {activeXHex}
                        </div>
                      </div>
                    </div>

                    <label
                      htmlFor="custom-x-color-picker"
                      title="Pick custom X neon plastic color"
                      className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-sky-200 cursor-pointer transition-colors"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-white/40"
                        style={{ backgroundColor: activeXHex }}
                      />
                      <span>Color Picker</span>
                      <input
                        id="custom-x-color-picker"
                        type="color"
                        value={activeXHex}
                        onChange={(e) =>
                          onUpdateSettings({ customXColor: e.target.value.toUpperCase() })
                        }
                        aria-label="Customize X piece neon plastic hue"
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-0.5">
                    {xNeonSwatches.map((hex) => {
                      const isSelected = activeXHex.toUpperCase() === hex.toUpperCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onUpdateSettings({ customXColor: hex })}
                          title={`Set X piece to ${hex}`}
                          aria-label={`Set X piece color to ${hex}`}
                          className={`w-6 h-6 rounded-lg border transition-transform cursor-pointer ${
                            isSelected
                              ? 'border-white scale-110 ring-2 ring-white/70'
                              : 'border-white/25 hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: hex,
                            boxShadow: isSelected ? `0 0 10px ${hex}` : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* O Piece Neon Color Picker Card */}
                <div className="rounded-xl bg-slate-900/85 border border-slate-800 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full border border-white/40 flex items-center justify-center font-display font-black text-xs text-white shadow"
                        style={{
                          backgroundColor: activeOHex,
                          boxShadow: `0 0 12px ${activeOHex}88`,
                        }}
                      >
                        O
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">O Piece Hue</div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {activeOHex}
                        </div>
                      </div>
                    </div>

                    <label
                      htmlFor="custom-o-color-picker"
                      title="Pick custom O neon plastic color"
                      className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-rose-200 cursor-pointer transition-colors"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: activeOHex }}
                      />
                      <span>Color Picker</span>
                      <input
                        id="custom-o-color-picker"
                        type="color"
                        value={activeOHex}
                        onChange={(e) =>
                          onUpdateSettings({ customOColor: e.target.value.toUpperCase() })
                        }
                        aria-label="Customize O piece neon plastic hue"
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-0.5">
                    {oNeonSwatches.map((hex) => {
                      const isSelected = activeOHex.toUpperCase() === hex.toUpperCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onUpdateSettings({ customOColor: hex })}
                          title={`Set O piece to ${hex}`}
                          aria-label={`Set O piece color to ${hex}`}
                          className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                            isSelected
                              ? 'border-white scale-110 ring-2 ring-white/70'
                              : 'border-white/25 hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: hex,
                            boxShadow: isSelected ? `0 0 10px ${hex}` : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* FX Audio */}
        <div className="space-y-2.5 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
              <Volume2 className="w-4 h-4 text-sky-400" />
              <span>Sound Effects</span>
            </span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {settings.soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.soundVolume * 100)}
              onChange={(e) =>
                onUpdateSettings({ soundVolume: Number(e.target.value) / 100 })
              }
              aria-label="Sound effects volume"
              className="flex-1 accent-emerald-400 cursor-pointer"
            />
            <span className="w-10 text-right font-mono-num text-xs text-slate-400">
              {Math.round(settings.soundVolume * 100)}%
            </span>
          </div>
        </div>

        {/* Ambient Music */}
        <div className="space-y-2.5 pt-3 border-t border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
            <Music className="w-4 h-4 text-emerald-400" />
            <span>Ambient Track</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {MUSIC_TRACKS.map((track) => {
              const active = settings.musicTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onUpdateSettings({ musicTrack: track.id })}
                  className={`py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.musicVolume * 100)}
              onChange={(e) =>
                onUpdateSettings({ musicVolume: Number(e.target.value) / 100 })
              }
              aria-label="Music volume"
              className="flex-1 accent-sky-400 cursor-pointer"
            />
            <span className="w-10 text-right font-mono-num text-xs text-slate-400">
              {Math.round(settings.musicVolume * 100)}%
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------- LEADERBOARD MODAL ---------- */

interface LeaderboardModalProps {
  account: PlayerAccount;
  stats: PlayerStats;
  onOpenLogin: () => void;
  onClose: () => void;
}

const ARENA_RIVALS = [
  { name: 'Vexis', wins: 48, plays: 56, bestStreak: 11, points: 4820 },
  { name: 'Kairo', wins: 39, plays: 50, bestStreak: 9, points: 3940 },
  { name: 'SoraLine', wins: 31, plays: 42, bestStreak: 7, points: 3120 },
  { name: 'NyxGrid', wins: 24, plays: 35, bestStreak: 6, points: 2450 },
  { name: 'Orin', wins: 16, plays: 26, bestStreak: 5, points: 1680 },
  { name: 'Mina', wins: 9, plays: 15, bestStreak: 4, points: 920 },
  { name: 'Talon', wins: 4, plays: 9, bestStreak: 2, points: 410 },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  account,
  stats,
  onOpenLogin,
  onClose,
}) => {
  const rows = [
    ...ARENA_RIVALS.map((r) => ({ ...r, isSelf: false })),
    {
      name: account.isLoggedIn ? account.username : 'Guest Player (You)',
      wins: stats.wins,
      plays: stats.plays,
      bestStreak: stats.bestStreak,
      points: stats.points,
      isSelf: true,
    },
  ].sort((a, b) => b.points - a.points || b.wins - a.wins);

  return (
    <ModalShell title="Arena Leaderboard" onClose={onClose} maxWidthClass="max-w-xl">
      <div className="space-y-4">
        {!account.isLoggedIn && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900/80 border border-slate-800 px-4 py-3 text-xs text-slate-300">
            <span>Log in to lock in your rank and keep your points saved.</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap cursor-pointer"
            >
              Player Login
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-2.5 pr-3 font-medium">Rank</th>
                <th className="py-2.5 pr-3 font-medium">Player</th>
                <th className="py-2.5 px-2 font-medium text-right">Wins</th>
                <th className="py-2.5 px-2 font-medium text-right">Win Rate</th>
                <th className="py-2.5 px-2 font-medium text-right">Streak</th>
                <th className="py-2.5 pl-2 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {rows.map((row, idx) => {
                const rate = row.plays > 0 ? Math.round((row.wins / row.plays) * 100) : 0;
                return (
                  <tr
                    key={`${row.name}-${idx}`}
                    className={
                      row.isSelf
                        ? 'bg-emerald-500/10 text-white font-semibold'
                        : 'text-slate-300'
                    }
                  >
                    <td className="py-3 pr-3 font-mono-num text-slate-400">
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 text-amber-400">
                          <Trophy className="w-3.5 h-3.5" />1
                        </span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="py-3 pr-3">{row.name}</td>
                    <td className="py-3 px-2 text-right font-mono-num text-sky-400">
                      {row.wins}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-num">{rate}%</td>
                    <td className="py-3 px-2 text-right font-mono-num text-rose-400">
                      {row.bestStreak}
                    </td>
                    <td className="py-3 pl-2 text-right font-mono-num text-emerald-400">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------- HOW TO PLAY MODAL ---------- */

export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <ModalShell title="How to Play" onClose={onClose} maxWidthClass="max-w-lg">
      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <div>
          <h3 className="font-semibold text-white mb-1">1. Pick Mode &amp; Grid Size</h3>
          <p>
            Choose <strong>Player vs Bot</strong> or <strong>Local 2-Player</strong>, press <strong>Play</strong>, and select <strong>3×3</strong> (3 in a row), <strong>6×6</strong> (4 in a row), or <strong>9×9</strong> (5 in a row).
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-1">2. Interactive 3D Board</h3>
          <p>
            Click or tap any tile to drop your glossy 3D plastic piece. Drag anywhere on the canvas to orbit the 3D camera, or use the bottom dock to switch camera angles.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-1">3. Customize Inside Settings</h3>
          <p>
            Open <strong>Settings</strong> anytime to adjust Bot Difficulty, Blitz Turn Timers, your X/O mark, plastic piece colors, sound effects, and ambient tracks.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-1">4. Guest Play, Save Progress &amp; In-Game Chat</h3>
          <p>
            No login is required to play. Sign in with your website player account to save your wins, streaks, and leaderboard points, and to unlock In-Game Chat during matches.
          </p>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
