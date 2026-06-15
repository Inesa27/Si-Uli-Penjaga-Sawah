class StoryRenderer {
  constructor(kit) {
    this._kit = kit;
  }

  render(story) {
    background(0);
    const centerX = width / 2;
    const centerY = height / 2;
    const cameraScale = 1.035 + Math.sin(story.currentTime * 0.18) * 0.006;
    const cameraX = Math.sin(story.currentTime * 0.11) * 7;
    const cameraY = Math.cos(story.currentTime * 0.09) * 4;

    push();
    tint(255, story.alpha);
    this._kit.coverImage(story.image, cameraScale, cameraX, cameraY);
    pop();

    const badgeWidth = this._kit.badge(
      20,
      18,
      `BAB ${story.storyIndex + 1} / ${story.storyCount}`,
      {
        fillColor: color(7, 20, 12, 155),
        textColor: color(230),
        height: 28,
        fontSize: 11
      }
    );
    this._drawChapterProgress(
      20,
      52,
      badgeWidth,
      story.storyIndex,
      story.storyCount
    );

    if (!story.showReady) {
      if (story.subtitle) this._drawSubtitle(story.subtitle);
      this._drawStoryHint();

      const controlY = height - 27;
      const skipButton = new Button(
        width - 69,
        controlY,
        108,
        30,
        "LEWATI",
        color(10, 23, 15, 105),
        color(34, 91, 49, 215),
        {
          fontSize: 11,
          strokeColor: color(255, 255, 255, 35),
          shadowOffset: 2
        }
      );
      const replayButton = new Button(
        width - 170,
        controlY,
        82,
        30,
        "ULANG",
        color(10, 23, 15, 105),
        color(42, 74, 91, 215),
        {
          fontSize: 11,
          strokeColor: color(255, 255, 255, 35),
          shadowOffset: 2
        }
      );
      skipButton.display();
      replayButton.display();

      this._drawBlink(story.blinkRemainingMs);
      if (skipButton.isClicked()) return "skip";
      if (replayButton.isClicked()) return "replay";
      return null;
    }

    this._drawMissionCard(centerX, centerY);
    const readyButton = new Button(
      centerX,
      centerY + 137,
      232,
      50,
      "MULAI MISI",
      color(43, 151, 69),
      color(67, 197, 93),
      {
        fontSize: 16,
        strokeColor: color(211, 255, 178, 110)
      }
    );
    const replayButton = new Button(
      centerX,
      centerY + 198,
      180,
      38,
      "ULANG CERITA",
      color(35, 57, 42),
      color(54, 86, 64),
      {
        fontSize: 12,
        strokeColor: color(255, 255, 255, 40),
        shadowOffset: 3
      }
    );
    readyButton.display();
    replayButton.display();

    this._drawBlink(story.blinkRemainingMs);
    if (readyButton.isClicked()) return "playing";
    if (replayButton.isClicked()) return "replay";
    return null;
  }

  _drawMissionCard(centerX, centerY) {
    const cardWidth = Math.min(580, width - 26);
    const cardHeight = Math.min(470, height - 50);
    const x = centerX - cardWidth / 2;
    const y = centerY - cardHeight / 2;

    this._kit.panel(x, y, cardWidth, cardHeight, {
      radius: 26,
      fillColor: color(10, 28, 17, 232),
      strokeColor: color(198, 235, 173, 100),
      topGlow: color(164, 225, 94, 155),
      shadowAlpha: 140
    });

    this._kit.badge(centerX - 58, y + 28, "MISI TERBUKA", {
      fillColor: color(56, 144, 70),
      height: 30,
      fontSize: 11
    });

    this._kit.outlinedText("PULIHKAN SAWAH", centerX, y + 92, {
      size: 30,
      fillColor: color(255, 215, 80)
    });

    push();
    fill(224, 239, 215);
    textAlign(CENTER, CENTER);
    textStyle(NORMAL);
    textSize(15);
    text(
      "Makan tikus, jawab tantangan Penyihir Angka,\n" +
      "dan panjangkan Uli hingga sawah kembali hijau.",
      centerX,
      y + 148
    );
    pop();

    const objectiveWidth = Math.min(430, cardWidth - 40);
    const objectiveX = centerX - objectiveWidth / 2;
    this._drawObjective(objectiveX, y + 196, objectiveWidth, "1", "Kejar tikus yang terlihat paling jelas");
    this._drawObjective(objectiveX, y + 250, objectiveWidth, "2", "Jawab kuis setiap tiga tikus");
    this._drawObjective(objectiveX, y + 304, objectiveWidth, "3", "Capai panjang 30 untuk menang");
  }

  _drawObjective(x, y, w, number, label) {
    push();
    rectMode(CORNER);
    noStroke();
    fill(20, 48, 29, 205);
    rect(x, y, w, 43, 13);

    fill(255, 202, 75);
    circle(x + 23, y + 21.5, 27);
    fill(26, 43, 25);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(11);
    text(number, x + 23, y + 21.5);

    fill(235);
    textAlign(LEFT, CENTER);
    textSize(13);
    text(label, x + 46, y + 22);
    pop();
  }

  _drawSubtitle(subtitle) {
    const safeMargin = Math.max(24, width * 0.08);
    const subtitleWidth = Math.min(width - safeMargin * 2, 900);
    const subtitleX = (width - subtitleWidth) / 2;
    const subtitleY = height - Math.max(118, height * 0.17);
    const subtitleHeight = Math.max(80, height * 0.11);
    const fontSize = constrain(Math.min(width, height) * 0.034, 17, 26);

    this._kit.outlinedText(subtitle.text, subtitleX, subtitleY, {
      size: fontSize,
      fillColor: color(255, subtitle.alpha),
      strokeColor: color(0, subtitle.alpha * 0.92),
      strokeWeight: Math.max(3, fontSize * 0.18),
      boxWidth: subtitleWidth,
      boxHeight: subtitleHeight
    });
  }

  _drawStoryHint() {
    push();
    fill(255, 150);
    textAlign(LEFT, BOTTOM);
    textStyle(NORMAL);
    textSize(11);
    text("ENTER untuk lanjut", 20, height - 18);
    pop();
  }

  _drawChapterProgress(x, y, w, currentIndex, count) {
    const gap = 5;
    const segmentWidth = (w - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      push();
      noStroke();
      fill(i <= currentIndex ? color(181, 231, 98) : color(255, 255, 255, 55));
      rect(x + i * (segmentWidth + gap), y, segmentWidth, 3, 2);
      pop();
    }
  }

  _drawBlink(remainingMs) {
    if (remainingMs <= 0) return;

    const half = GAME_CONFIG.storyBlinkMs / 2;
    const alpha = remainingMs > half
      ? ((GAME_CONFIG.storyBlinkMs - remainingMs) / half) * 225
      : (remainingMs / half) * 225;

    push();
    rectMode(CORNER);
    noStroke();
    fill(0, constrain(alpha, 0, 225));
    rect(0, 0, width, height);
    pop();
  }
}
