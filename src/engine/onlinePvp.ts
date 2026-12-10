import type {
  BlitzSeconds,
  GridSize,
  Mark,
  OnlinePvPRoomState,
  PlayerAccount,
  PublicRoomSummary,
} from '../types/game';

const CLIENT_ID_STORAGE_KEY = 'nexus_xo_pvp_client_id';

export function getOrCreatePvPClientId(account: PlayerAccount): string {
  if (account.isLoggedIn && account.id) {
    return `acct_${account.id}`;
  }
  try {
    const existing = window.sessionStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const generated = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(CLIENT_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `guest_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export interface PvPClientCallbacks {
  onConnectionChange: (connected: boolean) => void;
  onLobbyUpdate: (onlineCount: number, openRooms: PublicRoomSummary[]) => void;
  onRoomState: (room: OnlinePvPRoomState, startedNewRound: boolean) => void;
  onOpponentLeft: (room: OnlinePvPRoomState, message: string) => void;
  onChatMessage: (payload: {
    id: string;
    sender: string;
    senderClientId: string;
    mark: Mark;
    text: string;
    timestamp: number;
  }) => void;
  onPublicChatMessage?: (payload: {
    id: string;
    sender: string;
    senderClientId: string;
    chatRoomNumber: number;
    text: string;
    timestamp: number;
  }) => void;
  onInviteReceived: (payload: {
    id: string;
    sender: string;
    senderClientId: string;
    roomCode: string;
    chatRoomNumber: number;
    challengeType: 'open' | 'personal';
    gridSize: GridSize;
    blitzSeconds: BlitzSeconds;
    targetPlayer: string | null;
    text: string;
    timestamp: number;
  }) => void;
  onError: (message: string) => void;
}

export class OnlinePvPClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private disposed = false;
  private callbacks: PvPClientCallbacks;
  private clientId: string;
  private username: string;
  private avatarIndex: number;

  constructor(account: PlayerAccount, callbacks: PvPClientCallbacks) {
    this.callbacks = callbacks;
    this.clientId = getOrCreatePvPClientId(account);
    const guestSuffix = this.clientId.slice(-3).toUpperCase();
    this.username = account.isLoggedIn
      ? account.username
      : `Guest #${guestSuffix}`;
    this.avatarIndex = account.avatarIndex || 0;
    this.connect();
  }

  public updateIdentity(account: PlayerAccount) {
    this.clientId = getOrCreatePvPClientId(account);
    const guestSuffix = this.clientId.slice(-3).toUpperCase();
    this.username = account.isLoggedIn
      ? account.username
      : `Guest #${guestSuffix}`;
    this.avatarIndex = account.avatarIndex || 0;
    this.send({ type: 'pvp:hello' });
  }

  public getClientId(): string {
    return this.clientId;
  }

  public getDisplayUsername(): string {
    return this.username;
  }

  private connect() {
    if (this.disposed) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws-pvp`;

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        if (this.disposed) {
          ws.close();
          return;
        }
        this.callbacks.onConnectionChange(true);
        this.send({ type: 'pvp:hello' });
      };

      ws.onmessage = (event) => {
        if (this.disposed) return;
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(String(event.data)) as Record<string, unknown>;
        } catch {
          return;
        }

        const type = String(data.type || '');

        if (type === 'pvp:lobby') {
          const onlineCount = Number(data.onlineCount) || 1;
          const openRooms = Array.isArray(data.openRooms)
            ? (data.openRooms as PublicRoomSummary[])
            : [];
          this.callbacks.onLobbyUpdate(onlineCount, openRooms);
          return;
        }

        if (type === 'pvp:room_state' || type === 'pvp:match_started') {
          if (data.room) {
            this.callbacks.onRoomState(
              data.room as OnlinePvPRoomState,
              type === 'pvp:match_started'
            );
          }
          return;
        }

        if (type === 'pvp:opponent_left') {
          if (data.room) {
            this.callbacks.onOpponentLeft(
              data.room as OnlinePvPRoomState,
              String(data.message || 'Opponent left the match.')
            );
          }
          return;
        }

        if (type === 'pvp:chat') {
          this.callbacks.onChatMessage({
            id: String(data.id || `chat_${Date.now()}`),
            sender: String(data.sender || 'Player'),
            senderClientId: String(data.senderClientId || ''),
            mark: (data.mark === 'O' ? 'O' : 'X') as Mark,
            text: String(data.text || ''),
            timestamp: Number(data.timestamp) || Date.now(),
          });
          return;
        }

        if (type === 'pvp:public_chat') {
          this.callbacks.onPublicChatMessage?.({
            id: String(data.id || `pubchat_${Date.now()}`),
            sender: String(data.sender || 'Player'),
            senderClientId: String(data.senderClientId || ''),
            chatRoomNumber: Number(data.chatRoomNumber) || 1,
            text: String(data.text || ''),
            timestamp: Number(data.timestamp) || Date.now(),
          });
          return;
        }

        if (type === 'pvp:invite_broadcast') {
          const rawGrid = Number(data.gridSize || 3);
          const gridSize: GridSize = rawGrid === 6 ? 6 : rawGrid === 9 ? 9 : 3;
          const rawBlitz = Number(data.blitzSeconds || 0);
          const blitzSeconds: BlitzSeconds =
            rawBlitz === 5 || rawBlitz === 10 || rawBlitz === 30
              ? (rawBlitz as BlitzSeconds)
              : 0;
          const rawRoomNum = Number(data.chatRoomNumber) || 1;
          this.callbacks.onInviteReceived({
            id: String(data.id || `inv_${Date.now()}`),
            sender: String(data.sender || 'Arena Player'),
            senderClientId: String(data.senderClientId || ''),
            roomCode: String(data.roomCode || ''),
            chatRoomNumber: Math.max(1, Math.min(10, rawRoomNum)),
            challengeType: data.challengeType === 'personal' ? 'personal' : 'open',
            gridSize,
            blitzSeconds,
            targetPlayer: typeof data.targetPlayer === 'string' ? data.targetPlayer : null,
            text: String(data.text || 'Invited you to an Online PvP match!'),
            timestamp: Number(data.timestamp) || Date.now(),
          });
          return;
        }

        if (type === 'pvp:error') {
          this.callbacks.onError(String(data.message || 'Could not join room.'));
        }
      };

      ws.onclose = () => {
        this.callbacks.onConnectionChange(false);
        if (!this.disposed) {
          this.reconnectTimer = window.setTimeout(() => this.connect(), 1800);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      this.callbacks.onConnectionChange(false);
      if (!this.disposed) {
        this.reconnectTimer = window.setTimeout(() => this.connect(), 2200);
      }
    }
  }

  private send(payload: Record<string, unknown>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(
        JSON.stringify({
          ...payload,
          clientId: this.clientId,
          username: this.username,
          avatarIndex: this.avatarIndex,
        })
      );
    } catch {
      // ignore closed socket error
    }
  }

  public requestQuickMatch(gridSize: GridSize, blitzSeconds: BlitzSeconds) {
    this.send({
      type: 'pvp:quick_match',
      gridSize,
      blitzSeconds,
    });
  }

  public createRoom(gridSize: GridSize, blitzSeconds: BlitzSeconds, isPublic = true) {
    this.send({
      type: 'pvp:create_room',
      gridSize,
      blitzSeconds,
      isPublic,
    });
  }

  public joinRoom(
    roomCode: string,
    gridSize: GridSize = 3,
    blitzSeconds: BlitzSeconds = 0,
    createIfMissing = true
  ) {
    this.send({
      type: 'pvp:join_room',
      roomCode: roomCode.trim().toUpperCase(),
      gridSize,
      blitzSeconds,
      createIfMissing,
    });
  }

  public sendInvite(
    gridSize: GridSize,
    blitzSeconds: BlitzSeconds,
    roomCode?: string | null,
    targetPlayer?: string,
    chatRoomNumber = 1,
    challengeType: 'open' | 'personal' = 'open'
  ) {
    this.send({
      type: 'pvp:send_invite',
      gridSize,
      blitzSeconds,
      roomCode: roomCode || undefined,
      targetPlayer: targetPlayer || undefined,
      chatRoomNumber,
      challengeType,
    });
  }

  public sendPublicChat(text: string, chatRoomNumber = 1) {
    this.send({
      type: 'pvp:public_chat',
      text,
      chatRoomNumber,
    });
  }

  public sendMove(index: number) {
    this.send({
      type: 'pvp:move',
      index,
    });
  }

  public sendTimeout() {
    this.send({
      type: 'pvp:timeout',
    });
  }

  public requestRematch() {
    this.send({
      type: 'pvp:rematch',
    });
  }

  public sendChat(text: string) {
    this.send({
      type: 'pvp:chat',
      text,
    });
  }

  public leaveRoom() {
    this.send({
      type: 'pvp:leave',
    });
  }

  public dispose() {
    this.disposed = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
