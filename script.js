const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayMsg = document.getElementById('overlay-msg');

const CELL = 20;
const COLS = canvas.width / CELL;
const ROWS = canvas.height / CELL;
const TICK_MS = 110;

const BEST_KEY = 'snake_best_score';

let snake, dir, nextDir, food, score, best, running, paused, loopId;

function resetState() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  running = false;
  paused = false;
  placeFood();
  scoreEl.textContent = score;
  draw();
}

function placeFood() {
  let spot;
  do {
    spot = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
  } while (snake.some(s => s.x === spot.x && s.y === spot.y));
  food = spot;
}

function showOverlay(msg) {
  overlayMsg.textContent = msg;
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function start() {
  if (running) return;
  running = true;
  hideOverlay();
  loopId = setInterval(tick, TICK_MS);
}

function stop(message) {
  running = false;
  clearInterval(loopId);
  if (score > best) {
    best = score;
    localStorage.setItem(BEST_KEY, String(best));
    bestEl.textContent = best;
  }
  showOverlay(message);
}

function tick() {
  if (paused) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);
  if (hitWall || hitSelf) {
    stop('Game over -- score ' + score + '. Press any arrow key to retry');
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw() {
  ctx.fillStyle = '#1b1e2b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ff6b81';
  ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);

  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#7cf29c' : '#4fae72';
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });
}

const KEY_DIRS = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
};

document.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    if (running) {
      paused = !paused;
      showOverlayIfPaused();
    }
    e.preventDefault();
    return;
  }

  const wanted = KEY_DIRS[e.key];
  if (!wanted) return;
  e.preventDefault();

  if (!running) {
    resetState();
    nextDir = wanted;
    dir = wanted;
    start();
    return;
  }

  if (paused) {
    paused = false;
    hideOverlay();
  }

  // Ignore a direct reversal into the snake's own neck.
  const isReverse = wanted.x === -dir.x && wanted.y === -dir.y;
  if (!isReverse) nextDir = wanted;
});

function showOverlayIfPaused() {
  if (paused) showOverlay('Paused -- press Space to resume');
  else hideOverlay();
}

best = Number(localStorage.getItem(BEST_KEY) || 0);
bestEl.textContent = best;
resetState();
