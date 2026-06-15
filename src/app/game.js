class GameManager {
  constructor(assets) {
    this._assets = assets;
    this._assetManager = new AssetManager(assets);
    this._sprites = this._assetManager.sprites;
    this._audio = new AudioManager(assets);
    this._ui = new UI();
    this._canvasKit = new CanvasKit();
    this._environment = new EnvironmentRenderer();
    this._progress = new ProgressTracker(GAME_CONFIG.storageKeys.records);

    this._targetLength = GAME_CONFIG.targetLength;
    this._levels = createLevelConfig(this._assets.bgLevels);

    this._state = GAME_STATES.START_MENU;
    this._storyIndex = 0;
    this._showReadyBox = false;
    this._fadeAlpha = 0;
    this._storyBlinkRemainingMs = 0;
    this._endingElapsedMs = 0;
    this._toastText = "";
    this._toastRemainingMs = 0;
    this._answerFeedback = null;

    this._initializeSession();
  }

  render() {
    this._drawBackground();
  }

  update() {
    const frameDelta = Math.min(
      Number.isFinite(deltaTime) ? deltaTime : 16.67,
      100
    );

    cursor(ARROW);

    if (this._state === GAME_STATES.START_MENU) {
      const action = this._ui.displayStartMenu();
      if (action === "story") this._enterStory(0);
    } else if (this._state === GAME_STATES.STORY) {
      this._updateStory(frameDelta);
    } else if (this._state === GAME_STATES.PLAYING) {
      this._progress.tick(frameDelta);
      this._updateFoodQueue(frameDelta);
      this._updateGameplayAmbience(frameDelta);
      this._updateGame(frameDelta);
      this._drawGameplayScene();
    } else if (this._state === GAME_STATES.QUESTION) {
      this._drawGameplayScene();
      this._ui.displayQuestion(this._question, this);
    } else if (this._state === GAME_STATES.ANSWER_FEEDBACK) {
      this._drawGameplayScene();
      this._ui.displayQuestion(this._question, this, this._answerFeedback);
      this._updateAnswerFeedback(frameDelta);
    } else if (this._state === GAME_STATES.PAUSED) {
      this._drawGameplayScene();
      this._ui.displayPause();
    } else if (this._state === GAME_STATES.GAME_OVER) {
      this._drawGameplayScene();
      const action = this._ui.displayGameOver(this._getSummary());
      if (action === "retry") this.restartGame();
    } else if (this._state === GAME_STATES.ENDING) {
      this._endingElapsedMs += frameDelta;
      const action = this._ui.displayEnding(
        this._getSummary(),
        this._assets.endingImage,
        this._endingElapsedMs
      );
      if (action === "retry") this.restartGame();
    }

    if (this._toastRemainingMs > 0 && this._state !== GAME_STATES.STORY) {
      this._ui.displayToast(this._toastText, this._toastRemainingMs);
      this._toastRemainingMs = Math.max(
        0,
        this._toastRemainingMs - frameDelta
      );
    }
  }

  handleUserGesture() {
    this._audio.unlock();
  }

  handleInput(kCode) {
    if (this._state === GAME_STATES.STORY && kCode === ENTER) {
      this.nextStory();
      return;
    }

    if (kCode === 80 || kCode === ESCAPE) {
      this.togglePause();
      return;
    }

    if (this._state !== GAME_STATES.PLAYING) return;

    if (kCode === UP_ARROW || kCode === 87) {
      this.handleDirection(0, -1);
    } else if (kCode === DOWN_ARROW || kCode === 83) {
      this.handleDirection(0, 1);
    } else if (kCode === LEFT_ARROW || kCode === 65) {
      this.handleDirection(-1, 0);
    } else if (kCode === RIGHT_ARROW || kCode === 68) {
      this.handleDirection(1, 0);
    }
  }

  handleDirection(x, y) {
    if (this._state === GAME_STATES.PLAYING) {
      this._snake.changeDirection(x, y);
    }
  }

  canTogglePause() {
    return (
      this._state === GAME_STATES.PLAYING ||
      this._state === GAME_STATES.PAUSED
    );
  }

  canControlDirection() {
    return this._state === GAME_STATES.PLAYING;
  }

  isManuallyPaused() {
    return this._state === GAME_STATES.PAUSED;
  }

  togglePause() {
    if (this._state === GAME_STATES.PLAYING) {
      this._state = GAME_STATES.PAUSED;
    } else if (this._state === GAME_STATES.PAUSED) {
      this._state = GAME_STATES.PLAYING;
    }
  }

  getAudioSettings() {
    return this._audio.getSettings();
  }

  getState() {
    return this._state;
  }

  toggleMute() {
    this._audio.toggleMute();
  }

  setVolume(value) {
    this._audio.setVolume(value);
  }

  playRatSoundTest() {
    return this._audio.playRatSqueak(1);
  }

  handleResize() {
    this._ui.updateLayout();
    this._snake.fitToGrid(this._ui.cols, this._ui.rows);
    for (const item of this._foods) this._relocateFood(item);
  }

  nextStory() {
    if (this._state !== GAME_STATES.STORY) return;

    this._audio.stopStory();
    if (this._storyIndex < this._assets.storyImages.length - 1) {
      this._storyIndex++;
      this._showReadyBox = false;
      this._fadeAlpha = 0;
      this._storyBlinkRemainingMs = GAME_CONFIG.storyBlinkMs;
      this._audio.startStory(this._storyIndex);
    } else {
      this._showReadyBox = true;
    }
  }

  replayStory() {
    if (this._state !== GAME_STATES.STORY) return;
    this._enterStory(0);
  }

  skipStory() {
    if (this._state === GAME_STATES.STORY) this._startGameplay();
  }

  submitAnswer(answer) {
    if (this._state !== GAME_STATES.QUESTION) return;

    const isCorrect = this._question.checkAnswer(answer);
    this._progress.recordAnswer(isCorrect);

    if (isCorrect) {
      this._snake.grow();
      this._audio.playEffect("eat");
      this._audio.playEffect("correct");
    } else {
      this._snake.shrink();
      this._audio.playEffect("wrong");
    }

    this._answerFeedback = {
      selectedAnswer: answer,
      correctAnswer: this._question.getCorrectAnswer(),
      isCorrect,
      remainingMs: GAME_CONFIG.answerFeedbackMs
    };
    this._state = GAME_STATES.ANSWER_FEEDBACK;
  }

  restartGame() {
    this.handleUserGesture();
    this._audio.stopAll();
    this._initializeSession();
    this._startGameplay();
  }

  _initializeSession() {
    this._snake = new Snake(this._ui, this._sprites);
    this._question = new Question();
    this._foods = [];
    this._moveAccumulatorMs = 0;
    this._clockLimit = GAME_CONFIG.initialMoveFrames;
    this._currentLevelIndex = 0;
    this._answerFeedback = null;
    this._foodSpawnRemainingMs = 0;
    this._nextRatSoundMs = this._randomRatSoundDelay();
    this._progress.reset();

    this._createFood();
    this._scheduleFoodSpawn();
  }

  _createFood() {
    if (this._foods.length >= GAME_CONFIG.foodQueueSize) return;

    const item = new Food(this._sprites, this._ui);
    this._foods.push(item);
    this._relocateFood(item);
    this._syncFoodQueue();
    if (this._state === GAME_STATES.PLAYING) {
      this._audio.playRatSqueak(0.8);
    }
  }

  _relocateFood(item) {
    const occupiedFoods = this._foods
      .filter((other) => other !== item)
      .map((other) => other.position);

    item.generateRandomPosition(
      this._snake.getBody(),
      this._ui.cols,
      this._ui.rows,
      occupiedFoods
    );
  }

  _drawBackground() {
    if (this._state === GAME_STATES.STORY) return;

    const level = this._levels[this._currentLevelIndex] || this._levels[0];
    if (level.bg) {
      this._canvasKit.coverImage(level.bg);
      this._environment.render(this._currentLevelIndex);
    }
  }

  _drawGameplayScene() {
    this._snake.draw();
    for (const item of this._foods) item.draw();

    const toScreenPosition = (position) => ({
      x: (position.x + 0.5) * this._ui.cellSize,
      y: (position.y + 0.5) * this._ui.cellSize
    });
    const objectPositions = [
      ...this._snake.getBody().map(toScreenPosition),
      ...this._foods
        .filter((item) => item.isVisible())
        .map((item) => toScreenPosition(item.position))
    ];

    this._ui.displayInfo({
      length: this._snake.getLength(),
      targetLength: this._targetLength,
      ratsEaten: this._progress.ratsEaten,
      quizIn: GAME_CONFIG.quizEvery -
        (this._progress.ratsEaten % GAME_CONFIG.quizEvery),
      elapsedMs: this._progress.elapsedMs,
      level: this._levels[this._currentLevelIndex],
      levelIndex: this._currentLevelIndex,
      levelCount: this._levels.length,
      objectPositions
    });
  }

  _updateStory(frameDelta) {
    this._audio.ensureStoryPlayback(this._storyIndex);
    const storyTime = this._audio.getStoryTime(this._storyIndex);
    const subtitle = this._getSubtitle(this._storyIndex, storyTime);
    const action = this._ui.displayStory({
      image: this._assets.storyImages[this._storyIndex],
      showReady: this._showReadyBox,
      alpha: this._fadeAlpha,
      subtitle,
      currentTime: storyTime,
      blinkRemainingMs: this._storyBlinkRemainingMs,
      storyIndex: this._storyIndex,
      storyCount: this._assets.storyImages.length
    });

    this._fadeAlpha = Math.min(255, this._fadeAlpha + frameDelta * 0.3);
    this._storyBlinkRemainingMs = Math.max(
      0,
      this._storyBlinkRemainingMs - frameDelta
    );

    if (action === "playing") {
      this._startGameplay();
    } else if (action === "skip") {
      this.skipStory();
    } else if (action === "replay") {
      this.replayStory();
    }
  }

  _enterStory(index) {
    this._storyIndex = index;
    this._showReadyBox = false;
    this._fadeAlpha = 0;
    this._storyBlinkRemainingMs = GAME_CONFIG.storyBlinkMs;
    this._state = GAME_STATES.STORY;
    this._audio.startStory(index);
  }

  _startGameplay() {
    this._showReadyBox = false;
    this._audio.startGameplayMusic();
    this._nextRatSoundMs = GAME_CONFIG.ratSoundFirstDelayMs;
    this._state = GAME_STATES.PLAYING;
  }

  _updateFoodQueue(frameDelta) {
    for (const item of this._foods) item.update(frameDelta);
    if (this._foods.length >= GAME_CONFIG.foodQueueSize) return;

    this._foodSpawnRemainingMs -= frameDelta;
    if (this._foodSpawnRemainingMs > 0) return;

    this._createFood();
    if (this._foods.length < GAME_CONFIG.foodQueueSize) {
      this._scheduleFoodSpawn();
    }
  }

  _syncFoodQueue() {
    this._foods.forEach((item, index) => item.setQueueRank(index));
  }

  _scheduleFoodSpawn() {
    this._foodSpawnRemainingMs = random(
      GAME_CONFIG.foodSpawnDelayMinMs,
      GAME_CONFIG.foodSpawnDelayMaxMs
    );
  }

  _updateGameplayAmbience(frameDelta) {
    this._nextRatSoundMs -= frameDelta;
    if (this._nextRatSoundMs > 0) return;

    const played = this._audio.playRatSqueak(random(0.82, 1));
    this._nextRatSoundMs = played
      ? this._randomRatSoundDelay()
      : GAME_CONFIG.ratSoundRetryMs;
  }

  _randomRatSoundDelay() {
    return random(
      GAME_CONFIG.ratSoundDelayMinMs,
      GAME_CONFIG.ratSoundDelayMaxMs
    );
  }

  _getSubtitle(storyIndex, currentTime) {
    const storyCues = STORY_SUBTITLES[storyIndex] || [];
    const cue = storyCues.find(
      (item) => currentTime >= item.start && currentTime <= item.end
    );
    if (!cue) return null;

    const fadeIn = constrain((currentTime - cue.start) / 0.22, 0, 1);
    const fadeOut = constrain((cue.end - currentTime) / 0.22, 0, 1);
    return {
      text: cue.text,
      alpha: 255 * Math.min(fadeIn, fadeOut)
    };
  }

  _updateGame(frameDelta) {
    this._moveAccumulatorMs += frameDelta;
    const moveIntervalMs = this._clockLimit * (1000 / 60);

    if (this._moveAccumulatorMs < moveIntervalMs) return;
    this._moveAccumulatorMs = 0;
    this._snake.move();

    let shouldAskQuestion = false;
    const activeFood = this._foods[0];
    if (
      activeFood &&
      activeFood.isEdible() &&
      this._snake.eat(activeFood)
    ) {
      this._foods.shift();
      this._syncFoodQueue();
      this._scheduleFoodSpawn();

      this._progress.recordRat();
      this._audio.playEffect("eat");

      if (
        this._progress.ratsEaten % GAME_CONFIG.speedUpEvery === 0 &&
        this._clockLimit > GAME_CONFIG.minimumMoveFrames
      ) {
        this._clockLimit--;
      }

      if (this._progress.ratsEaten % GAME_CONFIG.quizEvery === 0) {
        shouldAskQuestion = true;
      } else {
        this._snake.grow();
      }
    }

    this._updateLevelProgress();

    if (this._snake.checkSelfCollision()) {
      this._finishGame(GAME_STATES.GAME_OVER);
      return;
    }

    if (this._snake.getLength() >= this._targetLength) {
      this._finishGame(GAME_STATES.ENDING);
      return;
    }

    if (shouldAskQuestion) {
      this._question.generateQuestion();
      this._state = GAME_STATES.QUESTION;
    }
  }

  _updateAnswerFeedback(frameDelta) {
    if (!this._answerFeedback) return;

    this._answerFeedback.remainingMs -= frameDelta;
    if (this._answerFeedback.remainingMs > 0) return;

    const isDead = this._snake.isDead();
    this._answerFeedback = null;

    if (isDead) {
      this._finishGame(GAME_STATES.GAME_OVER);
    } else {
      this._state = GAME_STATES.PLAYING;
    }
  }

  _updateLevelProgress() {
    const newLevelIndex = this._levels.findIndex(
      (level) => this._snake.getLength() < level.limit
    );

    if (newLevelIndex <= this._currentLevelIndex) return;

    this._currentLevelIndex = newLevelIndex;
    const level = this._levels[newLevelIndex];
    if (level.toast) {
      this._toastText = level.toast;
      this._toastRemainingMs = GAME_CONFIG.toastDurationMs;
    }
  }

  _finishGame(outcome) {
    if (
      this._state === GAME_STATES.GAME_OVER ||
      this._state === GAME_STATES.ENDING
    ) {
      return;
    }

    this._state = outcome;
    if (outcome === GAME_STATES.ENDING) {
      this._endingElapsedMs = 0;
      this._audio.stopGameplayMusic();
      this._audio.playEffect("win");
      this._audio.startEndingMusic();
    } else {
      this._audio.stopGameplayMusic();
      this._audio.playEffect("gameOver");
    }
    this._progress.finalize(outcome === GAME_STATES.ENDING);
  }

  _getSummary() {
    return this._progress.getSummary();
  }
}
