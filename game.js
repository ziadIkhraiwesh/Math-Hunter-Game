"use strict";

const Game = {
  canvas: null,
  ctx: null,

  backgroundImg: null,
  playerImg: null,
  starImg: null,
  collectSound: null,
  wrongSound: null, 

  player: null,
  stars: [],

  title: "Math Hunter",
  showInstructions: true,

  score: 0,
  bestScore: 0,
  correct: 0,
  mistakes: 0,

  targetCorrect: 10,  
  maxMistakes: 3,     

  question: { a: 0, b: 0, op: "+", answer: 0 },

  maxStars: 4,
  nextSpawnTime: 0,

  gameOver: false,
  win: false,

  start: async () => {
    Game.canvas = document.getElementById("myCanvas");
    Game.ctx = Game.canvas.getContext("2d");

    Input.init();

    Game.bestScore = Number(localStorage.getItem("mathHunterBestScore") || "0");

    try {
      Game.backgroundImg = await AssetLoader.loadImage("assets/background.png");
      Game.playerImg = await AssetLoader.loadImage("assets/player.png");
      Game.starImg = await AssetLoader.loadImage("assets/star.png");
      Game.collectSound = await AssetLoader.loadAudio("assets/collect.wav");
      Game.wrongSound = await AssetLoader.loadAudio("assets/wrong.wav");
    } catch (e) {
      console.log(e);
    }

    Game.player = new Player(380, 230, 40, 40, 4);

    Game.newQuestion();
    Game.spawnChoices(performance.now());

    requestAnimationFrame(Game.mainLoop);
  },

  newQuestion: () => {
    const a = 1 + Math.floor(Math.random() * 9);
    const b = 1 + Math.floor(Math.random() * 9);
    const op = Math.random() < 0.5 ? "+" : "-";

    let answer = (op === "+") ? (a + b) : (a - b);

    if (op === "-" && a < b) {
      Game.question = { a: b, b: a, op, answer: b - a };
    } else {
      Game.question = { a, b, op, answer };
    }
  },

  spawnChoices: (now) => {
    Game.stars = [];

    const size = 44;

    const correctValue = Game.question.answer;

    const values = new Set([correctValue]);
    while (values.size < Game.maxStars) {
      const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4));
      const v = correctValue + delta;
      if (v >= 0 && v <= 20) values.add(v);
    }

    const arr = Array.from(values);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    for (let i = 0; i < arr.length; i++) {
      const x = Math.random() * (Game.canvas.width - size);
      const y = 120 + Math.random() * (Game.canvas.height - 120 - size); 

      const lifeTime = 3500 + Math.random() * 2000; 

      Game.stars.push(new Star(x, y, size, arr[i], now, lifeTime));
    }

    Game.nextSpawnTime = now + 800; 
  },

  handlePick: (star, now) => {
    const isCorrect = (star.value === Game.question.answer);

    if (isCorrect) {
      Game.score += 1;
      Game.correct += 1;

      if (Game.collectSound) {
        Game.collectSound.currentTime = 0;
        Game.collectSound.play();
      }

      star.triggerCollect(now);

      Game.newQuestion();
      setTimeout(() => {
        if (!Game.gameOver) Game.spawnChoices(performance.now());
      }, 120);

    } else {
      Game.mistakes += 1;
      Game.score = Math.max(0, Game.score - 1); 

      if (Game.wrongSound) {
        Game.wrongSound.currentTime = 0;
        Game.wrongSound.play();
      }

      star.triggerCollect(now);
    }

    if (Game.correct >= Game.targetCorrect) {
      Game.win = true;
      Game.gameOver = true;
      Game.finishGame();
    } else if (Game.mistakes >= Game.maxMistakes) {
      Game.win = false;
      Game.gameOver = true;
      Game.finishGame();
    }
  },

  finishGame: () => {
    if (Game.score > Game.bestScore) {
      Game.bestScore = Game.score;
      localStorage.setItem("mathHunterBestScore", String(Game.bestScore));
    }
  },

  reset: () => {
    Game.score = 0;
    Game.correct = 0;
    Game.mistakes = 0;
    Game.showInstructions = true;

    Game.gameOver = false;
    Game.win = false;

    Game.newQuestion();
    Game.spawnChoices(performance.now());

    Game.player.x = 380;
    Game.player.y = 230;
  },

  update: (time) => {
    if (Game.gameOver && Input.isDown("Enter")) {
      Game.reset();
      return;
    }

    const moved = Game.player.update(Game.canvas, Input);
    if (moved) Game.showInstructions = false;

    Game.stars = Game.stars.filter(s => !s.isExpired(time));

    if (!Game.gameOver && Game.stars.length === 0) {
      Game.mistakes += 1;
      Game.score = Math.max(0, Game.score - 1);
      if (Game.mistakes >= Game.maxMistakes) {
        Game.win = false;
        Game.gameOver = true;
        Game.finishGame();
      } else {
        Game.spawnChoices(time);
      }
    }

    for (let i = Game.stars.length - 1; i >= 0; i--) {
      const star = Game.stars[i];
      if (!star.collected && Collision.aabb(Game.player, star)) {
        Game.handlePick(star, time);
      }
    }

    Game.stars = Game.stars.filter(star => {
      if (!star.collected) return true;
      return star.updateCollectAnim(time);
    });
  },

  draw: () => {
    const ctx = Game.ctx;

    ctx.clearRect(0, 0, Game.canvas.width, Game.canvas.height);

    if (Game.backgroundImg) {
      ctx.drawImage(Game.backgroundImg, 0, 0, Game.canvas.width, Game.canvas.height);
    } else {
      ctx.fillStyle = "#0b1b3a";
      ctx.fillRect(0, 0, Game.canvas.width, Game.canvas.height);
    }

    ctx.fillStyle = "white";
    ctx.font = "26px Arial";
    ctx.fillText(Game.title, 20, 35);

    ctx.font = "18px Arial";
    ctx.fillText("Score: " + Game.score, 20, 65);
    ctx.fillText("Best: " + Game.bestScore, 140, 65);
    ctx.fillText("Correct: " + Game.correct + "/" + Game.targetCorrect, 280, 65);
    ctx.fillText("Mistakes: " + Game.mistakes + "/" + Game.maxMistakes, 480, 65);

    ctx.font = "22px Arial";
    ctx.fillText(
      `${Game.question.a} ${Game.question.op} ${Game.question.b} = ?`,
      20,
      105
    );

    
    Game.player.draw(ctx, Game.playerImg);

    for (const star of Game.stars) {
      star.draw(ctx, Game.starImg);
    }

    if (Game.showInstructions && !Game.gameOver) {
      ctx.font = "16px Arial";
      ctx.fillText("Use Arrow Keys to move.", 20, 140);
      ctx.fillText("Touch the correct answer star!", 20, 165);
      ctx.fillText("Win: 10 correct answers. Lose: 3 mistakes.", 20, 190);
    }

    if (Game.gameOver) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, Game.canvas.width, Game.canvas.height);
      ctx.restore();

      ctx.fillStyle = "white";
      ctx.font = "48px Arial";
      ctx.textAlign = "center";
      ctx.fillText(Game.win ? "YOU WIN!" : "GAME OVER", Game.canvas.width / 2, Game.canvas.height / 2 - 20);

      ctx.font = "22px Arial";
      ctx.fillText("Press ENTER to restart", Game.canvas.width / 2, Game.canvas.height / 2 + 25);

      ctx.textAlign = "left";
    }
  },

  mainLoop: (time) => {
    Game.update(time);
    Game.draw();
    requestAnimationFrame(Game.mainLoop);
  }
};

document.addEventListener("DOMContentLoaded", Game.start);
