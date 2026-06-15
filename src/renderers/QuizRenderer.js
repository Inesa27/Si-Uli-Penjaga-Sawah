class QuizRenderer {
  constructor(kit) {
    this._kit = kit;
  }

  render(question, game, feedback = null) {
    this._drawOverlay();
    const panelWidth = Math.min(560, width - 26);
    const panelHeight = Math.min(570, height - 32);
    const x = (width - panelWidth) / 2;
    const y = (height - panelHeight) / 2;
    const isCorrect = feedback && feedback.isCorrect;
    const accent = feedback
      ? (isCorrect ? color(78, 204, 103) : color(228, 78, 64))
      : color(255, 199, 69);

    this._kit.panel(x, y, panelWidth, panelHeight, {
      radius: 26,
      topGlow: accent,
      strokeColor: color(red(accent), green(accent), blue(accent), 120),
      shadowAlpha: 140
    });

    const badgeLabel = feedback
      ? (isCorrect ? "JAWABAN BENAR" : "COBA LAGI NANTI")
      : "TANTANGAN PENYIHIR";
    this._kit.badge(width / 2 - 78, y + 24, badgeLabel, {
      fillColor: accent,
      textColor: feedback && !isCorrect ? color(255) : color(20, 35, 20),
      height: 30,
      fontSize: 11
    });

    push();
    textAlign(CENTER, CENTER);
    fill(195, 218, 188);
    textStyle(NORMAL);
    textSize(12);
    text("Pecahkan mantra angka untuk memperkuat Uli", width / 2, y + 75);
    pop();

    this._kit.panel(x + 34, y + 96, panelWidth - 68, 105, {
      fillColor: color(7, 18, 11, 220),
      strokeColor: color(255, 255, 255, 35),
      radius: 18,
      shadowAlpha: 30
    });
    this._kit.outlinedText(
      `${question.questionText} = ?`,
      width / 2,
      y + 148,
      {
        size: constrain(width * 0.055, 32, 44),
        fillColor: color(255, 219, 90),
        strokeWeight: 5
      }
    );

    if (feedback) {
      push();
      fill(accent);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);
      textSize(15);
      text(
        isCorrect
          ? "Energi Uli bertambah!"
          : `Jawaban yang tepat: ${feedback.correctAnswer}`,
        width / 2,
        y + 220
      );
      pop();
    }

    const choices = question.choices;
    const labels = ["A", "B", "C", "D"];
    const buttonWidth = panelWidth - 84;
    const buttonHeight = 54;
    const startY = y + 265;

    for (let i = 0; i < 4; i++) {
      const answer = choices[i];
      const colors = this._getAnswerColors(answer, feedback);
      const answerButton = new Button(
        width / 2,
        startY + i * 66,
        buttonWidth,
        buttonHeight,
        `${labels[i]}     ${answer}`,
        colors.base,
        colors.hover,
        {
          fontSize: 17,
          strokeColor: colors.stroke,
          shadowColor: color(0, 65)
        }
      );
      answerButton.display();

      if (!feedback && answerButton.isClicked()) {
        game.submitAnswer(answer);
      }
    }
  }

  _getAnswerColors(answer, feedback) {
    if (feedback && answer === feedback.correctAnswer) {
      return {
        base: color(38, 145, 67),
        hover: color(38, 145, 67),
        stroke: color(158, 246, 164, 150)
      };
    }
    if (
      feedback &&
      !feedback.isCorrect &&
      answer === feedback.selectedAnswer
    ) {
      return {
        base: color(169, 47, 42),
        hover: color(169, 47, 42),
        stroke: color(255, 151, 139, 150)
      };
    }
    return {
      base: color(32, 61, 41),
      hover: color(47, 95, 60),
      stroke: color(207, 235, 197, 65)
    };
  }

  _drawOverlay() {
    push();
    rectMode(CORNER);
    noStroke();
    fill(2, 9, 5, 205);
    rect(0, 0, width, height);
    pop();
  }
}
