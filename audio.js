// --- SYNTHESIZERS (AUDIO) ---
let audioCtx = null;
let ambientSynthNodes = null;
let musicMainGainNode = null;
let currentAudioElement = null;
let audioSourceNode = null;
let pendingMusicTrack = null;

function initAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported:", e);
    }
  }
}

// Automatically unlock AudioContext and play pending music on first user gesture
function unlockAudioContext() {
  initAudio();
  if (audioCtx) {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        removeAudioUnlockListeners();
        if (pendingMusicTrack) {
          startAmbientMusic(pendingMusicTrack);
          pendingMusicTrack = null;
        }
      }).catch(err => {
        console.log("AudioContext resume failed:", err);
      });
    } else {
      removeAudioUnlockListeners();
      if (pendingMusicTrack) {
        startAmbientMusic(pendingMusicTrack);
        pendingMusicTrack = null;
      }
    }
  }
}

function removeAudioUnlockListeners() {
  const events = ['click', 'touchstart', 'keydown'];
  events.forEach(event => {
    document.removeEventListener(event, unlockAudioContext);
  });
}

// Add user interaction event listeners to resolve Chrome Autoplay Policy warning
const unlockEvents = ['click', 'touchstart', 'keydown'];
unlockEvents.forEach(event => {
  document.addEventListener(event, unlockAudioContext, { passive: true });
});

function playSound(type) {
  if (!gameState.soundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  if (audioCtx.state === 'suspended') {
    try {
      audioCtx.resume().catch(e => console.log("AudioContext resume deferred until user interaction"));
    } catch (e) {
      console.log("AudioContext resume error caught inside playSound:", e);
    }
  }

  const vol = gameState.soundVolume !== undefined ? gameState.soundVolume : 0.5;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'click-x') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
    gain.gain.setValueAtTime(0.15 * vol, now);
    gain.gain.linearRampToValueAtTime(0.01 * vol, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'click-o') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.1);
    gain.gain.setValueAtTime(0.15 * vol, now);
    gain.gain.linearRampToValueAtTime(0.01 * vol, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'win') {
    const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    frequencies.forEach((freq, index) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + index * 0.08);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.1 * vol, now + index * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001 * vol, now + 0.6 + index * 0.08);
      o.start(now + index * 0.08);
      o.stop(now + 0.6 + index * 0.08);
    });
  } else if (type === 'draw') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.3);
    gain.gain.setValueAtTime(0.1 * vol, now);
    gain.gain.linearRampToValueAtTime(0.001 * vol, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'reset') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.25);
    gain.gain.setValueAtTime(0.1 * vol, now);
    gain.gain.linearRampToValueAtTime(0.001 * vol, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'buzzer') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    gain.gain.setValueAtTime(0.15 * vol, now);
    gain.gain.linearRampToValueAtTime(0.001 * vol, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}

// Multi-Track ambient sound loop generator
function startAmbientMusic(track) {
  if (track === 'off') {
    stopAmbientMusic();
    pendingMusicTrack = null;
    return;
  }

  initAudio();
  if (!audioCtx || audioCtx.state === 'suspended') {
    pendingMusicTrack = track;
    return;
  }

  // Stop any existing tracks
  stopAmbientMusic();

  try {
    musicMainGainNode = audioCtx.createGain();
    musicMainGainNode.gain.setValueAtTime(gameState.musicVolume * 0.45, audioCtx.currentTime);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, audioCtx.currentTime);

    musicMainGainNode.connect(filter);
    filter.connect(audioCtx.destination);
  } catch (e) {
    console.log("Failed to build Web Audio node graph:", e);
  }

  let filename = '';
  if (track === 'eternal') filename = 'mixkit-love-is-eternal-37.mp3';
  else if (track === 'lullaby') filename = 'mixkit-lullaby-night-531.mp3';
  else if (track === 'serene') filename = 'mixkit-serene-moments-27.mp3';
  else if (track === 'yoga') filename = 'mixkit-yoga-song-444.mp3';

  if (filename) {
    currentAudioElement = new Audio(`music/${filename}`);
    currentAudioElement.loop = true;

    const isLocalFile = window.location.protocol === 'file:';
    if (!isLocalFile) {
      try {
        if (audioCtx && audioCtx.state !== 'suspended') {
          audioSourceNode = audioCtx.createMediaElementSource(currentAudioElement);
          audioSourceNode.connect(musicMainGainNode);
        }
      } catch (e) {
        console.warn("Failed to create Web Audio MediaElementSource:", e);
      }
    }

    currentAudioElement.volume = gameState.musicVolume * 0.45;
    currentAudioElement.play().catch(err => {
      console.log("Autoplay blocked by browser policy. Music will start on user interaction.");
    });
  }
}

function stopAmbientMusic() {
  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.src = '';
    } catch (e) {}
    currentAudioElement = null;
  }
  if (audioSourceNode) {
    try {
      audioSourceNode.disconnect();
    } catch (e) {}
    audioSourceNode = null;
  }
  if (musicMainGainNode) {
    try {
      musicMainGainNode.disconnect();
    } catch (e) {}
    musicMainGainNode = null;
  }
}
