class Food {
  constructor(sprites, uiInstance) {
    this._sprites = sprites;
    this._ui = uiInstance;
    this._position = createVector(0, 0);
    this._variantIndex = 0;
    this._queueRank = 0;
    this._opacity = 0;
    this._targetOpacity = 1;
    this._animationSeed = random(1000);
  }

  get position() {
    return this._position;
  }

  setQueueRank(rank) {
    this._queueRank = rank;
    this._targetOpacity =
      GAME_CONFIG.foodOpacityByRank[rank] ||
      GAME_CONFIG.foodOpacityByRank[GAME_CONFIG.foodOpacityByRank.length - 1];
  }

  update(frameDelta) {
    const step = 1 - Math.exp(
      -GAME_CONFIG.foodFadeSpeed * Math.max(frameDelta, 0) / 1000
    );
    this._opacity = lerp(this._opacity, this._targetOpacity, step);
  }

  isEdible() {
    return this._queueRank === 0 && this._opacity >= 0.68;
  }

  isVisible() {
    return this._opacity > 0.04;
  }

  generateRandomPosition(snakeBody, cols, rows, occupiedFoods = []) {
    const blocked = new Set();
    for (const position of [...snakeBody, ...occupiedFoods]) {
      blocked.add(`${position.x},${position.y}`);
    }

    const freeCells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!blocked.has(`${x},${y}`)) freeCells.push({ x, y });
      }
    }

    if (freeCells.length === 0) return false;

    const selected = random(freeCells);
    this._position = createVector(selected.x, selected.y);
    this._randomizeVariant();
    return true;
  }

  _randomizeVariant() {
    // Ganti window.snakeSprites menjadi this._sprites
    if (this._sprites && this._sprites.ratVariants) {
      this._variantIndex = floor(random(0, this._sprites.ratVariants.length));
    }
  }

  draw() {
    const s = this._sprites;
    const cellSize = this._ui.cellSize;
    const time = millis() * 0.001;
    const bob = Math.sin(time * 3.1 + this._animationSeed) * cellSize * 0.055;
    const pulse = 1 + Math.sin(time * 4.2 + this._animationSeed) * 0.035;
    const foodSize = cellSize * 1.18 * pulse;
    const offset = (cellSize - foodSize) / 2;
    const drawX = this._position.x * cellSize + offset;
    const drawY = this._position.y * cellSize + offset + bob;
    const alpha = 255 * constrain(this._opacity, 0, 1);

    push();
    if (this._queueRank === 0) {
      noStroke();
      fill(255, 220, 108, 35 + Math.sin(time * 4) * 14);
      circle(
        this._position.x * cellSize + cellSize / 2,
        this._position.y * cellSize + cellSize / 2,
        foodSize * 1.48
      );
    }

    if (s && s.ratVariants && s.ratVariants[this._variantIndex]) {
      tint(255, alpha);
      image(
        s.ratVariants[this._variantIndex],
        drawX,
        drawY,
        foodSize,
        foodSize
      );
    } else {
      noStroke();
      fill(255, 0, 0, alpha);
      ellipse(
        this._position.x * cellSize + cellSize / 2,
        this._position.y * cellSize + cellSize / 2,
        foodSize * 0.75
      );
    }
    pop();
  }
}
