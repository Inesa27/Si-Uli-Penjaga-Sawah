class ResultRenderer {
  constructor(kit) {
    this._kit = kit;
  }

  renderGameOver(summary) {
    this._drawOverlay();
    const panelWidth = Math.min(620, width - 28);
    const panelHeight = Math.min(530, height - 34);
    const x = (width - panelWidth) / 2;
    const y = (height - panelHeight) / 2;

    this._kit.panel(x, y, panelWidth, panelHeight, {
      radius: 28,
      fillColor: color(35, 17, 16, 238),
      strokeColor: color(244, 108, 91, 110),
      topGlow: color(232, 75, 62, 180),
      shadowAlpha: 150
    });

    this._kit.badge(width / 2 - 52, y + 26, "MISI GAGAL", {
      fillColor: color(166, 47, 42),
      height: 30,
      fontSize: 11
    });
    this._kit.outlinedText("ULI BELUM MENYERAH", width / 2, y + 92, {
      size: constrain(width * 0.045, 28, 40),
      fillColor: color(255, 190, 91)
    });

    push();
    fill(225, 207, 199);
    textAlign(CENTER, CENTER);
    textSize(14);
    text(
      "Kutukan masih kuat, tetapi setiap percobaan\n" +
      "membuat Uli semakin siap.",
      width / 2,
      y + 145
    );
    pop();

    this._drawSummaryCards(summary, x + 34, y + 195, panelWidth - 68);

    const retryButton = new Button(
      width / 2,
      y + panelHeight - 58,
      230,
      52,
      "COBA LAGI",
      color(180, 59, 45),
      color(226, 82, 59),
      {
        fontSize: 16,
        strokeColor: color(255, 182, 150, 100)
      }
    );
    retryButton.display();
    return retryButton.isClicked() ? "retry" : null;
  }

  renderEnding(summary, endingImage, elapsedMs) {
    const reveal = constrain(elapsedMs / 1200, 0, 1);
    const cameraScale = 1.025 + Math.sin(elapsedMs * 0.00018) * 0.006;
    this._kit.coverImage(endingImage, cameraScale);
    this._drawEndingShade();
    this._drawSparkles(elapsedMs);

    const margin = Math.max(28, width * 0.045);
    const contentWidth = Math.min(480, width - margin * 2);
    const titleSize = constrain(width * 0.038, 30, 54);

    push();
    translate(0, (1 - reveal) * 16);
    this._kit.badge(margin, Math.max(34, height * 0.06), "MISI SELESAI", {
      fillColor: color(39, 135, 63, 230 * reveal),
      height: 30,
      fontSize: 11
    });

    textAlign(LEFT, TOP);
    textStyle(BOLD);
    textSize(titleSize);
    stroke(0, 160 * reveal);
    strokeWeight(6);
    fill(255, 250 * reveal);
    text(
      "SAWAH KEMBALI\nMENGHIJAU",
      margin,
      Math.max(82, height * 0.13)
    );
    noStroke();

    textStyle(NORMAL);
    textSize(constrain(width * 0.014, 14, 18));
    fill(235, 245, 225, 235 * reveal);
    text(
      "Jejak hijau Uli mematahkan kutukan.\n" +
      "Kekuatan Penyihir Angka akhirnya memudar.",
      margin,
      Math.max(200, height * 0.34),
      contentWidth,
      72
    );
    pop();

    const panelY = Math.max(290, height * 0.5);
    const panelWidth = Math.min(450, width - margin * 2);
    this._drawVictorySummary(summary, margin, panelY, panelWidth, reveal);

    const replayButton = new Button(
      margin + 88,
      Math.min(height - 48, panelY + 215),
      176,
      44,
      "MAIN LAGI",
      color(35, 139, 65, 230),
      color(57, 184, 84),
      {
        fontSize: 14,
        strokeColor: color(207, 255, 175, 100)
      }
    );
    replayButton.display();
    return replayButton.isClicked() ? "retry" : null;
  }

  _drawSummaryCards(summary, x, y, w) {
    const gap = 10;
    const cardWidth = (w - gap) / 2;
    const cards = [
      ["TIKUS", summary.ratsEaten, color(255, 196, 78)],
      ["AKURASI", `${summary.accuracy}%`, color(127, 218, 111)],
      ["JAWABAN", `${summary.correctAnswers}/${summary.totalAnswers}`, color(111, 198, 239)],
      ["WAKTU", summary.elapsedTime, color(220, 161, 241)]
    ];

    for (let i = 0; i < cards.length; i++) {
      const row = Math.floor(i / 2);
      const column = i % 2;
      const cardX = x + column * (cardWidth + gap);
      const cardY = y + row * 82;
      this._kit.panel(cardX, cardY, cardWidth, 70, {
        radius: 15,
        fillColor: color(52, 27, 24, 210),
        strokeColor: color(255, 255, 255, 30),
        shadowAlpha: 35
      });

      push();
      fill(cards[i][2]);
      textAlign(LEFT, TOP);
      textStyle(BOLD);
      textSize(10);
      text(cards[i][0], cardX + 14, cardY + 12);
      fill(255);
      textSize(21);
      text(cards[i][1], cardX + 14, cardY + 31);
      pop();
    }

    push();
    fill(221, 198, 188);
    textAlign(CENTER, CENTER);
    textSize(12);
    text(
      `Rekor lokal: ${summary.bestRats} tikus | Akurasi ${summary.bestAccuracy}%`,
      x + w / 2,
      y + 180
    );
    pop();
  }

  _drawVictorySummary(summary, x, y, w, reveal) {
    this._kit.panel(x, y, w, 164, {
      radius: 20,
      fillColor: color(7, 24, 13, 190 * reveal),
      strokeColor: color(202, 238, 182, 80 * reveal),
      topGlow: color(174, 238, 105, 115 * reveal),
      shadowAlpha: 70 * reveal
    });

    push();
    fill(223, 246, 207, 235 * reveal);
    textAlign(LEFT, TOP);
    textStyle(BOLD);
    textSize(12);
    text("HASIL PERJALANAN", x + 18, y + 18);

    const items = [
      ["Tikus", summary.ratsEaten],
      ["Jawaban", `${summary.correctAnswers}/${summary.totalAnswers}`],
      ["Akurasi", `${summary.accuracy}%`],
      ["Waktu", summary.elapsedTime]
    ];
    const columnWidth = (w - 36) / 2;
    for (let i = 0; i < items.length; i++) {
      const column = i % 2;
      const row = Math.floor(i / 2);
      const itemX = x + 18 + column * columnWidth;
      const itemY = y + 52 + row * 48;
      fill(180, 219, 166, 230 * reveal);
      textStyle(NORMAL);
      textSize(10);
      text(items[i][0].toUpperCase(), itemX, itemY);
      fill(255, 245 * reveal);
      textStyle(BOLD);
      textSize(17);
      text(items[i][1], itemX, itemY + 16);
    }
    pop();
  }

  _drawOverlay() {
    push();
    rectMode(CORNER);
    noStroke();
    fill(8, 3, 3, 205);
    rect(0, 0, width, height);
    pop();
  }

  _drawEndingShade() {
    push();
    rectMode(CORNER);
    noStroke();
    const shadeWidth = Math.min(width * 0.64, 760);
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const x = (shadeWidth / steps) * i;
      const alpha = 195 * (1 - i / steps);
      fill(4, 14, 8, alpha);
      rect(x, 0, shadeWidth / steps + 2, height);
    }
    fill(3, 12, 7, 50);
    rect(0, 0, width, height);
    pop();
  }

  _drawSparkles(elapsedMs) {
    push();
    noStroke();
    for (let i = 0; i < 18; i++) {
      const seed = i * 47.3;
      const x = width * (0.42 + ((Math.sin(seed) + 1) * 0.25));
      const baseY = height * (0.2 + ((Math.cos(seed * 1.7) + 1) * 0.32));
      const y = baseY - ((elapsedMs * 0.018 + i * 31) % 90);
      const glow = 90 + Math.sin(elapsedMs * 0.004 + i) * 70;
      fill(190, 255, 128, glow);
      circle(x, y, 3 + (i % 3));
    }
    pop();
  }
}
