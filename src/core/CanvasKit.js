class CanvasKit {
  constructor() {
    this.colors = {
      ink: color(8, 20, 13),
      panel: color(12, 29, 18, 232),
      panelSoft: color(19, 42, 27, 212),
      panelLight: color(238, 246, 225),
      green: color(62, 184, 92),
      greenDark: color(28, 116, 54),
      lime: color(180, 232, 92),
      gold: color(255, 201, 76),
      orange: color(244, 139, 48),
      red: color(218, 67, 58),
      white: color(255),
      muted: color(205, 220, 201)
    };
  }

  panel(x, y, w, h, options = {}) {
    const radius = options.radius || 18;
    const fillColor = options.fillColor || this.colors.panel;
    const strokeColor = options.strokeColor || color(190, 230, 170, 70);
    const shadowAlpha = options.shadowAlpha === undefined
      ? 90
      : options.shadowAlpha;

    push();
    rectMode(CORNER);
    noStroke();
    fill(0, shadowAlpha);
    rect(x + 6, y + 8, w, h, radius);

    fill(fillColor);
    stroke(strokeColor);
    strokeWeight(options.strokeWeight || 1.5);
    rect(x, y, w, h, radius);

    if (options.topGlow) {
      noStroke();
      fill(options.topGlow);
      rect(x + 12, y + 6, w - 24, 4, 4);
    }
    pop();
  }

  badge(x, y, label, options = {}) {
    const paddingX = options.paddingX || 12;
    const badgeHeight = options.height || 28;
    const fontSize = options.fontSize || 12;

    push();
    textStyle(BOLD);
    textSize(fontSize);
    const badgeWidth = textWidth(label) + paddingX * 2;
    rectMode(CORNER);
    noStroke();
    fill(options.fillColor || this.colors.greenDark);
    rect(x, y, badgeWidth, badgeHeight, badgeHeight / 2);

    fill(options.textColor || this.colors.white);
    textAlign(CENTER, CENTER);
    text(label, x + badgeWidth / 2, y + badgeHeight / 2 + 1);
    pop();

    return badgeWidth;
  }

  progressBar(x, y, w, h, value, options = {}) {
    const normalized = constrain(value, 0, 1);

    push();
    rectMode(CORNER);
    noStroke();
    fill(options.trackColor || color(0, 0, 0, 105));
    rect(x, y, w, h, h / 2);

    const progressWidth = Math.max(h, w * normalized);
    fill(options.fillColor || this.colors.green);
    rect(x, y, progressWidth, h, h / 2);

    if (normalized > 0.04) {
      fill(255, 255, 255, 50);
      rect(x + 4, y + 3, Math.max(0, progressWidth - 8), 3, 2);
    }
    pop();
  }

  iconChip(x, y, w, icon, label, value, options = {}) {
    push();
    rectMode(CORNER);
    noStroke();
    fill(options.fillColor || color(8, 22, 13, 205));
    rect(x, y, w, 48, 14);

    fill(options.iconColor || this.colors.gold);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(18);
    text(icon, x + 25, y + 24);

    fill(this.colors.muted);
    textAlign(LEFT, TOP);
    textStyle(NORMAL);
    textSize(10);
    text(label.toUpperCase(), x + 48, y + 8);

    fill(this.colors.white);
    textStyle(BOLD);
    textSize(15);
    text(value, x + 48, y + 23);
    pop();
  }

  outlinedText(message, x, y, options = {}) {
    push();
    textAlign(options.align || CENTER, options.verticalAlign || CENTER);
    textStyle(options.style || BOLD);
    textSize(options.size || 24);
    stroke(options.strokeColor || color(0, 210));
    strokeWeight(options.strokeWeight || 4);
    fill(options.fillColor || this.colors.white);

    if (options.boxWidth) {
      text(message, x, y, options.boxWidth, options.boxHeight || 80);
    } else {
      text(message, x, y);
    }
    pop();
  }

  coverImage(source, scale = 1, offsetX = 0, offsetY = 0) {
    const imageRatio = source.width / source.height;
    const canvasRatio = width / height;
    let drawWidth;
    let drawHeight;

    if (imageRatio > canvasRatio) {
      drawHeight = height * scale;
      drawWidth = drawHeight * imageRatio;
    } else {
      drawWidth = width * scale;
      drawHeight = drawWidth / imageRatio;
    }

    image(
      source,
      (width - drawWidth) / 2 + offsetX,
      (height - drawHeight) / 2 + offsetY,
      drawWidth,
      drawHeight
    );
  }
}
