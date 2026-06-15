class AudioManager {
  constructor(assets) {
    this._sounds = assets.sounds;
    this._storySounds = assets.storySounds;
    this._storageKey = GAME_CONFIG.storageKeys.audio;
    this._volume = 0.65;
    this._muted = false;
    this._musicMode = null;
    this._currentStoryIndex = -1;
    this._storyShouldPlay = false;
    this._lastStoryRetryAt = 0;
    this._storyAccentTimers = [];
    this._pendingRatIntensity = null;
    this._ratAudioElement = this._createRatAudioElement();
    this._ratAudioPrimed = false;
    this._ratAudioRequestId = 0;

    this._loadPreferences();
    this._applyVolumes();
  }

  unlock() {
    this._unlockRatAudioElement();

    const context = getAudioContext();
    const unlockTasks = [];

    if (context.state !== "running") {
      unlockTasks.push(context.resume());
    }
    if (typeof userStartAudio === "function") {
      unlockTasks.push(userStartAudio());
    }

    if (context.state === "running") {
      this._flushPendingRatSound();
      return;
    }

    Promise.all(
      unlockTasks.map((task) => Promise.resolve(task).catch(() => null))
    ).then(() => this._flushPendingRatSound());
  }

  getSettings() {
    return {
      muted: this._muted,
      volume: this._volume
    };
  }

  toggleMute() {
    this._muted = !this._muted;
    this._savePreferences();
    this._applyVolumes();
    return this._muted;
  }

  setVolume(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;

    this._volume = constrain(parsed, 0, 1);
    this._savePreferences();
    this._applyVolumes();
  }

  startStory(index) {
    this.stopStory();
    this.stopGameplayMusic();
    this._musicMode = "story";

    const ambience = this._sounds.bsstory;
    if (ambience && !ambience.isPlaying()) ambience.loop();

    const dub = this._storySounds[index];
    if (dub) {
      this._currentStoryIndex = index;
      this._storyShouldPlay = true;
      this._lastStoryRetryAt = 0;
      dub.play();
    }

    this._applyVolumes();
    this._scheduleStoryAccents(index);
  }

  stopStory() {
    this._clearStoryAccents();
    if (this._currentStoryIndex >= 0) {
      const current = this._storySounds[this._currentStoryIndex];
      if (current && current.isPlaying()) current.stop();
    }
    this._currentStoryIndex = -1;
    this._storyShouldPlay = false;
  }

  ensureStoryPlayback(index) {
    if (!this._storyShouldPlay || this._currentStoryIndex !== index) return;

    const sound = this._storySounds[index];
    if (!sound || sound.isPlaying()) return;

    const context = getAudioContext();
    if (context.state !== "running") return;

    const ambience = this._sounds.bsstory;
    if (ambience && !ambience.isPlaying()) ambience.loop();

    const currentTime = sound.currentTime();
    const duration = sound.duration();
    if (duration > 0 && currentTime >= duration - 0.1) {
      this._storyShouldPlay = false;
      return;
    }

    const now = Date.now();
    if (currentTime < 0.1 && now - this._lastStoryRetryAt >= 500) {
      this._lastStoryRetryAt = now;
      sound.play();
    }
  }

  getStoryTime(index) {
    const sound = this._storySounds[index];
    if (!sound || typeof sound.currentTime !== "function") return 0;
    return sound.currentTime();
  }

  startGameplayMusic() {
    this.stopStory();
    this.stopStoryAmbience();
    this._musicMode = "gameplay";

    const music = this._sounds.bgMusic;
    if (music && !music.isPlaying()) music.loop();
    this._applyVolumes();
  }

  startEndingMusic() {
    this.stopStory();
    this.stopStoryAmbience();
    this.stopGameplayMusic();
    this._musicMode = "ending";

    const music = this._sounds.bgMusic;
    if (music && !music.isPlaying()) music.loop();
    this._applyVolumes();
  }

  stopGameplayMusic() {
    const music = this._sounds.bgMusic;
    if (music && music.isPlaying()) music.stop();
    if (this._musicMode === "gameplay") this._musicMode = null;
  }

  stopStoryAmbience() {
    const ambience = this._sounds.bsstory;
    if (ambience && ambience.isPlaying()) ambience.stop();
    if (this._musicMode === "story") this._musicMode = null;
  }

  playEffect(name) {
    const sound = this._sounds[name];
    if (sound) sound.play();
  }

  playRatSqueak(intensity = 1) {
    const master = this._getAudibleMaster();
    if (master <= 0) return false;

    if (this._ratAudioElement) {
      return this._playRatAudioElement(intensity);
    }

    const context = getAudioContext();
    if (!context || context.state !== "running") {
      this._pendingRatIntensity = Math.max(
        this._pendingRatIntensity || 0,
        intensity
      );
      this._markRatAudioState("blocked");
      return false;
    }

    const recordedSqueak = this._sounds.ratSqueak;
    if (recordedSqueak) {
      if (recordedSqueak.isPlaying()) return true;
      if (
        typeof recordedSqueak.isLoaded === "function" &&
        !recordedSqueak.isLoaded()
      ) {
        this._markRatAudioState("not-loaded");
        return false;
      }

      const rate = typeof random === "function"
        ? random(0.96, 1.04)
        : 1;
      recordedSqueak.rate(rate);
      recordedSqueak.setVolume(
        master * GAME_CONFIG.audioMix.ratSqueak * intensity,
        0.02
      );
      this._duckGameplayMusic();
      recordedSqueak.onended(() => {
        this._markRatAudioState("idle");
        this._applyVolumes();
      });
      recordedSqueak.play();
      this._pendingRatIntensity = null;
      this._markRatAudioState("playing");
      return true;
    }

    const volume = master * GAME_CONFIG.audioMix.ratSqueak * intensity;
    this._playTone(context, {
      type: "sine",
      startFrequency: 980,
      endFrequency: 1540,
      startOffset: 0,
      duration: 0.09,
      volume
    });
    this._playTone(context, {
      type: "sine",
      startFrequency: 1220,
      endFrequency: 760,
      startOffset: 0.105,
      duration: 0.12,
      volume: volume * 0.82
    });
    this._pendingRatIntensity = null;
    this._markRatAudioState("fallback");
    return true;
  }

  playWitchAccent(intensity = 1) {
    const master = this._getAudibleMaster();
    if (master <= 0) return false;

    const context = getAudioContext();
    if (!context || context.state !== "running") return false;

    const volume = master * GAME_CONFIG.audioMix.witchAccent * intensity;
    this._playTone(context, {
      type: "sawtooth",
      startFrequency: 155,
      endFrequency: 78,
      startOffset: 0,
      duration: 0.72,
      volume
    });
    this._playTone(context, {
      type: "sine",
      startFrequency: 230,
      endFrequency: 116,
      startOffset: 0.08,
      duration: 0.62,
      volume: volume * 0.48
    });
    return true;
  }

  stopAll() {
    this.stopStory();
    this.stopStoryAmbience();
    this.stopGameplayMusic();

    for (const sound of Object.values(this._sounds)) {
      if (sound && sound.isPlaying()) sound.stop();
    }
    if (this._ratAudioElement) {
      this._ratAudioElement.pause();
      this._ratAudioElement.currentTime = 0;
    }
    this._musicMode = null;
  }

  _scheduleStoryAccents(index) {
    const schedule = index === 0
      ? [
          { delay: 1600, type: "rat", intensity: 0.72 },
          { delay: 7600, type: "rat", intensity: 0.58 }
        ]
      : [
          { delay: 900, type: "witch", intensity: 0.62 },
          { delay: 5900, type: index === 2 ? "rat" : "witch", intensity: 0.52 }
        ];

    for (const accent of schedule) {
      const timer = setTimeout(() => {
        this._playStoryAccent(accent, 3);
      }, accent.delay);
      this._storyAccentTimers.push(timer);
    }
  }

  _playStoryAccent(accent, retriesRemaining) {
    if (this._musicMode !== "story") return;

    const played = accent.type === "rat"
      ? this.playRatSqueak(accent.intensity)
      : this.playWitchAccent(accent.intensity);
    if (played || retriesRemaining <= 0) return;

    const retryTimer = setTimeout(() => {
      this._playStoryAccent(accent, retriesRemaining - 1);
    }, GAME_CONFIG.ratSoundRetryMs);
    this._storyAccentTimers.push(retryTimer);
  }

  _clearStoryAccents() {
    for (const timer of this._storyAccentTimers) clearTimeout(timer);
    this._storyAccentTimers = [];
  }

  _getAudibleMaster() {
    return this._muted ? 0 : this._volume;
  }

  _createRatAudioElement() {
    if (typeof Audio === "undefined") return null;

    const audio = new Audio("assets/audio/sfx/rat-squeak-short.wav?v=1");
    audio.preload = "auto";
    audio.playsInline = true;
    audio.addEventListener("ended", () => {
      this._markRatAudioState("idle");
      this._applyVolumes();
    });
    audio.addEventListener("error", () => {
      this._markRatAudioState("html-error");
    });
    audio.load();
    return audio;
  }

  _unlockRatAudioElement() {
    if (!this._ratAudioElement) return;

    if (this._pendingRatIntensity !== null) {
      const intensity = this._pendingRatIntensity;
      this._pendingRatIntensity = null;
      this._playRatAudioElement(intensity);
      return;
    }
    if (this._ratAudioPrimed) return;

    const audio = this._ratAudioElement;
    const requestId = ++this._ratAudioRequestId;
    audio.volume = 0;
    audio.currentTime = 0;
    const playRequest = audio.play();
    if (!playRequest || typeof playRequest.then !== "function") return;

    playRequest.then(() => {
      if (requestId !== this._ratAudioRequestId) return;
      window.setTimeout(() => {
        if (requestId !== this._ratAudioRequestId) return;
        if (audio.volume > 0) {
          this._ratAudioPrimed = true;
          return;
        }
        audio.pause();
        audio.currentTime = 0;
        this._ratAudioPrimed = true;
        this._applyVolumes();
        this._markRatAudioState("ready");
      }, 35);
    }).catch(() => {
      if (requestId !== this._ratAudioRequestId) return;
      this._markRatAudioState("blocked");
    });
  }

  _playRatAudioElement(intensity) {
    const audio = this._ratAudioElement;
    if (!audio) return false;

    const requestId = ++this._ratAudioRequestId;
    audio.pause();
    audio.currentTime = 0;
    audio.playbackRate = typeof random === "function"
      ? random(0.97, 1.04)
      : 1;
    audio.volume = constrain(
      this._getAudibleMaster() * GAME_CONFIG.audioMix.ratSqueak * intensity,
      0,
      1
    );

    this._duckGameplayMusic();
    this._markRatAudioState("starting");
    const playRequest = audio.play();
    if (!playRequest || typeof playRequest.then !== "function") {
      this._markRatAudioState("playing");
      return true;
    }

    playRequest.then(() => {
      if (requestId !== this._ratAudioRequestId) return;
      this._pendingRatIntensity = null;
      this._ratAudioPrimed = true;
      this._markRatAudioState("playing");
    }).catch(() => {
      if (requestId !== this._ratAudioRequestId) return;
      if (this._playRatSoundWithP5(intensity)) return;

      this._pendingRatIntensity = Math.max(
        this._pendingRatIntensity || 0,
        intensity
      );
      this._markRatAudioState("blocked");
      this._applyVolumes();
    });
    return true;
  }

  _playRatSoundWithP5(intensity) {
    const context = getAudioContext();
    const sound = this._sounds.ratSqueak;
    if (!context || context.state !== "running" || !sound) return false;
    if (typeof sound.isLoaded === "function" && !sound.isLoaded()) return false;

    if (typeof sound.playMode === "function") sound.playMode("restart");
    sound.rate(typeof random === "function" ? random(0.97, 1.04) : 1);
    sound.setVolume(
      this._getAudibleMaster() * GAME_CONFIG.audioMix.ratSqueak * intensity,
      0.02
    );
    this._duckGameplayMusic();
    sound.onended(() => {
      this._markRatAudioState("idle");
      this._applyVolumes();
    });
    sound.play();
    this._pendingRatIntensity = null;
    this._markRatAudioState("p5-playing");
    return true;
  }

  _flushPendingRatSound() {
    if (this._pendingRatIntensity === null) return;

    const intensity = this._pendingRatIntensity;
    this._pendingRatIntensity = null;
    this.playRatSqueak(intensity);
  }

  _markRatAudioState(state) {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.ratAudio = state;
  }

  _duckGameplayMusic() {
    if (this._musicMode !== "gameplay") return;

    const music = this._sounds.bgMusic;
    if (!music) return;

    const duckedVolume = this._getAudibleMaster() *
      GAME_CONFIG.audioMix.gameplayMusic * 0.38;
    music.setVolume(duckedVolume, 0.12);
  }

  _playTone(context, options) {
    const now = context.currentTime;
    const startAt = now + options.startOffset;
    const stopAt = startAt + options.duration;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = options.type;
    oscillator.frequency.setValueAtTime(options.startFrequency, startAt);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(30, options.endFrequency),
      stopAt
    );

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, options.volume),
      startAt + Math.min(0.025, options.duration * 0.25)
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(stopAt + 0.02);
  }

  _loadPreferences() {
    try {
      const stored = localStorage.getItem(this._storageKey);
      if (!stored) return;

      const preferences = JSON.parse(stored);
      if (typeof preferences.muted === "boolean") {
        this._muted = preferences.muted;
      }
      if (Number.isFinite(preferences.volume)) {
        this._volume = Math.max(0, Math.min(1, preferences.volume));
      }
    } catch (error) {
      console.warn("Pengaturan audio tidak dapat dibaca.", error);
    }
  }

  _savePreferences() {
    try {
      localStorage.setItem(this._storageKey, JSON.stringify({
        muted: this._muted,
        volume: this._volume
      }));
    } catch (error) {
      console.warn("Pengaturan audio tidak dapat disimpan.", error);
    }
  }

  _applyVolumes() {
    const master = this._muted ? 0 : this._volume;
    const mix = GAME_CONFIG.audioMix;

    if (this._sounds.bsstory) {
      this._sounds.bsstory.setVolume(
        master * (this._musicMode === "story" ? mix.storyAmbience : 0)
      );
    }
    if (this._sounds.bgMusic) {
      const relativeMusicVolume = this._musicMode === "gameplay"
        ? mix.gameplayMusic
        : this._musicMode === "ending"
          ? mix.endingMusic
          : 0;
      this._sounds.bgMusic.setVolume(master * relativeMusicVolume);
    }
    if (this._sounds.ratSqueak) {
      this._sounds.ratSqueak.setVolume(master * mix.ratSqueak);
    }
    if (this._ratAudioElement && this._ratAudioElement.paused) {
      this._ratAudioElement.volume = master * mix.ratSqueak;
    }

    for (const [name, relativeVolume] of Object.entries(mix.effects)) {
      if (this._sounds[name]) {
        this._sounds[name].setVolume(master * relativeVolume);
      }
    }

    for (const dub of this._storySounds) {
      if (dub) dub.setVolume(master * mix.storyNarration);
    }
  }
}
