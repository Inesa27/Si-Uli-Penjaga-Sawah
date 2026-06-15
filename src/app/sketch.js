let game;
let assets = {};
let inputController;
let canvasClickPending = false;

function preload() {
  assets.bgLevels = [
    loadImage("assets/images/backgrounds/sawah.png"),
    loadImage("assets/images/backgrounds/sawah2.png"),
    loadImage("assets/images/backgrounds/sawah3.png"),
    loadImage("assets/images/backgrounds/sawah4.png")
  ];

  assets.spriteSheet = loadImage("assets/images/sprites/ular.png");
  assets.ratSprite = loadImage("assets/images/sprites/tikuz.png");
  
  assets.sounds = {
    bsstory: loadSound("assets/audio/music/bsstory.mp3"),
    bgMusic: loadSound("assets/audio/music/bgm.mp3"),
    eat: loadSound("assets/audio/sfx/eat.mp3"),
    gameOver: loadSound("assets/audio/sfx/gameover.mp3"),
    correct: loadSound("assets/audio/sfx/correct.mp3"),
    wrong: loadSound("assets/audio/sfx/wrong.mp3"),
    win: loadSound("assets/audio/sfx/winner.mp3"),
    ratSqueak: loadSound("assets/audio/sfx/rat-squeak-short.wav")
  };

  assets.storyImages = [
    loadImage("assets/images/story/story1.png"),
    loadImage("assets/images/story/story2.png"),
    loadImage("assets/images/story/story3.png")
  ];
  assets.endingImage = loadImage("assets/images/story/ending-victory.png");

  assets.storySounds = [
    loadSound("assets/audio/narration/dub1.mp3"),
    loadSound("assets/audio/narration/dub2.mp3"),
    loadSound("assets/audio/narration/dub3.mp3")
  ];
}

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("canvas-container");
  
  game = new GameManager(assets);
  inputController = new GameController(game, canvas.elt);
}

function draw() {
  game.render();
  game.update();
  inputController.refresh();
  canvasClickPending = false;
}

function keyPressed() {
  game.handleUserGesture();
  game.handleInput(keyCode);
  return false;
}

function mousePressed(event) {
  if (event && event.target && event.target.tagName === "CANVAS") {
    canvasClickPending = true;
    game.handleUserGesture();
    return false;
  }
}

function consumeCanvasClick() {
  if (!canvasClickPending) return false;
  canvasClickPending = false;
  return true;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (game) game.handleResize();
}
