class ProgressTracker {
  constructor(storageKey) {
    this._storageKey = storageKey;
    this._records = this._loadRecords();
    this.reset();
  }

  reset() {
    this._elapsedMs = 0;
    this._ratsEaten = 0;
    this._correctAnswers = 0;
    this._totalAnswers = 0;
    this._finalized = false;
  }

  tick(deltaMs) {
    this._elapsedMs += deltaMs;
  }

  recordRat() {
    this._ratsEaten++;
  }

  recordAnswer(isCorrect) {
    this._totalAnswers++;
    if (isCorrect) this._correctAnswers++;
  }

  get ratsEaten() {
    return this._ratsEaten;
  }

  get elapsedMs() {
    return this._elapsedMs;
  }

  get correctAnswers() {
    return this._correctAnswers;
  }

  get totalAnswers() {
    return this._totalAnswers;
  }

  get accuracy() {
    if (this._totalAnswers === 0) return 0;
    return Math.round((this._correctAnswers / this._totalAnswers) * 100);
  }

  finalize(didWin) {
    if (this._finalized) return;
    this._finalized = true;

    this._records.bestRats = Math.max(
      this._records.bestRats,
      this._ratsEaten
    );
    this._records.bestCorrect = Math.max(
      this._records.bestCorrect,
      this._correctAnswers
    );
    this._records.bestAccuracy = Math.max(
      this._records.bestAccuracy,
      this.accuracy
    );

    if (
      didWin &&
      (!this._records.fastestWinMs ||
        this._elapsedMs < this._records.fastestWinMs)
    ) {
      this._records.fastestWinMs = Math.round(this._elapsedMs);
    }

    this._saveRecords();
  }

  getSummary() {
    return {
      ratsEaten: this._ratsEaten,
      correctAnswers: this._correctAnswers,
      totalAnswers: this._totalAnswers,
      accuracy: this.accuracy,
      elapsedTime: formatDuration(this._elapsedMs),
      bestRats: this._records.bestRats,
      bestAccuracy: this._records.bestAccuracy,
      fastestWin: this._records.fastestWinMs
        ? formatDuration(this._records.fastestWinMs)
        : "Belum ada"
    };
  }

  _loadRecords() {
    const defaults = {
      bestRats: 0,
      bestCorrect: 0,
      bestAccuracy: 0,
      fastestWinMs: null
    };

    try {
      const stored = localStorage.getItem(this._storageKey);
      return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
    } catch (error) {
      console.warn("Rekor lokal tidak dapat dibaca.", error);
      return defaults;
    }
  }

  _saveRecords() {
    try {
      localStorage.setItem(this._storageKey, JSON.stringify(this._records));
    } catch (error) {
      console.warn("Rekor lokal tidak dapat disimpan.", error);
    }
  }
}
