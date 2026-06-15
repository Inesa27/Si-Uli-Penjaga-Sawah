class EnvironmentRenderer {
  render(levelIndex) {
    const time = millis() * 0.001;
    this._drawMovingLight(time, levelIndex);
    this._drawWindStreaks(time, levelIndex);
    this._drawMotes(time, levelIndex);
  }

  _drawMovingLight(time, levelIndex) {
    const glowStrength = 9 + levelIndex * 4;
    const centerX = width * (0.48 + Math.sin(time * 0.08) * 0.28);
    const centerY = height * (0.32 + Math.cos(time * 0.06) * 0.12);

    push();
    noStroke();
    for (let ring = 4; ring >= 1; ring--) {
      fill(255, 239, 157, glowStrength / ring);
      ellipse(
        centerX,
        centerY,
        width * (0.22 + ring * 0.12),
        height * (0.08 + ring * 0.055)
      );
    }
    pop();
  }

  _drawWindStreaks(time, levelIndex) {
    push();
    noFill();
    strokeWeight(1.2);
    for (let i = 0; i < 5; i++) {
      const cycle = (time * (18 + levelIndex * 2) + i * width * 0.24) %
        (width + 280);
      const x = cycle - 140;
      const y = height * (0.2 + i * 0.145) +
        Math.sin(time * 0.7 + i) * 15;
      stroke(255, 250, 201, 18 + levelIndex * 4);
      bezier(
        x - 70,
        y,
        x - 20,
        y - 10,
        x + 35,
        y + 8,
        x + 90,
        y - 2
      );
    }
    pop();
  }

  _drawMotes(time, levelIndex) {
    const count = Math.min(28, Math.max(14, Math.floor(width / 55)));

    push();
    noStroke();
    for (let i = 0; i < count; i++) {
      const seed = i * 71.37;
      const speed = 8 + (i % 5) * 2.4;
      const x = (seed * 13 + time * speed) % (width + 30) - 15;
      const baseY = (seed * 7.9) % height;
      const y = baseY + Math.sin(time * 0.8 + seed) * 18;
      const size = 1.8 + (i % 3);

      if (levelIndex >= 2 && i % 3 === 0) {
        fill(166, 245, 103, 42 + Math.sin(time * 2 + i) * 18);
      } else {
        fill(255, 230, 143, 30 + Math.sin(time * 1.7 + i) * 12);
      }
      circle(x, y, size);
    }
    pop();
  }
}
