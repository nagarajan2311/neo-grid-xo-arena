// ==========================================
// --- FIREBASE REALTIME MULTIPLAYER SYSTEM ---
// ==========================================

window.isRealtimePvPActive = false;
window.firebaseDB = null;
window.currentMatchId = null;
window.mySymbol = 'X';
let matchRef = null;
let chatRef = null;
let invitesRef = null;
let activePlayersRef = null;
let botsRef = null;

window.rematchTimeoutId = null;
window.senderRematchIntervalId = null;
window.clearRematchTimeout = function() {
  if (window.rematchTimeoutId) {
    clearTimeout(window.rematchTimeoutId);
    window.rematchTimeoutId = null;
  }
  if (window.senderRematchIntervalId) {
    clearInterval(window.senderRematchIntervalId);
    window.senderRematchIntervalId = null;
  }
};

let receiverRematchIntervalId = null;
window.startReceiverRematchTimer = function(onExpire) {
  let timeLeft = 7;
  const timerDisplay = document.getElementById('rematch-timer-display');
  if (timerDisplay) timerDisplay.textContent = timeLeft + 's';
  
  if (receiverRematchIntervalId) clearInterval(receiverRematchIntervalId);
  
  receiverRematchIntervalId = setInterval(() => {
    timeLeft--;
    if (timerDisplay) timerDisplay.textContent = timeLeft + 's';
    if (timeLeft <= 0) {
      clearInterval(receiverRematchIntervalId);
      receiverRematchIntervalId = null;
      onExpire();
    }
  }, 1000);
};

window.clearReceiverRematchTimer = function() {
  if (receiverRematchIntervalId) {
    clearInterval(receiverRematchIntervalId);
    receiverRematchIntervalId = null;
  }
};

// Unique device UID helper to prevent duplicate username database overrides
window.getOrCreateDeviceUID = function() {
  if (typeof firebase !== 'undefined' && firebase.apps.length > 0 && firebase.auth && firebase.auth().currentUser) {
    return firebase.auth().currentUser.uid;
  }
  let uid = sessionStorage.getItem('neogrid_device_uid');
  if (!uid) {
    uid = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    sessionStorage.setItem('neogrid_device_uid', uid);
  }
  return uid;
};

// Decrypt helper (Base64 decode) to obfuscate credentials for Play Store uploads
function _decrypt(str) {
  try {
    return atob(str);
  } catch (e) {
    return "";
  }
}

// Initialize Firebase Realtime Database connection
window.initFirebase = function() {
  if (typeof firebase === 'undefined') {
    window.isRealtimePvPActive = false;
    console.log("Firebase SDK is not loaded. Defaulting to local offline/adaptive bot mode.");
    if (typeof window.hideStartupLoader === 'function') {
      window.hideStartupLoader();
    }
    return;
  }
  let dbUrl = localStorage.getItem('neogrid_firebase_db_url') || '';
  let apiKey = localStorage.getItem('neogrid_firebase_api_key') || '';
  let projectId = localStorage.getItem('neogrid_firebase_project_id') || '';

  // Fallback to hardcoded obfuscated credentials if not set in settings
  if (!dbUrl || !apiKey || !projectId) {
    dbUrl = _decrypt("aHR0cHM6Ly9uZW8tZ3JpZC14by1hcmVuYS1kZWZhdWx0LXJ0ZGIuYXNpYS1zb3V0aGVhc3QxLmZpcmViYXNlZGF0YWJhc2UuYXBw");
    apiKey = _decrypt("QUl6YVN5RE1mdkQ1SlFPbXA3SjNGT0hpZHh5a0pXTTNLdUdEcHE0");
    projectId = _decrypt("bmVvLWdyaWQteG8tYXJlbmE=");
  }

  if (!dbUrl || !apiKey || !projectId) {
    window.isRealtimePvPActive = false;
    console.log("Firebase credentials incomplete. Defaulting to local offline/adaptive bot mode.");
    if (typeof window.hideStartupLoader === 'function') {
      window.hideStartupLoader();
    }
    return;
  }

  try {
    let app;
    if (firebase.apps.length > 0) {
      app = firebase.app();
    } else {
      app = firebase.initializeApp({
        apiKey: apiKey,
        authDomain: `${projectId}.firebaseapp.com`,
        databaseURL: dbUrl,
        projectId: projectId
      });
    }

    // Authenticate anonymously to satisfy DB rules
    firebase.auth().signInAnonymously().then(() => {
      window.firebaseDB = firebase.database(app);
      window.isRealtimePvPActive = true;
      window.registerActivePlayer();
      console.log("Firebase Realtime PvP initialized with anonymous auth successfully!");
      if (typeof window.hideStartupLoader === 'function') {
        window.hideStartupLoader();
      }
    }).catch(authError => {
      console.error("Firebase Anonymous Auth failed. Disabling realtime PvP:", authError);
      window.isRealtimePvPActive = false;
      if (typeof window.hideStartupLoader === 'function') {
        window.hideStartupLoader();
      }
      if (typeof showToastNotification === 'function') {
        showToastNotification("MULTIPLAYER ERROR // ENABLE ANONYMOUS AUTH IN FIREBASE CONSOLE");
      }
    });
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    window.isRealtimePvPActive = false;
    if (typeof window.hideStartupLoader === 'function') {
      window.hideStartupLoader();
    }
  }
};

window.registerActivePlayer = function() {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  const uid = getOrCreateDeviceUID();
  const myStatusRef = window.firebaseDB.ref(`.info/connected`);
  
  myStatusRef.on('value', (snapshot) => {
    if (snapshot.val() === true) {
      const username = (typeof gameState !== 'undefined' && gameState.profileUsername) || 'Player';
      const avatar = (typeof gameState !== 'undefined' && gameState.profileAvatarId) || 1;
      const wins = (typeof stats !== 'undefined' && stats.wins) || 0;
      const plays = (typeof stats !== 'undefined' && stats.plays) || 0;
      const maxStreak = (typeof stats !== 'undefined' && stats.maxStreak) || 0;
      const streak = (typeof stats !== 'undefined' && stats.streak) || 0;
      const roomIdx = typeof currentRoomIndex !== 'undefined' ? currentRoomIndex : 0;

      activePlayersRef = window.firebaseDB.ref(`online_players/${uid}`);
      activePlayersRef.set({
        uid: uid,
        name: username,
        avatar: avatar,
        status: 'idle',
        roomIndex: roomIdx,
        wins: wins,
        plays: plays,
        maxStreak: maxStreak,
        streak: streak,
        lastSeen: firebase.database.ServerValue.TIMESTAMP
      });
      
      activePlayersRef.onDisconnect().remove();

      // Start listening to the room invites immediately on connection
      if (typeof window.listenToRoom === 'function') {
        window.listenToRoom(roomIdx);
      }
      if (typeof window.listenToOnlinePlayers === 'function') {
        window.listenToOnlinePlayers();
      }
    }
  });
}

window.updatePlayerDatabaseStatus = function(status) {
  if (!window.isRealtimePvPActive || !activePlayersRef) return;
  activePlayersRef.update({ status: status });
};

window.updatePlayerDatabaseRoom = function(roomIndex) {
  if (!window.isRealtimePvPActive || !activePlayersRef) return;
  activePlayersRef.update({ roomIndex: roomIndex });
};

window.updatePlayerDatabaseStats = function() {
  if (!window.isRealtimePvPActive || !activePlayersRef || typeof stats === 'undefined') return;
  activePlayersRef.update({
    wins: stats.wins || 0,
    plays: stats.plays || 0,
    maxStreak: stats.maxStreak || 0,
    streak: stats.streak || 0
  });
};

let onlinePlayersListenerRef = null;

window.listenToOnlinePlayers = function() {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  
  if (onlinePlayersListenerRef) onlinePlayersListenerRef.off();
  
  onlinePlayersListenerRef = window.firebaseDB.ref('online_players');
  onlinePlayersListenerRef.on('value', (snapshot) => {
    const data = snapshot.val();
    const list = [];
    const myUid = getOrCreateDeviceUID();
    const now = Date.now();
    const allPlayers = [];
    
    if (data) {
      Object.keys(data).forEach(uid => {
        const player = data[uid];
        if (player) {
          player.uid = uid; // Ensure UID is explicitly set
          allPlayers.push(player);
          if (uid !== myUid) {
            if (parseInt(player.roomIndex, 10) === parseInt(currentRoomIndex, 10)) {
              list.push(player);
            }
          }
        }
      });
    }
    
    window.allOnlinePlayers = allPlayers;
    
    const room = lobbyRooms[currentRoomIndex];
    if (room) {
      room.realPlayers = list;
      if (typeof renderFakeLobbyPlayers === 'function') {
        renderFakeLobbyPlayers();
      }
    }
  });
};

window.listenToRoom = function(roomId) {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;

  const roomName = `Room_${roomId + 1}`;
  
  if (chatRef) chatRef.off();
  if (invitesRef) invitesRef.off();
  if (botsRef) botsRef.off();
  
  chatRef = window.firebaseDB.ref(`rooms/${roomName}/chat`);
  invitesRef = window.firebaseDB.ref(`rooms/${roomName}/invites`);
  botsRef = window.firebaseDB.ref(`rooms/${roomName}/bots`);

  botsRef.on('value', (snapshot) => {
    const botsData = snapshot.val();
    const room = lobbyRooms[roomId];
    if (room) {
      if (botsData) {
        const botsArray = Array.isArray(botsData) ? botsData : Object.values(botsData);
        room.players = botsArray;
        if (roomId === currentRoomIndex && typeof renderFakeLobbyPlayers === 'function') {
          renderFakeLobbyPlayers();
        }
      } else {
        // If no bots exist in Firebase, the host client initializes them deterministically
        if (typeof isCurrentPlayerLobbyHost === 'function' && isCurrentPlayerLobbyHost()) {
          const seedStr = `universal_room_${roomId}`;
          const seedVal = typeof window.getSeedFromString === 'function' ? window.getSeedFromString(seedStr) : 0;
          const rnd = typeof window.seededRandom === 'function' ? window.seededRandom(seedVal) : Math.random;
          
          let initialBotCount = 19; // Default for rooms 104-110 when joined
          if (roomId < 3) {
            initialBotCount = Math.max(5, Math.min(12, 5 + roomId * 3 + Math.floor(rnd() * 2)));
          }
          
          if (typeof window.generateUniqueBots === 'function') {
            const botsList = window.generateUniqueBots(initialBotCount, rnd);
            botsRef.set(botsList);
          }
        }
      }
    }
  });

  chatRef.limitToLast(30).on('value', (snapshot) => {
    const chatData = snapshot.val();
    const chatArray = [];
    if (chatData) {
      Object.keys(chatData).forEach(key => {
        chatArray.push(chatData[key]);
      });
    }
    const room = lobbyRooms[roomId];
    if (room) {
      room.chat = chatArray;
      if (roomId === currentRoomIndex) {
        if (typeof window.renderRoomChat === 'function') {
          window.renderRoomChat();
        }
      }
    }
  });

  invitesRef.on('value', (snapshot) => {
    const invitesData = snapshot.val();
    const invitesArray = [];
    if (invitesData) {
      Object.keys(invitesData).forEach(key => {
        invitesArray.push(invitesData[key]);
      });
    }
    const room = lobbyRooms[roomId];
    if (room) {
      room.invites = invitesArray;
      if (roomId === currentRoomIndex) {
        if (typeof window.renderRoomChat === 'function') {
          window.renderRoomChat();
        }
        
        // --- DIRECT CHALLENGE LOBBY NOTIFICATION ---
        const myUid = getOrCreateDeviceUID();
        window.promptedInvites = window.promptedInvites || new Set();
        
        invitesArray.forEach(inv => {
          if (inv.challengedUid === myUid && !inv.acceptedBy) {
            const inviteKey = `${inv.uid}_${inv.timestamp}`;
            if (!window.promptedInvites.has(inviteKey)) {
              window.promptedInvites.add(inviteKey);
              
              if (typeof playSound === 'function') playSound('win');
              
              if (typeof window.setLobbyNotificationState === 'function') {
                window.setLobbyNotificationState(true);
              }
            }
          }
        });
      }
    }
  });
};

window.postRealtimeInvite = function(gridSize, challengedUid = null, challengedName = null) {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  const uid = getOrCreateDeviceUID();
  const username = gameState.profileUsername;
  const roomName = `Room_${currentRoomIndex + 1}`;
  
  const inviteRef = window.firebaseDB.ref(`rooms/${roomName}/invites/${uid}`);
  const matchId = `match_${uid}_${Date.now()}`;
  
  const proceedWithInvite = () => {
    inviteRef.set({
      uid: uid,
      name: username,
      avatar: gameState.profileAvatarId || 1,
      gridSize: gridSize,
      timestamp: firebase.database.ServerValue.TIMESTAMP,
      acceptedBy: null,
      acceptedByUid: null,
      matchId: matchId,
      challengedUid: challengedUid,
      challengedName: challengedName
    }).then(() => {
      if (challengedUid) {
        setTimeout(() => {
          inviteRef.once('value', (snap) => {
            const currentVal = snap.val();
            if (currentVal && !currentVal.acceptedBy) {
              inviteRef.off();
              inviteRef.remove();
              showToastNotification("CHALLENGE TIMED OUT (20s)");
            }
          });
        }, 20000);
      }
    });
    
    inviteRef.onDisconnect().remove();
    
    inviteRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (data && data.acceptedBy && data.acceptedByUid) {
        inviteRef.off();
        inviteRef.remove();
        if (!challengedUid && window.myPublicInviteChatKeys && window.myPublicInviteChatKeys.length > 0) {
          window.myPublicInviteChatKeys.forEach(key => {
            if (key) {
              window.firebaseDB.ref(`rooms/${roomName}/chat/${key}`).remove();
            }
          });
          window.myPublicInviteChatKeys = [];
        }
        window.mySymbol = 'X';
        window.currentMatchId = data.matchId;
        window.launchRealtimeMatch(data.matchId, 'p1', data.acceptedBy, data.acceptedByUid, gridSize);
      }
    });
  };

  if (challengedUid) {
    const invitesListRef = window.firebaseDB.ref(`rooms/${roomName}/invites`);
    invitesListRef.once('value', (snapshot) => {
      const invitesData = snapshot.val();
      let activeIncomingCount = 0;
      if (invitesData) {
        Object.keys(invitesData).forEach(key => {
          const inv = invitesData[key];
          if (inv.challengedUid === challengedUid && !inv.acceptedBy) {
            activeIncomingCount++;
          }
        });
      }
      
      if (activeIncomingCount >= 3) {
        showToastNotification("PLAYER HAS MAX INCOMING CHALLENGES (MAX 3)");
        return;
      }
      proceedWithInvite();
    });
  } else {
    proceedWithInvite();
  }
};

window.cancelRealtimeInvite = function() {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  const uid = getOrCreateDeviceUID();
  const roomName = `Room_${currentRoomIndex + 1}`;
  window.firebaseDB.ref(`rooms/${roomName}/invites/${uid}`).remove();
  if (window.myPublicInviteChatKeys && window.myPublicInviteChatKeys.length > 0) {
    window.myPublicInviteChatKeys.forEach(key => {
      if (key) {
        window.firebaseDB.ref(`rooms/${roomName}/chat/${key}`).remove();
      }
    });
    window.myPublicInviteChatKeys = [];
  }
};

window.acceptRealtimeInvite = function(opponentUid, opponentName, gridSize) {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  const uid = getOrCreateDeviceUID();
  const username = gameState.profileUsername;
  const roomName = `Room_${currentRoomIndex + 1}`;
  const inviteRef = window.firebaseDB.ref(`rooms/${roomName}/invites/${opponentUid}`);
  
  inviteRef.once('value', (snapshot) => {
    const data = snapshot.val();
    if (data && !data.acceptedBy) {
      const matchId = data.matchId;
      const creatorName = data.name || opponentName || 'P1';
      const creatorUid = data.uid || opponentUid;
      
      // Clean up our own public invites since we accepted a match
      if (window.myPublicInviteChatKeys && window.myPublicInviteChatKeys.length > 0) {
        window.myPublicInviteChatKeys.forEach(key => {
          if (key) {
            window.firebaseDB.ref(`rooms/${roomName}/chat/${key}`).remove();
          }
        });
        window.myPublicInviteChatKeys = [];
      }
      
      inviteRef.update({
        acceptedBy: username,
        acceptedByUid: uid
      }).then(() => {
        window.mySymbol = 'O';
        window.currentMatchId = matchId;
        
        const mRef = window.firebaseDB.ref(`matches/${matchId}`);
        mRef.set({
          board: Array(gridSize * gridSize).fill(null),
          currentPlayer: 'X',
          startingSymbol: 'X',
          gridSize: gridSize,
          winCount: gridSize === 3 ? 3 : gridSize === 6 ? 4 : 5,
          p1: creatorName,
          p1Uid: creatorUid,
          p1_uid: creatorUid,
          p2: username,
          p2Uid: uid,
          p2_uid: uid,
          status: 'active',
          lastMoveIndex: -1,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        }).then(() => {
          window.launchRealtimeMatch(matchId, 'p2', creatorName, creatorUid, gridSize);
        });
      });
    } else {
      showToastNotification("INVITATION NO LONGER AVAILABLE");
    }
  });
};

window.sendRealtimeChatMessage = function(msgObj) {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  const roomName = `Room_${currentRoomIndex + 1}`;
  const chatRef = window.firebaseDB.ref(`rooms/${roomName}/chat`).push();
  chatRef.set(msgObj);
  return chatRef.key;
};

window.sendRealtimeTurn = function(index, symbol) {
  if (!window.isRealtimePvPActive || !window.firebaseDB || !window.currentMatchId) return;
  const mRef = window.firebaseDB.ref(`matches/${window.currentMatchId}`);
  
  mRef.once('value', (snapshot) => {
    const match = snapshot.val();
    if (match && match.status === 'active') {
      const dbBoard = match.board || {};
      const newBoard = Array(gameState.gridSize * gameState.gridSize).fill(null);
      if (Array.isArray(dbBoard)) {
        dbBoard.forEach((val, idx) => {
          if (val !== null) newBoard[idx] = val;
        });
      } else {
        Object.keys(dbBoard).forEach(key => {
          const idx = parseInt(key);
          newBoard[idx] = dbBoard[key];
        });
      }
      
      newBoard[index] = symbol;
      const nextPlayer = symbol === 'X' ? 'O' : 'X';
      
      mRef.update({
        board: newBoard,
        currentPlayer: nextPlayer,
        lastMoveIndex: index,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      }).catch(err => {
        console.error("sendRealtimeTurn update failed:", err);
      });
    }
  });
};

window.launchRealtimeMatch = function(matchId, role, opponentName, opponentUid, gridSize) {
  if (!window.isRealtimePvPActive || !window.firebaseDB) return;
  
  // Clear any active matchmaking search timer/interval to prevent bot takeover or timeout bugs
  if (typeof window.cancelMatchmaking === 'function') {
    window.cancelMatchmaking();
  }
  
  if (chatRef) { chatRef.off(); chatRef = null; }
  if (invitesRef) { invitesRef.off(); invitesRef = null; }
  
  window.updatePlayerDatabaseStatus('in-game');
  window.onlineBotName = opponentName;
  window.isOnlineBotMatchActive = false;
  window.realtimeRole = role;
  window.realtimeOpponentUid = opponentUid;
  
  // Set players' actual names based on role
  window.realtimePlayer1Name = role === 'p1' ? gameState.profileUsername : opponentName;
  window.realtimePlayer2Name = role === 'p2' ? gameState.profileUsername : opponentName;
  
  gameState.gameMode = 'pvp'; // Explicitly set gameMode to pvp
  gameState.startingSymbol = 'X'; // Inviter is X and goes first
  
  gameState.currentView = 'arena';
  const lobbyView = document.getElementById('lobby-view');
  const arenaView = document.getElementById('arena-view');
  if (lobbyView) lobbyView.style.display = 'none';
  if (arenaView) arenaView.style.display = 'block';
  
  // Close any active overlays to reveal the Arena underneath
  const overlaysToClose = [
    'online-lobby-popup-overlay',
    'active-players-popup-overlay',
    'pvp-choice-popup-overlay',
    'grid-size-popup-overlay'
  ];
  overlaysToClose.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = 'none';
      el.style.pointerEvents = 'none';
      el.classList.remove('active');
    }
  });
  
  if (gameState.musicTrack !== 'off') {
    startAmbientMusic(gameState.musicTrack);
  }
  
  gameState.gridSize = gridSize;
  gameState.winCount = gridSize === 3 ? 3 : gridSize === 6 ? 4 : 5;
  const winDescEl = document.getElementById('win-desc');
  if (winDescEl) winDescEl.textContent = `${gameState.winCount} to win`;
  
  resetGame();
  
  const undoBtn = document.getElementById('undo-btn');
  const resetBtn = document.getElementById('restart-btn');
  if (undoBtn) undoBtn.style.display = 'none';
  if (resetBtn) resetBtn.style.display = 'none';
  
  if (matchRef) matchRef.off();
  matchRef = window.firebaseDB.ref(`matches/${matchId}`);
  
  matchRef.on('value', (snapshot) => {
    const match = snapshot.val();
    if (!match) return;
    
    if (match.status === 'abandoned') {
      window.clearRematchTimeout();
      if (typeof window.clearReceiverRematchTimer === 'function') {
        window.clearReceiverRematchTimer();
      }
      const reqModal = document.getElementById('rematch-request-modal');
      if (reqModal) reqModal.style.display = 'none';
      
      if (window.localPlayerAbandoned) {
        window.localPlayerAbandoned = false;
        if (matchRef) matchRef.off();
        return;
      } else {
        if (gameState.activeGame) {
          showToastNotification("OPPONENT ABANDONED THE ARENA // SYSTEM RESET");
          handleOpponentDisconnect();
        } else {
          window.leaveRealtimeMatch();
          const ovEl = document.getElementById('game-over-overlay');
          if (ovEl) ovEl.classList.remove('active');
          const bBtn = document.getElementById('back-to-lobby-btn');
          if (bBtn) bBtn.click();
          
          const lobbyOvEl = document.getElementById('online-lobby-popup-overlay');
          if (lobbyOvEl) {
            lobbyOvEl.style.display = 'flex';
            lobbyOvEl.style.pointerEvents = 'auto';
            lobbyOvEl.classList.add('active');
            if (typeof window.adjustOnlineLobbyHeight === 'function') {
              window.adjustOnlineLobbyHeight();
            }
            if (typeof window.listenToRoom === 'function') {
              window.listenToRoom(currentRoomIndex);
            }
            if (typeof populateRoomSelect === 'function') populateRoomSelect();
            if (typeof renderFakeLobbyPlayers === 'function') renderFakeLobbyPlayers();
            if (typeof renderRoomChat === 'function') renderRoomChat();
          }
        }
      }
      matchRef.off();
      return;
    }
    
    if (match.status === 'rematch_requested') {
      if (match.rematchRequestedBy !== window.realtimeRole) {
        const oppName = window.onlineBotName || 'Opponent';
        const targetGridSize = parseInt(match.gridSize) || gridSize;
        
        const reqModal = document.getElementById('rematch-request-modal');
        const reqText = document.getElementById('rematch-request-text');
        const acceptBtn = document.getElementById('rematch-accept-btn');
        const declineBtn = document.getElementById('rematch-decline-btn');
        
        if (reqModal) {
          if (reqText) reqText.textContent = `${oppName.toUpperCase()} HAS REQUESTED A ${targetGridSize}x${targetGridSize} REMATCH.`;
          reqModal.style.display = 'flex';
          
          const handleAccept = () => {
            window.clearReceiverRematchTimer();
            reqModal.style.display = 'none';
            
            gameState.gridSize = targetGridSize;
            gameState.winCount = targetGridSize === 3 ? 3 : targetGridSize === 6 ? 4 : 5;
            const winDescEl = document.getElementById('win-desc');
            if (winDescEl) winDescEl.textContent = `${gameState.winCount} to win`;
            
            matchRef.set({
              board: Array(targetGridSize * targetGridSize).fill(null),
              currentPlayer: 'X',
              startingSymbol: 'X',
              gridSize: targetGridSize,
              winCount: gameState.winCount,
              p1: match.p1,
              p1Uid: match.p1Uid,
              p1_uid: match.p1Uid,
              p2: match.p2,
              p2Uid: match.p2Uid,
              p2_uid: match.p2Uid,
              status: 'active',
              lastMoveIndex: -1,
              timestamp: firebase.database.ServerValue.TIMESTAMP
            });
          };
          
          const handleDecline = () => {
            window.clearReceiverRematchTimer();
            reqModal.style.display = 'none';
            
            matchRef.update({ status: 'rematch_declined' }).then(() => {
              window.leaveRealtimeMatch();
              const ovEl = document.getElementById('game-over-overlay');
              if (ovEl) ovEl.classList.remove('active');
              const bBtn = document.getElementById('back-to-lobby-btn');
              if (bBtn) bBtn.click();
              
              const lobbyOvEl = document.getElementById('online-lobby-popup-overlay');
              if (lobbyOvEl) {
                lobbyOvEl.style.display = 'flex';
                lobbyOvEl.style.pointerEvents = 'auto';
                lobbyOvEl.classList.add('active');
                if (typeof window.adjustOnlineLobbyHeight === 'function') {
                  window.adjustOnlineLobbyHeight();
                }
                if (typeof window.listenToRoom === 'function') {
                  window.listenToRoom(currentRoomIndex);
                }
                if (typeof populateRoomSelect === 'function') populateRoomSelect();
                if (typeof renderFakeLobbyPlayers === 'function') renderFakeLobbyPlayers();
                if (typeof renderRoomChat === 'function') renderRoomChat();
              }
            });
          };
          
          acceptBtn.onclick = handleAccept;
          declineBtn.onclick = handleDecline;
          
          window.startReceiverRematchTimer(() => {
            handleDecline();
          });
        }
      }
      return;
    }
    
    if (match.status === 'rematch_declined') {
      window.clearRematchTimeout();
      if (typeof window.clearReceiverRematchTimer === 'function') {
        window.clearReceiverRematchTimer();
      }
      const reqModal = document.getElementById('rematch-request-modal');
      if (reqModal) reqModal.style.display = 'none';
      showToastNotification("REMATCH CHALLENGE DECLINED");
      const rplBtn = document.getElementById('overlay-replay-challenge-btn');
      if (rplBtn) {
        rplBtn.disabled = false;
        rplBtn.textContent = 'REPLAY OPPONENT';
      }
      window.leaveRealtimeMatch();
      const ovEl = document.getElementById('game-over-overlay');
      if (ovEl) ovEl.classList.remove('active');
      const bBtn = document.getElementById('back-to-lobby-btn');
      if (bBtn) bBtn.click();
      
      const lobbyOvEl = document.getElementById('online-lobby-popup-overlay');
      if (lobbyOvEl) {
        lobbyOvEl.style.display = 'flex';
        lobbyOvEl.style.pointerEvents = 'auto';
        lobbyOvEl.classList.add('active');
        if (typeof window.adjustOnlineLobbyHeight === 'function') {
          window.adjustOnlineLobbyHeight();
        }
        if (typeof window.listenToRoom === 'function') {
          window.listenToRoom(currentRoomIndex);
        }
        if (typeof populateRoomSelect === 'function') populateRoomSelect();
        if (typeof renderFakeLobbyPlayers === 'function') renderFakeLobbyPlayers();
        if (typeof renderRoomChat === 'function') renderRoomChat();
      }
      return;
    }
    
    if (match.status === 'active' && match.lastMoveIndex === -1) {
      window.clearRematchTimeout();
      if (typeof window.clearReceiverRematchTimer === 'function') {
        window.clearReceiverRematchTimer();
      }
      const reqModal = document.getElementById('rematch-request-modal');
      if (reqModal) reqModal.style.display = 'none';
      const ovEl = document.getElementById('game-over-overlay');
      if (ovEl) ovEl.classList.remove('active');
      const rplBtn = document.getElementById('overlay-replay-challenge-btn');
      if (rplBtn) {
        rplBtn.disabled = false;
        rplBtn.textContent = 'REPLAY OPPONENT';
      }
      resetGame();
      return;
    }
    
    const localPlacedCount = (gameState.board || []).filter(c => c !== null).length;
    
    const remoteBoard = match.board || {};
    let remotePlacedCount = 0;
    if (Array.isArray(remoteBoard)) {
      remotePlacedCount = remoteBoard.filter(c => c !== null).length;
    } else {
      remotePlacedCount = Object.values(remoteBoard).filter(c => c !== null).length;
    }
    
    if (remotePlacedCount > localPlacedCount) {
      const lastMoveIdx = match.lastMoveIndex;
      const remotePlayer = Array.isArray(remoteBoard) ? remoteBoard[lastMoveIdx] : remoteBoard[lastMoveIdx];
      
      if (lastMoveIdx !== -1 && gameState.board[lastMoveIdx] === null) {
        makeMove(lastMoveIdx, remotePlayer);
      }
    }
  });
  
  matchRef.onDisconnect().update({
    status: 'abandoned'
  });
};

window.leaveRealtimeMatch = function() {
  window.localPlayerAbandoned = true;
  window.updatePlayerDatabaseStatus('idle');
  if (matchRef) {
    matchRef.update({ status: 'abandoned' }).catch(err => console.log("Match status update failed:", err));
    const targetMatchRef = matchRef;
    setTimeout(() => {
      targetMatchRef.remove().catch(err => console.log("Match cleanup:", err));
    }, 5000);
    matchRef.off();
    matchRef = null;
  }
  window.currentMatchId = null;
  
  const undoBtn = document.getElementById('undo-btn');
  const resetBtn = document.getElementById('restart-btn');
  if (undoBtn) undoBtn.style.display = 'inline-flex';
  if (resetBtn) resetBtn.style.display = 'inline-flex';
};

window.deactivateOnlineLobby = function() {
  if (chatRef) {
    chatRef.off();
    chatRef = null;
  }
  // Keep invitesRef active so they can receive challenge notifications on the main lobby!
  if (onlinePlayersListenerRef) {
    onlinePlayersListenerRef.off();
    onlinePlayersListenerRef = null;
  }
  if (matchRef) {
    matchRef.off();
    matchRef = null;
  }
  if (window.firebaseDB) {
    window.updatePlayerDatabaseStatus('idle');
  }
};
