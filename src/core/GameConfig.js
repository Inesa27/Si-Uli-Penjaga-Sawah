const GAME_STATES = Object.freeze({
  START_MENU: "start_menu",
  STORY: "story",
  PLAYING: "playing",
  QUESTION: "question",
  ANSWER_FEEDBACK: "answer_feedback",
  PAUSED: "manual_paused",
  GAME_OVER: "gameover",
  ENDING: "ending"
});

const GAME_CONFIG = Object.freeze({
  targetLength: 30,
  foodQueueSize: 3,
  foodSpawnDelayMinMs: 2000,
  foodSpawnDelayMaxMs: 3000,
  foodFadeSpeed: 3.8,
  foodOpacityByRank: Object.freeze([1, 0.5, 0.24]),
  quizEvery: 3,
  speedUpEvery: 5,
  initialMoveFrames: 15,
  minimumMoveFrames: 5,
  answerFeedbackMs: 1600,
  toastDurationMs: 2200,
  storyBlinkMs: 520,
  ratSoundFirstDelayMs: 650,
  ratSoundRetryMs: 500,
  ratSoundDelayMinMs: 4500,
  ratSoundDelayMaxMs: 8500,
  audioMix: Object.freeze({
    storyNarration: 1,
    storyAmbience: 0.04,
    gameplayMusic: 0.45,
    endingMusic: 0.3,
    ratSqueak: 0.9,
    witchAccent: 0.09,
    effects: Object.freeze({
      eat: 0.55,
      gameOver: 0.7,
      correct: 0.7,
      wrong: 0.7,
      win: 0.75
    })
  }),
  storageKeys: Object.freeze({
    records: "uliSnake.records",
    audio: "uliSnake.audioSettings"
  })
});

function createLevelConfig(backgrounds) {
  return [
    {
      limit: 10,
      name: "Sawah Kering",
      shortName: "Kering",
      toast: "",
      bg: backgrounds[0]
    },
    {
      limit: 20,
      name: "Sawah Mulai Pulih",
      shortName: "Pulih",
      toast: "Sawah mulai pulih!",
      bg: backgrounds[1]
    },
    {
      limit: 30,
      name: "Sawah Menghijau",
      shortName: "Hijau",
      toast: "Sawah semakin hijau!",
      bg: backgrounds[2]
    },
    {
      limit: Infinity,
      name: "Sawah Subur",
      shortName: "Subur",
      toast: "Sawah kembali subur!",
      bg: backgrounds[3]
    }
  ];
}

function formatDuration(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
