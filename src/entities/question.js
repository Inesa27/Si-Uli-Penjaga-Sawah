class Question extends Updatable {
  constructor() {
    super();
    this._questionText = "";
    this._choices = [];
    this._correctAnswer = null;
  }

  update() {

  }

  get questionText() { return this._questionText; }
  get choices() { return this._choices; }

  generateQuestion() {
    const operators = ['+', '-', '×', '÷'];
    const op = operators[floor(random(0, operators.length))];
    let a, b, result;

    switch (op) {
      case '+':
        a = floor(random(1, 21));
        b = floor(random(1, 21));
        result = a + b;
        break;
      case '-':
        a = floor(random(10, 21));
        b = floor(random(1, a));
        result = a - b;
        break;
      case '×':
        a = floor(random(1, 11));
        b = floor(random(1, 11));
        result = a * b;
        break;
      case '÷':
        result = floor(random(1, 11));
        b = floor(random(1, 11));
        a = result * b;
        break;
    }

    this._questionText = `${a} ${op} ${b}`;
    this._correctAnswer = result;
    this._generateChoices();
  }

  _generateChoices() {
    let choicesSet = new Set();
    choicesSet.add(this._correctAnswer);

    while (choicesSet.size < 4) {
      let wrong = this._correctAnswer + floor(random(-10, 11));
      if (wrong >= 0 && wrong !== this._correctAnswer) {
        choicesSet.add(wrong);
      }
    }

    this._choices = Array.from(choicesSet);
    shuffle(this._choices, true);
  }

  checkAnswer(userAns) {
    return userAns === this._correctAnswer;
  }

  getCorrectAnswer() {
    return this._correctAnswer;
  }
}
