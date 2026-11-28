
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const score1Element = document.getElementById("score1");
const score2Element = document.getElementById("score2");
const message = document.getElementById("message");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const paddleWidth = 12;
const paddleHeight = 85;

const WINNING_SCORE = 5;

let player = {
    x: 25,
    y: HEIGHT / 2 - paddleHeight / 2,
    score: 0
};

let bot = {
    x: WIDTH - 25 - paddleWidth,
    y: HEIGHT / 2 - paddleHeight / 2,
    score: 0
};

let ball = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    dx: 5,
    dy: 3,
    size: 10
};

let keys = {};
let running = false;
let gameOver = false;

// Keyboard controls
document.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", " "].includes(event.key)) {
        event.preventDefault();
    }

    keys[event.key.toLowerCase()] = true;

    if (event.code === "Space" && !event.repeat) {
        if (gameOver) {
            resetGame();
        } else {
            running = !running;

            message.textContent = running
                ? "GAME RUNNING"
                : "GAME PAUSED";
        }
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// Drawing
function drawRect(x, y, width, height) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, width, height);
}

function drawBall() {
    drawRect(ball.x, ball.y, ball.size, ball.size);
}

function drawCenterLine() {
    ctx.setLineDash([8, 12]);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();

    ctx.setLineDash([]);
}

// Player movement
function movePlayer() {
    const speed = 7;

    if (keys["w"]) player.y -= speed;
    if (keys["s"]) player.y += speed;

    player.y = Math.max(
        0,
        Math.min(HEIGHT - paddleHeight, player.y)
    );
}

// Computer AI
function moveBot() {
    // Bot only tracks the ball when it moves toward it
    if (ball.dx > 0) {
        const target = ball.y + ball.size / 2;
        const center = bot.y + paddleHeight / 2;

        const difference = target - center;

        // Imperfect tracking makes the bot beatable
        const botSpeed = 4.5;

        if (Math.abs(difference) > 12) {
            bot.y += Math.sign(difference) *
                Math.min(botSpeed, Math.abs(difference));
        }
    } else {
        // Return toward the center when the ball moves away
        const target = HEIGHT / 2;
        const center = bot.y + paddleHeight / 2;
        const difference = target - center;

        if (Math.abs(difference) > 10) {
            bot.y += Math.sign(difference) * 3;
        }
    }

    bot.y = Math.max(
        0,
        Math.min(HEIGHT - paddleHeight, bot.y)
    );
}

// Ball movement and collisions
function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom walls
    if (ball.y <= 0) {
        ball.y = 0;
        ball.dy = Math.abs(ball.dy);
    }

    if (ball.y + ball.size >= HEIGHT) {
        ball.y = HEIGHT - ball.size;
        ball.dy = -Math.abs(ball.dy);
    }

    // Player collision
    if (
        ball.dx < 0 &&
        ball.x <= player.x + paddleWidth &&
        ball.x >= player.x &&
        ball.y + ball.size >= player.y &&
        ball.y <= player.y + paddleHeight
    ) {
        ball.x = player.x + paddleWidth;
        ball.dx = Math.abs(ball.dx) * 1.05;

        ball.dy += (
            ball.y + ball.size / 2 -
            (player.y + paddleHeight / 2)
        ) * 0.08;
    }

    // Bot collision
    if (
        ball.dx > 0 &&
        ball.x + ball.size >= bot.x &&
        ball.x <= bot.x + paddleWidth &&
        ball.y + ball.size >= bot.y &&
        ball.y <= bot.y + paddleHeight
    ) {
        ball.x = bot.x - ball.size;
        ball.dx = -Math.abs(ball.dx) * 1.05;

        ball.dy += (
            ball.y + ball.size / 2 -
            (bot.y + paddleHeight / 2)
        ) * 0.08;
    }

    // Player scores
    if (ball.x < 0) {
        bot.score++;
        updateScore();
        checkWinner();
        resetBall();
    }

    // Bot scores
    if (ball.x > WIDTH) {
        player.score++;
        updateScore();
        checkWinner();
        resetBall();
    }
}

// Reset ball after a point
function resetBall() {
    ball.x = WIDTH / 2;
    ball.y = HEIGHT / 2;

    ball.dx = Math.random() > 0.5 ? 5 : -5;
    ball.dy = (Math.random() - 0.5) * 6;
}

// Update scoreboard
function updateScore() {
    score1Element.textContent = player.score;
    score2Element.textContent = bot.score;
}

// Check winner
function checkWinner() {
    if (
        player.score >= WINNING_SCORE ||
        bot.score >= WINNING_SCORE
    ) {
        running = false;
        gameOver = true;

        const winner = player.score >= WINNING_SCORE
            ? "YOU WIN!"
            : "COMPUTER WINS!";

        message.textContent =
            winner + " PRESS SPACE TO RESTART";
    }
}

// Restart game
function resetGame() {
    player.score = 0;
    bot.score = 0;

    player.y = HEIGHT / 2 - paddleHeight / 2;
    bot.y = HEIGHT / 2 - paddleHeight / 2;

    updateScore();
    resetBall();

    gameOver = false;
    running = true;

    message.textContent = "GAME RUNNING";
}

// Render everything
function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawCenterLine();

    drawRect(
        player.x,
        player.y,
        paddleWidth,
        paddleHeight
    );

    drawRect(
        bot.x,
        bot.y,
        paddleWidth,
        paddleHeight
    );

    drawBall();
}

// Main game loop
function gameLoop() {
    if (running && !gameOver) {
        movePlayer();
        moveBot();
        moveBall();
    }

    draw();

    requestAnimationFrame(gameLoop);
}

draw();
gameLoop();
