class MenuRenderer {
  constructor(kit) {
    this._kit = kit;
  }

  renderStart() {
    this._drawOverlay(165);

    const panelWidth = Math.min(570, width - 30);
    const panelHeight = Math.min(500, height - 44);
    const x = (width - panelWidth) / 2;
    const y = (height - panelHeight) / 2;

    this._kit.panel(x, y, panelWidth, panelHeight, {
      radius: 26,
      topGlow: color(191, 238, 104, 160),
      strokeColor: color(207, 238, 176, 100),
      shadowAlpha: 120
    });

    const badge = "MISI UTAMA";
    const badgeWidth = 116;
    this._kit.badge(width / 2 - badgeWidth / 2, y + 28, badge, {
      fillColor: color(49, 138, 68),
      height: 30,
      fontSize: 12
    });

    this._kit.outlinedText("SI ULI", width / 2, y + 94, {
      size: constrain(width * 0.06, 38, 58),
      fillColor: color(255, 214, 76),
      strokeWeight: 6
    });

    push();
    textAlign(CENTER, CENTER);
    fill(226, 244, 214);
    textStyle(BOLD);
    textSize(20);
    text("PENJAGA SAWAH", width / 2, y + 137);

    fill(210, 224, 204);
    textStyle(NORMAL);
    textSize(14);
    text(
      "Pulihkan sawah, kalahkan kutukan angka,\n" +
      "dan bantu Uli menjadi penjaga sejati.",
      width / 2,
      y + 184
    );
    pop();

    const questY = y + 232;
    const questWidth = Math.min(430, panelWidth - 40);
    const questX = width / 2 - questWidth / 2;
    this._drawQuestRow(questX, questY, questWidth, "01", "Makan tikus", "Kumpulkan energi Uli");
    this._drawQuestRow(questX, questY + 58, questWidth, "02", "Jawab kuis", "Patahkan sihir angka");
    this._drawQuestRow(questX, questY + 116, questWidth, "03", "Hijaukan sawah", "Capai panjang 30");

    const startButton = new Button(
      width / 2,
      Math.min(y + panelHeight - 55, height - 52),
      Math.min(280, panelWidth - 70),
      54,
      "MULAI PETUALANGAN",
      color(46, 155, 72),
      color(66, 196, 91),
      {
        fontSize: 16,
        strokeColor: color(214, 255, 178, 110),
        shadowColor: color(0, 80)
      }
    );
    startButton.display();
    return startButton.isClicked() ? "story" : null;
  }

  renderPause() {
    this._drawOverlay(195);
    const panelWidth = Math.min(470, width - 30);
    const panelHeight = 280;
    const x = (width - panelWidth) / 2;
    const y = (height - panelHeight) / 2;

    this._kit.panel(x, y, panelWidth, panelHeight, {
      radius: 24,
      topGlow: color(255, 203, 77, 170),
      strokeColor: color(255, 215, 116, 120),
      shadowAlpha: 130
    });

    this._kit.badge(width / 2 - 56, y + 28, "GAME DIJEDA", {
      fillColor: color(150, 103, 35),
      height: 30,
      fontSize: 12
    });

    this._kit.outlinedText("ISTIRAHAT SEJENAK", width / 2, y + 102, {
      size: 29,
      fillColor: color(255, 213, 91)
    });

    push();
    fill(225);
    textAlign(CENTER, CENTER);
    textStyle(NORMAL);
    textSize(15);
    text(
      "Perjalanan Uli aman selama permainan dijeda.\n" +
      "Tekan P, Escape, atau tombol Lanjut.",
      width / 2,
      y + 163
    );

    fill(171, 211, 162);
    textSize(12);
    text("PANAH / WASD / SWIPE UNTUK BERGERAK", width / 2, y + 222);
    pop();
  }

  _drawQuestRow(x, y, w, number, title, description) {
    push();
    rectMode(CORNER);
    noStroke();
    fill(20, 48, 29, 210);
    rect(x, y, w, 48, 14);

    fill(255, 202, 77);
    circle(x + 27, y + 24, 30);
    fill(28, 42, 25);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(11);
    text(number, x + 27, y + 24);

    fill(255);
    textAlign(LEFT, TOP);
    textSize(14);
    text(title, x + 52, y + 8);
    fill(178, 203, 173);
    textStyle(NORMAL);
    textSize(11);
    text(description, x + 52, y + 27);
    pop();
  }

  _drawOverlay(alpha) {
    push();
    rectMode(CORNER);
    noStroke();
    fill(3, 12, 7, alpha);
    rect(0, 0, width, height);
    pop();
  }
}
