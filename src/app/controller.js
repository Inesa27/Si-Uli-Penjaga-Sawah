class GameController {
  constructor(game, canvasElement) {
    this._game = game;
    this._canvas = canvasElement;
    this._touchStart = null;

    this._pauseButton = document.getElementById("pause-button");
    this._muteButton = document.getElementById("mute-button");
    this._ratTestButton = document.getElementById("rat-test-button");
    this._volumeSlider = document.getElementById("volume-slider");
    this._volumeValue = document.getElementById("volume-value");
    this._touchControls = document.getElementById("touch-controls");
    this._gameShell = document.getElementById("game-shell");

    this._bindGlobalAudioUnlock();
    this._bindAudioControls();
    this._bindDirectionControls();
    this._bindSwipe();
    this.refresh();
  }

  _bindGlobalAudioUnlock() {
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target === this._ratTestButton) return;
        this._game.handleUserGesture();
      },
      { capture: true, passive: true }
    );
  }

  refresh() {
    const settings = this._game.getAudioSettings();
    const canPause = this._game.canTogglePause();

    this._pauseButton.hidden = !canPause;
    this._touchControls.hidden = !this._game.canControlDirection();
    this._gameShell.dataset.state = this._game.getState();
    this._pauseButton.disabled = !canPause;
    this._pauseButton.textContent = this._game.isManuallyPaused()
      ? "Lanjut"
      : "Jeda";

    this._muteButton.textContent = settings.muted ? "Unmute" : "Mute";
    this._muteButton.setAttribute("aria-pressed", String(settings.muted));
    this._ratTestButton.disabled = settings.muted;

    const sliderValue = String(Math.round(settings.volume * 100));
    if (this._volumeSlider.value !== sliderValue) {
      this._volumeSlider.value = sliderValue;
    }
    this._volumeValue.textContent = `${sliderValue}%`;
  }

  _bindAudioControls() {
    this._pauseButton.addEventListener("click", () => {
      this._game.handleUserGesture();
      this._game.togglePause();
      this.refresh();
    });

    this._muteButton.addEventListener("click", () => {
      this._game.handleUserGesture();
      this._game.toggleMute();
      this.refresh();
    });

    this._ratTestButton.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      this._game.playRatSoundTest();
    });

    this._volumeSlider.addEventListener("input", (event) => {
      this._game.handleUserGesture();
      this._game.setVolume(Number(event.target.value) / 100);
      this.refresh();
    });
  }

  _bindDirectionControls() {
    const buttons = document.querySelectorAll("[data-direction]");
    for (const button of buttons) {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        this._game.handleUserGesture();

        const directions = {
          up: [0, -1],
          down: [0, 1],
          left: [-1, 0],
          right: [1, 0]
        };
        const direction = directions[button.dataset.direction];
        if (direction) this._game.handleDirection(direction[0], direction[1]);
      });
    }
  }

  _bindSwipe() {
    this._canvas.addEventListener("touchstart", (event) => {
      if (!event.touches.length) return;
      const touch = event.touches[0];
      this._touchStart = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });

    this._canvas.addEventListener("touchend", (event) => {
      if (!this._touchStart || !event.changedTouches.length) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - this._touchStart.x;
      const deltaY = touch.clientY - this._touchStart.y;
      this._touchStart = null;

      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 30) return;

      this._game.handleUserGesture();
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        this._game.handleDirection(deltaX > 0 ? 1 : -1, 0);
      } else {
        this._game.handleDirection(0, deltaY > 0 ? 1 : -1);
      }
    }, { passive: true });
  }
}
