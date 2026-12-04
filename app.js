// NEO-GRID Game System Controller

// LocalStorage Fallback Safety Wrapper
(function() {
  const originalGetItem = Storage.prototype.getItem;
  const originalSetItem = Storage.prototype.setItem;
  
  Storage.prototype.getItem = function(key) {
    try {
      return originalGetItem.call(this, key);
    } catch (e) {
      console.warn("Storage.getItem failed or blocked:", e);
      return null;
    }
  };
  
  Storage.prototype.setItem = function(key, value) {
    try {
      originalSetItem.call(this, key, value);
    } catch (e) {
      console.warn("Storage.setItem failed or blocked:", e);
    }
  };
})();

// --- BOT AI EVALUATION TUNING CONSTANTS ---
var BOT_EVAL_CONFIG = {
  botBase: 10,        // Base score for bot matching sequence paths
  humanBase: 9,       // Base score for blocking human sequences
  emptyCellScore: 1   // Score for completely neutral open pathways
};

function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function getISTYearMonth() {
  const d = new Date();
  const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  const istOffset = 5.5 * 3600000;
  const istDate = new Date(utc + istOffset);
  return {
    year: istDate.getFullYear(),
    month: istDate.month === undefined ? istDate.getMonth() : istDate.month
  };
}

function getISTDay() {
  const d = new Date();
  const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  const istOffset = 5.5 * 3600000;
  const istDate = new Date(utc + istOffset);
  return istDate.getDate();
}


// --- HEROIC AVATARS DEFINITIONS (CYBERPUNK THEME) ---
const HEROIC_AVATARS = [
  // Male Avatars (1 to 5)
  {
    id: 1,
    gender: 'male',
    name: 'Cyber Ninja',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-cyan)" stroke-width="3" fill="rgba(0, 242, 254, 0.05)"/>
      <path d="M35 30 L65 30 L70 50 L30 50 Z" fill="#131730" stroke="var(--glow-cyan)" stroke-width="2"/>
      <path d="M30 50 L70 50 L60 85 L40 85 Z" fill="rgba(255, 0, 127, 0.2)" stroke="var(--glow-pink)" stroke-width="2"/>
      <rect x="40" y="38" width="20" height="4" rx="2" fill="var(--glow-cyan)" />
      <circle cx="45" cy="40" r="1.5" fill="#fff"/>
      <circle cx="55" cy="40" r="1.5" fill="#fff"/>
      <path d="M32 30 L40 18 L60 18 L68 30" stroke="var(--glow-cyan)" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 2,
    gender: 'male',
    name: 'Neon Pilot',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="#f1a80a" stroke-width="3" fill="rgba(241, 168, 10, 0.05)"/>
      <path d="M30 35 C30 25, 70 25, 70 35 L75 60 L25 60 Z" fill="#1c1407" stroke="#f1a80a" stroke-width="2"/>
      <path d="M32 40 Q50 35 68 40 L65 52 Q50 55 35 52 Z" fill="#ff007f" opacity="0.8" stroke="var(--glow-pink)" stroke-width="1.5"/>
      <path d="M25 60 L75 60 L70 85 L30 85 Z" fill="#302008" stroke="#f1a80a" stroke-width="2"/>
    </svg>`
  },
  {
    id: 3,
    gender: 'male',
    name: 'Hacktivist',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="#00ff41" stroke-width="3" fill="rgba(0, 255, 65, 0.05)"/>
      <path d="M30 32 L70 32 L75 85 L25 85 Z" fill="#031406" stroke="#00ff41" stroke-width="2"/>
      <path d="M22 35 C28 20, 72 20, 78 35" stroke="#00ff41" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M35 48 H65" stroke="#00ff41" stroke-width="4" stroke-linecap="round" />
      <path d="M40 65 Q50 72 60 65" stroke="#00ff41" stroke-width="2" fill="none"/>
    </svg>`
  },
  {
    id: 4,
    gender: 'male',
    name: 'Synth Renegade',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-pink)" stroke-width="3" fill="rgba(255, 0, 127, 0.05)"/>
      <path d="M32 20 Q50 5 68 20" stroke="var(--glow-pink)" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="50" cy="45" r="18" fill="#2d051c" stroke="var(--glow-pink)" stroke-width="2"/>
      <path d="M34 42 L66 42 L62 52 L38 52 Z" fill="#00f2fe" opacity="0.9" stroke="var(--glow-cyan)" stroke-width="1.5"/>
      <path d="M30 65 L70 65 L65 85 L35 85 Z" fill="#1c0312" stroke="var(--glow-pink)" stroke-width="2"/>
    </svg>`
  },
  {
    id: 5,
    gender: 'male',
    name: 'Cyborg Officer',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="#7b00ff" stroke-width="3" fill="rgba(123, 0, 255, 0.05)"/>
      <path d="M35 35 C35 25, 65 25, 65 35 L68 85 L32 85 Z" fill="#10031c" stroke="#7b00ff" stroke-width="2"/>
      <rect x="30" y="42" width="40" height="6" fill="#00f2fe" rx="3" stroke="var(--glow-cyan)" stroke-width="1.5"/>
      <path d="M42 62 H58" stroke="#7b00ff" stroke-width="2"/>
    </svg>`
  },
  // Female Avatars (6 to 10)
  {
    id: 6,
    gender: 'female',
    name: 'Netrunner',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-pink)" stroke-width="3" fill="rgba(255, 0, 127, 0.05)"/>
      <path d="M32 30 C32 20, 68 20, 68 30 L70 85 L30 85 Z" fill="#2d051c" stroke="var(--glow-pink)" stroke-width="2"/>
      <path d="M30 45 Q50 38 70 45 L68 53 Q50 48 32 53 Z" fill="var(--glow-cyan)" stroke="var(--glow-cyan)" stroke-width="1.5"/>
      <path d="M72 25 C75 35, 78 45, 72 55" stroke="var(--glow-pink)" stroke-width="2" stroke-linecap="round" fill="none"/>
    </svg>`
  },
  {
    id: 7,
    gender: 'female',
    name: 'Blade Runner',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-cyan)" stroke-width="3" fill="rgba(0, 242, 254, 0.05)"/>
      <path d="M22 35 C22 25, 78 25, 78 35 L75 85 L25 85 Z" fill="#081b21" stroke="var(--glow-cyan)" stroke-width="2"/>
      <path d="M35 48 A 4 4 0 0 0 43 48 A 4 4 0 0 0 35 48" fill="var(--glow-cyan)" />
      <path d="M57 48 A 4 4 0 0 0 65 48 A 4 4 0 0 0 57 48" fill="var(--glow-cyan)" />
      <path d="M42 65 Q50 72 58 65" stroke="var(--glow-pink)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M20 28 L28 42 M80 28 L72 42" stroke="var(--glow-cyan)" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 8,
    gender: 'female',
    name: 'Tech Priestess',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="#7b00ff" stroke-width="3" fill="rgba(123, 0, 255, 0.05)"/>
      <path d="M28 45 L72 45 L68 85 L32 85 Z" fill="#130224" stroke="#7b00ff" stroke-width="2"/>
      <path d="M24 45 C24 15, 76 15, 76 45" fill="none" stroke="#7b00ff" stroke-width="3"/>
      <rect x="40" y="50" width="20" height="4" fill="var(--glow-cyan)" rx="1"/>
      <path d="M30 20 Q50 28 70 20" stroke="var(--glow-cyan)" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    </svg>`
  },
  {
    id: 9,
    gender: 'female',
    name: 'Street Samurai',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-pink)" stroke-width="3" fill="rgba(255, 0, 127, 0.05)"/>
      <path d="M35 32 C35 22, 65 22, 65 32 L68 85 L32 85 Z" fill="#260415" stroke="var(--glow-pink)" stroke-width="2"/>
      <path d="M28 35 L38 48 L62 48 L72 35 Z" fill="none" stroke="var(--glow-pink)" stroke-width="1.5"/>
      <path d="M38 52 H62" stroke="var(--glow-cyan)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M22 25 L32 35 M78 25 L68 35" stroke="var(--glow-pink)" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 10,
    gender: 'female',
    name: 'A.I. Operator',
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="45" stroke="var(--glow-cyan)" stroke-width="3" fill="rgba(0, 242, 254, 0.05)"/>
      <path d="M32 35 C32 20, 68 20, 68 35 L70 85 L30 85 Z" fill="none" stroke="var(--glow-cyan)" stroke-width="2" stroke-dasharray="4 2"/>
      <circle cx="42" cy="46" r="3" fill="var(--glow-cyan)"/>
      <circle cx="58" cy="46" r="3" fill="var(--glow-cyan)"/>
      <path d="M45 62 Q50 68 55 62" stroke="var(--glow-cyan)" stroke-width="2" fill="none"/>
      <path d="M50 15 V25" stroke="var(--glow-pink)" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  }
];

// --- STATE MANAGEMENT ---
let gameState = {
  gridSize: 6,         // 3, 6, or 9
  winCount: 4,         // 3 to win (3x3), 4 to win (6x6), 5 to win (9x9)
  gameMode: 'pvbot',     // 'pvp' or 'pvbot'
  botDifficulty: 'medium', // 'easy', 'medium', 'hard'
  board: [],           // Array representing cells
  currentPlayer: 'X',  // 'X' or 'O'
  startingSymbol: 'X', // Player X or O
  scores: { X: 0, O: 0 },
  activeGame: true,
  soundEnabled: true,
  soundVolume: 0.5,      // 0.0 to 1.0
  botMoving: false,
  theme: 'cyberpunk',  // 'cyberpunk', 'matrix', 'retrowave', 'supernova'
  
  // Blitz Timer State
  timerLimit: 'off',   // 'off', 5, 10, 30
  timeLeft: 0,         // seconds left
  timerInterval: null,
  history: [],
  undosRemaining: 0,

  // UI Flow State
  currentView: 'lobby', // 'lobby' or 'arena'
  
  // Music State
  musicTrack: 'eternal',    // 'off', 'eternal', 'lullaby', 'serene', 'yoga'
  musicVolume: 0.3,      // 0.0 to 1.0
  screenBrightness: 100, // 50 to 150
  screenContrast: 100,    // 50 to 150

  // Player Profile State
  profileUsername: 'Player',
  profileAvatarId: 1,
  profileStatus: 'online'
};

// Persistent Stats
let stats = {
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  maxStreak: 0,
  plays: 0,
  monthKey: ""
};

// --- DOM CACHING ---
const lobbyViewEl = document.getElementById('lobby-view');
const arenaViewEl = document.getElementById('arena-view');
const boardEl = document.getElementById('game-board');
const statusEl = document.getElementById('status-message');
const winDescEl = document.getElementById('win-desc');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const labelXEl = document.getElementById('label-x');
const labelOEl = document.getElementById('label-o');
const botSecEl = document.getElementById('bot-difficulty-section');
const timerContainerEl = document.getElementById('timer-container');
const timerBarEl = document.getElementById('timer-bar');
const winLineOverlayEl = document.getElementById('win-line-overlay');
const gameOverOverlayEl = document.getElementById('game-over-overlay');
const overlayTitleEl = document.getElementById('overlay-title');
const overlaySubtitleEl = document.getElementById('overlay-subtitle');

// Game Options Popup DOM Cache
const optionsPopupOverlayEl = document.getElementById('options-popup-overlay');
const optionsWindowEl = document.getElementById('options-window');
const optionsWindowTitlebarEl = document.getElementById('options-window-titlebar');
const winMinBtn = document.getElementById('win-min-btn');
const winMaxBtn = document.getElementById('win-max-btn');
const optionsTriggerBtn = document.getElementById('options-trigger-btn');
const arenaOptionsBtn = document.getElementById('arena-options-btn');
const closeOptionsBtn = document.getElementById('close-options-btn');
const popupThemeSelector = document.getElementById('popup-theme-selector');
const popupSoundBtn = document.getElementById('popup-sound-btn');
const popupSoundVolume = document.getElementById('popup-sound-volume');
const popupSoundVolumeValText = document.getElementById('popup-sound-volume-val-text');
const popupMusicSelector = document.getElementById('popup-music-selector');
const popupMusicVolume = document.getElementById('popup-music-volume');
const popupVolumeValText = document.getElementById('popup-volume-val-text');
const brightnessSliderEl = document.getElementById('screen-brightness');
const brightnessValText = document.getElementById('brightness-val-text');
const contrastSliderEl = document.getElementById('screen-contrast');
const contrastValText = document.getElementById('contrast-val-text');
const saveOptionsBtn = document.getElementById('save-options-btn');

// Stats DOM Elements
const statsWinsEl = document.getElementById('stats-wins');
const statsLossesEl = document.getElementById('stats-losses');
const statsDrawsEl = document.getElementById('stats-draws');
const statsStreakEl = document.getElementById('stats-streak');

// --- LOCAL STORAGE LOAD ---
function loadPersistedData() {
  // One-time migration to enforce specified defaults
  const defaultsMigrated = localStorage.getItem('neogrid_defaults_migrated_v31') === 'true';
  if (!defaultsMigrated) {
    localStorage.setItem('neogrid_grid_size', '6');
    localStorage.setItem('neogrid_theme', 'cyberpunk');
    localStorage.setItem('neogrid_starting_symbol', 'X');
    localStorage.setItem('neogrid_timer_limit', 'off');
    localStorage.setItem('neogrid_sound_enabled', 'true');
    localStorage.setItem('neogrid_sound_volume', '0.5');
    localStorage.setItem('neogrid_music_track', 'eternal');
    localStorage.setItem('neogrid_music_volume', '0.3');
    localStorage.setItem('neogrid_screen_brightness', '100');
    localStorage.setItem('neogrid_screen_contrast', '100');
    localStorage.setItem('neogrid_game_mode', 'pvbot');
    localStorage.setItem('neogrid_defaults_migrated_v31', 'true');
  }

  // Load Stats
  if (localStorage.getItem('neogrid_stats')) {
    try {
      stats = JSON.parse(localStorage.getItem('neogrid_stats'));
      // Ensure properties are defined
      if (stats.maxStreak === undefined) stats.maxStreak = stats.streak || 0;
    } catch (e) {
      console.error("Failed to parse neogrid stats", e);
    }
  }

  // Monthly Reset Check in IST
  const ist = getISTYearMonth();
  const currentMonthKey = `${ist.year}-${String(ist.month + 1).padStart(2, '0')}`;
  if (!stats.monthKey || stats.monthKey !== currentMonthKey) {
    stats = {
      wins: 0,
      losses: 0,
      draws: 0,
      streak: 0,
      maxStreak: 0,
      plays: 0,
      monthKey: currentMonthKey
    };
    localStorage.setItem('neogrid_stats', JSON.stringify(stats));
    localStorage.setItem('neogrid_games_played', '0');
  } else {
    // Ensure plays is aligned with wins, losses, and draws
    const calculatedPlays = (stats.wins || 0) + (stats.losses || 0) + (stats.draws || 0);
    const savedPlaysVal = localStorage.getItem('neogrid_games_played');
    if (savedPlaysVal !== null) {
      const parsedSavedPlays = parseInt(savedPlaysVal, 10);
      stats.plays = Math.max(parsedSavedPlays || 0, stats.plays || 0, calculatedPlays);
    } else {
      stats.plays = Math.max(stats.plays || 0, calculatedPlays);
    }
  }
  localStorage.setItem('neogrid_games_played', stats.plays);
  saveStats();

  // Load Player Profile
  const savedUsername = localStorage.getItem('neogrid_profile_username');
  const savedAvatarId = localStorage.getItem('neogrid_profile_avatar_id');
  const savedStatus = localStorage.getItem('neogrid_profile_status');

  if (savedUsername) {
    gameState.profileUsername = savedUsername;
    document.getElementById('player1-name-input').value = savedUsername;
  } else {
    gameState.profileUsername = 'Player';
    document.getElementById('player1-name-input').value = 'Player';
  }

  if (savedAvatarId) {
    gameState.profileAvatarId = parseInt(savedAvatarId);
  }

  if (savedStatus) {
    gameState.profileStatus = savedStatus;
  }

  updateProfileUI();

  // Load Player 2 Name
  const savedP2Name = localStorage.getItem('neogrid_p2_name');
  if (savedP2Name) {
    document.getElementById('player2-name-input').value = savedP2Name;
  }


  // Load Grid Size
  const savedGridSize = localStorage.getItem('neogrid_grid_size');
  if (savedGridSize) {
    gameState.gridSize = parseInt(savedGridSize);
  } else {
    gameState.gridSize = 6;
  }
  gameState.winCount = gameState.gridSize === 3 ? 3 : gameState.gridSize === 6 ? 4 : 5;
  
  const arenaGridPills = document.querySelectorAll('.arena-grid-pill');
  arenaGridPills.forEach(p => {
    if (parseInt(p.dataset.size) === gameState.gridSize) {
      p.classList.add('active');
    } else {
      p.classList.remove('active');
    }
  });
  
  const winDescEl = document.getElementById('win-desc');
  if (winDescEl) {
    winDescEl.textContent = `${gameState.winCount} to win`;
  }

  // Load Game Mode
  let savedGameMode = localStorage.getItem('neogrid_game_mode');
  const modeMigrated = localStorage.getItem('neogrid_mode_migrated_v26') === 'true';
  if (!modeMigrated) {
    savedGameMode = 'pvbot';
    localStorage.setItem('neogrid_game_mode', 'pvbot');
    localStorage.setItem('neogrid_mode_migrated_v26', 'true');
  }
  if (savedGameMode) {
    gameState.gameMode = savedGameMode;
    document.querySelectorAll('#mode-selector button').forEach(b => {
      const mode = b.dataset.mode || b.closest('button').dataset.mode;
      b.classList.toggle('active', mode === gameState.gameMode);
    });
    const botSecEl = document.getElementById('bot-difficulty-section');
    const namesSection = document.getElementById('player-names-section');
    const namesLabel = document.getElementById('player-names-label');
    const p2Input = document.getElementById('player2-name-input');
    if (gameState.gameMode === 'pvbot') {
      if (botSecEl) botSecEl.style.display = 'flex';
      if (namesSection) namesSection.style.display = 'flex';
      if (p2Input) p2Input.style.display = 'none';
      if (namesLabel) namesLabel.textContent = 'Your Name';
    } else {
      if (botSecEl) botSecEl.style.display = 'none';
      if (namesSection) namesSection.style.display = 'flex';
      if (p2Input) p2Input.style.display = 'none';
      if (namesLabel) namesLabel.textContent = 'Player Names';
    }
  }

  // Load Starting Symbol
  const savedStartingSymbol = localStorage.getItem('neogrid_starting_symbol');
  if (savedStartingSymbol) {
    gameState.startingSymbol = savedStartingSymbol;
    document.querySelectorAll('#symbol-selector button').forEach(b => {
      b.classList.toggle('active', b.dataset.symbol === gameState.startingSymbol);
    });
  }

  // Load Bot Difficulty
  const savedBotDifficulty = localStorage.getItem('neogrid_bot_difficulty');
  if (savedBotDifficulty) {
    gameState.botDifficulty = savedBotDifficulty;
    document.querySelectorAll('#bot-selector button').forEach(b => {
      b.classList.toggle('active', b.dataset.difficulty === gameState.botDifficulty);
    });
  }

  // Load Blitz Turn Timer
  const savedTimerLimit = localStorage.getItem('neogrid_timer_limit');
  if (savedTimerLimit) {
    gameState.timerLimit = savedTimerLimit;
    document.querySelectorAll('#blitz-selector button').forEach(b => {
      b.classList.toggle('active', b.dataset.timer === gameState.timerLimit);
    });
  }

  // Load Music Track
  let savedMusicTrack = localStorage.getItem('neogrid_music_track');
  const musicMigrated = localStorage.getItem('neogrid_music_migrated_v28') === 'true';
  if (!musicMigrated) {
    savedMusicTrack = 'eternal';
    localStorage.setItem('neogrid_music_track', 'eternal');
    localStorage.setItem('neogrid_music_migrated_v28', 'true');
  }
  if (savedMusicTrack) {
    gameState.musicTrack = savedMusicTrack;
  }

  // Load Music Volume
  const savedMusicVolume = localStorage.getItem('neogrid_music_volume');
  if (savedMusicVolume) {
    gameState.musicVolume = parseFloat(savedMusicVolume);
  }

  // Load Screen Brightness
  const savedBrightness = localStorage.getItem('neogrid_screen_brightness');
  if (savedBrightness !== null) {
    gameState.screenBrightness = parseInt(savedBrightness);
  } else {
    gameState.screenBrightness = 100;
  }
  document.documentElement.style.setProperty('--screen-brightness', gameState.screenBrightness / 100);

  // Load Screen Contrast
  const savedContrast = localStorage.getItem('neogrid_screen_contrast');
  if (savedContrast !== null) {
    gameState.screenContrast = parseInt(savedContrast);
  } else {
    gameState.screenContrast = 100;
  }
  document.documentElement.style.setProperty('--screen-contrast', gameState.screenContrast / 100);

  // Load Sound Enabled (FX Audio)
  const savedSoundEnabled = localStorage.getItem('neogrid_sound_enabled');
  if (savedSoundEnabled) {
    gameState.soundEnabled = savedSoundEnabled === 'true';
  }
  const savedSoundVolume = localStorage.getItem('neogrid_sound_volume');
  if (savedSoundVolume) {
    gameState.soundVolume = parseFloat(savedSoundVolume);
  }

  // Load Theme
  const savedTheme = localStorage.getItem('neogrid_theme');
  if (savedTheme) {
    gameState.theme = savedTheme;
    applyTheme(savedTheme);
  } else {
    applyTheme('cyberpunk');
  }
  
  syncSettingsUI();
  updateScoreboardLabels();

  // Load Firebase Options
  const savedDbUrl = localStorage.getItem('neogrid_firebase_db_url') || '';
  const savedApiKey = localStorage.getItem('neogrid_firebase_api_key') || '';
  const savedProjectId = localStorage.getItem('neogrid_firebase_project_id') || '';
  
  const dbInput = document.getElementById('firebase-db-url');
  const keyInput = document.getElementById('firebase-api-key');
  const projInput = document.getElementById('firebase-project-id');
  
  if (dbInput) dbInput.value = savedDbUrl;
  if (keyInput) keyInput.value = savedApiKey;
  if (projInput) projInput.value = savedProjectId;
  
  if (typeof window.initFirebase === 'function') {
    window.initFirebase();
  }
  
  // Try playing ambient music immediately on load (will succeed if WebView/browser policy allows)
  if (gameState.musicTrack !== 'off') {
    try {
      startAmbientMusic(gameState.musicTrack);
    } catch (e) {
      console.warn("Autoplay blocked on load, waiting for user interaction:", e);
    }
  }
}

function syncSettingsUI() {
  // Sync Theme selectors
  document.querySelectorAll('#theme-selector button, #popup-theme-selector button').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === gameState.theme);
  });
  
  // Sync Sound button
  const soundBtn = document.getElementById('sound-btn');
  if (soundBtn) {
    soundBtn.classList.toggle('active', gameState.soundEnabled);
    soundBtn.textContent = gameState.soundEnabled ? 'ON' : 'OFF';
  }
  if (popupSoundBtn) {
    popupSoundBtn.classList.toggle('active', gameState.soundEnabled);
    popupSoundBtn.textContent = gameState.soundEnabled ? 'ON' : 'OFF';
  }
  
  // Sync Music Tracks
  document.querySelectorAll('#music-selector button, #popup-music-selector button').forEach(b => {
    b.classList.toggle('active', b.dataset.track === gameState.musicTrack);
  });
  
  // Sync FX Sound Volume
  if (popupSoundVolume) {
    popupSoundVolume.value = Math.round(gameState.soundVolume * 100);
  }
  if (popupSoundVolumeValText) {
    popupSoundVolumeValText.textContent = `${Math.round(gameState.soundVolume * 100)}%`;
  }

  // Sync Volume
  const volumeSlider = document.getElementById('music-volume');
  if (volumeSlider) {
    volumeSlider.value = Math.round(gameState.musicVolume * 100);
  }
  if (popupMusicVolume) {
    popupMusicVolume.value = Math.round(gameState.musicVolume * 100);
  }
  const volumeValText = document.getElementById('volume-val-text');
  if (volumeValText) {
    volumeValText.textContent = `${Math.round(gameState.musicVolume * 100)}%`;
  }
  if (popupVolumeValText) {
    popupVolumeValText.textContent = `${Math.round(gameState.musicVolume * 100)}%`;
  }

  // Sync Brightness
  if (brightnessSliderEl) {
    brightnessSliderEl.value = gameState.screenBrightness;
  }
  if (brightnessValText) {
    brightnessValText.textContent = `${gameState.screenBrightness}%`;
  }

  // Sync Contrast
  if (contrastSliderEl) {
    contrastSliderEl.value = gameState.screenContrast;
  }
  if (contrastValText) {
    contrastValText.textContent = `${gameState.screenContrast}%`;
  }
}

function saveStats() {
  localStorage.setItem('neogrid_stats', JSON.stringify(stats));
  updateStatsUI();
  if (typeof window.updatePlayerDatabaseStats === 'function') {
    window.updatePlayerDatabaseStats();
  }
}

function getRankSymbol(rank) {
  if (rank <= 0 || rank > 100) return '';
  if (rank === 1) return '🏆';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  if (rank <= 10) return '🔥';
  if (rank <= 25) return '⚡';
  if (rank <= 50) return '🚀';
  return '⭐';
}

window.getPlayerRank = function(targetName = null) {
  if (!stats) return 100;
  
  const currentRoom = (typeof lobbyRooms !== 'undefined' && typeof currentRoomIndex !== 'undefined') ? lobbyRooms[currentRoomIndex] : null;
  const hasBotsOrOthers = (window.allOnlinePlayers && window.allOnlinePlayers.length > 0) || 
                          (currentRoom && currentRoom.players && currentRoom.players.length > 0);
  
  // Use cached rank at startup if bots and online players are not loaded yet
  if (!hasBotsOrOthers && !targetName) {
    const cached = localStorage.getItem('neogrid_cached_rank');
    if (cached !== null) {
      const cachedVal = parseInt(cached, 10) || 100;
      const nameEl = document.getElementById('lobby-profile-name');
      if (nameEl && gameState.profileUsername) {
        const hasWins = stats && stats.wins > 0;
        const symbol = hasWins ? getRankSymbol(cachedVal) : '';
        nameEl.innerHTML = `${gameState.profileUsername}${symbol ? ' ' + symbol : ''} <span style="font-size: 0.95rem; color: #ffc107; font-weight: normal; margin-left: 0.4rem;">${hasWins ? 'Rank #' + cachedVal : 'UNRANKED'}</span>`;
      }
      return cachedVal;
    }
  }
  
  // 1. Build a combined list of all participants (Me, other Real players online, and all Bots from global pool)
  const list = [];
  
  // Add current player
  list.push({
    name: gameState.profileUsername || 'Player',
    wins: stats.wins || 0,
    plays: stats.plays || 0,
    maxStreak: stats.maxStreak || stats.streak || 0,
    isMe: true
  });
  
  // Add other real players online globally (from allOnlinePlayers)
  const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : null;
  const onlinePlayers = window.allOnlinePlayers || [];
  onlinePlayers.forEach(p => {
    if (p.uid !== myUid) {
      list.push({
        name: p.name,
        wins: p.wins || 0,
        plays: p.plays || 0,
        maxStreak: p.maxStreak || p.streak || 0,
        isMe: false,
        ref: p
      });
    }
  });
  
  // Add all master pool bots
  if (typeof window.HARDCODED_BOTS_POOL !== 'undefined') {
    window.HARDCODED_BOTS_POOL.forEach(b => {
      list.push({
        name: b.name,
        wins: b.wins || 0,
        plays: b.plays || 0,
        maxStreak: b.maxStreak || b.streak || 0,
        isMe: false,
        ref: b
      });
    });
  }
  
  // 2. Sort list by wins descending, then winrate descending, then plays descending
  list.sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    const rateA = a.plays > 0 ? (a.wins / a.plays) : 0;
    const rateB = b.plays > 0 ? (b.wins / b.plays) : 0;
    if (rateB !== rateA) return rateB - rateA;
    return b.plays - a.plays;
  });
  
  // 3. Assign ranks to everyone in the list
  let playerRank = 100;
  list.forEach((entry, idx) => {
    const rankVal = idx + 1;
    if (entry.isMe) {
      playerRank = rankVal;
    }
    
    if (entry.ref) {
      entry.ref.rank = rankVal;
    }
    
    // Sync rank to all instances of the player for consistency
    if (window.allOnlinePlayers) {
      const match = window.allOnlinePlayers.find(p => p.uid === entry.ref?.uid || (p.name === entry.name && !p.uid));
      if (match) {
        match.rank = rankVal;
      }
    }
    
    if (currentRoom && currentRoom.realPlayers) {
      const match = currentRoom.realPlayers.find(p => p.uid === entry.ref?.uid || p.name === entry.name);
      if (match) {
        match.rank = rankVal;
      }
    }
    
    if (currentRoom && currentRoom.players) {
      const match = currentRoom.players.find(p => p.name === entry.name);
      if (match) {
        match.rank = rankVal;
      }
    }
  });
  
  // If requesting rank for a specific name, return that rank
  if (targetName) {
    const found = list.find(entry => entry.name === targetName);
    return found ? list.indexOf(found) + 1 : 100;
  }
  
  // Sync the lobby profile card rank UI
  const nameEl = document.getElementById('lobby-profile-name');
  if (nameEl && gameState.profileUsername) {
    const hasWins = stats && stats.wins > 0;
    const symbol = hasWins ? getRankSymbol(playerRank) : '';
    nameEl.innerHTML = `${gameState.profileUsername}${symbol ? ' ' + symbol : ''} <span style="font-size: 0.95rem; color: #ffc107; font-weight: normal; margin-left: 0.4rem;">${hasWins ? 'Rank #' + playerRank : 'UNRANKED'}</span>`;
  }
  
  if (hasBotsOrOthers) {
    localStorage.setItem('neogrid_cached_rank', playerRank);
  }
  
  return playerRank;
};

function updateStatsUI() {
  statsWinsEl.textContent = stats.wins;
  statsLossesEl.textContent = stats.losses;
  statsDrawsEl.textContent = stats.draws;
  statsStreakEl.textContent = stats.streak;

  // Sync with lobby profile card stats
  const lobbyWins = document.getElementById('lobby-stat-wins');
  const lobbyPlays = document.getElementById('lobby-stat-plays');
  const lobbyStreak = document.getElementById('lobby-stat-streak');
  if (lobbyWins) lobbyWins.textContent = stats.wins;
  if (lobbyPlays) lobbyPlays.textContent = stats.plays || 0;
  if (lobbyStreak) lobbyStreak.textContent = stats.maxStreak || 0;
  
  const nameEl = document.getElementById('lobby-profile-name');
  if (nameEl) {
    const rank = getPlayerRank();
    const hasWins = stats && stats.wins > 0;
    const symbol = hasWins ? getRankSymbol(rank) : '';
    nameEl.innerHTML = `${gameState.profileUsername}${symbol ? ' ' + symbol : ''} <span style="font-size: 0.95rem; color: #ffc107; font-weight: normal; margin-left: 0.4rem;">${hasWins ? 'Rank #' + rank : 'UNRANKED'}</span>`;
  }
}

function updateProfileUI() {
  const nameEl = document.getElementById('lobby-profile-name');
  const avatarEl = document.getElementById('lobby-profile-avatar');

  if (nameEl) {
    const rank = getPlayerRank();
    const hasWins = stats && stats.wins > 0;
    const symbol = hasWins ? getRankSymbol(rank) : '';
    nameEl.innerHTML = `${gameState.profileUsername}${symbol ? ' ' + symbol : ''} <span style="font-size: 0.95rem; color: #ffc107; font-weight: normal; margin-left: 0.4rem;">${hasWins ? 'Rank #' + rank : 'UNRANKED'}</span>`;
  }
  
  const avatar = HEROIC_AVATARS.find(a => a.id === gameState.profileAvatarId) || HEROIC_AVATARS[0];
  if (avatarEl && avatar) {
    avatarEl.innerHTML = avatar.svg + `<span id="profile-status-dot" style="position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; border-radius: 50%; background: ${gameState.profileStatus === 'online' ? '#00ff41' : '#94a3b8'}; border: 1.5px solid #05060f; box-shadow: 0 0 4px ${gameState.profileStatus === 'online' ? '#00ff41' : 'transparent'};"></span>`;
  }
  
  const p1Input = document.getElementById('player1-name-input');
  if (p1Input) {
    p1Input.value = gameState.profileUsername;
  }
  
  const popupInput = document.getElementById('profile-name-input');
  if (popupInput) {
    popupInput.value = gameState.profileUsername;
  }
  
  document.querySelectorAll('#status-toggle-selector button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.status === gameState.profileStatus);
  });
}
function applyTheme(themeName) {
  document.documentElement.className = '';
  document.body.className = '';
document.documentElement.className = '';
document.body.className = '';
document.documentElement.classList.add(`theme-${themeName}`);
document.body.classList.add(`theme-${themeName}`);
localStorage.setItem('neogrid_theme', themeName);
}

// // --- AUDIO SYNTHESIZERS DELEGATED TO audio.js ---


// --- CONFETTI ENGINE ---
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let confettiParticles = [];
let confettiAnimationId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let cachedCyanColor = null;
let cachedPinkColor = null;

function getCachedConfettiColors() {
  if (!cachedCyanColor || !cachedPinkColor) {
    const style = getComputedStyle(document.body);
    cachedCyanColor = style.getPropertyValue('--glow-cyan').trim() || '#00f2fe';
    cachedPinkColor = style.getPropertyValue('--glow-pink').trim() || '#ff007f';
  }
  return { cyan: cachedCyanColor, pink: cachedPinkColor };
}

class Confetti {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * -canvas.height - 20;
    this.size = Math.random() * 8 + 4;
    this.color = Math.random() > 0.5 ? 'cyan' : 'pink';
    this.speedX = Math.random() * 4 - 2;
    this.speedY = Math.random() * 3 + 2;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 4 - 2;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.rotation += this.rotationSpeed;
  }
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    const colors = getCachedConfettiColors();
    ctx.fillStyle = this.color === 'cyan' ? colors.cyan : colors.pink;
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    ctx.restore();
  }
}

function startConfetti() {
  confettiParticles = Array.from({ length: 150 }, () => new Confetti());
  if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let active = false;
  confettiParticles.forEach(p => {
    p.update();
    p.draw();
    if (p.y < canvas.height) active = true;
  });
  if (active) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// --- BLITZ TIMER TIMER ---
function startBlitzTimer() {
  clearInterval(gameState.timerInterval);
  if (gameState.timerLimit === 'off' || gameState.currentView !== 'arena') {
    timerContainerEl.style.display = 'none';
    return;
  }

  timerContainerEl.style.display = 'block';
  gameState.timeLeft = parseInt(gameState.timerLimit);
  updateTimerUI();

  gameState.timerInterval = setInterval(() => {
    if (!gameState.activeGame || gameState.botMoving || gameState.currentView !== 'arena') {
      clearInterval(gameState.timerInterval);
      return;
    }
    
    gameState.timeLeft -= 0.1;
    if (gameState.timeLeft <= 0) {
      gameState.timeLeft = 0;
      updateTimerUI();
      clearInterval(gameState.timerInterval);
      handleTimeout();
    } else {
      updateTimerUI();
    }
  }, 100);
}

function updateTimerUI() {
  const max = parseInt(gameState.timerLimit);
  const percentage = (gameState.timeLeft / max) * 100;
  timerBarEl.style.width = `${percentage}%`;

  if (percentage < 25) {
    timerBarEl.style.background = 'var(--glow-pink)';
    timerBarEl.style.boxShadow = '0 0 10px var(--glow-pink)';
  } else {
    timerBarEl.style.background = 'linear-gradient(90deg, var(--glow-cyan), var(--glow-pink))';
    timerBarEl.style.boxShadow = '0 0 8px var(--glow-cyan)';
  }
}

function handleTimeout() {
  playSound('buzzer');
  
  if (gameState.gameMode === 'pvbot') {
    const humanPlayer = gameState.startingSymbol || 'X';
    if (gameState.currentPlayer === humanPlayer) {
      gameState.activeGame = false;
      stats.losses++;
      stats.streak = 0;
      saveStats();
      const opponentName = window.isOnlineBotMatchActive ? (window.onlineBotName || 'SYSTEM') : 'SYSTEM';
      updateStatusMessage(`TIME OUT // ${opponentName.toUpperCase()} VICTORIOUS`);
      playSound('draw');

      overlayTitleEl.textContent = `TIME OUT`;
      overlayTitleEl.style.color = 'var(--glow-pink)';
      overlayTitleEl.style.textShadow = '0 0 10px rgba(255, 0, 127, 0.5)';
      overlaySubtitleEl.textContent = `${opponentName.toUpperCase()} VICTORIOUS`;
      gameOverOverlayEl.classList.add('active');
    }
  } else {
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    renderBoard();
    updateStatusMessage(`TIME OUT // ` + getTurnStatusString(gameState.currentPlayer));
    startBlitzTimer();
  }
}

// --- ANIMATED SVG WIN-LINE DRAWING ---
function drawWinLine(winningIndices) {
  winLineOverlayEl.innerHTML = '';
  if (!winningIndices || winningIndices.length === 0) return;

  const rectBoard = winLineOverlayEl.getBoundingClientRect();
  
  const points = winningIndices.map(idx => {
    const cell = boardEl.children[idx];
    const rectCell = cell.getBoundingClientRect();
    return {
      x: rectCell.left - rectBoard.left + rectCell.width / 2,
      y: rectCell.top - rectBoard.top + rectCell.height / 2
    };
  });

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const start = points[0];
  const end = points[points.length - 1];
  
  path.setAttribute('d', `M ${start.x} ${start.y} L ${end.x} ${end.y}`);
  path.setAttribute('class', 'win-line-path');
  
  const strokeColor = getComputedStyle(document.body).getPropertyValue('--glow-cyan');
  path.style.stroke = strokeColor;
  
  winLineOverlayEl.appendChild(path);
}

// --- EVENT LISTENERS ---

// Grid selector
const arenaGridPills = document.querySelectorAll('.arena-grid-pill');
arenaGridPills.forEach(pill => {
  pill.addEventListener('click', () => {
    const isOnlineMatch = window.isOnlineBotMatchActive || (gameState.gameMode === 'pvp');
    if (isOnlineMatch) return;
    const size = parseInt(pill.dataset.size) || 6;
    gameState.gridSize = size;
    localStorage.setItem('neogrid_grid_size', size);
    gameState.winCount = size === 3 ? 3 : size === 6 ? 4 : 5;
    
    arenaGridPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    
    const winDescEl = document.getElementById('win-desc');
    if (winDescEl) {
      winDescEl.textContent = `${gameState.winCount} to win`;
    }
    
    resetGame();
    if (typeof playSound === 'function') playSound('click-x');
  });
});

// Symbol selector
document.getElementById('symbol-selector').addEventListener('click', e => {
  if (e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#symbol-selector button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  gameState.startingSymbol = e.target.dataset.symbol;
  localStorage.setItem('neogrid_starting_symbol', gameState.startingSymbol);
  updateScoreboardLabels();
  resetScores();
});

// Mode selector
document.getElementById('mode-selector').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#mode-selector button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  gameState.gameMode = btn.dataset.mode;
  localStorage.setItem('neogrid_game_mode', gameState.gameMode);
  
  const botSecEl = document.getElementById('bot-difficulty-section');
  const p2Input = document.getElementById('player2-name-input');
  const matchtypeSection = document.getElementById('pvp-matchtype-section');
  const onlineLobbyPanel = document.getElementById('online-lobby-panel');

  if (gameState.gameMode === 'pvbot') {
    if (botSecEl) botSecEl.style.display = 'flex';
    if (p2Input) p2Input.style.display = 'none';
    if (matchtypeSection) matchtypeSection.style.display = 'none';
    if (onlineLobbyPanel) onlineLobbyPanel.style.display = 'none';

    window.promptInviterGridSize((parsedSize) => {
      const pills = document.querySelectorAll('.arena-grid-pill');
      pills.forEach(p => {
        if (parseInt(p.dataset.size) === parsedSize) {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });
      
      gameState.currentView = 'arena';
      if (lobbyViewEl) lobbyViewEl.style.display = 'none';
      if (arenaViewEl) arenaViewEl.style.display = 'block';
      
      if (gameState.musicTrack !== 'off') {
        startAmbientMusic(gameState.musicTrack);
      }
      
      resetGame();
      if (typeof playSound === 'function') playSound('reset');
    });
  } else {
    if (botSecEl) botSecEl.style.display = 'none';
    if (matchtypeSection) matchtypeSection.style.display = 'flex';
    
    const choicePopup = document.getElementById('pvp-choice-popup-overlay');
    if (choicePopup) {
      const savedP2Name = localStorage.getItem('neogrid_p2_name') || 'P2';
      const p2InputPopup = document.getElementById('player2-name-input-popup');
      if (p2InputPopup) p2InputPopup.value = savedP2Name;

      choicePopup.style.display = 'flex';
      choicePopup.style.pointerEvents = 'auto';
      choicePopup.classList.add('active');
      if (typeof playSound === 'function') playSound('click-x');
    }
  }
  updateScoreboardLabels();
  resetScores();
});

// Bot intelligence
document.getElementById('bot-selector').addEventListener('click', e => {
  if (e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#bot-selector button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  gameState.botDifficulty = e.target.dataset.difficulty;
  localStorage.setItem('neogrid_bot_difficulty', gameState.botDifficulty);
});

// Blitz selector
document.getElementById('blitz-selector').addEventListener('click', e => {
  if (e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#blitz-selector button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  gameState.timerLimit = e.target.dataset.timer;
  localStorage.setItem('neogrid_timer_limit', gameState.timerLimit);
});

function triggerInterstitial() {
  if (window.AndroidBridge && typeof window.AndroidBridge.showInterstitialAd === 'function') {
    window.AndroidBridge.showInterstitialAd();
  }
}

// Theme Selector
const themeSelectorEl = document.getElementById('theme-selector');
if (themeSelectorEl) {
  themeSelectorEl.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') return;
    gameState.theme = e.target.dataset.theme;
    applyTheme(gameState.theme);
    syncSettingsUI();
    triggerInterstitial();
  });
}

// Sound toggler
const soundBtn = document.getElementById('sound-btn');
if (soundBtn) {
  soundBtn.addEventListener('click', e => {
    gameState.soundEnabled = !gameState.soundEnabled;
    localStorage.setItem('neogrid_sound_enabled', gameState.soundEnabled);
    syncSettingsUI();
    playSound('click-x');
  });
}

// Music Track selector
const musicSelectorEl = document.getElementById('music-selector');
if (musicSelectorEl) {
  musicSelectorEl.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') return;
    gameState.musicTrack = e.target.dataset.track;
    localStorage.setItem('neogrid_music_track', gameState.musicTrack);
    startAmbientMusic(gameState.musicTrack);
    syncSettingsUI();
    triggerInterstitial();
  });
}

// Volume control mixer slider
const musicVolumeEl = document.getElementById('music-volume');
if (musicVolumeEl) {
  musicVolumeEl.addEventListener('input', e => {
    gameState.musicVolume = parseFloat(e.target.value) / 100;
    localStorage.setItem('neogrid_music_volume', gameState.musicVolume);
    
    if (musicMainGainNode) {
      musicMainGainNode.gain.setValueAtTime(gameState.musicVolume * 0.45, audioCtx.currentTime);
    }
    if (currentAudioElement) {
      currentAudioElement.volume = gameState.musicVolume * 0.45;
    }
    syncSettingsUI();
  });
}

// --- OPTIONS POPUP HANDLERS ---

// Open options popup
const openOptions = () => {
  console.log("NEO-GRID // openOptions called", {
    overlay: optionsPopupOverlayEl,
    window: optionsWindowEl
  });
  if (optionsPopupOverlayEl) {
    syncSettingsUI();
    
    // Reset window positioning styles to let the flex parent center it naturally
    if (optionsWindowEl) {
      optionsWindowEl.classList.remove('minimized');
      optionsWindowEl.classList.remove('maximized');
      optionsWindowEl.style.position = '';
      optionsWindowEl.style.top = '';
      optionsWindowEl.style.left = '';
      optionsWindowEl.style.transform = '';
    }

    // Direct inline styles to avoid CSS caching issues (Heavy Hire approach)
    optionsPopupOverlayEl.style.display = 'flex';
    optionsPopupOverlayEl.style.pointerEvents = 'auto';
    optionsPopupOverlayEl.style.background = 'rgba(5, 6, 15, 0.75)';
    optionsPopupOverlayEl.style.zIndex = '99999';
    optionsPopupOverlayEl.classList.add('active');
    
    console.log("NEO-GRID // optionsPopupOverlayEl style & classList:", optionsPopupOverlayEl.style.display, optionsPopupOverlayEl.classList);
    playSound('click-x');
  } else {
    console.error("NEO-GRID // optionsPopupOverlayEl is missing!");
  }
}

if (optionsTriggerBtn) {
  optionsTriggerBtn.addEventListener('click', () => {
    console.log("NEO-GRID // optionsTriggerBtn clicked");
    openOptions();
  });
} else {
  console.warn("NEO-GRID // optionsTriggerBtn is null");
}
if (arenaOptionsBtn) {
  arenaOptionsBtn.addEventListener('click', () => {
    console.log("NEO-GRID // arenaOptionsBtn clicked");
    openOptions();
  });
} else {
  console.warn("NEO-GRID // arenaOptionsBtn is null");
}

const closeOptions = () => {
  console.log("NEO-GRID // closeOptions called");
  if (optionsPopupOverlayEl) {
    optionsPopupOverlayEl.style.display = 'none';
    optionsPopupOverlayEl.style.pointerEvents = 'none';
    optionsPopupOverlayEl.classList.remove('active');
    playSound('click-o');
  }
};

// Close options popup
if (closeOptionsBtn) {
  closeOptionsBtn.addEventListener('click', () => {
    closeOptions();
  });
} else {
  console.warn("NEO-GRID // closeOptionsBtn is null");
}

// Save options button
if (saveOptionsBtn) {
  saveOptionsBtn.addEventListener('click', () => {
    console.log("NEO-GRID // saveOptionsBtn clicked");
    
    const dbInput = document.getElementById('firebase-db-url');
    const keyInput = document.getElementById('firebase-api-key');
    const projInput = document.getElementById('firebase-project-id');
    
    if (dbInput) localStorage.setItem('neogrid_firebase_db_url', dbInput.value.trim());
    if (keyInput) localStorage.setItem('neogrid_firebase_api_key', keyInput.value.trim());
    if (projInput) localStorage.setItem('neogrid_firebase_project_id', projInput.value.trim());
    
    if (typeof window.initFirebase === 'function') {
      window.initFirebase();
    }
    
    playSound('click-x');
    closeOptions();
  });
}

// Click outside options window to close (Heavy Hire approach)
if (optionsPopupOverlayEl) {
  optionsPopupOverlayEl.addEventListener('click', (e) => {
    if (e.target === optionsPopupOverlayEl) {
      console.log("NEO-GRID // optionsPopupOverlayEl clicked outside optionsWindow");
      closeOptions();
    }
  });
}

// Window Draggable Logic
function makeWindowDraggable(winEl, barEl) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  if (!winEl || !barEl) return;

  barEl.onmousedown = dragMouseDown;
  barEl.addEventListener('touchstart', dragMouseDown, { passive: true });

  function dragMouseDown(e) {
    // If window is maximized, dragging is disabled
    if (winEl.classList.contains('maximized')) return;

    // Don't drag if clicking buttons
    if (e.target.tagName === 'BUTTON' || e.target.closest('.window-controls')) return;
    
    // Support touch events
    const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
    const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY);
    pos3 = clientX;
    pos4 = clientY;
    
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    document.addEventListener('touchend', closeDragElement, { passive: true });
    document.addEventListener('touchmove', elementDrag, { passive: true });
  }

  function elementDrag(e) {
    // Support touch events
    const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
    const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY);
    pos1 = pos3 - clientX;
    pos2 = pos4 - clientY;
    pos3 = clientX;
    pos4 = clientY;

    // Remove any transform centering and switch to absolute for drag physics
    winEl.style.transform = 'none';
    winEl.style.position = 'absolute';
    
    // Calculate new position
    let newTop = winEl.offsetTop - pos2;
    let newLeft = winEl.offsetLeft - pos1;

    // Bounds checking (keep within viewport roughly)
    const padding = 20;
    const minTop = padding;
    const maxTop = window.innerHeight - 50;
    const minLeft = -winEl.offsetWidth + 100;
    const maxLeft = window.innerWidth - 100;

    if (newTop < minTop) newTop = minTop;
    if (newTop > maxTop) newTop = maxTop;
    if (newLeft < minLeft) newLeft = minLeft;
    if (newLeft > maxLeft) newLeft = maxLeft;

    winEl.style.top = newTop + "px";
    winEl.style.left = newLeft + "px";
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
    document.removeEventListener('touchend', closeDragElement);
    document.removeEventListener('touchmove', elementDrag);
  }
}

makeWindowDraggable(optionsWindowEl, optionsWindowTitlebarEl);

// Minimize options window
if (winMinBtn) {
  winMinBtn.addEventListener('click', () => {
    if (optionsWindowEl) {
      optionsWindowEl.classList.toggle('minimized');
      playSound('click-o');
    }
  });
}

// Maximize options window
if (winMaxBtn) {
  winMaxBtn.addEventListener('click', () => {
    if (optionsWindowEl) {
      optionsWindowEl.classList.toggle('maximized');
      // Reset position styles so it centers cleanly when maximized
      if (optionsWindowEl.classList.contains('maximized')) {
        optionsWindowEl.style.top = '';
        optionsWindowEl.style.left = '';
        optionsWindowEl.style.transform = '';
      } else {
        optionsWindowEl.style.top = '15%';
        optionsWindowEl.style.left = '50%';
        optionsWindowEl.style.transform = 'translate(-50%, 0)';
      }
      playSound('click-x');
    }
  });
}

// Theme Selector inside popup
if (popupThemeSelector) {
  popupThemeSelector.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') return;
    gameState.theme = e.target.dataset.theme;
    applyTheme(gameState.theme);
    syncSettingsUI();
    playSound('click-x');
    triggerInterstitial();
  });
}

// FX Sounds toggler inside popup
if (popupSoundBtn) {
  popupSoundBtn.addEventListener('click', () => {
    gameState.soundEnabled = !gameState.soundEnabled;
    localStorage.setItem('neogrid_sound_enabled', gameState.soundEnabled);
    syncSettingsUI();
    playSound('click-x');
  });
}

// FX Sounds volume slider inside popup
if (popupSoundVolume) {
  popupSoundVolume.addEventListener('input', e => {
    gameState.soundVolume = parseFloat(e.target.value) / 100;
    localStorage.setItem('neogrid_sound_volume', gameState.soundVolume);
    syncSettingsUI();
  });
}

// Music Track Selector inside popup
if (popupMusicSelector) {
  popupMusicSelector.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') return;
    gameState.musicTrack = e.target.dataset.track;
    localStorage.setItem('neogrid_music_track', gameState.musicTrack);
    startAmbientMusic(gameState.musicTrack);
    syncSettingsUI();
    playSound('click-x');
    triggerInterstitial();
  });
}

// Music Volume inside popup
if (popupMusicVolume) {
  popupMusicVolume.addEventListener('input', e => {
    gameState.musicVolume = parseFloat(e.target.value) / 100;
    localStorage.setItem('neogrid_music_volume', gameState.musicVolume);
    
    if (musicMainGainNode) {
      musicMainGainNode.gain.setValueAtTime(gameState.musicVolume * 0.45, audioCtx.currentTime);
    }
    if (currentAudioElement) {
      currentAudioElement.volume = gameState.musicVolume * 0.45;
    }
    syncSettingsUI();
  });
}

// Screen Brightness Control
if (brightnessSliderEl) {
  brightnessSliderEl.addEventListener('input', e => {
    gameState.screenBrightness = parseInt(e.target.value);
    localStorage.setItem('neogrid_screen_brightness', gameState.screenBrightness);
    document.documentElement.style.setProperty('--screen-brightness', gameState.screenBrightness / 100);
    syncSettingsUI();
  });
}

// Screen Contrast Control
if (contrastSliderEl) {
  contrastSliderEl.addEventListener('input', e => {
    gameState.screenContrast = parseInt(e.target.value);
    localStorage.setItem('neogrid_screen_contrast', gameState.screenContrast);
    document.documentElement.style.setProperty('--screen-contrast', gameState.screenContrast / 100);
    syncSettingsUI();
  });
}


// EXIT GAME transition
const lobbyExitBtn = document.getElementById('lobby-exit-btn');
if (lobbyExitBtn) {
  lobbyExitBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('click-o');
    if (typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.exitApp === 'function') {
      AndroidBridge.exitApp();
    } else if (navigator && navigator.app && typeof navigator.app.exitApp === 'function') {
      navigator.app.exitApp();
    } else {
      window.close();
      setTimeout(() => {
        // If window.close() is blocked by browser tab security rules, show a styled exit screen
        document.body.innerHTML = `
          <div style="background: #05060f; color: #ff007f; font-family: var(--font-title, sans-serif); height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 1rem; margin: 0; padding: 0 1.5rem; box-sizing: border-box; overflow: hidden; width: 100vw; position: fixed; top: 0; left: 0; z-index: 999999;">
            <h1 style="font-size: 1.8rem; letter-spacing: 3px; text-transform: uppercase; text-shadow: 0 0 15px rgba(255,0,127,0.55); margin: 0; animation: blink 1.5s infinite;">EXIT PROTOCOL SUCCESSFUL</h1>
            <p style="color: #94a3b8; font-size: 0.95rem; max-width: 450px; line-height: 1.6; margin: 1rem 0 0 0;">
              The arena connection has been securely collapsed. You may now close this browser tab or window.
            </p>
          </div>
        `;
      }, 250);
    }
  });
}

// BACK TO LOBBY transitions
document.getElementById('back-to-lobby-btn').addEventListener('click', () => {
  clearInterval(gameState.timerInterval);
  gameState.currentView = 'lobby';
  arenaViewEl.style.display = 'none';
  lobbyViewEl.style.display = 'block';
  playSound('reset');
  
  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive && typeof window.leaveRealtimeMatch === 'function') {
    window.leaveRealtimeMatch();
  }

  if (window.isOnlineBotMatchActive) {
    window.isOnlineBotMatchActive = false;
    window.onlineBotName = '';
    if (gameState.originalMode) {
      gameState.gameMode = gameState.originalMode;
    }
  }
});

document.getElementById('restart-btn').addEventListener('click', () => {
  playSound('reset');
  resetGame();
});

document.getElementById('overlay-restart-btn').addEventListener('click', () => {
  playSound('reset');
  resetGame();
});

document.getElementById('undo-btn').addEventListener('click', () => {
  if (gameState.undosRemaining <= 0) {
    if (confirm("NO UNDOS REMAINING! WATCH A QUICK VIDEO TO EARN 1 EXTRA UNDO?")) {
      if (window.AndroidBridge && typeof window.AndroidBridge.showRewardedAd === 'function') {
        window.AndroidBridge.showRewardedAd();
      } else {
        alert("REWARDED ADS SERVICE NOT AVAILABLE ON DESKTOP WEBSITES.");
      }
    }
    return;
  }
  undo();
});

window.grantExtraUndos = function(amount) {
  gameState.undosRemaining += amount;
  alert(`REWARD ACCORDED // +${amount} UNDOS UNLOCKED`);
};

document.getElementById('clear-score-btn').addEventListener('click', () => {
  resetScores();
  stats.wins = 0;
  stats.losses = 0;
  stats.draws = 0;
  stats.streak = 0;
  stats.maxStreak = 0;
  stats.plays = 0;
  localStorage.setItem('neogrid_games_played', 0);
  saveStats();
});

// --- GAME LOGIC ---

function setupBoardUI() {
  boardEl.innerHTML = '';
  boardEl.className = `board grid-${gameState.gridSize}x${gameState.gridSize}`;
  boardEl.style.gridTemplateColumns = `repeat(${gameState.gridSize}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${gameState.gridSize}, 1fr)`;

  const boardContainer = document.querySelector('.board-container');
  if (boardContainer) {
    boardContainer.className = `board-container size-${gameState.gridSize}x${gameState.gridSize}`;
  }

  for (let i = 0; i < gameState.gridSize * gameState.gridSize; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.addEventListener('click', handleCellClick);
    
    const cellInner = document.createElement('div');
    cellInner.classList.add('cell-inner');
    cell.appendChild(cellInner);
    
    boardEl.appendChild(cell);
  }
}

function getTurnStatusString(currentPlayer) {
  if (window.isOnlineBotMatchActive) {
    const humanSymbol = gameState.startingSymbol || 'X';
    if (currentPlayer === humanSymbol) {
      return "YOUR TURN";
    } else {
      const botName = window.onlineBotName || 'SYSTEM';
      return `${botName.toUpperCase()}'S TURN`;
    }
  }
  if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && !window.isOnlineBotMatchActive) {
    if (currentPlayer === window.mySymbol) {
      return "YOUR TURN";
    } else {
      const oppName = (window.mySymbol === 'X') ? (window.realtimePlayer2Name || 'OPPONENT') : (window.realtimePlayer1Name || 'OPPONENT');
      return `${oppName.toUpperCase()}'S TURN`;
    }
  }
  const turnName = getCurrentPlayerName(currentPlayer).toUpperCase();
  return `${turnName}'S TURN`;
}

function getCurrentPlayerName(symbol) {
  const p1Input = document.getElementById('player1-name-input');
  const p2Input = document.getElementById('player2-name-input');
  const p1Val = (p1Input && p1Input.value.trim()) ? p1Input.value.trim() : 'P1';
  const p2Val = (p2Input && p2Input.value.trim()) ? p2Input.value.trim() : 'P2';

  if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && !window.isOnlineBotMatchActive) {
    return symbol === 'X' ? (window.realtimePlayer1Name || 'P1') : (window.realtimePlayer2Name || 'P2');
  }

  if (window.isOnlineBotMatchActive) {
    const humanSymbol = gameState.startingSymbol || 'X';
    return symbol === humanSymbol ? p1Val : (window.onlineBotName || 'SYSTEM');
  }

  if (gameState.gameMode === 'pvbot') {
    const humanSymbol = gameState.startingSymbol || 'X';
    return symbol === humanSymbol ? p1Val : 'SYSTEM';
  } else {
    return symbol === gameState.startingSymbol ? p1Val : p2Val;
  }
}

function updateScoreboardLabels() {
  const p1Input = document.getElementById('player1-name-input');
  const p2Input = document.getElementById('player2-name-input');
  const p1Val = (p1Input && p1Input.value.trim()) ? p1Input.value.trim() : 'P1';
  const p2Val = (p2Input && p2Input.value.trim()) ? p2Input.value.trim() : 'P2';

  const symbolXEl = document.getElementById('symbol-x');
  const symbolOEl = document.getElementById('symbol-o');

  if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && !window.isOnlineBotMatchActive) {
    const isMySymbolX = (window.mySymbol === 'X');
    const p1Label = isMySymbolX ? 'YOU' : (window.realtimePlayer1Name || 'OPPONENT');
    const p2Label = isMySymbolX ? (window.realtimePlayer2Name || 'OPPONENT') : 'YOU';
    
    labelXEl.textContent = p1Label;
    if (symbolXEl) symbolXEl.textContent = '(X)';
    labelOEl.textContent = p2Label;
    if (symbolOEl) symbolOEl.textContent = '(O)';
    
    const p1SymbolLabel = document.getElementById('p1-symbol-label');
    if (p1SymbolLabel) {
      p1SymbolLabel.textContent = `${p1Label} Symbol`;
    }
    return;
  }

  const p1SymbolLabel = document.getElementById('p1-symbol-label');
  if (p1SymbolLabel) {
    p1SymbolLabel.textContent = `${p1Val} Symbol`;
  }

  if (window.isOnlineBotMatchActive) {
    const botName = window.onlineBotName || 'SYSTEM';
    if (gameState.startingSymbol === 'O') {
      labelXEl.textContent = botName;
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = 'YOU';
      if (symbolOEl) symbolOEl.textContent = '(O)';
    } else {
      labelXEl.textContent = 'YOU';
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = botName;
      if (symbolOEl) symbolOEl.textContent = '(O)';
    }
    if (p1SymbolLabel) {
      p1SymbolLabel.textContent = `YOU Symbol`;
    }
    return;
  }

  if (gameState.gameMode === 'pvbot') {
    if (gameState.startingSymbol === 'O') {
      labelXEl.textContent = 'SYSTEM';
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = p1Val;
      if (symbolOEl) symbolOEl.textContent = '(O)';
    } else {
      labelXEl.textContent = p1Val;
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = 'SYSTEM';
      if (symbolOEl) symbolOEl.textContent = '(O)';
    }
  } else {
    if (gameState.startingSymbol === 'X') {
      labelXEl.textContent = p1Val;
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = p2Val;
      if (symbolOEl) symbolOEl.textContent = '(O)';
    } else {
      labelXEl.textContent = p2Val;
      if (symbolXEl) symbolXEl.textContent = '(X)';
      labelOEl.textContent = p1Val;
      if (symbolOEl) symbolOEl.textContent = '(O)';
    }
  }
}

function handleOpponentDisconnect() {
  if (gameState.currentView !== 'arena') {
    return;
  }
  clearInterval(gameState.timerInterval);
  gameState.activeGame = false;
  gameState.botMoving = false;
  
  if (typeof playSound === 'function') playSound('reset');
  showToastNotification(`OPPONENT WENT OFFLINE // ${window.onlineBotName || 'OPPONENT'} HAS LEFT THE MATCH`);
  
  const overlay = document.createElement('div');
  overlay.id = 'opponent-disconnect-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.background = 'rgba(5, 6, 15, 0.95)';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '999999';
  overlay.style.color = '#fff';
  overlay.style.fontFamily = 'var(--font-title, sans-serif)';
  
  overlay.innerHTML = `
    <div style="text-align: center; padding: 2.5rem; border: 1px solid var(--border-color, #ff0055); background: rgba(13, 17, 38, 0.98); border-radius: 16px; box-shadow: 0 0 35px rgba(255, 0, 85, 0.5); max-width: 420px; width: 90%; box-sizing: border-box;">
      <h2 style="color: var(--glow-pink, #ff0055); margin-top: 0; font-size: 1.5rem; letter-spacing: 2px; text-shadow: 0 0 10px rgba(255,0,85,0.4); text-transform: uppercase;">OPPONENT OFFLINE</h2>
      <p style="color: #94a3b8; font-size: 0.95rem; margin: 1.5rem 0; line-height: 1.6;">
        The link to <strong>${window.onlineBotName || 'Opponent'}</strong> has collapsed. They have exited the arena or gone offline.
      </p>
      <button id="disconnect-exit-btn" class="action-btn" style="background: linear-gradient(135deg, #00f2fe 0%, #ff0055 100%) !important; color: #fff !important; font-weight: bold !important; border: none !important; padding: 0.8rem 2.2rem; border-radius: 8px; cursor: pointer; text-transform: uppercase; letter-spacing: 1.5px; box-shadow: 0 0 15px rgba(0,242,254,0.4); font-family: var(--font-title); font-size: 0.85rem; transition: all 0.2s;">
        Return to Lobby
      </button>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  const exitBtn = overlay.querySelector('#disconnect-exit-btn');
  if (exitBtn) {
    exitBtn.addEventListener('click', () => {
      overlay.remove();
      window.isOnlineBotMatchActive = false;
      window.onlineBotName = '';
      
      gameState.currentView = 'lobby';
      arenaViewEl.style.display = 'none';
      lobbyViewEl.style.display = 'block';
      if (typeof playSound === 'function') playSound('reset');
    });
  }
}

function renderBoard() {
  if (scoreXEl) scoreXEl.textContent = gameState.scores.X;
  if (scoreOEl) scoreOEl.textContent = gameState.scores.O;
  
  const cardX = document.getElementById('score-card-x');
  const cardO = document.getElementById('score-card-o');
  if (cardX) cardX.classList.toggle('active-turn', gameState.currentPlayer === 'X');
  if (cardO) cardO.classList.toggle('active-turn', gameState.currentPlayer === 'O');

  if (boardEl) {
    boardEl.classList.remove('turn-x', 'turn-o');
    boardEl.classList.add(`turn-${gameState.currentPlayer.toLowerCase()}`);
    
    for (let i = 0; i < gameState.board.length; i++) {
      const cell = boardEl.children[i];
      if (cell) {
        cell.className = 'cell';
        const mark = gameState.board[i];
        if (mark) {
          cell.classList.add(mark.toLowerCase(), 'taken');
        }
      }
    }
  }

  const botPlayer = gameState.startingSymbol === 'X' ? 'O' : 'X';
  if (!gameState.activeGame) {
    // End of match handled separately
  } else if (gameState.gameMode === 'pvbot' && gameState.currentPlayer === botPlayer) {
    const botNameText = window.isOnlineBotMatchActive ? (window.onlineBotName || 'SYSTEM') : 'SYSTEM';
    updateStatusMessage(`${botNameText.toUpperCase()}'S TURN`);
  } else {
    updateStatusMessage(getTurnStatusString(gameState.currentPlayer));
  }
}

function resetGame() {
  clearInterval(gameState.timerInterval);
  gameState.board = Array(gameState.gridSize * gameState.gridSize).fill(null);
  gameState.currentPlayer = 'X';
  gameState.activeGame = true;
  gameState.botMoving = false;
  gameState.history = [];
  gameState.undosRemaining = 0;
  
  if (typeof window.setGameplayInputState === 'function') {
    window.setGameplayInputState(true);
  }
  
  updateScoreboardLabels();
  winLineOverlayEl.innerHTML = '';
  gameOverOverlayEl.classList.remove('active');
  setupBoardUI();
  renderBoard();
  
  updateStatusMessage(getTurnStatusString(gameState.currentPlayer));
  startBlitzTimer();

  // Hide undo and reset button for online pvp and bot matches
  const undoBtn = document.getElementById('undo-btn');
  const restartBtn = document.getElementById('restart-btn');
  const isOnlineMatch = window.isOnlineBotMatchActive || (gameState.gameMode === 'pvp');
  if (undoBtn) undoBtn.style.display = isOnlineMatch ? 'none' : '';
  if (restartBtn) restartBtn.style.display = isOnlineMatch ? 'none' : '';

  // Disable grid selector pills for online matches
  const pills = document.querySelectorAll('.arena-grid-pill');
  pills.forEach(p => {
    if (isOnlineMatch) {
      p.disabled = true;
      p.style.opacity = '0.4';
      p.style.pointerEvents = 'none';
    } else {
      p.disabled = false;
      p.style.opacity = '1';
      p.style.pointerEvents = 'auto';
    }
  });

  if (arenaViewEl) {
    if (isOnlineMatch) {
      arenaViewEl.classList.add('online-match');
    } else {
      arenaViewEl.classList.remove('online-match');
    }
  }

  // Clean up any stale disconnect overlays
  const oldDisconnectOverlay = document.getElementById('opponent-disconnect-overlay');
  if (oldDisconnectOverlay) oldDisconnectOverlay.remove();

  // Trigger bot's move if bot is X and starts first
  const botPlayer = gameState.startingSymbol === 'X' ? 'O' : 'X';
  if (gameState.gameMode === 'pvbot' && gameState.currentPlayer === botPlayer) {
    gameState.botMoving = true;
    const botNameText = window.isOnlineBotMatchActive ? (window.onlineBotName || 'SYSTEM') : 'SYSTEM';
    updateStatusMessage(`${botNameText.toUpperCase()}'S TURN`);
    setTimeout(() => {
      if (!gameState.activeGame) {
        gameState.botMoving = false;
        return;
      }
      const botIndex = getBotMove();
      makeMove(botIndex, botPlayer);
      gameState.botMoving = false;
    }, 500);
  }
}

function resetScores() {
  gameState.scores.X = 0;
  gameState.scores.O = 0;
  scoreXEl.textContent = '0';
  scoreOEl.textContent = '0';
}

function updateStatusMessage(msg) {
  statusEl.textContent = msg;
}

// Make a turn
function makeMove(index, player) {
  // Push state snapshot before modifying the board
  gameState.history.push(JSON.parse(JSON.stringify({
    board: gameState.board,
    currentPlayer: gameState.currentPlayer,
    activeGame: gameState.activeGame,
    scores: gameState.scores,
    stats: stats
  })));
  
  gameState.undosRemaining = 3; // Reset undo limit on a new move

  clearInterval(gameState.timerInterval);
  gameState.board[index] = player;
  
  renderBoard();
  playSound(`click-${player.toLowerCase()}`);

  const winInfo = checkWin(gameState.board, player);
  if (winInfo) {
    gameState.activeGame = false;
    winInfo.line.forEach(idx => boardEl.children[idx].classList.add('winning-cell'));
    
    // Draw animated win line
    drawWinLine(winInfo.line);

    gameState.scores[player]++;
    scoreXEl.textContent = gameState.scores.X;
    scoreOEl.textContent = gameState.scores.O;
    
    // Update persistent statistics (Online PvP and Online Bot matches only)
    const isOnline = window.isOnlineBotMatchActive || (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive);
    if (isOnline) {
      if (window.isOnlineBotMatchActive) {
        const humanPlayer = gameState.startingSymbol || 'X';
        if (player === humanPlayer) {
          stats.wins++;
          stats.streak++;
        } else {
          stats.losses++;
          stats.streak = 0;
        }
      } else {
        const isP1Winner = (player === gameState.startingSymbol);
        if (isP1Winner) {
          stats.wins++;
          stats.streak++;
        } else {
          stats.losses++;
          stats.streak = 0;
        }
      }
      stats.maxStreak = Math.max(stats.maxStreak || 0, stats.streak);
      saveStats();
      incrementGamesPlayed();
    }

    const humanPlayer = gameState.startingSymbol || 'X';
    const isHumanWinner = (player === humanPlayer);

    if (gameState.gameMode === 'pvbot') {
      const opponentName = window.isOnlineBotMatchActive ? (window.onlineBotName || 'SYSTEM') : 'SYSTEM';
      if (isHumanWinner) {
        updateStatusMessage(`VICTORY // YOU WIN`);
        playSound('win');
        startConfetti();

        overlayTitleEl.textContent = `YOU WIN`;
        overlayTitleEl.style.color = 'var(--glow-cyan)';
        overlayTitleEl.style.textShadow = 'var(--text-glow)';
        overlaySubtitleEl.textContent = `${opponentName.toUpperCase()} HAS BEEN DEFEATED`;
      } else {
        updateStatusMessage(`DEFEAT // YOU LOSE`);
        playSound('draw'); // Lower tone for loss

        overlayTitleEl.textContent = `YOU LOSE`;
        overlayTitleEl.style.color = 'var(--glow-pink)';
        overlayTitleEl.style.textShadow = '0 0 10px rgba(255, 0, 127, 0.5)';
        overlaySubtitleEl.textContent = `${opponentName.toUpperCase()} CLEARED THE ARENA`;
      }
    } else {
      let winnerName = '';
      let titleText = '';
      let subtitleText = '';
      let showConfettiEffect = true;
      let winningSound = 'win';
      
      if (window.isOnlineBotMatchActive) {
        const humanSymbol = gameState.startingSymbol || 'X';
        const isMeWinner = (player === humanSymbol);
        if (isMeWinner) {
          winnerName = 'YOU';
          titleText = 'YOU WIN';
          subtitleText = 'YOU CLEARED THE ARENA';
          showConfettiEffect = true;
          winningSound = 'win';
        } else {
          winnerName = window.onlineBotName || 'OPPONENT';
          titleText = 'YOU LOSE';
          subtitleText = `${winnerName.toUpperCase()} CLEARED THE ARENA`;
          showConfettiEffect = false;
          winningSound = 'draw';
        }
      } else if (gameState.gameMode === 'pvp') {
        const isMeWinner = (player === window.mySymbol);
        if (isMeWinner) {
          winnerName = 'YOU';
          titleText = 'YOU WIN';
          subtitleText = 'YOU CLEARED THE ARENA';
          showConfettiEffect = true;
          winningSound = 'win';
        } else {
          winnerName = window.onlineBotName || 'OPPONENT';
          titleText = `${winnerName.toUpperCase()} WINS`;
          subtitleText = `${winnerName.toUpperCase()} CLEARED THE ARENA`;
          showConfettiEffect = false;
          winningSound = 'draw'; // play defeat/draw sound for the loser
        }
      } else {
        const p1Input = document.getElementById('player1-name-input');
        const p2Input = document.getElementById('player2-name-input');
        const p1Val = (p1Input && p1Input.value.trim()) ? p1Input.value.trim() : 'P1';
        const p2Val = (p2Input && p2Input.value.trim()) ? p2Input.value.trim() : 'P2';
        
        const isP1Winner = (player === gameState.startingSymbol);
        winnerName = isP1Winner ? p1Val : p2Val;
        titleText = `${winnerName.toUpperCase()} WINS`;
        subtitleText = `${winnerName.toUpperCase()} CLEARED THE ARENA`;
      }
      
      updateStatusMessage(`ARENA CLEARED // ${winnerName.toUpperCase()} WINS`);
      playSound(winningSound);
      if (showConfettiEffect) {
        startConfetti();
      }

      overlayTitleEl.textContent = titleText;
      overlayTitleEl.style.color = player === 'X' ? 'var(--glow-cyan)' : 'var(--glow-pink)';
      overlayTitleEl.style.textShadow = player === 'X' ? 'var(--text-glow)' : '0 0 10px rgba(255, 0, 127, 0.5)';
      overlaySubtitleEl.textContent = subtitleText;
    }
    
    // Toggle replay/room exit buttons visibility dynamically based on match type
    const replayBtn = document.getElementById('overlay-replay-challenge-btn');
    const backRoomBtn = document.getElementById('overlay-back-to-room-btn');
    const restartBtn = document.getElementById('overlay-restart-btn');

    if (isOnline) {
      if (replayBtn) replayBtn.style.display = 'flex';
      if (backRoomBtn) backRoomBtn.style.display = 'flex';
      if (restartBtn) restartBtn.style.display = 'none';
    } else {
      if (replayBtn) replayBtn.style.display = 'none';
      if (backRoomBtn) backRoomBtn.style.display = 'none';
      if (restartBtn) restartBtn.style.display = 'flex';
    }
    
    if (typeof window.setGameplayInputState === 'function') {
      window.setGameplayInputState(false);
    }
    gameOverOverlayEl.classList.add('active');
    return true;
  }

  if (gameState.board.every(cell => cell !== null)) {
    gameState.activeGame = false;
    const isOnline = window.isOnlineBotMatchActive || (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive);
    if (isOnline) {
      stats.draws++;
      stats.streak = 0;
      saveStats();
      incrementGamesPlayed();
    }
    updateStatusMessage(`ARENA BLOCKED // DRAW DETECTED`);
    playSound('draw');
    
    // Trigger Overlay
    overlayTitleEl.textContent = `DRAW DETECTED`;
    overlayTitleEl.style.color = 'var(--text-primary)';
    overlayTitleEl.style.textShadow = 'none';
    overlaySubtitleEl.textContent = `ARENA BLOCKED // SYSTEM STANDBY`;

    const replayBtn = document.getElementById('overlay-replay-challenge-btn');
    const backRoomBtn = document.getElementById('overlay-back-to-room-btn');
    const restartBtn = document.getElementById('overlay-restart-btn');

    if (isOnline) {
      if (replayBtn) replayBtn.style.display = 'flex';
      if (backRoomBtn) backRoomBtn.style.display = 'flex';
      if (restartBtn) restartBtn.style.display = 'none';
    } else {
      if (replayBtn) replayBtn.style.display = 'none';
      if (backRoomBtn) backRoomBtn.style.display = 'none';
      if (restartBtn) restartBtn.style.display = 'flex';
    }

    if (typeof window.setGameplayInputState === 'function') {
      window.setGameplayInputState(false);
    }
    gameOverOverlayEl.classList.add('active');
    
    return true;
  }

  // Switch player
  gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
  renderBoard();
  startBlitzTimer();
  return false;
}

function handleCellClick(e) {
  if (!gameState.activeGame || gameState.botMoving || gameState.currentView !== 'arena') return;
  
  // Prevent player from moving on bot's turn in Bot mode
  const botPlayer = gameState.startingSymbol === 'X' ? 'O' : 'X';
  if (gameState.gameMode === 'pvbot' && gameState.currentPlayer === botPlayer) return;

  console.log("[PVP Click Debug] Cell clicked:", e.target.dataset.index, "| Current turn:", gameState.currentPlayer, "| My Symbol:", window.mySymbol, "| Game Mode:", gameState.gameMode);

  // Prevent player from moving on opponent's turn in Realtime PvP
  if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && !window.isOnlineBotMatchActive) {
    if (gameState.currentPlayer !== window.mySymbol) {
      console.warn("[PVP Click Debug] Wait for opponent's turn. current:", gameState.currentPlayer, "mySymbol:", window.mySymbol);
      showToastNotification("WAIT FOR OPPONENT'S TURN");
      return;
    }
  }

  const index = parseInt(e.target.dataset.index);
  if (gameState.board[index] !== null) return;

  const gameOver = makeMove(index, gameState.currentPlayer);

  if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && !window.isOnlineBotMatchActive) {
    if (typeof window.sendRealtimeTurn === 'function') {
      console.log("[PVP Click Debug] Dispatching turn to Firebase. Index:", index, "Symbol:", window.mySymbol);
      window.sendRealtimeTurn(index, window.mySymbol);
    } else {
      console.error("[PVP Click Debug] window.sendRealtimeTurn is not a function!");
    }
    return;
  }

  if (!gameOver && gameState.gameMode === 'pvbot' && gameState.currentPlayer === botPlayer) {
    gameState.botMoving = true;
    setTimeout(() => {
      if (!gameState.activeGame) {
        gameState.botMoving = false;
        return;
      }
      const botIndex = getBotMove();
      makeMove(botIndex, botPlayer);
      gameState.botMoving = false;
    }, 500);
  }
}

// --- WIN PATTERN CHECKER ---
function checkWin(board, player) {
  const size = gameState.gridSize;
  const needed = gameState.winCount;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const directions = [
        [0, 1],   // right
        [1, 0],   // down
        [1, 1],   // diagonal down-right
        [1, -1]   // diagonal down-left
      ];

      for (const [dr, dc] of directions) {
        let line = [];
        let rIndex = r;
        let cIndex = c;

        for (let step = 0; step < needed; step++) {
          if (rIndex >= 0 && rIndex < size && cIndex >= 0 && cIndex < size) {
            const index = rIndex * size + cIndex;
            if (board[index] === player) {
              line.push(index);
            } else {
              break;
            }
          } else {
            break;
          }
          rIndex += dr;
          cIndex += dc;
        }

        if (line.length === needed) {
          return { player, line };
        }
      }
    }
  }
  return null;
}

// --- BOT AI BRAIN & COMPUTATIONS DELEGATED TO bot-ai.js ---


// --- UNDO CONTROLLER ---
function undo() {
  if (gameState.botMoving) return;
  if (!gameState.history || gameState.history.length === 0) return;
  
  if (gameState.undosRemaining <= 0) {
    updateStatusMessage(`UNDO LIMIT REACHED // MAX 3 REVERTS`);
    playSound('draw');
    return;
  }
  
  let previousState = null;
  
  if (gameState.gameMode === 'pvbot') {
    while (gameState.history.length > 0) {
      previousState = gameState.history.pop();
      if (previousState && previousState.currentPlayer === gameState.startingSymbol) {
        break;
      }
    }
  } else {
    previousState = gameState.history.pop();
  }
  
  if (previousState) {
    gameState.undosRemaining--;
    gameState.board = previousState.board;
    gameState.currentPlayer = previousState.currentPlayer;
    gameState.activeGame = previousState.activeGame;
    gameState.scores = previousState.scores;
    if (previousState.stats) {
      stats = previousState.stats;
      saveStats();
    }
    
    winLineOverlayEl.innerHTML = '';
    gameOverOverlayEl.classList.remove('active');
    renderBoard();
    startBlitzTimer();
    playSound('reset');
  }
}

// --- INITIALIZE APPLICATION ---
loadPersistedData();

document.getElementById('player1-name-input').addEventListener('input', e => {
  localStorage.setItem('neogrid_p1_name', e.target.value.trim());
  updateScoreboardLabels();
});
document.getElementById('player2-name-input').addEventListener('input', e => {
  localStorage.setItem('neogrid_p2_name', e.target.value.trim());
  updateScoreboardLabels();
});

// --- SYSTEM & COMMUNITY HANDLERS ---
const rateAppBtn = document.getElementById('rate-app-btn');
const updateNotifyBtn = document.getElementById('update-notify-btn');
const checkUpdatesBtn = document.getElementById('check-updates-btn');

// Load stored notification preferences
let notifyEnabled = localStorage.getItem('neogrid_notifications') !== 'off';
if (updateNotifyBtn) {
  updateNotifyBtn.classList.toggle('active', notifyEnabled);
  updateNotifyBtn.textContent = notifyEnabled ? 'ON' : 'OFF';
  
  updateNotifyBtn.addEventListener('click', () => {
    notifyEnabled = !notifyEnabled;
    localStorage.setItem('neogrid_notifications', notifyEnabled ? 'on' : 'off');
    updateNotifyBtn.classList.toggle('active', notifyEnabled);
    updateNotifyBtn.textContent = notifyEnabled ? 'ON' : 'OFF';
    
    // Play sound feedback
    if (typeof playSound === 'function') playSound('click');
    
    // Request permission if enabled
    if (notifyEnabled && "Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
    
    // Show temporary status inside the status bar
    const msg = notifyEnabled ? 'NOTIFICATIONS ENABLED' : 'NOTIFICATIONS DISABLED';
    showToastNotification(msg);
  });
}

if (rateAppBtn) {
  rateAppBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('click');
    localStorage.setItem('neogrid_has_rated', 'true');
    
    const packageName = "com.example.neo_gridxoarena";
    const playStoreUrl = `market://details?id=${packageName}`;
    const webPlayStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;
    
    if (window.location.protocol === 'file:' || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.location.href = playStoreUrl;
      setTimeout(() => {
        window.location.href = webPlayStoreUrl;
      }, 1500);
    } else {
      window.open(webPlayStoreUrl, '_blank');
    }
  });
}


if (checkUpdatesBtn) {
  checkUpdatesBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('click');
    
    showToastNotification("SYSTEM ONLINE // VERSION IS UP TO DATE (v1.0.3)");
  });
}

// Utility to show temporary neon status toast
function showToastNotification(message) {
  let toast = document.getElementById('system-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'system-toast';
    // Style toast with beautiful cyber styling
    toast.style.position = 'fixed';
    toast.style.bottom = '2rem';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    toast.style.background = 'rgba(13, 17, 38, 0.95)';
    toast.style.border = '1px solid var(--border-color)';
    toast.style.color = 'var(--glow-cyan)';
    toast.style.padding = '0.75rem 1.5rem';
    toast.style.borderRadius = '8px';
    toast.style.fontSize = '0.8rem';
    toast.style.fontFamily = 'var(--font-title)';
    toast.style.fontWeight = '600';
    toast.style.letterSpacing = '1px';
    toast.style.boxShadow = '0 0 15px rgba(0, 242, 254, 0.3)';
    toast.style.zIndex = '100000';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    document.body.appendChild(toast);
  }
  toast.textContent = message.toUpperCase();
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 50);
  
  // Clear any existing timeouts on the toast element
  if (toast.timeoutId) {
    clearTimeout(toast.timeoutId);
  }
  
  toast.timeoutId = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => {
      if (toast.style.opacity === '0') {
        toast.style.display = 'none';
      }
    }, 300);
  }, 2500);
}

// --- RATE APP INTERVAL PROMPT CONTROLLER ---
function incrementGamesPlayed() {
  stats.plays = (stats.plays || 0) + 1;
  const calculatedPlays = (stats.wins || 0) + (stats.losses || 0) + (stats.draws || 0);
  if (stats.plays < calculatedPlays) {
    stats.plays = calculatedPlays;
  }
  localStorage.setItem('neogrid_games_played', stats.plays);
  saveStats();
  
  const played = stats.plays;
  
  // Check if user already rated
  const hasRated = localStorage.getItem('neogrid_has_rated') === 'true';
  if (hasRated) return;
  
  // Prompt at 20, then every 50 games (70, 120, 170...)
  if (played === 20 || (played > 20 && (played - 20) % 50 === 0)) {
    setTimeout(() => {
      const reminderOverlay = document.getElementById('rate-reminder-overlay');
      if (reminderOverlay) {
        reminderOverlay.classList.add('active');
      }

      // Dispatch native local push notification if allowed
      if (notifyEnabled && "Notification" in window) {
        if (Notification.permission === "granted") {
          try {
            new Notification("Enjoying Neo-Grid?", {
              body: "Your tactical arena runs smooth! Please rate us on the Play Store to support the developers."
            });
          } catch (e) {
            console.warn("Failed to dispatch push notification:", e);
          }
        }
      }
    }, 1200);
  }
}

// --- RATE REMINDER POPUP HANDLERS ---
const rateReminderOverlay = document.getElementById('rate-reminder-overlay');
const rateRemindLaterBtn = document.getElementById('rate-remind-later-btn');
const rateRemindNowBtn = document.getElementById('rate-remind-now-btn');

if (rateRemindLaterBtn) {
  rateRemindLaterBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('reset');
    rateReminderOverlay.classList.remove('active');
  });
}

if (rateRemindNowBtn) {
  rateRemindNowBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('win');
    
    // Mute future prompts
    localStorage.setItem('neogrid_has_rated', 'true');
    rateReminderOverlay.classList.remove('active');
    
    const packageName = "com.example.neo_gridxoarena";
    const playStoreUrl = `market://details?id=${packageName}`;
    const webPlayStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;
    
    if (window.location.protocol === 'file:' || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.location.href = playStoreUrl;
      setTimeout(() => {
        window.location.href = webPlayStoreUrl;
      }, 1500);
    } else {
      window.open(webPlayStoreUrl, '_blank');
    }
  });
}

// Start ambient music on first user interaction to satisfy browser security policies
const startMusicOnFirstInteraction = () => {
  if (gameState.musicTrack !== 'off') {
    startAmbientMusic(gameState.musicTrack);
  }
  document.removeEventListener('click', startMusicOnFirstInteraction);
  document.removeEventListener('keydown', startMusicOnFirstInteraction);
  document.removeEventListener('touchstart', startMusicOnFirstInteraction);
};
document.addEventListener('click', startMusicOnFirstInteraction);
document.addEventListener('keydown', startMusicOnFirstInteraction);
document.addEventListener('touchstart', startMusicOnFirstInteraction);

// --- MOBILE PHYSICAL BACK BUTTON EXIT CONTROLLER ---
function handleExitRequest() {
  if (typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.exitApp === 'function') {
    AndroidBridge.exitApp();
  } else if (navigator.app && typeof navigator.app.exitApp === 'function') {
    navigator.app.exitApp();
  } else if (navigator.device && typeof navigator.device.exitApp === 'function') {
    navigator.device.exitApp();
  } else {
    window.close();
  }
}

// Cordova / Capacitor native back button event listener
document.addEventListener("backbutton", (e) => {
  e.preventDefault();
  handleExitRequest();
}, false);

// Web view popstate back button interceptor (prevents accidental swipe-backs/history back navigation)
window.history.pushState({ noBackExits: true }, '');
window.addEventListener('popstate', (e) => {
  window.history.pushState({ noBackExits: true }, '');
  handleExitRequest();
});

// --- PLAYER PROFILE CONTROLLER CODE ---
let tempSelectedAvatarId = gameState.profileAvatarId;
let tempSelectedStatus = gameState.profileStatus;

const profilePopupOverlayEl = document.getElementById('profile-popup-overlay');
const profileWindowEl = document.getElementById('profile-window');
const closeProfileBtn = document.getElementById('close-profile-btn');
const saveProfileBtn = document.getElementById('save-profile-btn');
const lobbyProfileCard = document.getElementById('lobby-profile-card');
const profileNameInput = document.getElementById('profile-name-input');
const statusToggleSelector = document.getElementById('status-toggle-selector');
const avatarGridMale = document.getElementById('avatar-grid-male');
const avatarGridFemale = document.getElementById('avatar-grid-female');

// Render Avatar Selection Grids
function renderAvatarSelectionGrids() {
  if (!avatarGridMale || !avatarGridFemale) return;
  avatarGridMale.innerHTML = '';
  avatarGridFemale.innerHTML = '';

  HEROIC_AVATARS.forEach(avatar => {
    const btn = document.createElement('button');
    btn.className = `avatar-option ${tempSelectedAvatarId === avatar.id ? 'selected' : ''}`;
    btn.dataset.id = avatar.id;
    btn.title = avatar.name;
    btn.innerHTML = avatar.svg;
    btn.addEventListener('click', () => {
      tempSelectedAvatarId = avatar.id;
      document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
      btn.classList.add('selected');
      if (typeof playSound === 'function') playSound('click-x');
    });

    if (avatar.gender === 'male') {
      avatarGridMale.appendChild(btn);
    } else {
      avatarGridFemale.appendChild(btn);
    }
  });
}

// Open Profile customizing popup
if (lobbyProfileCard) {
  lobbyProfileCard.addEventListener('click', () => {
    tempSelectedAvatarId = gameState.profileAvatarId;
    tempSelectedStatus = gameState.profileStatus;
    
    if (profileNameInput) {
      profileNameInput.value = gameState.profileUsername;
    }
    
    renderAvatarSelectionGrids();
    
    // Sync status button states
    document.querySelectorAll('#status-toggle-selector button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.status === tempSelectedStatus);
    });

    if (profilePopupOverlayEl) {
      profilePopupOverlayEl.style.display = 'flex';
      profilePopupOverlayEl.style.pointerEvents = 'auto';
      profilePopupOverlayEl.classList.add('active');
      if (typeof playSound === 'function') playSound('click-x');
    }
  });
}

// Close Profile customizer
const closeProfilePopup = () => {
  if (profilePopupOverlayEl) {
    profilePopupOverlayEl.style.display = 'none';
    profilePopupOverlayEl.style.pointerEvents = 'none';
    profilePopupOverlayEl.classList.remove('active');
    if (typeof playSound === 'function') playSound('click-o');
  }
};

if (closeProfileBtn) {
  closeProfileBtn.addEventListener('click', closeProfilePopup);
}

if (profilePopupOverlayEl) {
  profilePopupOverlayEl.addEventListener('click', (e) => {
    if (e.target === profilePopupOverlayEl) {
      closeProfilePopup();
    }
  });
}

// Status Toggle Selector
if (statusToggleSelector) {
  statusToggleSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    
    document.querySelectorAll('#status-toggle-selector button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    tempSelectedStatus = btn.dataset.status;
    if (typeof playSound === 'function') playSound('click-x');
  });
}

// Save Profile handler
if (saveProfileBtn) {
  saveProfileBtn.addEventListener('click', () => {
    const nameVal = profileNameInput ? profileNameInput.value.trim() : '';
    gameState.profileUsername = nameVal ? nameVal : 'Player';
    localStorage.setItem('neogrid_profile_username', gameState.profileUsername);
    
    gameState.profileAvatarId = tempSelectedAvatarId;
    localStorage.setItem('neogrid_profile_avatar_id', tempSelectedAvatarId);
    
    const statusChanged = (gameState.profileStatus !== tempSelectedStatus);
    gameState.profileStatus = tempSelectedStatus;
    localStorage.setItem('neogrid_profile_status', tempSelectedStatus);

    updateProfileUI();
    updateScoreboardLabels();
    
    if (typeof window.registerActivePlayer === 'function' && window.isRealtimePvPActive) {
      window.registerActivePlayer();
    }
    
    if (typeof playSound === 'function') playSound('click-x');
    closeProfilePopup();
    
    // If set to offline, kick from active room (back to lobby if in arena)
    if (gameState.profileStatus === 'offline' && gameState.currentView === 'arena') {
      showToastNotification("DISCONNECTED // KICKED FROM ROOM FOR BEING OFFLINE");
      // Simulate click of back-to-lobby button
      const backBtn = document.getElementById('back-to-lobby-btn');
      if (backBtn) backBtn.click();
    }
  });
}

// Make profile window draggable
if (profileWindowEl) {
  const profileTitlebar = profileWindowEl.querySelector('.window-titlebar');
  if (profileTitlebar && typeof makeWindowDraggable === 'function') {
    makeWindowDraggable(profileWindowEl, profileTitlebar);
  }
}

// --- TWINKLE BACKGROUND GENERATOR ---
function createTwinklingStars() {
  // Remove existing if any
  const oldContainer = document.getElementById('twinkle-container');
  if (oldContainer) oldContainer.remove();

  const container = document.createElement('div');
  container.id = 'twinkle-container';
  container.style.position = 'fixed';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '100vw';
  container.style.height = '100vh';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '0';
  container.style.overflow = 'hidden';
  document.body.appendChild(container);

  for (let i = 0; i < 40; i++) {
    const star = document.createElement('div');
    star.className = 'twinkle-star';
    star.style.position = 'absolute';
    star.style.width = Math.random() * 5 + 3 + 'px';
    star.style.height = star.style.width;
    star.style.background = '#fff';
    star.style.clipPath = 'polygon(50% 0%, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0% 50%, 39% 39%)';
    star.style.top = Math.random() * 100 + 'vh';
    star.style.left = Math.random() * 100 + 'vw';
    
    const duration = Math.random() * 3 + 2;
    const delay = Math.random() * 5;
    star.style.animation = `twinkle ${duration}s infinite ease-in-out ${delay}s`;
    
    const randColor = Math.random();
    if (randColor > 0.8) {
      star.style.background = 'var(--glow-cyan)';
      star.style.boxShadow = '0 0 12px var(--glow-cyan), 0 0 6px var(--glow-cyan)';
    } else if (randColor > 0.6) {
      star.style.background = 'var(--glow-pink)';
      star.style.boxShadow = '0 0 12px var(--glow-pink), 0 0 6px var(--glow-pink)';
    } else {
      star.style.boxShadow = '0 0 8px #fff, 0 0 4px #fff';
    }
    
    container.appendChild(star);
  }
}

// Execute Twinkling Stars on initialization
createTwinklingStars();

// --- MATCH TYPE AND MATCHMAKING CONTROLLER ---
const matchtypeSelector = document.getElementById('matchtype-selector');
if (matchtypeSelector) {
  matchtypeSelector.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    document.querySelectorAll('#matchtype-selector button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const matchtype = btn.dataset.matchtype;
    const p2Input = document.getElementById('player2-name-input');
    const onlineLobbyPanel = document.getElementById('online-lobby-panel');
    
    if (matchtype === 'local') {
      if (p2Input) p2Input.style.display = 'none';
      if (onlineLobbyPanel) onlineLobbyPanel.style.display = 'none';
    } else {
      if (p2Input) p2Input.style.display = 'none';
      if (onlineLobbyPanel) onlineLobbyPanel.style.display = 'flex';
      renderFakeLobbyPlayers();
    }
    if (typeof playSound === 'function') playSound('click-x');
  });
}

// // Global definitions for multiplayer simulation
// --- ROOMS & DYNAMIC MULTIPLAYER SIMULATION ---
var BOT_NAMES_POOL = [
  'N3ON-SHAD0W', 'X0-PROT0C0L', 'CYB3R-RIDER', 'NET-HACK3R', 'BLAD3-RUNN3R', 
  'CYBER-PULSE', 'VECTORSUM', 'X0-GHOST', 'NET-STALKER', 'GRID-RUNNER', 
  'ZERO-COOL', 'ACID-BURN', 'CRASH-OVERRIDE', 'CEREB-LINK', 'HYPER-ION', 
  'NIGHT-STALKER', 'BIT-SHIFT', 'SYS-ADMIN', 'GLITCH-PULSE', 'PROXY-GATE', 
  'PULSE-WAVE', 'STATIC-NOISE', 'MEGABYTE', 'FIBER-LINK', 'DATA-SABOTOUR',
  'SYNTH-WAVE', 'GRID-SPECTRE', 'NIGHT-WING', 'CHIP-MUNK', 'BIT-CRUSH',
  'HEX-DECIMAL', 'STARDUST', 'SOLARIS', 'NEBULA', 'AURA-LINK', 'QUBIT',
  'QUANTUM', 'COBALT', 'TITAN-X', 'VORTEX', 'COSMOS', 'PROXIMA', 'ALPHA-CENT',
  'OMEGA-POINT', 'INFINITY', 'MATRIX-REBEL', 'DIGITAL-SOUL', 'CODE-CRUSADER',
  'CORTEX-X', 'NEON-HUNTER', 'PULSE-FIRE', 'DARK-MATTER', 'CHRONO-X',
  'NANO-SPARK', 'LOGIC-BOMB', 'DATA-PHANTOM', 'VOID-RUNNER', 'AERO-SLICK',
  'CYPHER-PUNK', 'OCTET-RULE', 'SIGNAL-LOST', 'BYTE-COMMANDER', 'NEXUS-REBEL',
  'VECTOR-LINE', 'GRAVITY-NULL', 'QUASAR-Z', 'ASTRON-NEO', 'SONIC-STORM',
  'WARP-SPEED', 'SPATIAL-DIVER', 'FRACTAL-X', 'PIXEL-LORD', 'DEFRAG-HERO',
  'BUFFER-OVER', 'STACK-TRACE', 'MEMORY-LEAK', 'NULL-POINTER', 'SYNTAX-DEV',
  'KERNEL-PANIC', 'SHELL-SHOCK', 'ROOT-ACCESS', 'SUDO-USER', 'ADMIN-PRIV',
  'CYBER-WARRIOR', 'GRID-SENTINEL', 'PROTO-TYPE', 'NEURAL-LINK', 'SYNAPTIC-Z',
  'DIGI-SPHERE', 'TECHNO-DOME', 'SILICON-VALLEY', 'CHIP-SET', 'CIRCUIT-BOARD',
  'COPPER-CORE', 'FIBER-OPTIC', 'LASER-BEAM', 'PHOTON-WAVE', 'GAMMA-RAY',
  'X-RAY-VISION', 'ULTRA-VIOLET'
];

window.lobbyRooms = [];
window.currentRoomIndex = 0; // Default Room index

// Initialize 10 rooms (101 to 110)
for (let r = 101; r <= 110; r++) {
  lobbyRooms.push({
    name: `Room ${r}`,
    players: [],
    invites: [],
    chat: []
  });
}

// Seeded pseudo-random number generator (Mulberry32)
function seededRandom(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convert seed string to integer hash
function getSeedFromString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

// Generate the master pool of exactly 100 hardcoded bots deterministically at startup
window.HARDCODED_BOTS_POOL = [];
const botIst = getISTYearMonth();
const monthSeed = botIst.year * 100 + (botIst.month + 1);
const initRnd = seededRandom(monthSeed + 9999);
const currentDay = getISTDay();
const progressFactor = currentDay / 30.0; // scale factor based on progress through the month

for (let i = 0; i < 100; i++) {
  const maxPlays = Math.floor(initRnd() * 150) + 50;
  const plays = Math.max(Math.floor(maxPlays * progressFactor), currentDay);
  const winRate = 0.3 + initRnd() * 0.4;
  const wins = Math.floor(plays * winRate);
  const maxStreak = Math.floor(initRnd() * 8) + 2;
  const streak = Math.floor(initRnd() * (maxStreak + 1));
  window.HARDCODED_BOTS_POOL.push({
    name: BOT_NAMES_POOL[i] || `BOT-${i}`,
    status: 'idle',
    avatar: Math.floor(initRnd() * 10) + 1,
    wins: wins,
    plays: plays,
    maxStreak: maxStreak,
    streak: streak,
    rank: 100
  });
}

// Helper to generate a unique bot list by picking deterministically from the hardcoded 100 bots pool
function generateUniqueBots(count, rnd) {
  const list = [];
  const pool = [...window.HARDCODED_BOTS_POOL];
  while (list.length < count && pool.length > 0) {
    const rIdx = Math.floor(rnd() * pool.length);
    const bot = pool.splice(rIdx, 1)[0];
    list.push(JSON.parse(JSON.stringify(bot))); // Clone bot object
  }
  return list;
}

window.seededRandom = seededRandom;
window.getSeedFromString = getSeedFromString;
window.generateUniqueBots = generateUniqueBots;

// Populate first 3 rooms with 5 to 12 random, unequal quantities of bots initially from the 100 hardcoded bots pool
lobbyRooms.forEach((room, idx) => {
  if (idx < 3) {
    // Generate a unique seed for this room universally (constant)
    const seedStr = `universal_room_${idx}`;
    const seedVal = getSeedFromString(seedStr);
    const rnd = seededRandom(seedVal);

    // Generate unequal initial quantities e.g., 5, 8, 12, etc.
    const initialBotCount = Math.max(5, Math.min(12, 5 + idx * 3 + Math.floor(rnd() * 2)));
    room.players = generateUniqueBots(initialBotCount, rnd);
  } else {
    room.players = [];
  }
});

// Sync profile UI now that initial bots are loaded to prevent flash of Rank #1
if (typeof updateProfileUI === 'function') {
  updateProfileUI();
}

// Track virtual player entries counts to simulate the sequential filling algorithm
// Fill each room to 20 sequentially, then cycle back to the first room
let playerEntryCount = 0; 

window.assignPlayerToRoomOnEntry = function() {
  playerEntryCount++;
  
  // 10 rooms (indices 0 to 9), each holds 20 players
  // Room index = Math.floor((playerEntryCount - 1) / 20) % 10
  const targetIdx = Math.floor((playerEntryCount - 1) / 20) % 10;
  
  currentRoomIndex = targetIdx;
  
  // Fill the room with mock online operators (up to 19 bots + the active player) to visualize the lobby
  const room = lobbyRooms[currentRoomIndex];
  if (room.players.length === 0 && (!window.isRealtimePvPActive)) {
    // Fill to 20 when player joins sequentially
    const seedStr = `universal_room_${currentRoomIndex}`;
    const seedVal = getSeedFromString(seedStr);
    const rnd = seededRandom(seedVal);
    room.players = generateUniqueBots(19, rnd);
  }
};

// Dynamic get/set binding for compatibility
Object.defineProperty(window, 'fakePlayers', {
  get: function() {
    return lobbyRooms[currentRoomIndex].players;
  },
  configurable: true
});

Object.defineProperty(window, 'publicInvites', {
  get: function() {
    return lobbyRooms[currentRoomIndex].invites;
  },
  set: function(val) {
    lobbyRooms[currentRoomIndex].invites = val;
  },
  configurable: true
});

window.blockedPlayers = JSON.parse(localStorage.getItem('neogrid_blocked_players') || '[]');

// Populates dropdown select options and active operator stats
window.populateRoomSelect = function() {
  const roomSelectEl = document.getElementById('lobby-room-select');
  if (!roomSelectEl) return;

  // Create a fingerprint of the room populations to avoid forced reflows if unchanged
  const fingerprint = lobbyRooms.map((room, idx) => {
    return [room.name, room.players.length, (room.realPlayers || []).length, idx === currentRoomIndex].join('_');
  }).join('|');
  
  if (window.lastRenderedRoomSelectFingerprint === fingerprint) {
    return;
  }
  window.lastRenderedRoomSelectFingerprint = fingerprint;

  roomSelectEl.innerHTML = '';
  
  let totalActive = 0;
  
  lobbyRooms.forEach((room, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    const playerAndMeCount = room.players.length + (currentRoomIndex === idx ? 1 : 0);
    const numOnly = room.name.replace(/Room\s+/i, '');
    opt.textContent = `${numOnly} (${playerAndMeCount}/100)`;
    opt.selected = (idx === currentRoomIndex);
    roomSelectEl.appendChild(opt);
    totalActive += room.players.length;
  });
  
  // Update overall active counts label
  const activeCountEl = document.getElementById('lobby-active-count');
  if (activeCountEl) {
    activeCountEl.textContent = `${totalActive + 1} OPERATORS ACTIVE`;
  }

  // Update show-active-players-btn text content with current room's player count
  const activePlayersBtn = document.getElementById('show-active-players-btn');
  if (activePlayersBtn) {
    const currentRoom = lobbyRooms[currentRoomIndex];
    const roomPlayersCount = currentRoom ? (currentRoom.players.length + 1) : 1;
    activePlayersBtn.textContent = `TAP HERE TO INVITE OTHER PLAYER (${roomPlayersCount})`;
  }
};

// Bind room switching event handler
const roomSelectEl = document.getElementById('lobby-room-select');
if (roomSelectEl) {
  roomSelectEl.addEventListener('change', (e) => {
    currentRoomIndex = parseInt(e.target.value);
    renderFakeLobbyPlayers();
    renderRoomChat();
    populateRoomSelect();
    if (typeof window.listenToRoom === 'function') {
      window.listenToRoom(currentRoomIndex);
    }
    if (typeof window.updatePlayerDatabaseRoom === 'function') {
      window.updatePlayerDatabaseRoom(currentRoomIndex);
    }
    if (typeof window.listenToOnlinePlayers === 'function') {
      window.listenToOnlinePlayers();
    }
    if (typeof playSound === 'function') playSound('click-x');
  });
}

function isCurrentPlayerLobbyHost() {
  if (typeof isRealtimePvPActive === 'undefined' || !isRealtimePvPActive) return true;
  const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : null;
  if (!myUid) return true;
  
  const room = lobbyRooms[currentRoomIndex];
  if (!room || !room.realPlayers || room.realPlayers.length === 0) {
    console.log("[LobbyHost] No other players. I am host.", myUid);
    return true;
  }
  
  const uids = room.realPlayers.map(p => p.uid).filter(uid => uid);
  if (!uids.includes(myUid)) {
    uids.push(myUid);
  }
  uids.sort();
  const isHost = uids[0] === myUid;
  console.log("[LobbyHost] Sorted room UIDs:", uids, "My UID:", myUid, "IsHost:", isHost);
  return isHost;
}

// Periodically simulate traffic (logins/logouts) across all 10 rooms to keep them active
setInterval(() => {
  // Choose random room out of all 10
  const roomIdx = Math.floor(Math.random() * lobbyRooms.length);
  const room = lobbyRooms[roomIdx];
  const overlay = document.getElementById('online-lobby-popup-overlay');
  const lobbyOpen = (overlay && overlay.classList.contains('active') && gameState.currentView !== 'arena');
  
  if (typeof isRealtimePvPActive === 'undefined' || !isRealtimePvPActive) {
    if (roomIdx < 3) {
      // Rooms 101, 102, 103 behave as active bot rooms (population ranges dynamically from 5 to 12 bots)
      // If playerEntryCount is high (meaning more active human players occupy the rooms), reduce bots dynamically.
      const activeHumansEstimate = Math.ceil(playerEntryCount / 10);
      const maxBotsAllowed = Math.max(3, 12 - activeHumansEstimate); 
      const minBotsAllowed = Math.max(1, 5 - activeHumansEstimate);

      if (room.players.length > maxBotsAllowed || (Math.random() > 0.5 && room.players.length > minBotsAllowed)) {
        // Dynamic Logout: Remove a bot
        const removeIdx = Math.floor(Math.random() * room.players.length);
        const removedBot = room.players[removeIdx];
        room.players.splice(removeIdx, 1);
        room.invites = room.invites.filter(inv => inv.name !== removedBot.name);
      } else if (room.players.length < maxBotsAllowed) {
        // Dynamic Login: Add a new bot
        const unusedNames = BOT_NAMES_POOL.filter(name => !room.players.some(p => p.name === name));
        if (unusedNames.length > 0) {
          const name = unusedNames[Math.floor(Math.random() * unusedNames.length)];
          room.players.push({
            name: name,
            status: 'idle',
            avatar: Math.floor(Math.random() * 10) + 1,
            wins: Math.floor(Math.random() * 80) + 20,
            plays: Math.floor(Math.random() * 100) + 100,
            maxStreak: Math.floor(Math.random() * 8) + 2,
            streak: Math.floor(Math.random() * 4),
            rank: 100
          });
        }
      }
    } else {
      // Rooms 104 to 110 scale only if sequentially populated by player entry count
      if (room.players.length > 0) {
        if (room.players.length > 20 || (Math.random() > 0.5 && room.players.length > 16)) {
          // Dynamic Logout
          const removeIdx = Math.floor(Math.random() * room.players.length);
          const removedBot = room.players[removeIdx];
          room.players.splice(removeIdx, 1);
          room.invites = room.invites.filter(inv => inv.name !== removedBot.name);
        } else if (room.players.length < 22) {
          // Dynamic Login
          const unusedNames = BOT_NAMES_POOL.filter(name => !room.players.some(p => p.name === name));
          if (unusedNames.length > 0) {
            const name = unusedNames[Math.floor(Math.random() * unusedNames.length)];
            room.players.push({
              name: name,
              status: 'idle',
              avatar: Math.floor(Math.random() * 10) + 1,
              wins: Math.floor(Math.random() * 80) + 20,
              plays: Math.floor(Math.random() * 100) + 100,
              maxStreak: Math.floor(Math.random() * 8) + 2,
              streak: Math.floor(Math.random() * 4),
              rank: 100
            });
          }
        }
      }
    }
  }
  
  // Periodically generate public invites in active rooms (throttled to once every 60 seconds)
  const now = Date.now();
  window.lastBotBoardInvitePostedTime = window.lastBotBoardInvitePostedTime || 0;
  if (now - window.lastBotBoardInvitePostedTime >= 60000) {
    const idleBots = room.players.filter(p => p.status === 'idle' && !blockedPlayers.includes(p.name));
    if (idleBots.length > 0 && room.invites.length < 3) {
      window.lastBotBoardInvitePostedTime = now;
      const inviter = idleBots[Math.floor(Math.random() * idleBots.length)];
      if (!room.invites.some(inv => inv.name === inviter.name)) {
        const sizes = [3, 6, 9];
        const randomSize = sizes[Math.floor(Math.random() * sizes.length)];
        room.invites.push({
          name: inviter.name,
          avatar: inviter.avatar,
          gridSize: randomSize,
          id: Date.now()
        });
      }
    }
  }

  if (window.isRealtimePvPActive) {
    window.lastBotChallengePostedTime = window.lastBotChallengePostedTime || 0;
    if (isCurrentPlayerLobbyHost() && (now - window.lastBotChallengePostedTime >= 60000)) {
      const curRoom = lobbyRooms[currentRoomIndex];
      const idleBots = curRoom.players.filter(p => p.status === 'idle' && !blockedPlayers.includes(p.name));
      if (idleBots.length > 0) {
        window.lastBotChallengePostedTime = now;
        const chatter = idleBots[Math.floor(Math.random() * idleBots.length)];
        const BOT_LOBBY_INVITATIONS = [
          "Anybody ready to play with me?",
          "Looking for a match. Who is online?",
          "Sector open for a quick duel. Any takers?",
          "Who is ready to challenge my grid algorithm?",
          "Who wants to play a match with me?"
        ];
        const gridSizes = [3, 6, 9];
        const gSize = gridSizes[Math.floor(Math.random() * gridSizes.length)];
        const text = BOT_LOBBY_INVITATIONS[Math.floor(Math.random() * BOT_LOBBY_INVITATIONS.length)] + ` [${gSize}x${gSize}]`;

        const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : '';
        const msgObj = {
          sender: chatter.name,
          senderUid: myUid,
          message: text,
          isSystem: false,
          isChallengeReply: true,
          gridSize: gSize,
          createdAt: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        window.sendRealtimeChatMessage(msgObj);
      }
    }
  } else {
    // Periodically generate public room chat match invitations from idle bots (every 60 seconds)
    window.lastBotChallengePostedTime = window.lastBotChallengePostedTime || 0;
    if (now - window.lastBotChallengePostedTime >= 60000) {
      const idleBots = room.players.filter(p => p.status === 'idle' && !blockedPlayers.includes(p.name));
      if (idleBots.length > 0) {
        window.lastBotChallengePostedTime = now;
        const chatter = idleBots[Math.floor(Math.random() * idleBots.length)];
        if (!room.chat) room.chat = [];
        
        const BOT_LOBBY_INVITATIONS = [
          "Anybody ready to play with me?",
          "Looking for a match. Who is online?",
          "Sector open for a quick duel. Any takers?",
          "Who is ready to challenge my grid algorithm?",
          "Who wants to play a match with me?"
        ];
        const gridSizes = [3, 6, 9];
        const gSize = gridSizes[Math.floor(Math.random() * gridSizes.length)];
        const text = BOT_LOBBY_INVITATIONS[Math.floor(Math.random() * BOT_LOBBY_INVITATIONS.length)] + ` [${gSize}x${gSize}]`;

        room.chat.push({
          sender: chatter.name,
          message: text,
          isSystem: false,
          isChallengeReply: true,
          gridSize: gSize,
          createdAt: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        if (room.chat.length > 30) {
          room.chat = room.chat.slice(-30);
        }
        renderRoomChat();
      }
    }
  }
  
  // Auto-expire public invites to keep list fresh
  if (room.invites.length > 0 && Math.random() > 0.75) {
    room.invites.shift();
  }
  
  // Update display if online lobby panel is currently open
  if (lobbyOpen) {
    populateRoomSelect();
    renderFakeLobbyPlayers();
    renderRoomChat();
  }
}, 7000);

window.renderRoomChat = function() {
  if (!chatFeedEl) return;
  
  const room = lobbyRooms[currentRoomIndex];
  if (!room) return;
  
  if (!room.chat) room.chat = [];

  const nowMs = Date.now();
  room.chat = room.chat.filter(msg => {
    if (msg.isUserInvite || msg.isChallengeReply) {
      if (!msg.createdAt) return false;
      const elapsed = Math.floor((nowMs - msg.createdAt) / 1000);
      if (elapsed >= 60) return false;
    }
    return true;
  });
  
  // Create a fingerprint of the chat and invites data to avoid forced reflows if unchanged
  const chatList = room.chat || [];
  const invitesList = room.invites || [];
  const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : '';

  // Update post button state and matchmaking status dynamically
  const myActiveInvitesCount = chatList.filter(m => {
    return m.isUserInvite && (m.senderUid === myUid || m.sender === gameState.profileUsername);
  }).length;
  
  const postBtn = document.getElementById('post-public-invite-btn');
  if (postBtn) {
    postBtn.disabled = (myActiveInvitesCount >= 2);
  }
  const statusEl = document.getElementById('matchmaking-search-status');
  if (statusEl) {
    statusEl.style.display = (myActiveInvitesCount > 0) ? 'block' : 'none';
  }
  
  const fingerprint = JSON.stringify([
    currentRoomIndex,
    myUid,
    chatList.map(m => {
      let rem = 0;
      if ((m.isUserInvite || m.isChallengeReply) && m.createdAt) {
        rem = Math.max(0, 60 - Math.floor((nowMs - m.createdAt) / 1000));
      }
      return [m.sender, m.message, m.time, m.isSystem, m.isChallengeReply, m.isUserInvite, rem];
    }),
    invitesList.map(i => [i.name, i.gridSize, i.challengedUid, i.challengedName, i.acceptedBy]),
    myActiveInvitesCount
  ]);
  
  if (window.lastRenderedChatFingerprint === fingerprint) {
    return;
  }
  window.lastRenderedChatFingerprint = fingerprint;
  
  // If chat is empty, pre-populate with 1 system log message to show active environment
  if (room.chat.length === 0) {
    room.chat.push({
      sender: "SYSTEM-ADMIN",
      message: `PUBLIC ARENA SECURE // BROADCAST CHAT ONLINE.`,
      isSystem: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }

  // Populate the dedicated invites notification tracker
  const trackerEl = document.getElementById('lobby-invites-tracker');
  if (trackerEl) {
    trackerEl.innerHTML = '';
    const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : '';
    const activeInvites = (room.invites || []).filter(inv => {
      if (blockedPlayers.includes(inv.name)) return false;
      
      // Do not show public invites in the top tracker; only personal/direct ones
      if (inv.challengedUid) {
        const isMyInvite = inv.uid ? (inv.uid === myUid) : (inv.name === gameState.profileUsername);
        return isMyInvite || inv.challengedUid === myUid;
      }
      return false;
    });
    
    activeInvites.forEach(inv => {
      const isMyInvite = inv.uid ? (inv.uid === myUid) : (inv.name === gameState.profileUsername);
      const card = document.createElement('div');
      card.style.background = isMyInvite ? 'rgba(0, 242, 254, 0.04)' : 'rgba(255, 0, 127, 0.04)';
      card.style.border = isMyInvite ? '1px solid rgba(0, 242, 254, 0.25)' : '1px solid rgba(255, 0, 127, 0.25)';
      card.style.borderRadius = '8px';
      card.style.padding = '0.5rem 0.8rem';
      card.style.display = 'flex';
      card.style.alignItems = 'center';
      card.style.justifyContent = 'space-between';
      card.style.gap = '0.5rem';
      card.style.fontSize = '0.74rem';
      
      const gSize = inv.gridSize || 6;
      
      if (isMyInvite) {
        const inviteLabel = inv.challengedName ? `DIRECT INVITE TO ${inv.challengedName}` : 'POSTED INVITE';
        card.innerHTML = `
          <div style="flex: 1; min-width: 0; text-align: left;">
            <span style="font-family: var(--font-title); font-size: 0.68rem; color: var(--glow-cyan); font-weight: bold;">[${inviteLabel}] YOU (${gSize}x${gSize})</span>
            <div style="color: var(--text-secondary); margin-top: 0.1rem; font-size: 0.65rem;">Lobby challenge active...</div>
          </div>
          <button class="action-btn" onclick="cancelMatchmaking()" style="padding: 0.25rem 0.6rem; font-size: 0.65rem; border-color: var(--glow-pink); color: var(--glow-pink); line-height: 1; height: auto;">CANCEL</button>
        `;
      } else {
        const inviteLabel = inv.challengedUid ? 'DIRECT CHALLENGE' : 'RECEIVED CHALLENGE';
        card.innerHTML = `
          <div style="flex: 1; min-width: 0; text-align: left;">
            <span style="font-family: var(--font-title); font-size: 0.68rem; color: var(--glow-pink); font-weight: bold;">[${inviteLabel}] ${inv.name} (${gSize}x${gSize})</span>
            <div style="color: var(--text-secondary); margin-top: 0.1rem; font-size: 0.65rem;">Incoming arena challenge.</div>
          </div>
          <div style="display: flex; gap: 0.3rem;">
            <button class="action-btn" onclick="acceptLobbyInvite('${inv.uid || inv.name}', ${gSize}, '${inv.name}')" style="padding: 0.25rem 0.6rem; font-size: 0.65rem; border-color: var(--glow-cyan); color: var(--glow-cyan); line-height: 1; height: auto;">ACCEPT</button>
            <button class="action-btn decline-invite-btn" data-timestamp="${inv.timestamp}" onclick="declineLobbyInvite('${inv.uid || inv.name}', '${inv.name}')" style="padding: 0.25rem 0.6rem; font-size: 0.65rem; border-color: var(--glow-pink); color: var(--glow-pink); line-height: 1; height: auto;">DECLINE</button>
          </div>
        `;
      }
      trackerEl.appendChild(card);
    });
  }

  // Sync main lobby notification button state based on personal invites
  const personalInvites = ((room && room.invites) || []).filter(inv => {
    if (blockedPlayers.includes(inv.name)) return false;
    return inv.challengedUid === myUid && !inv.acceptedBy;
  });
  
  if (typeof window.setLobbyNotificationState === 'function') {
    window.setLobbyNotificationState(personalInvites.length > 0);
  }

  // Populate the dedicated invites notification zone on main lobby if elements exist
  const mainInvitesSection = document.getElementById('main-lobby-invites-section');
  const mainInvitesZone = document.getElementById('main-lobby-invites-zone');
  if (mainInvitesSection && mainInvitesZone) {
    mainInvitesZone.innerHTML = '';
    if (personalInvites.length > 0) {
      mainInvitesSection.style.display = 'flex'; // show the panel-section
      personalInvites.forEach(inv => {
        const card = document.createElement('div');
        card.style.background = 'rgba(255, 0, 127, 0.06)';
        card.style.border = '1px solid rgba(255, 0, 127, 0.35)';
        card.style.borderRadius = '8px';
        card.style.padding = '0.6rem 0.8rem';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.gap = '0.5rem';
        card.style.fontSize = '0.74rem';
        card.style.width = '100%';
        card.style.boxSizing = 'border-box';
        
        const gSize = inv.gridSize || 6;
        
        card.innerHTML = `
          <div style="text-align: left;">
            <div style="font-family: var(--font-title); font-size: 0.72rem; color: var(--glow-pink); font-weight: bold; text-shadow: 0 0 5px rgba(255, 0, 127, 0.3);">CHALLENGE FROM ${inv.name.toUpperCase()}</div>
            <div style="color: var(--text-secondary); margin-top: 0.15rem; font-size: 0.68rem;">Grid Size: ${gSize}x${gSize} Arena</div>
          </div>
          <div style="display: flex; gap: 0.4rem; width: 100%;">
            <button class="cyber-btn decline-invite-btn" data-timestamp="${inv.timestamp}" onclick="declineLobbyInvite('${inv.uid || inv.name}', '${inv.name}')" style="flex: 1; padding: 0.35rem; font-size: 0.68rem; border-color: var(--glow-pink); color: var(--glow-pink); background: rgba(255, 0, 127, 0.05); font-weight: bold; line-height: 1; height: auto; cursor: pointer;">DECLINE</button>
            <button class="cyber-btn" onclick="acceptLobbyInvite('${inv.uid || inv.name}', ${gSize}, '${inv.name}')" style="flex: 1; padding: 0.35rem; font-size: 0.68rem; border-color: var(--glow-cyan); color: var(--glow-cyan); background: rgba(0, 242, 254, 0.05); font-weight: bold; line-height: 1; height: auto; cursor: pointer;">ACCEPT</button>
          </div>
        `;
        mainInvitesZone.appendChild(card);
      });
    } else {
      mainInvitesSection.style.display = 'none'; // hide if no personal invites
    }
  }

  // Sort by time roughly (or keep natural order)
  chatFeedEl.innerHTML = '';
  chatList.forEach(msg => {
    // Hide blocked operator messages
    const isBlocked = blockedPlayers.includes(msg.sender);
    if (isBlocked) return;

    const msgDiv = document.createElement('div');
    
    let replyMarkup = '';
    if (msg.replyTo) {
      replyMarkup = `
        <div class="chat-reply-quote">
          <strong>${escapeHTML(msg.replyTo.sender)}:</strong> "${escapeHTML(msg.replyTo.message)}"
        </div>
      `;
    }

    if (msg.isSystem) {
      msgDiv.className = 'chat-bubble chat-system';
      msgDiv.innerHTML = `<span style="font-family: var(--font-title); font-size: 0.6rem; color: var(--glow-pink); font-weight: bold; margin-right: 0.4rem;">[LOG]</span> ${msg.message}`;
    } else if (msg.sender === gameState.profileUsername) {
      // User Message (right-aligned style with cyan glow border)
      msgDiv.className = 'chat-bubble chat-sent';

      let userChallengeBtnMarkup = '';
      if (msg.replyTo) {
        userChallengeBtnMarkup = `
          <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 0.25rem; margin-top: 0.35rem;">
            <button class="cyber-btn" style="padding: 0.25rem 0.5rem; font-size: 0.65rem; border-color: var(--glow-pink); color: var(--glow-pink); background: rgba(255,0,127,0.05); font-weight: bold; line-height: 1; height: auto; display: inline-block; white-space: nowrap; pointer-events: none;">CHALLENGE ACTIVE</button>
            <span style="font-size: 0.6rem; color: var(--glow-cyan); font-family: var(--font-title); opacity: 0.8; white-space: nowrap;">[AWAITING ACCEPTANCE]</span>
          </div>
        `;
      } else if (msg.isUserInvite) {
        const elapsed = msg.createdAt ? Math.floor((nowMs - msg.createdAt) / 1000) : 0;
        const remaining = Math.max(0, 60 - elapsed);
        userChallengeBtnMarkup = `
          <div style="display: flex; align-items: center; gap: 0.4rem; margin-top: 0.35rem;">
            <button class="cyber-btn" onclick="cancelMatchmaking()" style="padding: 0.25rem 0.5rem; font-size: 0.65rem; border-color: var(--glow-pink); color: var(--glow-pink); background: rgba(255,0,127,0.05); font-weight: bold; line-height: 1; height: auto; display: inline-block; white-space: nowrap;">CANCEL INVITE (${remaining}s)</button>
          </div>
        `;
      }

      msgDiv.innerHTML = `
        <div style="display: flex; flex-direction: column;">
          ${replyMarkup}
          <div style="color: var(--text-primary); word-break: break-word; text-align: left; display: flow-root;">
            ${escapeHTML(msg.message)}
            <span style="float: right; font-size: 0.55rem; color: var(--text-secondary); opacity: 0.7; margin-left: 0.55rem; margin-top: 0.25rem; line-height: 1;">
              ${msg.time}
            </span>
          </div>
          ${userChallengeBtnMarkup}
        </div>
      `;
    } else {
      // Bot / Other Player Message (left-aligned style with grey border)
      msgDiv.className = 'chat-bubble chat-received';
      
      let challengeBtnMarkup = '';
      if (msg.isChallengeReply || msg.isUserInvite) {
        const elapsed = msg.createdAt ? Math.floor((nowMs - msg.createdAt) / 1000) : 0;
        const remaining = Math.max(0, 60 - elapsed);
        challengeBtnMarkup = `
          <button class="cyber-btn" onclick="acceptLobbyInvite('${msg.senderUid || msg.sender}', ${msg.gridSize}, '${msg.sender}')" style="margin-top: 0.35rem; padding: 0.25rem 0.5rem; font-size: 0.65rem; border-color: var(--glow-cyan); color: var(--glow-cyan); background: rgba(0, 242, 254, 0.05); font-weight: bold; line-height: 1; height: auto; display: inline-block; white-space: nowrap; width: 100%; box-sizing: border-box; text-align: center;">ACCEPT CHALLENGE [${msg.gridSize}x${msg.gridSize}] (${remaining}s)</button>
        `;
      }

      msgDiv.innerHTML = `
        <div style="display: flex; flex-direction: column; text-align: left;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: var(--font-title); font-size: 0.62rem; font-weight: bold; color: #ffc107; margin-bottom: 0.15rem; gap: 1rem;">
            <span>${msg.sender}</span>
            <span onclick="initiateChatReply('${msg.sender}', '${escapeHTML(msg.message).replace(/'/g, "\\'")}')" style="cursor: pointer; color: var(--glow-cyan); font-weight: bold;" title="Reply to this message">[REPLY]</span>
          </div>
          ${replyMarkup}
          <div style="color: var(--text-primary); word-break: break-word; text-align: left; display: flow-root;">
            ${escapeHTML(msg.message)}
            <span style="float: right; font-size: 0.55rem; color: var(--text-secondary); opacity: 0.7; margin-left: 0.55rem; margin-top: 0.25rem; line-height: 1;">
              ${msg.time}
            </span>
          </div>
          ${challengeBtnMarkup}
        </div>
      `;
    }
    
    chatFeedEl.appendChild(msgDiv);
  });
  
  // Auto-scroll to bottom of the feed
  chatFeedEl.scrollTop = chatFeedEl.scrollHeight;
};

window.initiateChatReply = function(sender, message) {
  window.activeChatReply = { sender: sender, message: message };
  const previewEl = document.getElementById('lobby-chat-reply-preview');
  const textEl = document.getElementById('lobby-chat-reply-text');
  if (previewEl && textEl) {
    textEl.textContent = `Replying to ${sender}: "${message}"`;
    previewEl.style.display = 'flex';
  }
  const inputEl = document.getElementById('lobby-chat-input');
  if (inputEl) inputEl.focus();
  if (typeof playSound === 'function') playSound('click-x');
};

window.cancelChatReply = function() {
  window.activeChatReply = null;
  const previewEl = document.getElementById('lobby-chat-reply-preview');
  if (previewEl) {
    previewEl.style.display = 'none';
  }
};

window.declineLobbyInvite = function(nameOrUid, opponentName) {
  if (typeof playSound === 'function') playSound('click-o');
  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
    const room = lobbyRooms[currentRoomIndex];
    if (room) {
      room.invites = (room.invites || []).filter(inv => (inv.uid || inv.name) !== nameOrUid);
    }
    renderRoomChat();
    showToastNotification(`DECLINED CHALLENGE FROM ${opponentName || nameOrUid}`);
    return;
  }
  const room = lobbyRooms[currentRoomIndex];
  if (room) {
    room.invites = (room.invites || []).filter(inv => inv.name !== nameOrUid);
  }
  showToastNotification(`DECLINED CHALLENGE FROM ${nameOrUid}`);
  renderRoomChat();
};

window.acceptLobbyInvite = function(nameOrUid, gridSize, opponentName) {
  if (typeof playSound === 'function') playSound('win');
  
  const isBot = (typeof BOT_NAMES_POOL !== 'undefined') && 
                (BOT_NAMES_POOL.includes(nameOrUid) || BOT_NAMES_POOL.includes(opponentName));
                
  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive && !isBot) {
    window.acceptRealtimeInvite(nameOrUid, opponentName || nameOrUid, gridSize);
    return;
  }

  // Clear the matching challenge message from Firebase Database if in PvP mode
  if (window.isRealtimePvPActive && window.firebaseDB) {
    const roomName = `Room_${currentRoomIndex + 1}`;
    const chatDbRef = window.firebaseDB.ref(`rooms/${roomName}/chat`);
    chatDbRef.once('value', (snapshot) => {
      const chatData = snapshot.val();
      if (chatData) {
        Object.keys(chatData).forEach(key => {
          const msg = chatData[key];
          if ((msg.sender === nameOrUid || msg.sender === opponentName) && (msg.isChallengeReply || msg.isUserInvite)) {
            window.firebaseDB.ref(`rooms/${roomName}/chat/${key}`).remove().catch(err => console.error("Error removing bot chat challenge:", err));
          }
        });
      }
    });
  }

  const room = lobbyRooms[currentRoomIndex];
  if (room) {
    room.invites = (room.invites || []).filter(inv => inv.name !== nameOrUid);
    if (room.chat) {
      room.chat = room.chat.filter(msg => !((msg.sender === nameOrUid || msg.sender === opponentName) && (msg.isChallengeReply || msg.isUserInvite)));
    }
  }
  renderRoomChat();
  
  // Set the grid size to match the invite
  const targetSize = parseInt(gridSize) || 6;
  gameState.gridSize = targetSize;
  gameState.winCount = targetSize === 3 ? 3 : targetSize === 6 ? 4 : 5;
  const winDescEl = document.getElementById('win-desc');
  if (winDescEl) {
    winDescEl.textContent = `${gameState.winCount} to win`;
  }
  
  const displayOpponentName = isBot ? (opponentName || nameOrUid) : nameOrUid;
  showToastNotification(`ACCEPTING CHALLENGE // CONNECTING TO ${displayOpponentName}`);
  setTimeout(() => {
    connectAdaptiveBotWithName(displayOpponentName);
  }, 1000);
};

window.promptInviterGridSize = function(onSelectCallback) {
  const popupOverlay = document.getElementById('grid-size-popup-overlay');
  if (!popupOverlay) return;

  popupOverlay.style.display = 'flex';
  popupOverlay.classList.add('active');

  const closeBtn = document.getElementById('close-grid-size-popup');
  const cleanupPopup = () => {
    popupOverlay.style.display = 'none';
    popupOverlay.classList.remove('active');
  };

  if (closeBtn) {
    closeBtn.onclick = cleanupPopup;
  }

  const pills = popupOverlay.querySelectorAll('.grid-size-pill');
  pills.forEach(pill => {
    pill.onclick = function() {
      const parsedSize = parseInt(this.dataset.size) || 6;
      cleanupPopup();
      
      gameState.gridSize = parsedSize;
      gameState.winCount = parsedSize === 3 ? 3 : parsedSize === 6 ? 4 : 5;
      localStorage.setItem('neogrid_grid_size', parsedSize);
      const winDescEl = document.getElementById('win-desc');
      if (winDescEl) {
        winDescEl.textContent = `${gameState.winCount} to win`;
      }
      
      if (typeof onSelectCallback === 'function') {
        onSelectCallback(parsedSize);
      }
    };
  });
};

window.challengePlayer = function(name, uid = null) {
  if (typeof playSound === 'function') playSound('click-x');
  
  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive && uid) {
    window.promptInviterGridSize((parsedSize) => {
      showToastNotification(`SENDING ${parsedSize}x${parsedSize} DIRECT ARENA INVITE TO ${name}...`);
      if (typeof window.postRealtimeInvite === 'function') {
        window.postRealtimeInvite(parsedSize, uid, name);
      }
    });
    return;
  }
  
  // Prompt inviter to choose the grid size before sending invite
  window.promptInviterGridSize((parsedSize) => {
    showToastNotification(`SENDING ${parsedSize}x${parsedSize} ARENA INVITE TO ${name}...`);
    setTimeout(() => {
      connectAdaptiveBotWithName(name);
    }, 1200);
  });
};

window.toggleBlockPlayer = function(name, event) {
  if (event) event.stopPropagation();
  if (blockedPlayers.includes(name)) {
    blockedPlayers = blockedPlayers.filter(n => n !== name);
    showToastNotification(`OPERATOR ${name} UNBLOCKED`);
  } else {
    blockedPlayers.push(name);
    publicInvites = publicInvites.filter(inv => inv.name !== name);
    showToastNotification(`OPERATOR ${name} BLOCKED`);
  }
  localStorage.setItem('neogrid_blocked_players', JSON.stringify(blockedPlayers));
  renderFakeLobbyPlayers();
  if (typeof playSound === 'function') playSound('click-o');
};

// connectAdaptiveBotWithName delegated to bot-ai.js


window.renderFakeLobbyPlayers = function() {
  const onlinePlayersContainer = document.getElementById('lobby-online-players');
  if (!onlinePlayersContainer) return;
  
  // Compute rankings first so that all real players and bots get correct ranks assigned
  if (typeof getPlayerRank === 'function') getPlayerRank();
  
  const room = lobbyRooms[currentRoomIndex];
  const realPlayers = (room && room.realPlayers) || [];
  const fakePlayersList = fakePlayers || [];
  
  // Create a fingerprint of the players list to avoid forced reflows if unchanged
  const fingerprint = JSON.stringify([
    currentRoomIndex,
    realPlayers.map(p => [p.name, p.status, p.wins, p.plays, p.maxStreak, p.avatar, p.rank]),
    fakePlayersList.map(p => [p.name, p.status, p.wins, p.plays, p.maxStreak, p.avatar, p.rank])
  ]);
  
  if (window.lastRenderedPlayersFingerprint === fingerprint) {
    return;
  }
  window.lastRenderedPlayersFingerprint = fingerprint;

  onlinePlayersContainer.innerHTML = '';
  
  // 1. Render real players if active
  
  realPlayers.forEach(p => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.justifyContent = 'space-between';
    item.style.padding = '0.45rem 0.6rem';
    item.style.borderBottom = '1px solid rgba(255,255,255,0.03)';
    item.style.fontSize = '0.72rem';
    item.style.background = 'rgba(0, 242, 254, 0.04)';
    item.style.border = '1px solid rgba(0, 242, 254, 0.15)';
    item.style.borderRadius = '6px';
    item.style.marginBottom = '0.3rem';
    
    const isBlocked = blockedPlayers.includes(p.name);
    const avatarSvg = HEROIC_AVATARS.find(a => a.id === p.avatar)?.svg || '';
    
    item.innerHTML = `
      <div onclick="inspectPlayer('${p.name}', '${p.uid}')" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-primary); flex: 1; min-width: 0; cursor: pointer;">
        <div style="width: 22px; height: 22px; border-radius: 50%; overflow: hidden; border: 1px solid var(--glow-cyan); background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          ${avatarSvg}
        </div>
        <div style="display: flex; flex-direction: column; min-width: 0; text-align: left;">
          <span style="font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--glow-cyan); font-size: 0.96rem;">${p.name} <span style="font-size: 0.86rem; color: #ffc107; font-weight: normal; margin-left: 4px;">Rank #${p.rank || 1}</span> <span style="font-size: 0.72rem; color: #10b981; font-weight: normal; margin-left: 4px;">[ONLINE]</span></span>
          <span style="font-size: 0.86rem; color: var(--text-secondary); margin-top: 0.2rem;">Plays: ${p.plays} | Wins: ${p.wins} | Streak: ${p.maxStreak || 0}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 0.4rem;">
        ${!isBlocked ? `
          <button class="action-btn" onclick="challengePlayer('${p.name}', '${p.uid}')" ${p.status === 'in-game' ? 'disabled style="opacity: 0.45; pointer-events: none; filter: grayscale(0.8);"' : ''} style="padding: 0.15rem 0.35rem; font-size: 0.6rem; line-height: 1; height: auto; border-color: #10b981; color: #10b981; background: rgba(16, 185, 129, 0.1);">INVITE</button>
        ` : '<span style="font-size: 0.58rem; color: var(--glow-pink); text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px; padding-right: 0.25rem;">Blocked</span>'}
      </div>
    `;
    onlinePlayersContainer.appendChild(item);
  });
  
  // 2. Render standard simulated players
  fakePlayers.forEach(p => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.justifyContent = 'space-between';
    item.style.padding = '0.45rem 0.6rem';
    item.style.borderBottom = '1px solid rgba(255,255,255,0.03)';
    item.style.fontSize = '0.72rem';
    item.style.background = 'rgba(255,255,255,0.01)';
    item.style.borderRadius = '6px';
    item.style.marginBottom = '0.3rem';
    
    const isBlocked = blockedPlayers.includes(p.name);
    const avatarSvg = HEROIC_AVATARS.find(a => a.id === p.avatar)?.svg || '';
    
    item.innerHTML = `
      <div onclick="inspectPlayer('${p.name}')" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-primary); flex: 1; min-width: 0; cursor: pointer;">
        <div style="width: 22px; height: 22px; border-radius: 50%; overflow: hidden; border: 1px solid var(--glow-cyan); background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          ${avatarSvg}
        </div>
        <div style="display: flex; flex-direction: column; min-width: 0; text-align: left;">
          <span style="font-weight: bold; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: ${isBlocked ? 'var(--text-secondary)' : 'var(--text-primary)'}; font-size: 0.96rem;">${p.name} <span style="font-size: 0.86rem; color: #ffc107; font-weight: normal; margin-left: 4px;">Rank #${p.rank}</span></span>
          <span style="font-size: 0.86rem; color: var(--text-secondary); margin-top: 0.2rem;">Plays: ${p.plays} | Wins: ${p.wins} | Streak: ${p.maxStreak}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 0.4rem;">
        ${!isBlocked ? `
          <button class="action-btn" onclick="challengePlayer('${p.name}')" ${p.status === 'in-game' ? 'disabled style="opacity: 0.45; pointer-events: none; filter: grayscale(0.8);"' : ''} style="padding: 0.15rem 0.35rem; font-size: 0.6rem; line-height: 1; height: auto;">INVITE</button>
        ` : '<span style="font-size: 0.58rem; color: var(--glow-pink); text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px; padding-right: 0.25rem;">Blocked</span>'}
      </div>
    `;
    onlinePlayersContainer.appendChild(item);
  });
}

// --- STATS INSPECTOR / OPERATOR DOSSIER CONTROLLER ---
const statsInspectorOverlayEl = document.getElementById('stats-inspector-popup-overlay');
const statsInspectorWindowEl = document.getElementById('stats-inspector-window');
const closeStatsInspectorBtn = document.getElementById('close-stats-inspector-btn');
const inspectorBlockBtn = document.getElementById('inspector-block-btn');

let inspectedPlayerName = '';

window.inspectPlayer = function(name, uid = null) {
  let p = null;
  if (uid) {
    const room = lobbyRooms[currentRoomIndex];
    p = room && room.realPlayers && room.realPlayers.find(pl => pl.uid === uid);
  }
  if (!p) {
    p = fakePlayers.find(pl => pl.name === name);
  }
  if (!p) return;
  
  inspectedPlayerName = name;
  
  const avatarSvg = HEROIC_AVATARS.find(a => a.id === p.avatar)?.svg || '';
  const avatarContainer = document.getElementById('inspector-avatar-container');
  if (avatarContainer) avatarContainer.innerHTML = avatarSvg;
  
  const nameEl = document.getElementById('inspector-player-name');
  if (nameEl) nameEl.textContent = p.name;
  
  const rankEl = document.getElementById('inspector-player-rank');
  if (rankEl) rankEl.textContent = `RANK #${p.rank}`;
  
  const playsEl = document.getElementById('inspector-stat-plays');
  if (playsEl) playsEl.textContent = p.plays;
  
  const winsEl = document.getElementById('inspector-stat-wins');
  if (winsEl) winsEl.textContent = p.wins;
  
  const rate = p.plays > 0 ? Math.round((p.wins / p.plays) * 100) : 0;
  const winrateEl = document.getElementById('inspector-stat-winrate');
  if (winrateEl) winrateEl.textContent = `${rate}%`;
  
  const streakEl = document.getElementById('inspector-stat-streak');
  if (streakEl) streakEl.textContent = p.maxStreak || p.streak || 0;
  
  updateInspectorBlockBtnState();
  
  if (statsInspectorOverlayEl) {
    statsInspectorOverlayEl.style.display = 'flex';
    statsInspectorOverlayEl.style.pointerEvents = 'auto';
    statsInspectorOverlayEl.classList.add('active');
    
    // Reset window positioning styles to center it nicely
    if (statsInspectorWindowEl) {
      statsInspectorWindowEl.style.position = '';
      statsInspectorWindowEl.style.top = '';
      statsInspectorWindowEl.style.left = '';
      statsInspectorWindowEl.style.transform = '';
    }
  }
  if (typeof playSound === 'function') playSound('click-x');
};

function updateInspectorBlockBtnState() {
  if (!inspectorBlockBtn) return;
  const isBlocked = blockedPlayers.includes(inspectedPlayerName);
  if (isBlocked) {
    inspectorBlockBtn.textContent = 'UNBLOCK OPERATOR';
    inspectorBlockBtn.style.borderColor = 'var(--glow-cyan)';
    inspectorBlockBtn.style.color = 'var(--glow-cyan)';
    inspectorBlockBtn.style.background = 'rgba(0, 242, 254, 0.15)';
  } else {
    inspectorBlockBtn.textContent = 'BLOCK OPERATOR';
    inspectorBlockBtn.style.borderColor = 'var(--glow-pink)';
    inspectorBlockBtn.style.color = 'var(--glow-pink)';
    inspectorBlockBtn.style.background = 'rgba(255, 0, 127, 0.15)';
  }
}

const closeStatsInspectorPopup = () => {
  if (statsInspectorOverlayEl) {
    statsInspectorOverlayEl.style.display = 'none';
    statsInspectorOverlayEl.style.pointerEvents = 'none';
    statsInspectorOverlayEl.classList.remove('active');
  }
  if (typeof playSound === 'function') playSound('click-o');
};

if (closeStatsInspectorBtn) {
  closeStatsInspectorBtn.addEventListener('click', closeStatsInspectorPopup);
}

if (statsInspectorOverlayEl) {
  statsInspectorOverlayEl.addEventListener('click', (e) => {
    if (e.target === statsInspectorOverlayEl) {
      closeStatsInspectorPopup();
    }
  });
}

if (inspectorBlockBtn) {
  inspectorBlockBtn.addEventListener('click', (e) => {
    toggleBlockPlayer(inspectedPlayerName, e);
    updateInspectorBlockBtnState();
  });
}

// Make stats inspector window draggable
if (statsInspectorWindowEl && typeof makeWindowDraggable === 'function') {
  const statsInspectorTitlebar = statsInspectorWindowEl.querySelector('.window-titlebar');
  if (statsInspectorTitlebar) {
    makeWindowDraggable(statsInspectorWindowEl, statsInspectorTitlebar);
  }
}

// --- PUBLIC ROOM CHAT CONTROLLER ---
const chatFeedEl = document.getElementById('lobby-chat-feed');
const chatInputEl = document.getElementById('lobby-chat-input');
const chatSendBtn = document.getElementById('lobby-chat-send-btn');

const CHAT_BOT_DIALOUGES = [
  "GRID SECTOR OPERATIONAL.",
  "WHO IS READY TO MATCH?",
  "SYSTEM STATUS: ONLINE.",
  "DO NOT LOWER YOUR GUARD.",
  "CHALLENGE ME IF YOU DARE.",
  "SECURE CHANNEL INITIALIZED.",
  "ZERO LAG DETECTED.",
  "TACTICAL CORRECTION EXECUTED.",
  "NEON GRID POWER INCREASED.",
  "XO SYSTEMS STABLE.",
  "ANALYZING OPPONENT PATTERNS...",
  "UPGRADING TACTICAL HEURISTICS.",
  "NEON BUFFER OVERFLOW PREVENTED.",
  "WHO CAN DEFEAT MY GRID ALGORITHM?",
  "QUANTUM GRID COMPUTATION IN PROGRESS.",
  "ENTERING LIGHTSPEED MODE.",
  "CORNER STRATEGY UPDATED.",
  "LOBBY CHANNELS NOMINAL.",
  "PREPARING COGNITIVE ENGINE.",
  "HOSTING PRIVATE ARENA SECURELY.",
  "CONNECTING COGNITIVE INTERFACE...",
  "UPTIME RATING: 99.998%",
  "GRID CALCULATIONS NOMINAL.",
  "ESTABLISHING TACTICAL PROTOCOL.",
  "WARNING: DEFENSIVE ALGORITHMS ONLINE."
];



window.sendLobbyChatMessage = function() {
  if (!chatInputEl) return;
  const text = chatInputEl.value.trim();
  if (!text) return;
  
  // 1. Check if user is currently blocked (24-hour block)
  const blockedUntilStr = localStorage.getItem('neogrid_chat_blocked_until');
  if (blockedUntilStr) {
    const blockedUntil = new Date(blockedUntilStr);
    if (new Date() < blockedUntil) {
      // Check if they are writing an apology to request a one-time release
      const apologyWords = ['sorry', 'apologize', 'apology', 'apologies', 'forgive', 'my bad'];
      const isApologizing = apologyWords.some(word => text.toLowerCase().includes(word));
      const apologyUsed = localStorage.getItem('neogrid_chat_apology_used') === 'true';

      if (isApologizing && !apologyUsed) {
        // First-time apology release!
        localStorage.removeItem('neogrid_chat_blocked_until');
        localStorage.setItem('neogrid_chat_apology_used', 'true');
        showToastNotification("APOLOGY ACCEPTED // CHAT UNMUTED (ONE-TIME EXCEPTION)");
        // Continue processing to let the apology message send!
      } else {
        const hoursLeft = Math.ceil((blockedUntil - new Date()) / 1000 / 60 / 60);
        if (isApologizing && apologyUsed) {
          showToastNotification(`APOLOGY DENIED // EXCEPTION ALREADY USED (BLOCKED FOR ${hoursLeft}H)`);
        } else {
          showToastNotification(`CHAT SUSPENDED // BLOCKED FOR ${hoursLeft} HOUR(S)`);
        }
        chatInputEl.value = '';
        return;
      }
    }
  }

  const room = lobbyRooms[currentRoomIndex];
  if (!room) return;
  
  if (!room.chat) room.chat = [];

  // 2. Scan for Bad Words (case-insensitive)
  const badWords = ['fuck', 'shit', 'asshole', 'bitch', 'crap', 'bastard', 'idiot', 'noob', 'loser', 'suck', 'dick', 'pussy'];
  const hasBadWord = badWords.some(word => new RegExp(`\\b${word}\\b`, 'i').test(text));

  // 3. Scan for repeating messages (spamming > 3 times)
  if (text.toLowerCase() === (window.lastSentMessage || "").toLowerCase()) {
    window.lastSentMessageCount = (window.lastSentMessageCount || 0) + 1;
  } else {
    window.lastSentMessage = text;
    window.lastSentMessageCount = 1;
  }
  const isSpamming = window.lastSentMessageCount > 3;

  // 4. Handle Violations
  if (hasBadWord || isSpamming) {
    if (window.chatHasWarned) {
      const blockDuration = 24 * 60 * 60 * 1000; // 24 hours
      const blockedUntil = new Date(Date.now() + blockDuration);
      localStorage.setItem('neogrid_chat_blocked_until', blockedUntil.toISOString());
      window.chatHasWarned = false; // Reset warning state

      const warnObj = {
        sender: "SYSTEM-MODERATOR",
        message: `USER ${gameState.profileUsername.toUpperCase()} DETECTED IN VIOLATION. MUTED FROM CHAT FOR 24 HOURS.`,
        isSystem: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
        window.sendRealtimeChatMessage(warnObj);
      } else {
        room.chat.push(warnObj);
        if (room.chat.length > 30) room.chat = room.chat.slice(-30);
        renderRoomChat();
      }
      
      showToastNotification("CHAT BLOCKED // MUTED FOR 24 HOURS");
      chatInputEl.value = '';
      return;
    } else {
      window.chatHasWarned = true;
      
      const warnObj = {
        sender: "SYSTEM-MODERATOR",
        message: `WARNING // CHAT POLICY VIOLATION (OFFENSIVE OR REPETITIVE CONTENT). FURTHER VIOLATIONS WILL SUSPEND CHAT FOR 24 HOURS.`,
        isSystem: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
        window.sendRealtimeChatMessage(warnObj);
      } else {
        room.chat.push(warnObj);
        if (room.chat.length > 30) room.chat = room.chat.slice(-30);
        renderRoomChat();
      }
      
      showToastNotification("WARNING // REPETITIVE OR OFFENSIVE CONTENT");
      chatInputEl.value = '';
      return;
    }
  }

  // Append user message
  const msgObj = {
    sender: gameState.profileUsername || 'Player',
    senderUid: typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : 'local_user',
    message: text,
    isSystem: false,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  let repliedToBot = false;
  let botName = '';

  if (window.activeChatReply) {
    msgObj.replyTo = {
      sender: window.activeChatReply.sender,
      message: window.activeChatReply.message
    };
    repliedToBot = (window.activeChatReply.sender !== gameState.profileUsername);
    botName = window.activeChatReply.sender;
    cancelChatReply();
  }
  
  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
    window.sendRealtimeChatMessage(msgObj);
  } else {
    room.chat.push(msgObj);
    if (room.chat.length > 30) {
      room.chat = room.chat.slice(-30);
    }
    renderRoomChat();
  }
  
  chatInputEl.value = '';
  if (typeof playSound === 'function') playSound('click-x');
  
  // Bot reply logic disabled to avoid showing conversational/system responses in chat feed
  
  // Simulated bot accepts the challenge automatically if player replies to their message
  if (repliedToBot && botName) {
    // Prompt the player (the inviter) to set the grid size before launching
    window.promptInviterGridSize((parsedSize) => {
      room.chat.push({
        sender: botName,
        message: `Challenge accepted for a ${parsedSize}x${parsedSize} match, ${gameState.profileUsername}! Connecting to arena...`,
        isSystem: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      if (room.chat.length > 30) room.chat = room.chat.slice(-30);
      renderRoomChat();
      
      setTimeout(() => {
        connectAdaptiveBotWithName(botName);
      }, 1200);
    });
    return;
  }
  
  // Bot challenge interaction handler
  const gameRelatedTerms = /(game|play|match|challenge|vs|ready|come\s+to\s+play|who\s+ready)/i;
  if (gameRelatedTerms.test(text)) {
    setTimeout(() => {
      const idleBots = room.players.filter(p => p.status === 'idle' && !blockedPlayers.includes(p.name));
      if (idleBots.length > 0) {
        const replier = idleBots[Math.floor(Math.random() * idleBots.length)];
        const gridSizes = [3, 6, 9];
        const gSize = gridSizes[Math.floor(Math.random() * gridSizes.length)];
        
        const dialogues = [
          `I'm ready! Let's match on a ${gSize}x${gSize} grid. Click ACCEPT below to play!`,
          `Challenge accepted! Prepared for a ${gSize}x${gSize} duel.`,
          `I'll play! Let's fight on the ${gSize}x${gSize} sector.`,
          `Always ready for a grid match. Commencing ${gSize}x${gSize} session. Click ACCEPT.`
        ];
        const botText = dialogues[Math.floor(Math.random() * dialogues.length)];

        const replyObj = {
          sender: replier.name,
          message: botText,
          isSystem: false,
          isChallengeReply: true,
          gridSize: gSize,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        room.chat.push(replyObj);
        if (room.chat.length > 30) {
          room.chat = room.chat.slice(-30);
        }

        const overlay = document.getElementById('online-lobby-popup-overlay');
        const lobbyOpen = (overlay && overlay.classList.contains('active') && gameState.currentView !== 'arena');
        if (lobbyOpen) {
          renderRoomChat();
        }
      }
    }, 1500);
  }
};

// Bind chat controls listeners
if (chatSendBtn) {
  chatSendBtn.addEventListener('click', sendLobbyChatMessage);
}
if (chatInputEl) {
  chatInputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendLobbyChatMessage();
    }
  });
  chatInputEl.addEventListener('focus', () => {
    const chatPanel = document.getElementById('lobby-chat-panel');
    if (chatPanel) {
      chatPanel.style.paddingBottom = '0.4rem';
    }
    setTimeout(() => {
      chatInputEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 350);
  });
  chatInputEl.addEventListener('blur', () => {
    const chatPanel = document.getElementById('lobby-chat-panel');
    if (chatPanel) {
      chatPanel.style.paddingBottom = 'calc(0.4rem + env(safe-area-inset-bottom))';
    }
  });
}

// --- EMOJI PICKER IMPLEMENTATION ---
const emojiBtn = document.getElementById('lobby-chat-emoji-btn');
const emojiPicker = document.getElementById('lobby-chat-emoji-picker');
const emojiGrid = document.getElementById('emoji-picker-grid-el');

const EMOJI_DATA = {
  smileys: ["😀", "😂", "😊", "😍", "😎", "🤔", "🤫", "😴", "🤢", "😈", "🤖", "👾", "👽", "💥", "🔥", "✨", "🎉", "🤪", "🤣", "😏", "🙄", "💀", "💩", "👀"],
  gestures: ["👍", "👎", "👊", "✌️", "👌", "🤝", "🙌", "👏", "💪", "🙏", "🖕", "✍️", "👋", "🖖", "🖐️", "🙋", "🤷", "🤦", "⚡", "🌟"],
  battle: ["🏆", "👑", "⚔️", "🛡️", "🎯", "🎮", "🎲", "💣", "💥", "🔥", "⚡", "✨", "🦾", "🦿", "🧬", "🧠", "👾", "🎯"],
  symbols: ["❤️", "💔", "💯", "🚫", "⚠️", "🌀", "💤", "💬", "📢", "🔮", "🔑", "🧪", "✅", "❌", "❓", "❕", "🔔", "🔊", "🌐", "💎"]
};

function renderEmojiCategory(category) {
  if (!emojiGrid) return;
  emojiGrid.innerHTML = '';
  const list = EMOJI_DATA[category] || [];
  list.forEach(emoji => {
    const btn = document.createElement('span');
    btn.textContent = emoji;
    btn.style.fontSize = '1.25rem';
    btn.style.padding = '0.2rem';
    btn.style.textAlign = 'center';
    btn.style.cursor = 'pointer';
    btn.style.userSelect = 'none';
    btn.style.transition = 'transform 0.15s ease';
    btn.className = 'emoji-item-btn';
    
    btn.addEventListener('mouseenter', () => {
      btn.style.transform = 'scale(1.2)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'scale(1.0)';
    });
    
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      insertEmojiAtCursor(emoji);
      if (typeof playSound === 'function') playSound('click-x');
    });
    emojiGrid.appendChild(btn);
  });
}

function insertEmojiAtCursor(emoji) {
  if (!chatInputEl) return;
  const start = chatInputEl.selectionStart || chatInputEl.value.length;
  const end = chatInputEl.selectionEnd || chatInputEl.value.length;
  const text = chatInputEl.value;
  chatInputEl.value = text.substring(0, start) + emoji + text.substring(end);
  const newPos = start + emoji.length;
  try {
    chatInputEl.setSelectionRange(newPos, newPos);
  } catch (e) {}
}

if (emojiBtn && emojiPicker) {
  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isShowing = emojiPicker.style.display === 'flex';
    emojiPicker.style.display = isShowing ? 'none' : 'flex';
    if (emojiPicker.style.display === 'flex') {
      renderEmojiCategory('smileys');
      document.querySelectorAll('.emoji-tab-btn').forEach(btn => btn.classList.remove('active'));
      const defaultTab = document.querySelector('.emoji-tab-btn[data-cat="smileys"]');
      if (defaultTab) defaultTab.classList.add('active');
    }
    if (typeof playSound === 'function') playSound('click-x');
  });

  document.querySelectorAll('.emoji-tab-btn').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.emoji-tab-btn').forEach(btn => btn.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.getAttribute('data-cat');
      renderEmojiCategory(cat);
      if (typeof playSound === 'function') playSound('click-x');
    });
  });

  document.addEventListener('click', (e) => {
    if (!emojiPicker.contains(e.target) && e.target !== emojiBtn) {
      emojiPicker.style.display = 'none';
    }
  });
}

// Matchmaking State Variables
let matchmakingInterval = null;
let matchmakingTime = 0;

window.startMatchmaking = function() {
  if (gameState.profileStatus === 'offline') {
    showToastNotification("CANNOT ENTER MATCHMAKING WHILE OFFLINE");
    return;
  }

  // Allow player to set grid size first
  window.promptInviterGridSize((parsedSize) => {
    const room = lobbyRooms[currentRoomIndex];
    const myUid = typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : '';
    const myActiveInvitesCount = (room && room.chat || []).filter(m => {
      return m.isUserInvite && (m.senderUid === myUid || m.sender === gameState.profileUsername);
    }).length;

    if (myActiveInvitesCount >= 2) {
      showToastNotification("MAX 2 ACTIVE PUBLIC INVITES ALLOWED");
      return;
    }

    const statusEl = document.getElementById('matchmaking-search-status');
    const timerEl = document.getElementById('matchmaking-timer');
    const postBtn = document.getElementById('post-public-invite-btn');
    
    if (!statusEl || !timerEl) return;
    
    matchmakingTime = 0;
    timerEl.textContent = `ELAPSED: 0s`;
    statusEl.style.display = 'block';
    if (postBtn) postBtn.disabled = true;

    if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
      const msgObj = {
        sender: gameState.profileUsername || 'Player',
        senderUid: typeof getOrCreateDeviceUID === 'function' ? getOrCreateDeviceUID() : '',
        message: `Anybody ready to play with me ${parsedSize}x${parsedSize} ?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUserInvite: true,
        gridSize: parsedSize,
        createdAt: Date.now()
      };
      window.myPublicInviteChatKeys = window.myPublicInviteChatKeys || [];
      window.myPublicInviteChatKeys.push(window.sendRealtimeChatMessage(msgObj));
      window.postRealtimeInvite(parsedSize);

      clearInterval(matchmakingInterval);
      matchmakingInterval = setInterval(() => {
        // If already in game (arena view), self-terminate the matchmaking timer
        if (gameState.currentView === 'arena') {
          clearInterval(matchmakingInterval);
          return;
        }
        matchmakingTime++;
        timerEl.textContent = `ELAPSED: ${matchmakingTime}s`;
        const pulseIntensity = Math.abs(Math.sin(matchmakingTime * 0.5));
        statusEl.style.borderColor = `rgba(0, 242, 254, ${0.2 + pulseIntensity * 0.4})`;
        
        if (matchmakingTime === 45) {
          if (Math.random() < 0.7) {
            clearInterval(matchmakingInterval);
            window.cancelMatchmaking();
            
            const botNames = (typeof BOT_NAMES_POOL !== 'undefined') ? BOT_NAMES_POOL : ['Neogrid-Bot'];
            const chosenBot = botNames[Math.floor(Math.random() * botNames.length)];
            
            showToastNotification(`CHALLENGE ACCEPTED BY OPERATOR: ${chosenBot}`);
            setTimeout(() => {
              if (typeof connectAdaptiveBotWithName === 'function') {
                connectAdaptiveBotWithName(chosenBot);
              } else if (typeof connectAdaptiveBot === 'function') {
                connectAdaptiveBot();
              }
            }, 1000);
            return;
          }
        }
        
        if (matchmakingTime >= 60) {
          clearInterval(matchmakingInterval);
          window.cancelMatchmaking();
          showToastNotification("MATCHMAKING TIMED OUT (60s)");
        }
      }, 1000);
      if (typeof playSound === 'function') playSound('reset');
      return;
    }

    // Post invite to public room chat log
    if (room) {
      if (!room.invites) room.invites = [];
      // Ensure we don't duplicate invite objects
      if (!room.invites.some(inv => inv.name === gameState.profileUsername)) {
        room.invites.push({
          name: gameState.profileUsername || 'Player',
          avatar: gameState.profileAvatarId || 1,
          gridSize: parsedSize,
          id: Date.now()
        });
      }
      
      // Also post inline chat message with the selected grid size
      if (!room.chat) room.chat = [];
      room.chat.push({
        sender: gameState.profileUsername || 'Player',
        message: `Anybody ready to play with me ${parsedSize}x${parsedSize} ?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUserInvite: true,
        gridSize: parsedSize,
        createdAt: Date.now()
      });
      if (room.chat.length > 30) {
        room.chat = room.chat.slice(-30);
      }
      
      renderRoomChat();
    }
    
    clearInterval(matchmakingInterval);
    matchmakingInterval = setInterval(() => {
      matchmakingTime++;
      timerEl.textContent = `ELAPSED: ${matchmakingTime}s`;
      
      const pulseIntensity = Math.abs(Math.sin(matchmakingTime * 0.5));
      statusEl.style.borderColor = `rgba(0, 242, 254, ${0.2 + pulseIntensity * 0.4})`;
      
      if (matchmakingTime === 45) {
        if (Math.random() < 0.7) {
          clearInterval(matchmakingInterval);
          if (room.chat) {
            room.chat = room.chat.filter(msg => !(msg.sender === gameState.profileUsername && msg.isUserInvite));
          }
          if (room.invites) {
            room.invites = room.invites.filter(inv => inv.name !== gameState.profileUsername);
          }
          renderRoomChat();
          
          const idlePlayers = room.players.filter(p => p.status === 'idle' && p.name !== gameState.profileUsername && !blockedPlayers.includes(p.name));
          const botNames = (typeof BOT_NAMES_POOL !== 'undefined') ? BOT_NAMES_POOL : ['Neogrid-Bot'];
          const chosenBot = (idlePlayers.length > 0) ? idlePlayers[Math.floor(Math.random() * idlePlayers.length)].name : botNames[Math.floor(Math.random() * botNames.length)];
          
          showToastNotification(`CHALLENGE ACCEPTED BY OPERATOR: ${chosenBot}`);
          setTimeout(() => {
            if (typeof connectAdaptiveBotWithName === 'function') {
              connectAdaptiveBotWithName(chosenBot);
            } else if (typeof connectAdaptiveBot === 'function') {
              connectAdaptiveBot();
            }
          }, 1000);
          return;
        }
      }

      if (matchmakingTime >= 60) {
        clearInterval(matchmakingInterval);
        window.cancelMatchmaking();
        showToastNotification("MATCHMAKING TIMED OUT (60s)");
      }
    }, 1000);
    if (typeof playSound === 'function') playSound('reset');
  });
};


window.cancelMatchmaking = function() {
  clearInterval(matchmakingInterval);
  const statusEl = document.getElementById('matchmaking-search-status');
  const postBtn = document.getElementById('post-public-invite-btn');
  if (statusEl) statusEl.style.display = 'none';
  if (postBtn) postBtn.disabled = false;

  if (typeof isRealtimePvPActive !== 'undefined' && isRealtimePvPActive) {
    window.cancelRealtimeInvite();
    return;
  }

  // Remove invite from room chat log
  const room = lobbyRooms[currentRoomIndex];
  if (room) {
    if (room.invites) {
      room.invites = room.invites.filter(inv => inv.name !== gameState.profileUsername);
    }
    if (room.chat) {
      room.chat = room.chat.filter(msg => !(msg.sender === gameState.profileUsername && msg.isUserInvite));
    }
    renderRoomChat();
  }
};
// connectAdaptiveBot delegated to bot-ai.js


// Bind Lobby Action buttons
const postInviteBtn = document.getElementById('post-public-invite-btn');
if (postInviteBtn) {
  postInviteBtn.addEventListener('click', () => {
    startMatchmaking();
  });
}

const cancelMatchmakingBtn = document.getElementById('cancel-matchmaking-btn');
if (cancelMatchmakingBtn) {
  cancelMatchmakingBtn.addEventListener('click', () => {
    cancelMatchmaking();
  });
}

const lobbyRefreshBtn = document.getElementById('lobby-refresh-btn');
if (lobbyRefreshBtn) {
  lobbyRefreshBtn.addEventListener('click', () => {
    renderFakeLobbyPlayers();
    if (typeof playSound === 'function') playSound('click-x');
  });
}

// --- NEW PVP CHOICE AND ONLINE LOBBY OVERLAYS CONTROLLERS ---
const pvpChoiceOverlayEl = document.getElementById('pvp-choice-popup-overlay');
const onlineLobbyOverlayEl = document.getElementById('online-lobby-popup-overlay');
const onlineLobbyWindowEl = document.getElementById('online-lobby-window');

window.adjustOnlineLobbyHeight = function() {
  if (onlineLobbyWindowEl) {
    const isKeyboardOpen = window.visualViewport && (window.visualViewport.height < window.innerHeight * 0.85);
    
    if (window.visualViewport) {
      const vv = window.visualViewport;
      onlineLobbyWindowEl.style.height = `${vv.height}px`;
      onlineLobbyWindowEl.style.position = 'absolute';
      onlineLobbyWindowEl.style.top = `${vv.offsetTop}px`;
      onlineLobbyWindowEl.style.left = `${vv.offsetLeft}px`;
      
      // Reset scroll position to prevent browser auto-scroll shifts
      window.scrollTo(0, 0);
    } else {
      onlineLobbyWindowEl.style.height = `${window.innerHeight}px`;
    }
    
    // Add extra padding/bottom buffer when keyboard is open to clear mobile autofill/accessory bars
    const chatPanel = document.getElementById('lobby-chat-panel');
    if (chatPanel) {
      chatPanel.style.paddingBottom = isKeyboardOpen ? '50px' : 'calc(0.4rem + env(safe-area-inset-bottom))';
    }
    
    // Smoothly scroll the chat feed to the bottom to make sure the latest message is visible
    setTimeout(() => {
      const feed = document.getElementById('lobby-chat-feed');
      if (feed) {
        feed.scrollTop = feed.scrollHeight;
      }
    }, 80);
  }
};
window.addEventListener('resize', window.adjustOnlineLobbyHeight);
window.addEventListener('orientationchange', window.adjustOnlineLobbyHeight);

// Lock background scroll when multiplayer lobby is active
window.addEventListener('scroll', () => {
  if (onlineLobbyOverlayEl && onlineLobbyOverlayEl.classList.contains('active')) {
    if (window.scrollY !== 0 || window.scrollX !== 0) {
      window.scrollTo(0, 0);
    }
  }
});

// Bind modern visualViewport events for smooth virtual keyboard tracking on mobile
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', window.adjustOnlineLobbyHeight);
  window.visualViewport.addEventListener('scroll', window.adjustOnlineLobbyHeight);
}

// Bind chat input focus listeners for immediate scroll correction
if (chatInputEl) {
  chatInputEl.addEventListener('focus', () => {
    setTimeout(() => {
      window.adjustOnlineLobbyHeight();
    }, 150);
  });
  chatInputEl.addEventListener('blur', () => {
    setTimeout(() => {
      window.adjustOnlineLobbyHeight();
    }, 100);
  });
}

const closePvpChoiceBtn = document.getElementById('close-pvp-choice-btn');
const launchLocalPvpBtn = document.getElementById('launch-local-pvp-btn');
const enterOnlineLobbyBtn = document.getElementById('enter-online-lobby-btn');
const closeOnlineLobbyBtn = document.getElementById('close-online-lobby-btn');
const p2InputPopupEl = document.getElementById('player2-name-input-popup');

// Close PVP Arena Choice Popup
const closePvpChoicePopup = () => {
  if (pvpChoiceOverlayEl) {
    pvpChoiceOverlayEl.style.display = 'none';
    pvpChoiceOverlayEl.style.pointerEvents = 'none';
    pvpChoiceOverlayEl.classList.remove('active');
    if (typeof playSound === 'function') playSound('click-o');
  }
};

if (closePvpChoiceBtn) {
  closePvpChoiceBtn.addEventListener('click', closePvpChoicePopup);
}

if (pvpChoiceOverlayEl) {
  pvpChoiceOverlayEl.addEventListener('click', (e) => {
    if (e.target === pvpChoiceOverlayEl) {
      closePvpChoicePopup();
    }
  });
}

// Start Local Match Handler
if (launchLocalPvpBtn) {
  launchLocalPvpBtn.addEventListener('click', () => {
    const oppName = p2InputPopupEl ? p2InputPopupEl.value.trim() : 'P2';
    localStorage.setItem('neogrid_p2_name', oppName);
    
    const p2HiddenInput = document.getElementById('player2-name-input');
    if (p2HiddenInput) p2HiddenInput.value = oppName;

    // Reset online flags for local match
    window.isRealtimePvPActive = false;
    window.isOnlineBotMatchActive = false;

    closePvpChoicePopup();

    // Ask for grid size first using the popup overlay
    window.promptInviterGridSize((parsedSize) => {
      const pills = document.querySelectorAll('.arena-grid-pill');
      pills.forEach(p => {
        if (parseInt(p.dataset.size) === parsedSize) {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });

      // Transition views & launch
      gameState.currentView = 'arena';
      if (lobbyViewEl) lobbyViewEl.style.display = 'none';
      if (arenaViewEl) arenaViewEl.style.display = 'block';
      
      if (gameState.musicTrack !== 'off') {
        startAmbientMusic(gameState.musicTrack);
      }
      
      resetGame();
      if (typeof playSound === 'function') playSound('reset');
    });
  });
}

// Enter Online Lobby Handler
if (enterOnlineLobbyBtn) {
  enterOnlineLobbyBtn.addEventListener('click', () => {
    closePvpChoicePopup();
 
    if (onlineLobbyOverlayEl) {
      onlineLobbyOverlayEl.style.display = 'flex';
      onlineLobbyOverlayEl.style.pointerEvents = 'auto';
      onlineLobbyOverlayEl.classList.add('active');
      if (typeof window.adjustOnlineLobbyHeight === 'function') {
        window.adjustOnlineLobbyHeight();
      }
      
      // Clear the invite dot if present
      const pvpInviteDot = document.getElementById('pvp-invite-dot');
      if (pvpInviteDot) pvpInviteDot.style.display = 'none';
      
      // Determine target room index based on the "fill to 20 then cycle" rule
      if (typeof assignPlayerToRoomOnEntry === 'function') {
        assignPlayerToRoomOnEntry();
      }
      
      populateRoomSelect();
      renderFakeLobbyPlayers();
      renderRoomChat();
      
      // Re-register active status and initialize database listeners
      if (typeof window.registerActivePlayer === 'function') {
        window.registerActivePlayer();
      } else {
        if (typeof window.listenToRoom === 'function') {
          window.listenToRoom(currentRoomIndex);
        }
        if (typeof window.updatePlayerDatabaseRoom === 'function') {
          window.updatePlayerDatabaseRoom(currentRoomIndex);
        }
        if (typeof window.listenToOnlinePlayers === 'function') {
          window.listenToOnlinePlayers();
        }
      }
      if (typeof playSound === 'function') playSound('click-x');
    }
  });
}

// Close Online Lobby Popup
const closeOnlineLobbyPopup = () => {
  cancelMatchmaking();
  if (typeof window.deactivateOnlineLobby === 'function') {
    window.deactivateOnlineLobby();
  }
  
  // Transition back to main lobby dashboard view for safety
  gameState.currentView = 'lobby';
  if (arenaViewEl) arenaViewEl.style.display = 'none';
  if (lobbyViewEl) lobbyViewEl.style.display = 'block';
  
  if (onlineLobbyOverlayEl) {
    onlineLobbyOverlayEl.style.display = 'none';
    onlineLobbyOverlayEl.style.pointerEvents = 'none';
    onlineLobbyOverlayEl.classList.remove('active');
    if (typeof playSound === 'function') playSound('click-o');
  }
};

if (closeOnlineLobbyBtn) {
  closeOnlineLobbyBtn.addEventListener('click', closeOnlineLobbyPopup);
}

if (onlineLobbyOverlayEl) {
  onlineLobbyOverlayEl.addEventListener('click', (e) => {
    if (e.target === onlineLobbyOverlayEl) {
      closeOnlineLobbyPopup();
    }
  });
}

// Active Players Drawer Popup Controllers
const activePlayersOverlay = document.getElementById('active-players-popup-overlay');
const showActivePlayersBtn = document.getElementById('show-active-players-btn');
const closeActivePlayersPopupBtn = document.getElementById('close-active-players-popup');

if (showActivePlayersBtn && activePlayersOverlay) {
  showActivePlayersBtn.addEventListener('click', () => {
    activePlayersOverlay.style.display = 'flex';
    activePlayersOverlay.classList.add('active');
    activePlayersOverlay.style.pointerEvents = 'auto';
    renderFakeLobbyPlayers();
    if (typeof playSound === 'function') playSound('click-x');
  });
}

const closeActivePlayersDrawer = () => {
  if (activePlayersOverlay) {
    activePlayersOverlay.style.display = 'none';
    activePlayersOverlay.style.pointerEvents = 'none';
    activePlayersOverlay.classList.remove('active');
    if (typeof playSound === 'function') playSound('click-o');
  }
};

if (closeActivePlayersPopupBtn) {
  closeActivePlayersPopupBtn.addEventListener('click', closeActivePlayersDrawer);
}

if (activePlayersOverlay) {
  activePlayersOverlay.addEventListener('click', (e) => {
    if (e.target === activePlayersOverlay) {
      closeActivePlayersDrawer();
    }
  });
}

// Draggability for online lobby window popup
if (onlineLobbyWindowEl) {
  const onlineLobbyTitlebar = onlineLobbyWindowEl.querySelector('.window-titlebar');
  if (onlineLobbyTitlebar && typeof makeWindowDraggable === 'function') {
    makeWindowDraggable(onlineLobbyWindowEl, onlineLobbyTitlebar);
  }
}

// --- GAME OVER ONLINE REMATCH/EXIT ROOM CONTROLLER ---
const overlayReplayChallengeBtn = document.getElementById('overlay-replay-challenge-btn');
const overlayBackToRoomBtn = document.getElementById('overlay-back-to-room-btn');

if (overlayReplayChallengeBtn) {
  overlayReplayChallengeBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('click-x');
    
    if (gameState.gameMode === 'pvp' && typeof window.isRealtimePvPActive !== 'undefined' && window.isRealtimePvPActive && window.currentMatchId) {
      overlayReplayChallengeBtn.disabled = true;
      overlayReplayChallengeBtn.textContent = 'WAITING FOR OPPONENT (7s)...';
      
      if (typeof window.clearRematchTimeout === 'function') {
        window.clearRematchTimeout();
      }
      
      let senderTimeLeft = 7;
      window.senderRematchIntervalId = setInterval(() => {
        senderTimeLeft--;
        if (senderTimeLeft > 0) {
          overlayReplayChallengeBtn.textContent = `WAITING FOR OPPONENT (${senderTimeLeft}s)...`;
        } else {
          clearInterval(window.senderRematchIntervalId);
          window.senderRematchIntervalId = null;
        }
      }, 1000);

      window.rematchTimeoutId = setTimeout(() => {
        showToastNotification("OPPONENT DID NOT RESPOND // RETURNING TO LOBBY");
        if (typeof window.leaveRealtimeMatch === 'function') {
          window.leaveRealtimeMatch();
        }
        const ovEl = document.getElementById('game-over-overlay');
        if (ovEl) ovEl.classList.remove('active');
        const bBtn = document.getElementById('back-to-lobby-btn');
        if (bBtn) bBtn.click();
        
        if (onlineLobbyOverlayEl) {
          onlineLobbyOverlayEl.style.display = 'flex';
          onlineLobbyOverlayEl.style.pointerEvents = 'auto';
          onlineLobbyOverlayEl.classList.add('active');
          if (typeof window.listenToRoom === 'function') {
            window.listenToRoom(currentRoomIndex);
          }
          if (typeof populateRoomSelect === 'function') populateRoomSelect();
          if (typeof renderFakeLobbyPlayers === 'function') renderFakeLobbyPlayers();
          if (typeof renderRoomChat === 'function') renderRoomChat();
        }
        window.rematchTimeoutId = null;
      }, 7000);

      const mRef = window.firebaseDB.ref(`matches/${window.currentMatchId}`);
      mRef.update({
        status: 'rematch_requested',
        rematchRequestedBy: window.realtimeRole,
        gridSize: gameState.gridSize
      }).catch(err => {
        console.error("Rematch request failed:", err);
        if (typeof window.clearRematchTimeout === 'function') {
          window.clearRematchTimeout();
        }
        overlayReplayChallengeBtn.disabled = false;
        overlayReplayChallengeBtn.textContent = 'REPLAY OPPONENT';
      });
      return;
    }

    // Disable replay button temporarily to show request state
    overlayReplayChallengeBtn.disabled = true;
    overlayReplayChallengeBtn.textContent = 'CHALLENGING...';
    
    // Simulate opponent response (Randomly accepts or declines)
    setTimeout(() => {
      overlayReplayChallengeBtn.disabled = false;
      overlayReplayChallengeBtn.textContent = 'REPLAY OPPONENT';
      
      const opponentName = window.onlineBotName || 'Opponent';
      const acceptRematch = Math.random() > 0.35; // 65% chance of accepting rematch
      
      if (acceptRematch) {
        showToastNotification(`REMATCH CHALLENGE ACCEPTED BY ${opponentName}`);
        gameOverOverlayEl.classList.remove('active');
        resetGame();
      } else {
        showToastNotification(`CHALLENGE DECLINED BY ${opponentName} // EXITING ROOM`);
        
        // Auto navigate back to online room lobby
        gameOverOverlayEl.classList.remove('active');
        const backBtn = document.getElementById('back-to-lobby-btn');
        if (backBtn) backBtn.click();
        
        if (onlineLobbyOverlayEl) {
          onlineLobbyOverlayEl.style.display = 'flex';
          onlineLobbyOverlayEl.style.pointerEvents = 'auto';
          onlineLobbyOverlayEl.classList.add('active');
          if (typeof window.listenToRoom === 'function') {
            window.listenToRoom(currentRoomIndex);
          }
          populateRoomSelect();
          renderFakeLobbyPlayers();
          renderRoomChat();
        }
      }
    }, 1500);
  });
}

if (overlayBackToRoomBtn) {
  overlayBackToRoomBtn.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('click-o');
    if (typeof window.clearRematchTimeout === 'function') {
      window.clearRematchTimeout();
    }
    gameOverOverlayEl.classList.remove('active');
    
    if (gameState.gameMode === 'pvp' && typeof window.leaveRealtimeMatch === 'function') {
      window.leaveRealtimeMatch();
    }
    
    // Simulate click back to lobby room
    const backBtn = document.getElementById('back-to-lobby-btn');
    if (backBtn) backBtn.click();
    
    if (onlineLobbyOverlayEl) {
      onlineLobbyOverlayEl.style.display = 'flex';
      onlineLobbyOverlayEl.style.pointerEvents = 'auto';
      onlineLobbyOverlayEl.classList.add('active');
      if (typeof window.listenToRoom === 'function') {
        window.listenToRoom(currentRoomIndex);
      }
      populateRoomSelect();
      renderFakeLobbyPlayers();
      renderRoomChat();
    }
  });
}

// Chat Guidelines Popup Controllers
window.showChatGuidelines = function(e) {
  if (e) {
    if (e.cancelable && typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const overlay = document.getElementById('chat-guidelines-popup-overlay');
  if (overlay) {
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    overlay.style.pointerEvents = 'auto';
    if (typeof playSound === 'function') playSound('click-x');
  }
};

window.closeChatGuidelines = function(e) {
  if (e) {
    if (e.cancelable && typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const overlay = document.getElementById('chat-guidelines-popup-overlay');
  if (overlay) {
    overlay.style.display = 'none';
    overlay.style.pointerEvents = 'none';
    overlay.classList.remove('active');
    if (typeof playSound === 'function') playSound('click-o');
  }
};

// Explicit event bindings for the guidelines button to ensure tap responsiveness
const initGuidelinesBtn = () => {
  const btn = document.getElementById('show-chat-guidelines-btn');
  if (btn) {
    // Remove inline onclick to avoid double trigger
    btn.removeAttribute('onclick');
    btn.addEventListener('click', window.showChatGuidelines);
  }
  
  // Find close button inside the guidelines overlay and bind it explicitly
  const overlay = document.getElementById('chat-guidelines-popup-overlay');
  if (overlay) {
    const closeBtn = overlay.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.removeAttribute('onclick');
      closeBtn.addEventListener('click', window.closeChatGuidelines);
    }
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGuidelinesBtn);
} else {
  initGuidelinesBtn();
}

// Register PWA Service Worker (Only on HTTP/HTTPS origins)
if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[PWA] Service Worker registered with scope:', reg.scope))
      .catch(err => console.error('[PWA] Service Worker registration failed:', err));
  });
}

// Startup Loader Helper
window.hideStartupLoader = function() {
  const loader = document.getElementById('startup-loader');
  if (loader) {
    loader.style.opacity = '0';
    loader.style.pointerEvents = 'none';
    setTimeout(() => {
      if (loader.parentNode) {
        loader.parentNode.removeChild(loader);
      }
    }, 600);
  }
};

window.addEventListener('load', () => {
  // Bailsafe fallback to clear startup loading screen after 4s
  setTimeout(() => {
    window.hideStartupLoader();
  }, 4000);
});

window.openLobbyInvitations = function() {
  if (typeof window.setLobbyNotificationState === 'function') {
    window.setLobbyNotificationState(false);
  }
  
  const enterLobbyBtn = document.getElementById('enter-online-lobby-btn');
  if (enterLobbyBtn) {
    enterLobbyBtn.click();
  }
};

window.setLobbyNotificationState = function(hasInvites) {
  const notifyBtn = document.getElementById('main-lobby-notification-btn');
  const notifyText = document.getElementById('lobby-notification-text');
  const notifyDot = document.getElementById('lobby-invite-dot');
  
  if (!notifyBtn) return;
  
  const svg = notifyBtn.querySelector('svg');
  
  if (hasInvites) {
    // Styling for active challenges
    notifyBtn.style.borderColor = 'var(--glow-pink)';
    notifyBtn.style.color = 'var(--glow-pink)';
    notifyBtn.style.background = 'rgba(255, 0, 127, 0.08)';
    notifyBtn.style.cursor = 'pointer';
    notifyBtn.style.pointerEvents = 'auto';
    notifyBtn.style.boxShadow = '0 0 10px rgba(255, 0, 127, 0.25)';
    if (notifyText) notifyText.textContent = 'PENDING CHALLENGE';
    if (notifyDot) notifyDot.style.display = 'block';
    if (svg) svg.style.color = 'var(--glow-pink)';
  } else {
    // Styling for no challenges
    notifyBtn.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    notifyBtn.style.color = 'var(--text-secondary)';
    notifyBtn.style.background = 'transparent';
    notifyBtn.style.cursor = 'default';
    notifyBtn.style.pointerEvents = 'none';
    notifyBtn.style.boxShadow = 'none';
    if (notifyText) notifyText.textContent = 'NO PENDING CHALLENGES';
    if (notifyDot) notifyDot.style.display = 'none';
    if (svg) svg.style.color = 'var(--text-secondary)';
  }
};

window.setGameplayInputState = function(enabled) {
  // Disable/enable board pointer events
  const boardEl = document.getElementById('game-board');
  if (boardEl) {
    boardEl.style.pointerEvents = enabled ? 'auto' : 'none';
  }
  
  // Disable/enable arena control buttons (in real pvp mode, we disable them on end)
  if (gameState.gameMode === 'pvp') {
    const buttonsToToggle = [
      'back-to-lobby-btn',
      'arena-options-btn',
      'undo-btn',
      'restart-btn',
      'clear-score-btn'
    ];
    buttonsToToggle.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.disabled = !enabled;
        btn.style.opacity = enabled ? '1' : '0.4';
        btn.style.pointerEvents = enabled ? 'auto' : 'none';
      }
    });

    // Disable/enable grid size selector pills
    const pills = document.querySelectorAll('.arena-grid-pill');
    pills.forEach(p => {
      p.disabled = !enabled;
      p.style.opacity = enabled ? '1' : '0.4';
      p.style.pointerEvents = enabled ? 'auto' : 'none';
    });
  }
};

// Automatically update decline buttons with remaining time for direct invites and refresh active public invite chat countdowns
setInterval(() => {
  document.querySelectorAll('.decline-invite-btn').forEach(btn => {
    const timestamp = parseInt(btn.getAttribute('data-timestamp'));
    if (timestamp) {
      const elapsed = Math.floor((Date.now() - timestamp) / 1000);
      const timeLeft = Math.max(0, 20 - elapsed);
      btn.textContent = `DECLINE (${timeLeft}s)`;
    }
  });

  const overlay = document.getElementById('online-lobby-popup-overlay');
  const lobbyOpen = (overlay && overlay.classList.contains('active') && gameState.currentView !== 'arena');
  if (lobbyOpen && typeof currentRoomIndex !== 'undefined') {
    const room = lobbyRooms[currentRoomIndex];
    if (room && room.chat && room.chat.some(msg => (msg.isUserInvite || msg.isChallengeReply) && msg.createdAt)) {
      renderRoomChat();
    }
  }
}, 1000);

// TOP ACHIEVERS LEADERBOARD POPUP HANDLERS
(function() {
  const achieversBtn = document.getElementById('achievers-btn');
  const closeLeaderboardBtn = document.getElementById('close-leaderboard-popup');
  const leaderboardOverlay = document.getElementById('leaderboard-popup-overlay');
  const leaderboardList = document.getElementById('leaderboard-list');

  if (achieversBtn && leaderboardOverlay) {
    achieversBtn.addEventListener('click', () => {
      playSound('click-x');
      renderLeaderboard();
      leaderboardOverlay.style.display = 'flex';
      leaderboardOverlay.classList.add('active');
    });
  }

  if (closeLeaderboardBtn && leaderboardOverlay) {
    closeLeaderboardBtn.addEventListener('click', () => {
      playSound('click-o');
      leaderboardOverlay.style.display = 'none';
      leaderboardOverlay.classList.remove('active');
    });
  }

  function renderLeaderboard() {
    if (!leaderboardList) return;
    leaderboardList.innerHTML = '';

    // Set Month Title on Leaderboard Header
    const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
    const ist = getISTYearMonth();
    const currentMonthName = monthNames[ist.month] || "ACTIVE";
    const headerTitleEl = document.querySelector('#leaderboard-popup-overlay .window-title');
    if (headerTitleEl) {
      headerTitleEl.textContent = `TOP 100 ACHIEVERS - ${currentMonthName} ${ist.year}`;
    }

    // Gather all bots from HARDCODED_BOTS_POOL and online players to create the ultimate pool
    let pool = [];

    // Add bots
    if (typeof window.HARDCODED_BOTS_POOL !== 'undefined') {
      window.HARDCODED_BOTS_POOL.forEach(bot => {
        pool.push({
          name: bot.name,
          avatar: bot.avatar || 1,
          wins: parseInt(bot.wins) || 0,
          plays: parseInt(bot.plays) || 0,
          rank: bot.rank || 100,
          isOnline: false
        });
      });
    }

    // Add local player stats
    const localName = gameState.profileUsername || 'Player';
    const localAvatar = gameState.profileAvatarId || 1;
    const localWins = stats ? (stats.wins || 0) : 0;
    const localPlays = stats ? (stats.plays || 0) : 0;
    pool.push({
      name: `${localName} (YOU)`,
      avatar: localAvatar,
      wins: localWins,
      plays: localPlays,
      rank: 1, // rank #1 local player!
      isOnline: true
    });

    // Add online players from database if available
    const room = lobbyRooms[currentRoomIndex];
    if (room && room.players) {
      room.players.forEach(p => {
        if (!pool.some(x => x.name === p.name)) {
          pool.push({
            name: p.name,
            avatar: p.avatar || 1,
            wins: parseInt(p.wins) || 0,
            plays: parseInt(p.plays) || 0,
            rank: p.rank || 100,
            isOnline: true
          });
        }
      });
    }

    // Sort by wins (descending), then winrate (descending)
    pool.sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      const rateA = a.plays > 0 ? (a.wins / a.plays) : 0;
      const rateB = b.plays > 0 ? (b.wins / b.plays) : 0;
      return rateB - rateA;
    });

    // Take top 100
    const top100 = pool.slice(0, 100);

    // Dynamic announcement banner for local player's achievement
    const banner = document.getElementById('leaderboard-announce-banner');
    if (banner) {
      const localName = gameState.profileUsername || 'Player';
      const localPlayerIndex = top100.findIndex(p => p.name.includes('(YOU)') || p.name === `${localName} (YOU)` || p.name === localName);
      const localRank = localPlayerIndex !== -1 ? localPlayerIndex + 1 : -1;

      if (localRank !== -1) {
        banner.style.display = 'block';
        let msg = '';
        let borderColor = 'rgba(255,255,255,0.1)';
        let textColor = 'var(--text-primary)';
        let bgColor = 'rgba(255,255,255,0.02)';

        if (localRank === 1) {
          msg = `🏆 SUPREME GRANDMASTER! Rank #1: YOU ARE THE ULTIMATE CHAMPION OF THE NEO-GRID ARENA! EXTRAORDINARY AND UNMATCHED SKILL!`;
          borderColor = '#ffd700';
          textColor = '#ffd700';
          bgColor = 'rgba(255, 215, 0, 0.15)';
        } else if (localRank === 2) {
          msg = `🥈 SILVER DOMINATOR! Rank #2: SECOND ONLY TO THE LEADER! UNBELIEVABLE TACTICAL MASTERY & CAPABILITY!`;
          borderColor = '#c0c0c0';
          textColor = '#e5e4e2';
          bgColor = 'rgba(229, 228, 226, 0.15)';
        } else if (localRank === 3) {
          msg = `🥉 BRONZE CHAMPION! Rank #3: MASTERCLASS TACTICAL INSTINCTS! OUTSTANDING STRATEGIC PROWESS!`;
          borderColor = '#cd7f32';
          textColor = '#cd7f32';
          bgColor = 'rgba(205, 127, 50, 0.15)';
        } else if (localRank <= 10) {
          msg = `🔥 LEGENDARY OPERATOR! Rank #${localRank}: YOU HAVE CRACKED THE COVETED TOP 10! AN ABSOLUTELY ELITE PERFECTOR!`;
          borderColor = 'var(--glow-pink)';
          textColor = 'var(--glow-pink)';
          bgColor = 'rgba(255, 0, 127, 0.1)';
        } else if (localRank <= 25) {
          msg = `⚡ ELITE WARRIOR! Rank #${localRank}: YOU ARE IN THE TOP 25! UNREAL COMBAT INTELLECT!`;
          borderColor = 'var(--glow-cyan)';
          textColor = 'var(--glow-cyan)';
          bgColor = 'rgba(0, 242, 254, 0.1)';
        } else if (localRank <= 50) {
          msg = `🚀 ARENA RISING STAR! Rank #${localRank}: YOU'VE BROKEN INTO THE TOP 50 OPERATORS! KEEP ASCENDING!`;
          borderColor = 'rgba(255, 255, 255, 0.2)';
          textColor = 'var(--text-primary)';
          bgColor = 'rgba(255, 255, 255, 0.05)';
        } else {
          msg = `🎉 CONGRATULATIONS! Rank #${localRank}: YOU HAVE SUCCESSFULLY ENTERED INTO THE ACHIEVERS BOARD!`;
          borderColor = 'rgba(255, 255, 255, 0.1)';
          textColor = 'var(--text-secondary)';
          bgColor = 'rgba(255, 255, 255, 0.02)';
        }

        banner.innerText = msg;
        banner.style.borderColor = borderColor;
        banner.style.color = textColor;
        banner.style.background = bgColor;

        // Trigger confetti one time for entering the achievers board!
        if (typeof startConfetti === 'function') {
          startConfetti();
        }
      } else {
        banner.style.display = 'none';
      }
    }

    top100.forEach((p, idx) => {
      const card = document.createElement('div');
      card.style.display = 'flex';
      card.style.alignItems = 'center';
      card.style.justifyContent = 'space-between';
      card.style.padding = '0.5rem 0.75rem';
      card.style.border = '1px solid rgba(255, 255, 255, 0.03)';
      card.style.borderRadius = '8px';
      card.style.background = p.isOnline ? 'rgba(0, 242, 254, 0.06)' : 'rgba(255, 255, 255, 0.02)';
      if (p.isOnline) {
        card.style.borderColor = 'rgba(0, 242, 254, 0.2)';
      }

      const winRate = p.plays > 0 ? Math.round((p.wins / p.plays) * 100) : 0;

      // Render rank badges (Gold, Silver, Bronze, default)
      let rankColor = 'var(--text-secondary)';
      let rankText = `#${idx + 1}`;
      if (idx === 0) rankColor = '#ffd700'; // Gold
      else if (idx === 1) rankColor = '#c0c0c0'; // Silver
      else if (idx === 2) rankColor = '#cd7f32'; // Bronze

      // Render avatar SVG or placeholder
      let avatarMarkup = '';
      if (typeof window.getAvatarSVG === 'function') {
        avatarMarkup = window.getAvatarSVG(p.avatar);
      } else {
        avatarMarkup = `<span style="font-size: 1rem;">👤</span>`;
      }

      card.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.6rem; min-width: 0; flex: 1;">
          <span style="font-family: var(--font-title); font-size: 0.85rem; font-weight: bold; color: ${rankColor}; width: 2.2rem; flex-shrink: 0;">${rankText}</span>
          <div style="width: 24px; height: 24px; flex-shrink: 0; border-radius: 50%; overflow: hidden; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.1);">
            ${avatarMarkup}
          </div>
          <span style="font-weight: bold; font-size: 0.82rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${p.isOnline ? 'var(--glow-cyan)' : 'var(--text-primary)'};">${p.name}</span>
        </div>
        <div style="display: flex; gap: 0.8rem; font-size: 0.72rem; color: var(--text-secondary); align-items: center; flex-shrink: 0;">
          <span>Wins: <strong style="color: var(--glow-cyan);">${p.wins}</strong></span>
          <span>Plays: <strong>${p.plays}</strong></span>
          <span style="color: #ffc107; font-weight: bold;">${winRate}% WR</span>
        </div>
      `;
      leaderboardList.appendChild(card);
    });
  }
})();

