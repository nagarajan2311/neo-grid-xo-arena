import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageSquare,
  Play,
  Radio,
  Send,
  ShieldAlert,
  Swords,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { ArenaChatRoomInfo, ChatRoomBotPlayer } from '../engine/chatRoomsArena';
import { buildInviteShareLink } from '../engine/portalBridge';
import type {
  BlitzSeconds,
  ChatMessage,
  GameMode,
  GridSize,
  Mark,
  OnlinePvPRoomState,
  PlayerAccount,
  PublicRoomSummary,
} from '../types/game';

export const MAX_PUBLIC_CHATS = 30;

interface InGameChatProps {
  isOpen: boolean;
  account: PlayerAccount;
  displayUsername: string;
  mode: GameMode;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
  playerMark: Mark;
  player2Name: string;
  arenaRooms: ArenaChatRoomInfo[];
  activeRoomNumber: number;
  messages: ChatMessage[];
  autoErasedCount: number;
  moderatorWarnings: number;
  onlineConnected: boolean;
  onlineCount: number;
  openRooms: PublicRoomSummary[];
  currentRoom: OnlinePvPRoomState | null;
  onSelectChatRoom: (roomNumber: number) => void;
  onSendMessage: (text: string, asPlayer2?: boolean) => void;
  onPostOpenChallenge: (chosenGridSize: GridSize) => void;
  onSendPersonalInvite: (botOrPlayer: ChatRoomBotPlayer, chosenGridSize: GridSize) => void;
  onAcceptBotInvite: (inviteMsg: ChatMessage) => void;
  onJoinChatRoom: (roomCode: string, gridSize?: GridSize, blitzSeconds?: BlitzSeconds) => void;
  onLeaveChatRoom: () => void;
  onClose: () => void;
  onOpenLogin: () => void;
}

const QUICK_REPLIES = [
  'Good luck!',
  'Nice move!',
  'Who wants to play?',
  'Well played!',
  'Rematch?',
];
const GRID_CHOICES: GridSize[] = [3, 6, 9];

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '';
  }
}

export const InGameChat: React.FC<InGameChatProps> = ({
  isOpen,
  account,
  displayUsername,
  mode,
  gridSize,
  blitzSeconds,
  playerMark,
  player2Name,
  arenaRooms,
  activeRoomNumber,
  messages,
  autoErasedCount,
  moderatorWarnings,
  onlineConnected,
  onlineCount,
  openRooms,
  currentRoom,
  onSelectChatRoom,
  onSendMessage,
  onPostOpenChallenge,
  onSendPersonalInvite,
  onAcceptBotInvite,
  onJoinChatRoom,
  onLeaveChatRoom,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const [sendAsP2, setSendAsP2] = useState(false);
  const [mobileTab, setMobileTab] = useState<'chat' | 'players'>('chat');
  const [openChallengePicker, setOpenChallengePicker] = useState(false);
  const [invitingPlayerId, setInvitingPlayerId] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const roomStripRef = useRef<HTMLDivElement | null>(null);
  const quickStripRef = useRef<HTMLDivElement | null>(null);

  const currentArenaRoom =
    arenaRooms.find((r) => r.roomNumber === activeRoomNumber) || arenaRooms[0];

  const roomMessages = messages.filter(
    (m) => !m.roomNumber || m.roomNumber === activeRoomNumber
  );

  // Map bot usernames to their ELO rating for display in chat cards
  const botRatingByUsername = new Map<string, number>();
  arenaRooms.forEach((r) => {
    r.botPlayers.forEach((b) => {
      botRatingByUsername.set(b.username, b.rating);
    });
  });

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, roomMessages.length, activeRoomNumber, mobileTab]);

  useEffect(() => {
    if (mode !== 'local') {
      setSendAsP2(false);
    }
  }, [mode]);

  if (!isOpen) return null;

  const p2Label = player2Name.trim() || 'Player 2';
  const p2Mark: Mark = playerMark === 'X' ? 'O' : 'X';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(cleaned, mode === 'local' && sendAsP2);
    setDraft('');
  };

  const handleCopyInviteLink = async () => {
    const code = currentRoom?.roomCode || currentArenaRoom?.roomCode || 'ROOM-01';
    const link = buildInviteShareLink(code, gridSize, blitzSeconds, displayUsername);
    try {
      await navigator.clipboard.writeText(link || code);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      setCopiedInvite(false);
    }
  };

  const scrollHorizontal = (el: HTMLDivElement | null, delta: number) => {
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const totalBotPlayersCount = arenaRooms.reduce((acc, r) => acc + r.botPlayers.length, 0);
  const roomPlayersOnlineCount = (currentArenaRoom?.botPlayers.length || 0) + 1;

  return (
    <aside
      aria-label="Nexora Chat Rooms & PvP Challenge Hub"
      className="pointer-events-auto absolute top-1.5 sm:top-2 bottom-2 sm:bottom-3 inset-x-2 sm:left-auto sm:right-4 z-30 sm:w-[660px] md:w-[720px] max-w-[calc(100vw-1rem)] max-h-[820px] rounded-2xl bg-[#060E1F]/98 border-2 border-sky-400/65 shadow-[0_18px_48px_rgba(0,0,0,0.88)] overflow-hidden flex flex-col animate-panel-in"
    >
      {/* Row 1: Top Header — Title + Online Pill + Open Challenge + Close Button */}
      <div className="flex items-center justify-between px-3 sm:px-3.5 py-2.5 border-b border-slate-800/90 bg-[#050B18] shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-display font-extrabold text-xs sm:text-sm text-white truncate">
            Nexora Chat Rooms (10)
          </span>
          <span
            title="30 Bot Players Randomly Loaded Across 10 Chat Rooms + Live Players"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40 shrink-0"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                onlineConnected ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400'
              }`}
            />
            {totalBotPlayersCount + onlineCount} Online
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setInvitingPlayerId(null);
              setOpenChallengePicker((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-green-500 hover:from-emerald-300 hover:to-green-400 text-slate-950 font-display font-black text-[11px] sm:text-xs shadow-[0_0_16px_rgba(16,185,129,0.45)] transition-all cursor-pointer shrink-0"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Open Challenge</span>
          </button>

          <span
            title="Auto-Moderator Active: Warns on repeated words & abusive language"
            className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-display font-bold"
          >
            <ShieldAlert className="w-3 h-3 text-amber-400" />
            <span>MOD ON{moderatorWarnings > 0 ? ` (${moderatorWarnings})` : ''}</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat rooms"
            className="w-7 h-7 rounded-lg bg-[#0C1830] hover:bg-[#15284D] border border-sky-400/25 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 2: 10 Chat Rooms Carousel with < and > Buttons (No Browser Scrollbar) */}
      <div className="px-2.5 py-2 border-b border-slate-800/80 bg-[#060F22] flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => scrollHorizontal(roomStripRef.current, -170)}
          aria-label="Scroll rooms left"
          className="w-7 h-7 rounded-lg bg-[#0B1933] hover:bg-[#12274E] border border-sky-400/25 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div
          ref={roomStripRef}
          className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {arenaRooms.map((room) => {
            const isSelected = room.roomNumber === activeRoomNumber;
            const playerCount = room.botPlayers.length + (isSelected ? 1 : 0);
            const roomHasIncomingInvite = messages.some(
              (m) =>
                (m.roomNumber === room.roomNumber || (!m.roomNumber && room.roomNumber === 1)) &&
                (Boolean(m.inviteRoomCode) || Boolean(m.challengeType)) &&
                m.senderRole !== 'self' &&
                !m.acceptedBy
            );
            return (
              <button
                key={room.roomCode}
                type="button"
                onClick={() => {
                  setInvitingPlayerId(null);
                  setOpenChallengePicker(false);
                  onSelectChatRoom(room.roomNumber);
                }}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-extrabold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                  isSelected
                    ? 'bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 text-white border-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.5)]'
                    : 'bg-[#0A1730] hover:bg-[#11244D] text-slate-200 border-sky-400/25'
                }`}
              >
                <Radio
                  className={`w-3 h-3 ${
                    isSelected ? 'text-sky-100' : 'text-sky-400'
                  }`}
                />
                <span>Room {room.roomNumber}</span>
                <span
                  className={`font-mono-num text-[11px] font-black ${
                    isSelected ? 'text-white' : 'text-cyan-300'
                  }`}
                >
                  {playerCount}
                </span>
                {roomHasIncomingInvite && (
                  <span
                    title="Incoming Play Invitation"
                    className="flex h-2.5 w-2.5 relative shrink-0"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-90" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 border border-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollHorizontal(roomStripRef.current, 170)}
          aria-label="Scroll rooms right"
          className="w-7 h-7 rounded-lg bg-[#0B1933] hover:bg-[#12274E] border border-sky-400/25 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Row 3 (Mobile Portrait < sm): 2-Tab Switcher matching Reference Image: [Room X Chat (N)] | [Players Online (M)] */}
      <div className="grid sm:hidden grid-cols-2 gap-2 px-3 py-2 border-b border-slate-800/80 bg-[#060F22] shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('chat')}
          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-extrabold text-xs transition-all cursor-pointer ${
            mobileTab === 'chat'
              ? 'bg-[#0A2546] border-2 border-sky-400 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)]'
              : 'bg-[#09152B] border border-slate-700/80 text-slate-300 hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span>
            Room {activeRoomNumber} Chat ({roomMessages.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('players')}
          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-extrabold text-xs transition-all cursor-pointer ${
            mobileTab === 'players'
              ? 'bg-[#0A2546] border-2 border-sky-400 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)]'
              : 'bg-[#09152B] border border-slate-700/80 text-slate-300 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>Players Online ({roomPlayersOnlineCount})</span>
        </button>
      </div>

      {/* Open Challenge Grid Size Selector Bar (when Open Challenge is clicked) */}
      {openChallengePicker && (
        <div className="px-3 py-2 bg-[#061428] border-b border-emerald-400/55 flex items-center justify-between gap-2 shrink-0 animate-panel-in">
          <span className="text-xs font-display font-bold text-emerald-200">
            Choose Grid Size for Open Challenge in Room {activeRoomNumber}:
          </span>
          <div className="flex items-center gap-1.5">
            {GRID_CHOICES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setOpenChallengePicker(false);
                  setMobileTab('chat');
                  onPostOpenChallenge(g);
                }}
                className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-black text-xs transition-colors cursor-pointer"
              >
                {g}×{g}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOpenChallengePicker(false)}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Active Live PvP Room Status Bar */}
      {currentRoom && (
        <div className="px-3 py-1.5 bg-[#0A1D42] border-b border-sky-400/35 flex items-center justify-between gap-2 text-[11px] shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="text-sky-200 truncate">
              Match Room{' '}
              <strong className="font-mono-num text-amber-300">{currentRoom.roomCode}</strong>
              {' · '}
              {currentRoom.status === 'waiting' ? 'Waiting for player' : 'Live PvP'}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/40 text-sky-100 text-[10px] font-bold cursor-pointer"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy Link</span>
              )}
            </button>
            <button
              type="button"
              onClick={onLeaveChatRoom}
              className="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[10px] font-bold cursor-pointer"
            >
              Leave
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA: Tabbed full-width on Mobile Portrait (< sm), Left/Right Split on Tablet & Desktop (sm+) */}
      <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
        {/* LEFT SIDE: Public Chat Box (Max 30 Chats) */}
        <div
          className={`${
            mobileTab === 'chat' ? 'flex' : 'hidden sm:flex'
          } flex-1 min-w-0 min-h-0 flex-col sm:border-r border-slate-800`}
        >
          {/* Sub-header Status Bar matching Reference Image */}
          <div className="px-3 py-2 bg-[#060D1E] border-b border-slate-800/90 flex items-center justify-between gap-2 text-[11px] shrink-0">
            <span className="font-display font-bold text-slate-200 flex items-center gap-1.5 truncate">
              <span className="truncate">
                Room {activeRoomNumber} · Public Chat · Tap Invite or Open Challenge
              </span>
              {autoErasedCount > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 font-mono-num shrink-0">
                  <Trash2 className="w-2.5 h-2.5" />
                  Erased ×{autoErasedCount}
                </span>
              )}
            </span>
            <span
              className={`font-mono-num font-extrabold px-2.5 py-0.5 rounded-lg shrink-0 border ${
                roomMessages.length >= 26
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  : 'bg-[#071D3B] text-cyan-300 border-cyan-400/45'
              }`}
            >
              {roomMessages.length}/{MAX_PUBLIC_CHATS} Chats
            </span>
          </div>

          {/* Public Chat Box Message Feed */}
          <div
            ref={scrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-2 select-text"
          >
            {roomMessages.map((msg) => {
              // 1. Moderator Warning Card
              if (msg.senderRole === 'moderator') {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl bg-gradient-to-r from-rose-950/90 via-red-950/85 to-amber-950/85 border-2 border-rose-500/80 p-2.5 space-y-1 shadow-[0_0_16px_rgba(244,63,94,0.3)]"
                  >
                    <div className="flex items-center justify-between text-[10px] text-rose-200 font-display font-extrabold">
                      <span className="inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span>CHAT MODERATOR WARNING</span>
                      </span>
                      <span className="font-mono-num">{formatTime(msg.timestamp)}</span>
                    </div>
                    <div className="text-xs text-white font-semibold leading-snug">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              // 2. Compact Single-Row Pink/Magenta Invite Banner (matching Reference Image!)
              if (msg.inviteRoomCode || msg.challengeType) {
                const gSize = msg.inviteGridSize || gridSize;
                const isIncomingUnacceptedInvite =
                  msg.senderRole !== 'self' && !msg.acceptedBy;
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between gap-2 shadow-lg ${
                      isIncomingUnacceptedInvite
                        ? 'bg-gradient-to-r from-[#1A0E2E]/95 via-[#1F1137]/95 to-[#131936]/95 border-pink-500/85 shadow-[0_0_18px_rgba(236,72,153,0.32)]'
                        : 'bg-gradient-to-r from-[#0D233A]/95 to-[#09182C]/95 border-sky-400/65'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {isIncomingUnacceptedInvite && (
                        <span
                          title="New Play Invitation Notification"
                          className="relative flex h-3 w-3 shrink-0"
                        >
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-90" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 border border-white" />
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono-num font-extrabold text-[10px] whitespace-nowrap shrink-0 border ${
                          isIncomingUnacceptedInvite
                            ? 'bg-pink-500/20 border-pink-400/45 text-pink-200'
                            : 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                        }`}
                      >
                        INVITE · {gSize}×{gSize}
                      </span>
                      <span className="font-display font-bold text-xs text-white truncate">
                        {msg.text}
                      </span>
                    </div>

                    <div className="shrink-0">
                      {msg.acceptedBy ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold whitespace-nowrap">
                          <Check className="w-3 h-3" />
                          <span>Accepted</span>
                        </span>
                      ) : msg.senderRole !== 'self' ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              msg.inviteRoomCode &&
                              !msg.inviteRoomCode.startsWith('BOT-INV-')
                            ) {
                              onJoinChatRoom(
                                msg.inviteRoomCode,
                                gSize,
                                msg.inviteBlitzSeconds ?? blitzSeconds
                              );
                            } else {
                              onAcceptBotInvite(msg);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-300 hover:to-green-400 text-slate-950 font-display font-black text-xs shadow-[0_0_12px_rgba(16,185,129,0.45)] cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3 h-3 fill-current shrink-0" />
                          <span>Accept & Play</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-300 font-semibold animate-pulse whitespace-nowrap">
                          Waiting...
                        </span>
                      )}
                    </div>
                  </div>
                );
              }

              // 3. System Info Message
              if (msg.senderRole === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="text-center text-[11px] text-sky-200/90 py-1.5 px-3 rounded-xl bg-[#0B172E]/85 border border-sky-400/25"
                  >
                    {msg.text}
                  </div>
                );
              }

              // 4. Public Chat Message Card matching Reference Image (@Username 1640 ELO · message + timestamp)
              const cleanSender = msg.sender.replace(/^@/, '');
              const elo = botRatingByUsername.get(cleanSender);
              const isSelf = msg.senderRole === 'self';

              return (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3.5 py-2.5 border transition-colors ${
                    isSelf
                      ? 'bg-emerald-950/35 border-emerald-400/35'
                      : 'bg-[#0B172E]/95 border-sky-400/20'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-xs leading-relaxed break-words min-w-0 flex-1">
                      <span
                        className={`font-display font-extrabold ${
                          isSelf ? 'text-emerald-300' : 'text-sky-400'
                        }`}
                      >
                        @{cleanSender}
                      </span>
                      {elo && (
                        <span className="font-mono-num text-[11px] text-slate-400 ml-1.5">
                          {elo} ELO
                        </span>
                      )}
                      <span className="text-slate-500 mx-1.5">·</span>
                      <span className="font-semibold text-white">{msg.text}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Local 2-Player Sender Switcher */}
          {mode === 'local' && (
            <div className="px-3 py-1 border-t border-slate-800/80 bg-[#070D1B] flex items-center justify-between gap-2 text-[11px] shrink-0">
              <span className="text-slate-400">Chat as:</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSendAsP2(false)}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                    !sendAsP2
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {account.isLoggedIn ? account.username : displayUsername} ({playerMark})
                </button>
                <button
                  type="button"
                  onClick={() => setSendAsP2(true)}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                    sendAsP2
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {p2Label} ({p2Mark})
                </button>
              </div>
            </div>
          )}

          {/* Row 6: Quick Replies Carousel with < and > Buttons (No Browser Scrollbar) */}
          <div className="px-2.5 py-1.5 border-t border-slate-800/80 bg-[#060D1E] flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollHorizontal(quickStripRef.current, -140)}
              aria-label="Scroll quick replies left"
              className="w-6 h-6 rounded-lg bg-[#0B1933] hover:bg-[#12274E] border border-sky-400/25 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div
              ref={quickStripRef}
              className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            >
              {QUICK_REPLIES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onSendMessage(phrase, mode === 'local' && sendAsP2)}
                  className="px-3 py-1 rounded-full bg-[#0B172E] hover:bg-[#13264A] border border-sky-400/25 text-[11px] font-bold text-slate-200 hover:text-white whitespace-nowrap transition-colors cursor-pointer shrink-0"
                >
                  {phrase}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollHorizontal(quickStripRef.current, 140)}
              aria-label="Scroll quick replies right"
              className="w-6 h-6 rounded-lg bg-[#0B1933] hover:bg-[#12274E] border border-sky-400/25 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Row 7: Rounded Pill Public Chat Composer + Circular Green Send Button */}
          <form
            onSubmit={handleSubmit}
            className="px-3 py-2 border-t border-slate-800 bg-[#050B18] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              maxLength={140}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message Room ${activeRoomNumber} (Mod active)...`}
              aria-label="Public chat message"
              className="flex-1 min-w-0 rounded-full bg-[#0B1528] border border-sky-400/25 px-4 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-gradient-to-b from-emerald-400 to-green-600 hover:from-emerald-300 hover:to-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.4)] transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* RIGHT SIDE: Online Players in This Chat Room (Full-width tab on Mobile Portrait < sm, Right Split on sm+) */}
        <div
          className={`${
            mobileTab === 'players' ? 'flex' : 'hidden sm:flex'
          } w-full sm:w-[250px] md:w-[270px] shrink-0 min-h-0 flex-col bg-[#071024]`}
        >
          {/* Right Split Header */}
          <div className="px-3 py-2 bg-[#060D1E] border-b border-slate-800/90 flex items-center justify-between gap-1 text-[11px] shrink-0">
            <span className="inline-flex items-center gap-1.5 font-display font-bold text-sky-300 truncate">
              <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">
                Players Online ({roomPlayersOnlineCount})
              </span>
            </span>
            <span className="text-[10px] text-slate-400 shrink-0">Invite → Grid</span>
          </div>

          {/* Scrollable Players List */}
          <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
            {/* Self Badge at Top of Room Roster */}
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-full bg-emerald-500/30 border border-emerald-400/60 flex items-center justify-center text-xs font-display font-black text-emerald-200 shrink-0">
                  {displayUsername.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-emerald-200 truncate">
                    {displayUsername} (You)
                  </div>
                  <div className="text-[10px] text-emerald-300/80 font-mono-num">
                    In Room {activeRoomNumber}
                  </div>
                </div>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
            </div>

            {/* Randomly Loaded Bot Players in Room */}
            {currentArenaRoom?.botPlayers.map((bot) => {
              const isChoosingGrid = invitingPlayerId === bot.id;
              return (
                <div
                  key={bot.id}
                  className="rounded-xl bg-[#0C1938]/95 border border-sky-400/25 px-3 py-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-black text-white shrink-0 shadow"
                        style={{ backgroundColor: bot.avatarColor }}
                      >
                        {bot.username.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate">
                            {bot.username}
                          </span>
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {bot.rating} ELO
                        </div>
                      </div>
                    </div>

                    {!isChoosingGrid ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenChallengePicker(false);
                          setInvitingPlayerId(bot.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/60 text-sky-100 font-display font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                      >
                        <UserPlus className="w-3 h-3 text-sky-300" />
                        <span>Invite</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInvitingPlayerId(null)}
                        className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold cursor-pointer shrink-0"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  {/* Mandatory Grid Size Selection after pressing Personal Invite */}
                  {isChoosingGrid && (
                    <div className="pt-2 border-t border-sky-400/25 flex flex-col gap-1.5 animate-panel-in">
                      <span className="text-[10px] font-display font-bold text-amber-300">
                        Choose Grid Size:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {GRID_CHOICES.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => {
                              setInvitingPlayerId(null);
                              setMobileTab('chat');
                              onSendPersonalInvite(bot, g);
                            }}
                            className="py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-black text-xs shadow cursor-pointer"
                          >
                            {g}×{g}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Live WebSocket Human Waiting Rooms */}
            {openRooms.map((r) => (
              <div
                key={r.roomCode}
                className="rounded-xl bg-emerald-950/40 border border-emerald-400/40 px-3 py-2.5 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 font-mono-num font-black text-[9px] text-emerald-300">
                        LIVE
                      </span>
                      <span className="text-xs font-bold text-white truncate">
                        {r.hostUsername}
                      </span>
                    </div>
                    <div className="text-[10px] text-emerald-200/80 font-mono-num mt-0.5">
                      Open {r.gridSize}×{r.gridSize} Grid
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJoinChatRoom(r.roomCode, r.gridSize, r.blitzSeconds)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-black text-xs cursor-pointer shrink-0"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Accept</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
