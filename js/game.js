const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const bricksDisplay = document.getElementById("bricksLeft");
const stateDisplay = document.getElementById("game-state");

const paddle = { width: 105, height: 12, x: 267, y: 333, speed: 7 };
const ball = { x: 320, y: 300, radius: 8, dx: 3, dy: -3 };
const keys = { left: false, right: false };

let score = 0;
let lives = 3;
let running = false;
let gameOver = false;
let levelCleared = false;
let bricks = [];

function createBricks() {
  bricks = [];
  const rows = 4;
  const columns = 6;
  const brickWidth = 78;
  const brickHeight = 18;
  const gap = 8;
  const startX = 50;
  const startY = 48;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      bricks.push({
        x: startX + col * (brickWidth + gap),
        y: startY + row * (brickHeight + gap),
        width: brickWidth,
        height: brickHeight,
        visible: true,
        color: ["#f05ca8", "#8b5cf6", "#4cc9f0", "#ffd166"][row]
      });
    }
  }
}

function updateDisplays() {
  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
  bricksDisplay.textContent = bricks.filter(brick => brick.visible).length;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  bricks.forEach(brick => {
    if (brick.visible) {
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.fillRect(brick.x, brick.y, brick.width, 3);
    }
  });

  ctx.fillStyle = "#e7e9ff";
  ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();
  ctx.closePath();

  if (!running && stateDisplay.textContent !== "PAUSED") {
    ctx.fillStyle = "rgba(8, 12, 28, .72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 23px Arial";

    let title = "BOUNCE FRENZY";
    let subtitle = "Press Start Game to play";
    if (gameOver) {
      title = "GAME OVER";
      subtitle = "Press Restart to try again";
    } else if (levelCleared) {
      title = "LEVEL CLEARED";
      subtitle = "Press Restart to play again";
    }

    ctx.fillText(title, canvas.width / 2, 170);
    ctx.font = "14px Arial";
    ctx.fillStyle = "#c7cce0";
    ctx.fillText(subtitle, canvas.width / 2, 198);
  }
}

function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = 300;
  ball.dx = 3;
  ball.dy = -3;
  paddle.x = (canvas.width - paddle.width) / 2;
}

function resetGame() {
  score = 0;
  lives = 3;
  running = false;
  gameOver = false;
  levelCleared = false;
  createBricks();
  resetBall();
  updateDisplays();
  stateDisplay.textContent = "READY";
  draw();
}

function update() {
  if (!running) return;

  if (keys.left && paddle.x > 0) paddle.x = Math.max(0, paddle.x - paddle.speed);
  if (keys.right && paddle.x + paddle.width < canvas.width) {
    paddle.x = Math.min(canvas.width - paddle.width, paddle.x + paddle.speed);
  }

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x + ball.radius > canvas.width) {
    ball.x = canvas.width - ball.radius;
    ball.dx *= -1;
  } else if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.dx *= -1;
  }
  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.dy *= -1;
  }

  if (ball.dy > 0 &&
      ball.y + ball.radius >= paddle.y &&
      ball.y - ball.radius <= paddle.y + paddle.height &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.width) {
    ball.dy = -Math.abs(ball.dy);
    const hitPosition = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
    ball.dx = hitPosition * 4;
  }

  for (const brick of bricks) {
    if (brick.visible &&
        ball.x + ball.radius > brick.x &&
        ball.x - ball.radius < brick.x + brick.width &&
        ball.y + ball.radius > brick.y &&
        ball.y - ball.radius < brick.y + brick.height) {
      brick.visible = false;
      ball.dy *= -1;
      score += 10;
      break;
    }
  }

  if (ball.y - ball.radius > canvas.height) {
    lives--;
    if (lives <= 0) {
      lives = 0;
      running = false;
      gameOver = true;
      stateDisplay.textContent = "GAME OVER";
    } else {
      resetBall();
    }
  }

  if (bricks.every(brick => !brick.visible)) {
    running = false;
    levelCleared = true;
    stateDisplay.textContent = "LEVEL CLEARED";
  }

  updateDisplays();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") {
    keys.left = true;
    event.preventDefault();
  }
  if (event.key === "ArrowRight") {
    keys.right = true;
    event.preventDefault();
  }
});
document.addEventListener("keyup", event => {
  if (event.key === "ArrowLeft") keys.left = false;
  if (event.key === "ArrowRight") keys.right = false;
});

document.getElementById("startBtn").addEventListener("click", () => {
  if (!gameOver && !levelCleared && bricks.some(brick => brick.visible)) {
    running = true;
    stateDisplay.textContent = "PLAYING";
  }
});
document.getElementById("pauseBtn").addEventListener("click", () => {
  if (running) {
    running = false;
    stateDisplay.textContent = "PAUSED";
    draw();
  } else if (!gameOver && !levelCleared && bricks.some(brick => brick.visible)) {
    running = true;
    stateDisplay.textContent = "PLAYING";
  }
});
document.getElementById("resetBtn").addEventListener("click", resetGame);

$(function () {
  $("#feedbackForm").on("submit", function (e) {
    e.preventDefault();
    const nameVal = $("#playerName").val().trim();
    const ratingVal = $("#ratingSelect").val();
    const msgVal = $("#feedbackMessage").val().trim();

    if (!nameVal || !msgVal) {
      $("#playerName").toggleClass("is-invalid", !nameVal);
      $("#feedbackMessage").toggleClass("is-invalid", !msgVal);
      return;
    }

    $("#playerName, #feedbackMessage").removeClass("is-invalid");

    const $item = $("<li>").addClass("feedback-entry");
    $item.append($("<strong>").text(`${nameVal} (${ratingVal})`));
    $item.append($("<p>").addClass("mb-0").text(msgVal));
    $("#feedbackList").prepend($item);

    $("#feedbackAlert")
      .text("Thanks! Your playtest note was added below.")
      .removeClass("d-none");

    this.reset();
  });

  $("#modalPlayBtn").on("click", function () {
    const modalEl = document.getElementById("quickGuideModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
  });
});

resetGame();
gameLoop();