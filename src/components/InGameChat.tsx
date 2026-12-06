import React, { useEffect, useRef, useState } from 'react';
import { Lock, LogIn, MessageSquare, Send, X } from 'lucide-react';
import type { ChatMessage, GameMode, Mark, PlayerAccount } from '../types/game';

interface InGameChatProps {
  isOpen: boolean;
  account: PlayerAccount;
  mode: GameMode;
  playerMark: Mark;
  player2Name: string;
  messages: ChatMessage[];
  onSendMessage: (text: string, asPlayer2?: boolean) => void;
  onClose: () => void;
  onOpenLogin: () => void;
}

const QUICK_REPLIES = ['Good luck!', 'Nice move!', 'Close call!', 'Well played!', 'Rematch?'];

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const InGameChat: React.FC<InGameChatProps> = ({
  isOpen,
  account,
  mode,
  playerMark,
  player2Name,
  messages,
  onSendMessage,
  onClose,
  onOpenLogin,
}) => {
  const [draft, setDraft] = useState('');
  const [sendAsP2, setSendAsP2] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages.length]);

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
    if (!cleaned || !account.isLoggedIn) return;
    onSendMessage(cleaned, mode === 'local' && sendAsP2);
    setDraft('');
  };

  return (
    <aside
      aria-label="In-Game Chat"
      className="pointer-events-auto fixed bottom-20 right-3 sm:right-5 z-20 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#091022]/96 border border-slate-700/90 shadow-2xl overflow-hidden flex flex-col animate-panel-in"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#070D1B]">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-display font-bold text-sm text-white truncate">
            Arena Chat
          </span>
          {account.isLoggedIn && (
            <span className="text-[11px] font-medium text-emerald-400 truncate">
              · {account.username}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Guest Gate — Login required for In-Game Chat */}
      {!account.isLoggedIn ? (
        <div className="p-5 text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mx-auto text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display font-bold text-base text-white">
              Logged-In Players Only
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sign in with your player account to unlock In-Game Chat and automatically save your wins, streaks, and leaderboard progress.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Login to Save Progress</span>
          </button>
        </div>
      ) : (
        <>
          {/* Message Feed */}
          <div
            ref={scrollRef}
            className="h-56 overflow-y-auto px-3.5 py-3 space-y-2.5 select-text"
          >
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center text-xs text-slate-500 px-4">
                Send a message or tap a quick reaction below to chat during the match.
              </div>
            ) : (
              messages.map((msg) => {
                if (msg.senderRole === 'system') {
                  return (
                    <div
                      key={msg.id}
                      className="text-center text-[11px] text-slate-400 py-1 px-2 rounded-lg bg-slate-900/70 border border-slate-800/80"
                    >
                      {msg.text}
                    </div>
                  );
                }

                const isSelf = msg.senderRole === 'self';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5 px-1">
                      <span
                        className={`font-semibold ${
                          msg.mark === 'X'
                            ? 'text-sky-400'
                            : msg.mark === 'O'
                              ? 'text-rose-400'
                              : isSelf
                                ? 'text-emerald-400'
                                : 'text-slate-300'
                        }`}
                      >
                        {msg.sender}
                      </span>
                      <span className="font-mono-num text-slate-500">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed break-words ${
                        isSelf
                          ? 'bg-emerald-500/20 border border-emerald-500/35 text-emerald-50 rounded-br-sm'
                          : 'bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Local 2-Player Sender Switcher */}
          {mode === 'local' && (
            <div className="px-3 py-1.5 border-t border-slate-800/80 bg-[#070D1B] flex items-center justify-between gap-2 text-[11px]">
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
                  {account.username} ({playerMark})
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

          {/* Quick Replies */}
          <div className="px-3 py-2 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto">
            {QUICK_REPLIES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => onSendMessage(phrase, mode === 'local' && sendAsP2)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-medium text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                {phrase}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 border-t border-slate-800 bg-[#070D1B] flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={140}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message..."
              aria-label="Chat message"
              className="flex-1 min-w-0 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send message"
              className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 disabled:cursor-not-allowed text-slate-950 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </aside>
  );
};
