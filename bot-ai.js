// --- BOT AI BRAIN & MATCHMAKING SIMULATION ---
var BOT_EVAL_CONFIG = {
  botBase: 10,
  humanBase: 9,
  emptyCellScore: 1
};

var BOT_NAMES_POOL = [
  'N3ON-SHAD0W', 'X0-PROT0C0L', 'CYB3R-RIDER', 'NET-HACK3R', 'BLAD3-RUNN3R', 
  'CYBER-PULSE', 'VECTORSUM', 'X0-GHOST', 'NET-STALKER', 'GRID-RUNNER', 
  'ZERO-COOL', 'ACID-BURN', 'CRASH-OVERRIDE', 'CEREB-LINK', 'HYPER-ION', 
  'NIGHT-STALKER', 'BIT-SHIFT', 'SYS-ADMIN', 'GLITCH-PULSE', 'PROXY-GATE', 
  'PULSE-WAVE', 'STATIC-NOISE', 'MEGABYTE', 'FIBER-LINK', 'DATA-SABOTOUR',
  'SYNTH-WAVE', 'GRID-SPECTRE', 'NIGHT-WING', 'CHIP-MUNK', 'BIT-CRUSH',
  'HEX-DECIMAL', 'STARDUST', 'SOLARIS', 'NEBULA', 'AURA-LINK', 'QUBIT',
  'QUANTUM', 'COBALT', 'TITAN-X', 'VORTEX', 'COSMOS', 'PROXIMA', 'ALPHA-CENT',
  'OMEGA-POINT', 'INFINITY', 'MATRIX-REBEL', 'DIGITAL-SOUL', 'CODE-CRUSADER'
];

function generateUniqueBots(count) {
  const list = [];
  const pool = [...BOT_NAMES_POOL];
  while (list.length < count && pool.length > 0) {
    const rIdx = Math.floor(Math.random() * pool.length);
    const name = pool.splice(rIdx, 1)[0];
    list.push({
      name: name,
      status: Math.random() > 0.4 ? 'idle' : 'in-game',
      avatar: Math.floor(Math.random() * 10) + 1,
      wins: Math.floor(Math.random() * 80) + 20,
      plays: Math.floor(Math.random() * 100) + 100,
      maxStreak: Math.floor(Math.random() * 8) + 2,
      streak: Math.floor(Math.random() * 4),
      rank: 100
    });
  }
  return list;
}

function connectAdaptiveBotWithName(name) {
  cancelMatchmaking();
  const rand = Math.random();
  let botDiff = 'hard';
  let diffLabel = 'HARD';
  if (rand < 0.3) {
    botDiff = 'hardest';
    diffLabel = 'HARDEST';
  } else if (rand < 0.9) {
    botDiff = 'hard';
    diffLabel = 'HARD';
  } else {
    botDiff = 'medium';
    diffLabel = 'MODERATE';
  }
  
  gameState.originalMode = gameState.gameMode;
  gameState.gameMode = 'pvbot';
  gameState.botDifficulty = botDiff;
  
  document.getElementById('player1-name-input').value = gameState.profileUsername;
  showToastNotification(`MATCH STARTED // ARENA: ONLINE VS ${name} (${diffLabel} BOT)`);
  
  window.isOnlineBotMatchActive = true;
  window.onlineBotName = name;
  
  if (onlineLobbyOverlayEl) {
    onlineLobbyOverlayEl.style.display = 'none';
    onlineLobbyOverlayEl.style.pointerEvents = 'none';
    onlineLobbyOverlayEl.classList.remove('active');
  }

  const activePlayersOverlay = document.getElementById('active-players-popup-overlay');
  if (activePlayersOverlay) {
    activePlayersOverlay.style.display = 'none';
    activePlayersOverlay.style.pointerEvents = 'none';
    activePlayersOverlay.classList.remove('active');
  }

  gameState.currentView = 'arena';
  lobbyViewEl.style.display = 'none';
  arenaViewEl.style.display = 'block';
  
  resetGame();
  if (typeof playSound === 'function') playSound('win');
}

function connectAdaptiveBot() {
  cancelMatchmaking();
  
  const rand = Math.random();
  let botDiff = 'hard';
  let diffLabel = 'HARD';
  if (rand < 0.3) {
    botDiff = 'hardest';
    diffLabel = 'HARDEST';
  } else if (rand < 0.9) {
    botDiff = 'hard';
    diffLabel = 'HARD';
  } else {
    botDiff = 'medium';
    diffLabel = 'MODERATE';
  }
  
  gameState.originalMode = gameState.gameMode;
  gameState.gameMode = 'pvbot';
  gameState.botDifficulty = botDiff;
  
  const botNames = ['N3ON-SHAD0W', 'X0-PROT0C0L', 'CYB3R-RIDER', 'NET-HACK3R', 'BLAD3-RUNN3R'];
  const botName = botNames[Math.floor(Math.random() * botNames.length)];
  
  document.getElementById('player1-name-input').value = gameState.profileUsername;
  showToastNotification(`MATCH MATCHED // CONNECTING ${botName} (${diffLabel} BOT)`);
  
  window.isOnlineBotMatchActive = true;
  window.onlineBotName = botName;
  
  if (onlineLobbyOverlayEl) {
    onlineLobbyOverlayEl.style.display = 'none';
    onlineLobbyOverlayEl.style.pointerEvents = 'none';
    onlineLobbyOverlayEl.classList.remove('active');
  }

  gameState.currentView = 'arena';
  lobbyViewEl.style.display = 'none';
  arenaViewEl.style.display = 'block';
  
  resetGame();
  if (typeof playSound === 'function') playSound('win');
}

function getBotMove() {
  const botSymbol = gameState.startingSymbol === 'X' ? 'O' : 'X';
  const humanSymbol = gameState.startingSymbol;
  const emptyIndices = gameState.board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
  
  if (gameState.botDifficulty === 'easy') {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  if (gameState.botDifficulty === 'medium') {
    for (const idx of emptyIndices) {
      const tempBoard = [...gameState.board];
      tempBoard[idx] = botSymbol;
      if (checkWin(tempBoard, botSymbol)) return idx;
    }
    for (const idx of emptyIndices) {
      const tempBoard = [...gameState.board];
      tempBoard[idx] = humanSymbol;
      if (checkWin(tempBoard, humanSymbol)) return idx;
    }
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  if (gameState.botDifficulty === 'hard' && Math.random() < 0.1) {
    for (const idx of emptyIndices) {
      const tempBoard = [...gameState.board];
      tempBoard[idx] = botSymbol;
      if (checkWin(tempBoard, botSymbol)) return idx;
    }
    for (const idx of emptyIndices) {
      const tempBoard = [...gameState.board];
      tempBoard[idx] = humanSymbol;
      if (checkWin(tempBoard, humanSymbol)) return idx;
    }
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  if (gameState.gridSize === 3) {
    let bestScore = -Infinity;
    let bestMove = emptyIndices[0];

    for (const idx of emptyIndices) {
      gameState.board[idx] = botSymbol;
      let score = minimax(gameState.board, 0, false, botSymbol, humanSymbol);
      gameState.board[idx] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
    }
    return bestMove;
  }

  let candidateIndices = emptyIndices;
  if (gameState.gridSize > 3 && emptyIndices.length < gameState.board.length) {
    const size = gameState.gridSize;
    const placedIndices = [];
    for (let i = 0; i < gameState.board.length; i++) {
      if (gameState.board[i] !== null) {
        placedIndices.push(i);
      }
    }
    
    if (placedIndices.length > 0) {
      candidateIndices = emptyIndices.filter(idx => {
        const r = Math.floor(idx / size);
        const c = idx % size;
        for (const pIdx of placedIndices) {
          const pr = Math.floor(pIdx / size);
          const pc = pIdx % size;
          if (Math.abs(r - pr) <= 2 && Math.abs(c - pc) <= 2) {
            return true;
          }
        }
        return false;
      });
      if (candidateIndices.length === 0) {
        candidateIndices = emptyIndices;
      }
    }
  }

  // 1-Move Lookahead: Check for immediate wins or blocks
  for (const idx of candidateIndices) {
    const tempBoard = [...gameState.board];
    tempBoard[idx] = botSymbol;
    if (checkWin(tempBoard, botSymbol)) return idx;
  }
  for (const idx of candidateIndices) {
    const tempBoard = [...gameState.board];
    tempBoard[idx] = humanSymbol;
    if (checkWin(tempBoard, humanSymbol)) return idx;
  }

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const idx of candidateIndices) {
    const score = evaluatePosition(idx, botSymbol, humanSymbol);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function minimax(board, depth, isMaximizing, botSymbol, humanSymbol) {
  const winBot = checkWin(board, botSymbol);
  if (winBot) return 10 - depth;

  const winHuman = checkWin(board, humanSymbol);
  if (winHuman) return depth - 10;

  if (board.every(cell => cell !== null)) return 0;

  const emptyIndices = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const idx of emptyIndices) {
      board[idx] = botSymbol;
      let score = minimax(board, depth + 1, false, botSymbol, humanSymbol);
      board[idx] = null;
      bestScore = Math.max(bestScore, score);
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (const idx of emptyIndices) {
      board[idx] = humanSymbol;
      let score = minimax(board, depth + 1, true, botSymbol, humanSymbol);
      board[idx] = null;
      bestScore = Math.min(bestScore, score);
    }
    return bestScore;
  }
}

function evaluatePosition(idx, botSymbol, humanSymbol) {
  const size = gameState.gridSize;
  const needed = gameState.winCount;
  const row = Math.floor(idx / size);
  const col = idx % size;

  let totalScore = 0;

  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal down-right
    [1, -1]   // diagonal down-left
  ];

  for (const [dr, dc] of directions) {
    for (let offset = 0; offset < needed; offset++) {
      const startR = row - offset * dr;
      const startC = col - offset * dc;

      let validWindow = true;
      let countBot = 0;
      let countHuman = 0;

      for (let step = 0; step < needed; step++) {
        const r = startR + step * dr;
        const c = startC + step * dc;

        if (r >= 0 && r < size && c >= 0 && c < size) {
          const checkIdx = r * size + c;
          if (checkIdx === idx) {
            continue;
          }
          if (gameState.board[checkIdx] === botSymbol) countBot++;
          else if (gameState.board[checkIdx] === humanSymbol) countHuman++;
        } else {
          validWindow = false;
          break;
        }
      }

      if (validWindow) {
        if (countBot > 0 && countHuman === 0) {
          totalScore += Math.pow(BOT_EVAL_CONFIG.botBase, countBot + 1);
        } else if (countHuman > 0 && countBot === 0) {
          totalScore += Math.pow(BOT_EVAL_CONFIG.humanBase, countHuman + 1);
        } else if (countHuman === 0 && countBot === 0) {
          totalScore += BOT_EVAL_CONFIG.emptyCellScore;
        }
      }
    }
  }

  const center = size / 2;
  const distFromCenter = Math.abs(row - center) + Math.abs(col - center);
  totalScore += (size * 2 - distFromCenter);

  return totalScore;
}
