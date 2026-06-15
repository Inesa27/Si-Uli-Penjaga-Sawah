class UI {
  constructor() {
    this._cellSize = this._calculateCellSize();
    this._kit = new CanvasKit();
    this._hud = new HUDRenderer(this._kit);
    this._menu = new MenuRenderer(this._kit);
    this._story = new StoryRenderer(this._kit);
    this._quiz = new QuizRenderer(this._kit);
    this._results = new ResultRenderer(this._kit);
  }

  get cols() {
    return floor(width / this._cellSize);
  }

  get rows() {
    return floor(height / this._cellSize);
  }

  get cellSize() {
    return this._cellSize;
  }

  updateLayout() {
    this._cellSize = this._calculateCellSize();
  }

  displayInfo(info) {
    this._hud.render(info);
  }

  displayStartMenu() {
    return this._menu.renderStart();
  }

  displayStory(story) {
    return this._story.render(story);
  }

  displayQuestion(question, game, feedback = null) {
    this._quiz.render(question, game, feedback);
  }

  displayPause() {
    this._menu.renderPause();
  }

  displayGameOver(summary) {
    return this._results.renderGameOver(summary);
  }

  displayEnding(summary, endingImage, elapsedMs) {
    return this._results.renderEnding(summary, endingImage, elapsedMs);
  }

  displayToast(message, remainingMs) {
    this._hud.renderToast(message, remainingMs);
  }

  _calculateCellSize() {
    return Math.round(
      constrain(Math.min(width, height) / 21, 24, 34)
    );
  }
}
