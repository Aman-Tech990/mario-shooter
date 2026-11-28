const canvas = document.getElementById("mycanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth * 0.9;
canvas.height = window.innerHeight * 0.9;

let playerX = 50;
let playerY = (canvas.height / 2) - 50;
const playerWidth = 100;
const playerHeight = 100;

const player = new Image();
player.src = "./mario.png";

let score = 0;
let targets = [];
let bullets = [];
const keys = {};
let totalTime = 20;
let startTime = null;
let gameOver = false;

document.addEventListener("keydown", (e) => keys[e.key] = true);
document.addEventListener("keyup", (e) => keys[e.key] = false);
document.addEventListener("keydown", (e) => {
    if (e.key === "r" && gameOver) {
        restartGame();
    }
});

let canFire = true;
document.addEventListener("keydown", (e) => {
    if (e.key === " " && canFire && !gameOver) {
        bullets.push({
            x: playerX + playerWidth,
            y: playerY + playerHeight / 2,
            width: 12,
            height: 5
        });
        canFire = false;
        setTimeout(() => { canFire = true }, 200);
        console.log(bullets);
    }
});

function getRandom(min, max) {
    return Math.random() * (max - min) + min;
}

for (let i = 0; i < 3; i++) {
    targets.push({
        x: getRandom(300, canvas.width - 50),
        y: getRandom(0, canvas.height - 100),
        width: 50,
        height: 50
    });
}

function draw() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(player, playerX, playerY, playerWidth, playerHeight);

    targets.forEach((t) => {
        ctx.fillStyle = "red";
        ctx.fillRect(t.x, t.y, t.width, t.height);
    });

    bullets.forEach((b) => {
        ctx.fillStyle = "yellow";
        ctx.fillRect(b.x, b.y, b.width, b.height);
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText(`Score: ${score}`, 20, 40);

    let timePassed = (Date.now() - startTime) / 1000;
    let timeLeft = Math.max(0, Math.ceil(totalTime - timePassed));

    ctx.fillText(`Time left: ${timeLeft}s`, canvas.width - 180, 40);

    if (timeLeft <= 0) {
        gameOver = true;
    }

}

function updatePlayer() {
    const speed = 10;
    if (keys["ArrowUp"]) {
        if (playerY - speed > 0) {
            playerY -= speed;
        }
    }
    if (keys["ArrowDown"]) {
        if (playerY + speed <= canvas.height - 100) {
            playerY += speed;
        }
    }
}

function updateBullet() {
    bullets.forEach((b, i) => {
        b.x += 10;
        if (b.x > canvas.width) {
            bullets.splice(i, 1);
        }
    });
}

function isColliding(a, b) {
    return (
        a.x + a.width > b.x &&
        b.x + b.width > a.x &&
        b.y + b.height > a.y &&
        a.y + a.height > b.y
    );
}

function checkCollions() {
    bullets.forEach((b, bIdx) => {
        targets.forEach((t, tIdx) => {
            if (isColliding(b, t)) {
                bullets.splice(bIdx, 1);
                targets.splice(tIdx, 1);
                score += 10;
            }
        });
    });
}

function redraw() {
    for (let i = 0; i < 4; i++) {
        targets.push({
            x: getRandom(300, canvas.width - 50),
            y: getRandom(0, canvas.height - 50),
            width: 50,
            height: 50
        });
    }
}

function restartGame() {
    score = 0;
    bullets = [];
    targets = [];
    gameOver = false;
    startTime = Date.now();
    redraw();
    gameLoop();
}

function gameLoop() {
    if (!startTime) startTime = Date.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!gameOver) {
        updatePlayer();
        updateBullet();
        checkCollions();
        draw();

        requestAnimationFrame(gameLoop);
        if (targets.length === 0) {
            redraw();
            totalTime += 3;
        }

    } else {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "36px Arial";
        ctx.fillText("GAME OVER!", canvas.width / 2, canvas.height / 2);

        ctx.font = "28px Arial";
        ctx.fillText(`Your Score: ${score}`, canvas.width / 2, canvas.height / 2 + 60);

        ctx.fillText(`Press R to restart the game.`, canvas.width / 2, canvas.height / 2 + 90);
    }
}

player.onload = gameLoop;