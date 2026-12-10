import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';

type Mark = 'X' | 'O';
type CellValue = Mark | null;
type GridSize = 3 | 6 | 9;
type BlitzSeconds = 0 | 5 | 10 | 30;

interface WinResult {
  winner: Mark;
  line: number[];
  reason?: 'line' | 'timeout' | 'forfeit';
}

interface MoveRecord {
  index: number;
  mark: Mark;
  coord: string;
  moveNumber: number;
}

interface RoomPlayer {
  clientId: string;
  username: string;
  avatarIndex: number;
  mark: Mark;
  ws: WebSocket | null;
  connected: boolean;
}

interface PvPRoom {
  roomCode: string;
  isPublicQueue: boolean;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
  players: {
    X: RoomPlayer | null;
    O: RoomPlayer | null;
  };
  status: 'waiting' | 'playing' | 'finished';
  board: CellValue[];
  currentTurn: Mark;
  moves: MoveRecord[];
  lastMoveIndex: number | null;
  winResult: WinResult | null;
  isDraw: boolean;
  sessionScore: { X: number; O: number; draws: number };
  rematchVotes: Set<Mark>;
  createdAt: number;
}

interface PublicRoomSummary {
  roomCode: string;
  hostUsername: string;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
}

interface SerializedRoomState {
  roomCode: string;
  gridSize: GridSize;
  blitzSeconds: BlitzSeconds;
  status: 'waiting' | 'playing' | 'finished';
  myMark: Mark;
  players: {
    X: { username: string; avatarIndex: number; connected: boolean } | null;
    O: { username: string; avatarIndex: number; connected: boolean } | null;
  };
  board: CellValue[];
  currentTurn: Mark;
  moves: MoveRecord[];
  lastMoveIndex: number | null;
  winResult: WinResult | null;
  isDraw: boolean;
  sessionScore: { X: number; O: number; draws: number };
  rematchVotes: Mark[];
}

function getWinLength(gridSize: GridSize): number {
  if (gridSize === 3) return 3;
  if (gridSize === 6) return 4;
  return 5;
}

function createEmptyBoard(gridSize: GridSize): CellValue[] {
  return Array<CellValue>(gridSize * gridSize).fill(null);
}

function formatCoord(index: number, gridSize: GridSize): string {
  const row = Math.floor(index / gridSize);
  const col = index % gridSize;
  const colLetter = String.fromCharCode(65 + col);
  return `${colLetter}${row + 1}`;
}

function checkWinner(board: CellValue[], gridSize: GridSize): WinResult | null {
  const needed = getWinLength(gridSize);
  const directions: ReadonlyArray<readonly [number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const startIdx = row * gridSize + col;
      const mark = board[startIdx];
      if (!mark) continue;

      for (const [dr, dc] of directions) {
        const endR = row + (needed - 1) * dr;
        const endC = col + (needed - 1) * dc;
        if (endR < 0 || endR >= gridSize || endC < 0 || endC >= gridSize) {
          continue;
        }

        const line: number[] = [startIdx];
        let matched = true;
        for (let step = 1; step < needed; step++) {
          const r = row + step * dr;
          const c = col + step * dc;
          const idx = r * gridSize + c;
          if (board[idx] !== mark) {
            matched = false;
            break;
          }
          line.push(idx);
        }

        if (matched) {
          return { winner: mark, line, reason: 'line' };
        }
      }
    }
  }

  return null;
}

function isBoardFull(board: CellValue[]): boolean {
  return board.every((cell) => cell !== null);
}

const rooms = new Map<string, PvPRoom>();
const clientRoomMap = new Map<string, string>();
const activeSockets = new Set<WebSocket>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `NX${Math.floor(1000 + Math.random() * 9000)}`;
}

function serializeRoomForMark(room: PvPRoom, myMark: Mark): SerializedRoomState {
  return {
    roomCode: room.roomCode,
    gridSize: room.gridSize,
    blitzSeconds: room.blitzSeconds,
    status: room.status,
    myMark,
    players: {
      X: room.players.X
        ? {
            username: room.players.X.username,
            avatarIndex: room.players.X.avatarIndex,
            connected: room.players.X.connected,
          }
        : null,
      O: room.players.O
        ? {
            username: room.players.O.username,
            avatarIndex: room.players.O.avatarIndex,
            connected: room.players.O.connected,
          }
        : null,
    },
    board: room.board,
    currentTurn: room.currentTurn,
    moves: room.moves,
    lastMoveIndex: room.lastMoveIndex,
    winResult: room.winResult,
    isDraw: room.isDraw,
    sessionScore: room.sessionScore,
    rematchVotes: Array.from(room.rematchVotes),
  };
}

function sendJson(ws: WebSocket | null, payload: unknown) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // ignore closed socket error
  }
}

function getLobbySnapshot() {
  const openRooms: PublicRoomSummary[] = [];
  for (const room of rooms.values()) {
    if (room.status === 'waiting' && room.players.X && !room.players.O) {
      openRooms.push({
        roomCode: room.roomCode,
        hostUsername: room.players.X.username,
        gridSize: room.gridSize,
        blitzSeconds: room.blitzSeconds,
      });
    }
  }
  return {
    type: 'pvp:lobby',
    onlineCount: activeSockets.size,
    openRooms: openRooms.slice(0, 12),
  };
}

function broadcastLobbySnapshot() {
  const snapshot = getLobbySnapshot();
  for (const ws of activeSockets) {
    sendJson(ws, snapshot);
  }
}

function broadcastRoomState(room: PvPRoom, eventType: 'pvp:room_state' | 'pvp:match_started' = 'pvp:room_state') {
  if (room.players.X?.ws) {
    sendJson(room.players.X.ws, {
      type: eventType,
      room: serializeRoomForMark(room, 'X'),
    });
  }
  if (room.players.O?.ws) {
    sendJson(room.players.O.ws, {
      type: eventType,
      room: serializeRoomForMark(room, 'O'),
    });
  }
}

function removeClientFromCurrentRoom(clientId: string) {
  const existingCode = clientRoomMap.get(clientId);
  if (!existingCode) return;
  clientRoomMap.delete(clientId);

  const room = rooms.get(existingCode);
  if (!room) return;

  const isX = room.players.X?.clientId === clientId;
  const isO = room.players.O?.clientId === clientId;
  if (!isX && !isO) return;

  const leavingMark: Mark = isX ? 'X' : 'O';
  const remainingMark: Mark = isX ? 'O' : 'X';
  const remainingPlayer = room.players[remainingMark];

  if (!remainingPlayer || !remainingPlayer.connected) {
    rooms.delete(existingCode);
    broadcastLobbySnapshot();
    return;
  }

  // If match was in progress and opponent left, award win by forfeit to remaining player
  if (room.status === 'playing' && !room.winResult && !room.isDraw) {
    room.status = 'finished';
    room.winResult = {
      winner: remainingMark,
      line: [],
      reason: 'forfeit',
    };
    room.sessionScore[remainingMark] += 1;
  }

  room.players[leavingMark] = null;
  sendJson(remainingPlayer.ws, {
    type: 'pvp:opponent_left',
    room: serializeRoomForMark(room, remainingMark),
    message: 'Your opponent left the match.',
  });
  rooms.delete(existingCode);
  clientRoomMap.delete(remainingPlayer.clientId);
  broadcastLobbySnapshot();
}

function sanitizeGridSize(val: unknown): GridSize {
  if (val === 6) return 6;
  if (val === 9) return 9;
  return 3;
}

function sanitizeBlitz(val: unknown): BlitzSeconds {
  if (val === 5 || val === 10 || val === 30) return val;
  return 0;
}

function createWaitingRoom(
  clientId: string,
  username: string,
  avatarIndex: number,
  ws: WebSocket,
  gridSize: GridSize,
  blitzSeconds: BlitzSeconds,
  isPublicQueue: boolean,
  customRoomCode?: string
): PvPRoom {
  const cleanCustom = customRoomCode
    ? customRoomCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24)
    : '';
  const roomCode = cleanCustom && !rooms.has(cleanCustom) ? cleanCustom : generateRoomCode();
  const room: PvPRoom = {
    roomCode,
    isPublicQueue,
    gridSize,
    blitzSeconds,
    players: {
      X: {
        clientId,
        username,
        avatarIndex,
        mark: 'X',
        ws,
        connected: true,
      },
      O: null,
    },
    status: 'waiting',
    board: createEmptyBoard(gridSize),
    currentTurn: 'X',
    moves: [],
    lastMoveIndex: null,
    winResult: null,
    isDraw: false,
    sessionScore: { X: 0, O: 0, draws: 0 },
    rematchVotes: new Set<Mark>(),
    createdAt: Date.now(),
  };

  rooms.set(roomCode, room);
  clientRoomMap.set(clientId, roomCode);
  return room;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      onlinePlayers: activeSockets.size,
      activeRooms: rooms.size,
    });
  });

  const wss = new WebSocketServer({ server: httpServer, path: '/ws-pvp' });

  wss.on('connection', (ws: WebSocket) => {
    activeSockets.add(ws);
    let socketClientId = `anon_${Math.random().toString(36).slice(2, 10)}`;
    let socketUsername = 'Guest Player';
    let socketAvatarIndex = 0;

    sendJson(ws, getLobbySnapshot());
    broadcastLobbySnapshot();

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (typeof msg.clientId === 'string' && msg.clientId.trim()) {
        socketClientId = msg.clientId.trim().slice(0, 48);
      }
      if (typeof msg.username === 'string' && msg.username.trim()) {
        socketUsername = msg.username.trim().slice(0, 22);
      }
      if (typeof msg.avatarIndex === 'number') {
        socketAvatarIndex = Math.max(0, Math.min(12, Math.floor(msg.avatarIndex)));
      }

      if (type === 'pvp:hello') {
        // Reattach if player already has an active room
        const existingCode = clientRoomMap.get(socketClientId);
        if (existingCode) {
          const existingRoom = rooms.get(existingCode);
          if (existingRoom) {
            if (existingRoom.players.X?.clientId === socketClientId) {
              existingRoom.players.X.ws = ws;
              existingRoom.players.X.connected = true;
              existingRoom.players.X.username = socketUsername;
              broadcastRoomState(existingRoom);
            } else if (existingRoom.players.O?.clientId === socketClientId) {
              existingRoom.players.O.ws = ws;
              existingRoom.players.O.connected = true;
              existingRoom.players.O.username = socketUsername;
              broadcastRoomState(existingRoom);
            }
          }
        }
        sendJson(ws, getLobbySnapshot());
        return;
      }

      if (type === 'pvp:quick_match') {
        removeClientFromCurrentRoom(socketClientId);
        const gridSize = sanitizeGridSize(msg.gridSize);
        const blitzSeconds = sanitizeBlitz(msg.blitzSeconds);

        // Find an open public room with matching gridSize
        let matchedRoom: PvPRoom | null = null;
        for (const candidate of rooms.values()) {
          if (
            candidate.status === 'waiting' &&
            candidate.isPublicQueue &&
            candidate.gridSize === gridSize &&
            candidate.players.X &&
            !candidate.players.O &&
            candidate.players.X.clientId !== socketClientId
          ) {
            matchedRoom = candidate;
            break;
          }
        }

        // If no exact grid match in public queue, match any open public room so players connect fast
        if (!matchedRoom) {
          for (const candidate of rooms.values()) {
            if (
              candidate.status === 'waiting' &&
              candidate.isPublicQueue &&
              candidate.players.X &&
              !candidate.players.O &&
              candidate.players.X.clientId !== socketClientId
            ) {
              matchedRoom = candidate;
              break;
            }
          }
        }

        if (matchedRoom) {
          matchedRoom.players.O = {
            clientId: socketClientId,
            username: socketUsername,
            avatarIndex: socketAvatarIndex,
            mark: 'O',
            ws,
            connected: true,
          };
          matchedRoom.status = 'playing';
          matchedRoom.board = createEmptyBoard(matchedRoom.gridSize);
          matchedRoom.currentTurn = 'X';
          matchedRoom.moves = [];
          matchedRoom.lastMoveIndex = null;
          matchedRoom.winResult = null;
          matchedRoom.isDraw = false;
          matchedRoom.rematchVotes.clear();
          clientRoomMap.set(socketClientId, matchedRoom.roomCode);

          broadcastRoomState(matchedRoom, 'pvp:match_started');
          broadcastLobbySnapshot();
        } else {
          const created = createWaitingRoom(
            socketClientId,
            socketUsername,
            socketAvatarIndex,
            ws,
            gridSize,
            blitzSeconds,
            true
          );
          broadcastRoomState(created, 'pvp:room_state');
          broadcastLobbySnapshot();
        }
        return;
      }

      if (type === 'pvp:create_room') {
        removeClientFromCurrentRoom(socketClientId);
        const gridSize = sanitizeGridSize(msg.gridSize);
        const blitzSeconds = sanitizeBlitz(msg.blitzSeconds);
        const customCode =
          typeof msg.roomCode === 'string' ? msg.roomCode.trim().toUpperCase() : undefined;
        const created = createWaitingRoom(
          socketClientId,
          socketUsername,
          socketAvatarIndex,
          ws,
          gridSize,
          blitzSeconds,
          Boolean(msg.isPublic),
          customCode
        );
        broadcastRoomState(created, 'pvp:room_state');
        broadcastLobbySnapshot();
        return;
      }

      if (type === 'pvp:join_room') {
        const targetCode = String(msg.roomCode || '')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, '')
          .slice(0, 24);
        if (!targetCode) return;

        let room = rooms.get(targetCode);
        if (!room) {
          // If joining from a shared Chat Room or Invitation link, auto-create the room so the first player becomes X and the second joins as O
          if (msg.createIfMissing !== false) {
            removeClientFromCurrentRoom(socketClientId);
            const gridSize = sanitizeGridSize(msg.gridSize);
            const blitzSeconds = sanitizeBlitz(msg.blitzSeconds);
            room = createWaitingRoom(
              socketClientId,
              socketUsername,
              socketAvatarIndex,
              ws,
              gridSize,
              blitzSeconds,
              true,
              targetCode
            );
            broadcastRoomState(room, 'pvp:room_state');
            broadcastLobbySnapshot();
            return;
          }
          sendJson(ws, {
            type: 'pvp:error',
            message: `Chat Room "${targetCode}" not found or has closed.`,
          });
          return;
        }

        // If already in this room, just resync
        if (room.players.X?.clientId === socketClientId) {
          room.players.X.ws = ws;
          broadcastRoomState(room);
          return;
        }
        if (room.players.O?.clientId === socketClientId) {
          room.players.O.ws = ws;
          broadcastRoomState(room);
          return;
        }

        if (room.status !== 'waiting' || room.players.O) {
          sendJson(ws, {
            type: 'pvp:error',
            message: `Chat Room "${targetCode}" is already in an active match.`,
          });
          return;
        }

        removeClientFromCurrentRoom(socketClientId);

        room.players.O = {
          clientId: socketClientId,
          username: socketUsername,
          avatarIndex: socketAvatarIndex,
          mark: 'O',
          ws,
          connected: true,
        };
        room.status = 'playing';
        room.board = createEmptyBoard(room.gridSize);
        room.currentTurn = 'X';
        room.moves = [];
        room.lastMoveIndex = null;
        room.winResult = null;
        room.isDraw = false;
        room.rematchVotes.clear();
        clientRoomMap.set(socketClientId, room.roomCode);

        broadcastRoomState(room, 'pvp:match_started');
        broadcastLobbySnapshot();
        return;
      }

      if (type === 'pvp:send_invite') {
        const gridSize = sanitizeGridSize(msg.gridSize);
        const blitzSeconds = sanitizeBlitz(msg.blitzSeconds);
        const chatRoomNumber =
          typeof msg.chatRoomNumber === 'number' && msg.chatRoomNumber >= 1 && msg.chatRoomNumber <= 10
            ? Math.floor(msg.chatRoomNumber)
            : 1;
        const challengeType = msg.challengeType === 'personal' ? 'personal' : 'open';
        const targetPlayer =
          typeof msg.targetPlayer === 'string' && msg.targetPlayer.trim()
            ? msg.targetPlayer.trim()
            : null;

        removeClientFromCurrentRoom(socketClientId);
        const requestedCode =
          typeof msg.roomCode === 'string' && msg.roomCode.trim()
            ? msg.roomCode.trim().toUpperCase()
            : undefined;
        const room = createWaitingRoom(
          socketClientId,
          socketUsername,
          socketAvatarIndex,
          ws,
          gridSize,
          blitzSeconds,
          true,
          requestedCode
        );
        broadcastRoomState(room, 'pvp:room_state');
        broadcastLobbySnapshot();

        const inviteEvent = {
          type: 'pvp:invite_broadcast',
          id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sender: socketUsername,
          senderClientId: socketClientId,
          roomCode: room.roomCode,
          chatRoomNumber,
          challengeType,
          gridSize: room.gridSize,
          blitzSeconds: room.blitzSeconds,
          targetPlayer,
          text:
            challengeType === 'personal' && targetPlayer
              ? `${socketUsername} personally invited @${targetPlayer} to a ${room.gridSize}×${room.gridSize} match!`
              : `${socketUsername} posted an OPEN CHALLENGE (${room.gridSize}×${room.gridSize}) in Room ${chatRoomNumber}! First to accept plays!`,
          timestamp: Date.now(),
        };

        for (const clientWs of activeSockets) {
          sendJson(clientWs, inviteEvent);
        }
        return;
      }

      if (type === 'pvp:public_chat') {
        const text = String(msg.text || '')
          .trim()
          .slice(0, 140);
        if (!text) return;
        const chatRoomNumber =
          typeof msg.chatRoomNumber === 'number' && msg.chatRoomNumber >= 1 && msg.chatRoomNumber <= 10
            ? Math.floor(msg.chatRoomNumber)
            : 1;
        const publicEvent = {
          type: 'pvp:public_chat',
          id: `pubchat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sender: socketUsername,
          senderClientId: socketClientId,
          chatRoomNumber,
          text,
          timestamp: Date.now(),
        };
        for (const clientWs of activeSockets) {
          sendJson(clientWs, publicEvent);
        }
        return;
      }

      if (type === 'pvp:move') {
        const roomCode = clientRoomMap.get(socketClientId);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room || room.status !== 'playing' || room.winResult || room.isDraw) return;

        const playerMark: Mark | null =
          room.players.X?.clientId === socketClientId
            ? 'X'
            : room.players.O?.clientId === socketClientId
              ? 'O'
              : null;

        if (!playerMark || room.currentTurn !== playerMark) return;

        const index = Number(msg.index);
        if (
          !Number.isInteger(index) ||
          index < 0 ||
          index >= room.board.length ||
          room.board[index] !== null
        ) {
          return;
        }

        room.board[index] = playerMark;
        const moveRecord: MoveRecord = {
          index,
          mark: playerMark,
          coord: formatCoord(index, room.gridSize),
          moveNumber: room.moves.length + 1,
        };
        room.moves.push(moveRecord);
        room.lastMoveIndex = index;

        const win = checkWinner(room.board, room.gridSize);
        if (win) {
          room.winResult = win;
          room.status = 'finished';
          room.sessionScore[win.winner] += 1;
        } else if (isBoardFull(room.board)) {
          room.isDraw = true;
          room.status = 'finished';
          room.sessionScore.draws += 1;
        } else {
          room.currentTurn = playerMark === 'X' ? 'O' : 'X';
        }

        broadcastRoomState(room, 'pvp:room_state');
        return;
      }

      if (type === 'pvp:timeout') {
        const roomCode = clientRoomMap.get(socketClientId);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (
          !room ||
          room.status !== 'playing' ||
          room.blitzSeconds <= 0 ||
          room.winResult ||
          room.isDraw
        ) {
          return;
        }

        const expiredTurn = room.currentTurn;
        const winner: Mark = expiredTurn === 'X' ? 'O' : 'X';
        room.winResult = { winner, line: [], reason: 'timeout' };
        room.status = 'finished';
        room.sessionScore[winner] += 1;
        broadcastRoomState(room, 'pvp:room_state');
        return;
      }

      if (type === 'pvp:rematch') {
        const roomCode = clientRoomMap.get(socketClientId);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room || !room.players.X || !room.players.O) return;

        const playerMark: Mark | null =
          room.players.X.clientId === socketClientId
            ? 'X'
            : room.players.O.clientId === socketClientId
              ? 'O'
              : null;
        if (!playerMark) return;

        room.rematchVotes.add(playerMark);

        // Start a fresh round as soon as either player requests Play Again / Rematch
        // (or swap / reset board immediately so online rounds flow fast like arcade lobby)
        room.board = createEmptyBoard(room.gridSize);
        room.currentTurn = 'X';
        room.moves = [];
        room.lastMoveIndex = null;
        room.winResult = null;
        room.isDraw = false;
        room.status = 'playing';
        room.rematchVotes.clear();

        broadcastRoomState(room, 'pvp:match_started');
        return;
      }

      if (type === 'pvp:chat') {
        const roomCode = clientRoomMap.get(socketClientId);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room) return;

        const text = String(msg.text || '')
          .trim()
          .slice(0, 140);
        if (!text) return;

        const senderMark: Mark =
          room.players.X?.clientId === socketClientId ? 'X' : 'O';
        const senderName =
          senderMark === 'X'
            ? room.players.X?.username || socketUsername
            : room.players.O?.username || socketUsername;
        const chatEvent = {
          type: 'pvp:chat',
          id: `pvpchat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sender: senderName,
          senderClientId: socketClientId,
          mark: senderMark,
          text,
          timestamp: Date.now(),
        };

        if (room.players.X?.ws) sendJson(room.players.X.ws, chatEvent);
        if (room.players.O?.ws) sendJson(room.players.O.ws, chatEvent);
        return;
      }

      if (type === 'pvp:leave') {
        removeClientFromCurrentRoom(socketClientId);
        sendJson(ws, getLobbySnapshot());
        return;
      }
    });

    ws.on('close', () => {
      activeSockets.delete(ws);
      removeClientFromCurrentRoom(socketClientId);
      broadcastLobbySnapshot();
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS XO ARENA server + WebSocket PvP listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
