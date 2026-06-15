class Snake extends GameObject {
  constructor(uiInstance, sprites) {
    super(); 

    this._ui = uiInstance;
    this._sprites = sprites;
    this._body = [createVector(5, 5)];
    this._dirX = 1;
    this._dirY = 0;
    this._nextDirX = 1;
    this._nextDirY = 0;
    this._growing = 0;
  }

  update() {
    this.move();
  }

  move() {
    this._dirX = this._nextDirX;
    this._dirY = this._nextDirY;

    let head = this._body[this._body.length - 1].copy();
    head.add(this._dirX, this._dirY);

    head.x = (head.x + this._ui.cols) % this._ui.cols;
    head.y = (head.y + this._ui.rows) % this._ui.rows;

    this._body.push(head);

    if (this._growing > 0) this._growing--;
    else this._body.shift();
  }

  draw() {
    const cellSize = this._ui.cellSize;

    for (let i = 0; i < this._body.length; i++) {
      let part = this._body[i];
      let img = this._getSprite(i);

      if (img) {
        image(
          img,
          part.x * cellSize,
          part.y * cellSize,
          cellSize,
          cellSize
        );
      } else {
        fill(0, 255, 0);
        rect(
          part.x * cellSize,
          part.y * cellSize,
          cellSize,
          cellSize
        );
      }
    }
  }

  _getSprite(index) {
    if (index === this._body.length - 1) {
      if (this._dirX === 1) return this._sprites.headRight;
      if (this._dirX === -1) return this._sprites.headLeft;
      if (this._dirY === -1) return this._sprites.headUp;
      if (this._dirY === 1) return this._sprites.headDown;
    } else {
      return (this._dirX !== 0) ? this._sprites.bodyHoriz : this._sprites.bodyVert;
    }
    return null;
  }

  changeDirection(x, y) {
    if (this._dirX === -x && this._dirY === -y) return;
    this._nextDirX = x;
    this._nextDirY = y;
  }

  eat(foodItem) {
    let head = this._body[this._body.length - 1];
    return head.x === foodItem.position.x && head.y === foodItem.position.y;
  }

  grow() { this._growing++; }
  shrink() { if (this._body.length > 1) this._body.shift(); }
  isDead() { return this._body.length <= 1; }

  checkSelfCollision() {
    let head = this._body[this._body.length - 1];
    for (let i = 0; i < this._body.length - 1; i++) {
      if (head.x === this._body[i].x && head.y === this._body[i].y) return true;
    }
    return false;
  }

  fitToGrid(cols, rows) {
    for (const part of this._body) {
      part.x = (part.x + cols) % cols;
      part.y = (part.y + rows) % rows;
    }
  }

  getBody() { return [...this._body]; }
  getLength() { return this._body.length; }
}
