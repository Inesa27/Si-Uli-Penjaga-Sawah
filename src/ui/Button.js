class Button {
  constructor(x, y, w, h, txt, baseColor, hoverColor, options = {}) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.txt = txt;
    this.baseColor = baseColor;
    this.hoverColor = hoverColor;
    this.textColor = options.textColor || color(255);
    this.fontSize = options.fontSize || 18;
    this.disabled = options.disabled || false;
    this.strokeColor = options.strokeColor || color(255, 255, 255, 45);
    this.shadowColor = options.shadowColor || color(0, 90);
    this.shadowOffset = options.shadowOffset || 5;
  }

  display() {
    const isHover = !this.disabled && this._checkHover();
    
    push();
    rectMode(CENTER);
    noStroke();
    fill(this.shadowColor);
    rect(
      this.x,
      this.y + this.shadowOffset,
      this.w,
      this.h,
      15
    );

    stroke(this.strokeColor);
    strokeWeight(isHover ? 2 : 1);
    fill(this.disabled ? color(90) : (isHover ? this.hoverColor : this.baseColor));
    rect(this.x, this.y, this.w, this.h, 15);
    noStroke();

    if (isHover) {
      fill(255, 255, 255, 35);
      rect(this.x, this.y - this.h * 0.24, this.w - 12, 4, 3);
    }

    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(this.fontSize);
    fill(this.disabled ? color(170) : this.textColor);
    text(this.txt, this.x, this.y);
    pop();

    if (isHover) cursor(HAND);
  }

  isClicked() {
    if (this.disabled || !this._checkHover()) return false;
    if (typeof consumeCanvasClick !== "function") return false;
    return consumeCanvasClick();
  }

  _checkHover() {
    return (mouseX > this.x - this.w/2 && mouseX < this.x + this.w/2 && 
            mouseY > this.y - this.h/2 && mouseY < this.y + this.h/2);
  }
}
