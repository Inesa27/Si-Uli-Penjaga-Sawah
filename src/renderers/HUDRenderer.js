class HUDRenderer {
  constructor(kit) {
    this._kit = kit;
  }

  render(info) {
    const compact = width < 700;
    const layout = this._getLayout(compact);
    const progress = constrain(
      (info.length - 1) / (info.targetLength - 1),
      0,
      1
    );
    const isObjectNear = this._isObjectNearHud(info.objectPositions, layout);

    push();
    drawingContext.globalAlpha = isObjectNear ? 0.14 : 0.82;
    this._drawBackground(layout);
    this._drawLevel(info, layout, compact);
    this._drawProgress(info, layout, progress, compact);
    this._drawStats(info, layout, compact);
    pop();
  }

  _getLayout(compact) {
    const x = 14;
    const y = compact ? 56 : 14;
    const availableWidth = compact ? width - 28 : width - 250;

    return {
      x,
      y,
      width: Math.max(290, Math.min(compact ? 540 : 650, availableWidth)),
      height: compact ? 72 : 64
    };
  }

  _drawBackground(layout) {
    push();
    rectMode(CORNER);
    noStroke();
    fill(7, 24, 13, 50);
    rect(
      layout.x + 3,
      layout.y + 4,
      layout.width,
      layout.height,
      16
    );

    stroke(205, 244, 176, 70);
    strokeWeight(1);
    fill(8, 31, 17, 218);
    rect(layout.x, layout.y, layout.width, layout.height, 16);

    noStroke();
    fill(166, 224, 91, 190);
    rect(layout.x + 12, layout.y + 7, layout.width - 24, 3, 3);
    pop();
  }

  _drawLevel(info, layout, compact) {
    const badgeX = layout.x + 12;
    const badgeY = layout.y + 17;
    const badgeWidth = compact ? 54 : 58;
    const badgeHeight = compact ? 21 : 24;

    push();
    noStroke();
    fill(45, 142, 67);
    rect(badgeX, badgeY, badgeWidth, badgeHeight, 999);

    fill(255);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(compact ? 9 : 10);
    text(
      `LV ${info.levelIndex + 1}/${info.levelCount}`,
      badgeX + badgeWidth / 2,
      badgeY + badgeHeight / 2
    );

    fill(247);
    textAlign(LEFT, TOP);
    textSize(compact ? 12 : 14);
    text(
      info.level.name,
      badgeX + badgeWidth + 10,
      layout.y + (compact ? 16 : 15)
    );
    pop();
  }

  _drawProgress(info, layout, progress, compact) {
    const progressX = layout.x + 12;
    const progressY = layout.y + (compact ? 45 : 43);
    const progressWidth = compact
      ? layout.width - 92
      : Math.min(310, layout.width * 0.48);

    push();
    noStroke();
    fill(255, 255, 255, 38);
    rect(progressX, progressY, progressWidth, 7, 999);

    fill(139, 217, 69);
    rect(
      progressX,
      progressY,
      Math.max(7, progressWidth * progress),
      7,
      999
    );

    fill(224);
    textAlign(LEFT, CENTER);
    textStyle(BOLD);
    textSize(9);
    text(
      `${info.length}/${info.targetLength}`,
      progressX + progressWidth + 8,
      progressY + 3
    );
    pop();
  }

  _drawStats(info, layout, compact) {
    const stats = [
      { label: "Tikus", value: info.ratsEaten, color: color(255, 211, 76) },
      { label: "Kuis", value: info.quizIn, color: color(255, 184, 74) },
      {
        label: "Waktu",
        value: formatDuration(info.elapsedMs),
        color: color(132, 215, 255)
      }
    ];

    const startX = compact
      ? layout.x + layout.width - 12
      : layout.x + Math.min(350, layout.width * 0.56);
    const y = compact ? layout.y + 19 : layout.y + 31;
    const slotWidth = compact ? 58 : (layout.width - (startX - layout.x) - 12) / 3;

    push();
    textAlign(compact ? RIGHT : CENTER, CENTER);

    stats.forEach((stat, index) => {
      const centerX = compact
        ? startX - (stats.length - 1 - index) * slotWidth
        : startX + slotWidth * (index + 0.5);

      if (!compact && index > 0) {
        stroke(255, 255, 255, 34);
        line(centerX - slotWidth / 2, y - 14, centerX - slotWidth / 2, y + 14);
        noStroke();
      }

      fill(stat.color);
      textStyle(BOLD);
      textSize(compact ? 9 : 10);
      text(stat.label.toUpperCase(), centerX, y - (compact ? 7 : 9));

      fill(255);
      textSize(compact ? 11 : 14);
      text(stat.value, centerX, y + (compact ? 7 : 8));
    });
    pop();
  }

  _isObjectNearHud(positions, layout) {
    if (!Array.isArray(positions)) return false;
    const margin = 32;
    return positions.some(
      (position) =>
        position.x >= layout.x - margin &&
        position.x <= layout.x + layout.width + margin &&
        position.y >= layout.y - margin &&
        position.y <= layout.y + layout.height + margin
    );
  }

  renderToast(message, remainingMs) {
    const fade = Math.min(1, remainingMs / 350);
    const toastWidth = Math.min(390, width - 30);
    const toastX = (width - toastWidth) / 2;
    const toastY = height * 0.14;

    push();
    tint(255, 255 * fade);
    this._kit.panel(toastX, toastY, toastWidth, 64, {
      fillColor: color(20, 78, 37, 235 * fade),
      strokeColor: color(190, 242, 132, 150 * fade),
      topGlow: color(210, 255, 138, 160 * fade),
      radius: 18,
      shadowAlpha: 60 * fade
    });

    fill(216, 255, 175, 255 * fade);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(13);
    text("LEVEL NAIK", width / 2, toastY + 20);

    fill(255, 255 * fade);
    textSize(19);
    text(message, width / 2, toastY + 43);
    pop();
  }
}
