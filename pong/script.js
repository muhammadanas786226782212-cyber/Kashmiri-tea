// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 10;
const paddleHeight = 80;
const ballRadius = 8;

// Player paddle (left side)
const player = {
    x: 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6
};

// Computer paddle (right side)
const computer = {
    x: canvas.width - paddleWidth - 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: ballRadius,
    dx: 5,
    dy: 5,
    speed: 5
};

// Scores
let playerScore = 0;
let computerScore = 0;

// Mouse and keyboard tracking
const mouse = {
    y: canvas.height / 2
};

let keysPressed = {
    ArrowUp: false,
    ArrowDown: false
};

// Event listeners
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.y = e.clientY - rect.top;
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') keysPressed.ArrowUp = true;
    if (e.key === 'ArrowDown') keysPressed.ArrowDown = true;
    if (e.key === ' ') resetGame();
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp') keysPressed.ArrowUp = false;
    if (e.key === 'ArrowDown') keysPressed.ArrowDown = false;
});

// Update player paddle position (mouse)
function updatePlayerPaddleMouse() {
    if (mouse.y - paddleHeight / 2 > 0 && mouse.y + paddleHeight / 2 < canvas.height) {
        player.y = mouse.y - paddleHeight / 2;
    }
}

// Update player paddle position (arrow keys)
function updatePlayerPaddleKeys() {
    if (keysPressed.ArrowUp && player.y > 0) {
        player.y -= player.speed;
    }
    if (keysPressed.ArrowDown && player.y + paddleHeight < canvas.height) {
        player.y += player.speed;
    }
}

// Update computer paddle (AI)
function updateComputerPaddle() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;

    if (computerCenter < ballCenter - 35) {
        if (computer.y + computer.height < canvas.height) {
            computer.y += computer.speed;
        }
    } else if (computerCenter > ballCenter + 35) {
        if (computer.y > 0) {
            computer.y -= computer.speed;
        }
    }
}

// Check collision between ball and paddle
function checkPaddleCollision(paddle) {
    if (
        ball.x - ball.radius < paddle.x + paddle.width &&
        ball.x + ball.radius > paddle.x &&
        ball.y - ball.radius < paddle.y + paddle.height &&
        ball.y + ball.radius > paddle.y
    ) {
        // Calculate collision point
        const collidePoint = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
        const angle = (Math.PI / 4) * collidePoint;

        const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        ball.dx = speed * Math.cos(angle) * (ball.dx > 0 ? 1 : -1);
        ball.dy = speed * Math.sin(angle);

        // Push ball away from paddle
        if (ball.dx < 0) {
            ball.x = paddle.x + paddle.width + ball.radius;
        } else {
            ball.x = paddle.x - ball.radius;
        }

        // Slightly increase speed
        ball.speed += 0.5;
        ball.dx = (ball.dx / Math.abs(ball.dx)) * ball.speed;
    }
}

// Check collision with top and bottom walls
function checkWallCollision() {
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.dy = -ball.dy;
    }
    if (ball.y + ball.radius > canvas.height) {
        ball.y = canvas.height - ball.radius;
        ball.dy = -ball.dy;
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Check wall collisions
    checkWallCollision();

    // Check paddle collisions
    checkPaddleCollision(player);
    checkPaddleCollision(computer);

    // Check score (ball out of bounds)
    if (ball.x - ball.radius < 0) {
        computerScore++;
        updateScoreboard();
        resetBall();
    }
    if (ball.x + ball.radius > canvas.width) {
        playerScore++;
        updateScoreboard();
        resetBall();
    }
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 5;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
}

// Reset game
function resetGame() {
    playerScore = 0;
    computerScore = 0;
    updateScoreboard();
    resetBall();
    player.y = canvas.height / 2 - paddleHeight / 2;
    computer.y = canvas.height / 2 - paddleHeight / 2;
}

// Update scoreboard
function updateScoreboard() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
}

// Draw rectangle
function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

// Draw circle
function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

// Draw center line
function drawCenterLine() {
    ctx.strokeStyle = '#00ff88';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Render game
function render() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    drawCenterLine();

    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height, '#00ff88');
    drawRect(computer.x, computer.y, computer.width, computer.height, '#ff006e');

    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, '#00d4ff');

    // Draw borders
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

// Game loop
function gameLoop() {
    // Update
    updatePlayerPaddleMouse();
    updatePlayerPaddleKeys();
    updateComputerPaddle();
    updateBall();

    // Render
    render();

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();
