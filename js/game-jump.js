/* =========================================================
   Кошечка-прыгунья
   ========================================================= */

const container  = document.getElementById('gameContainer');
const cat        = document.getElementById('cat');
const cactus     = document.getElementById('cactus');
const scoreEl    = document.getElementById('score');
const finalScore = document.getElementById('finalScore');
const gameOverEl = document.getElementById('gameOver');
const startBtn   = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

let isRunning    = false;
let isJumping    = false;
let score        = 0;
let scoreTimer   = null;
let collisionTimer = null;
let currentSpeed = 1;

/* ---------- Звук ---------- */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function beep(freq, dur, type = 'sine', vol = 0.07) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = vol;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

const soundJump  = () => { beep(620, 0.10, 'triangle'); setTimeout(() => beep(820, 0.08, 'triangle'), 70); };
const soundScore = () => beep(980, 0.06, 'sine', 0.04);
const soundOver  = () => { beep(260, 0.22, 'sawtooth'); setTimeout(() => beep(150, 0.40, 'sawtooth'), 140); };

/* ---------- Прыжок ---------- */
function jump() {
  if (!isRunning || isJumping) return;
  isJumping = true;
  cat.classList.add('jump');
  soundJump();
}

cat.addEventListener('animationend', () => {
  cat.classList.remove('jump');
  isJumping = false;
});

/* ---------- Клавиатура ---------- */
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    event.preventDefault();
    if (!isRunning) startGame();
    else jump();
  }
});

/* ---------- Столкновение ---------- */
function checkCollision() {
  if (!isRunning) return;

  const c = cat.getBoundingClientRect();
  const k = cactus.getBoundingClientRect();

  const hit =
    c.right  > k.left  + 8 &&
    c.left   < k.right - 8 &&
    c.bottom > k.top   + 8 &&
    c.top    < k.bottom;

  if (hit) gameOver();
}

/* ---------- Ускорение ---------- */
function updateSpeed() {
  const level = Math.min(5, Math.floor(score / 10) + 1);
  if (level !== currentSpeed) {
    currentSpeed = level;
    cactus.className = 'cactus';
    cactus.classList.add(`speed-${level}`);
  }
}

/* ---------- Старт ---------- */
function startGame() {
  if (isRunning) return;

  isRunning = true;
  isJumping = false;
  score = 0;
  currentSpeed = 1;

  scoreEl.textContent = '0';
  gameOverEl.classList.remove('visible');
  cat.classList.remove('jump');
  cactus.className = 'cactus';

  container.classList.add('running');
  startBtn.disabled = true;

  cactus.style.animation = 'none';
  void cactus.offsetWidth;
  cactus.style.animation = '';

  clearInterval(scoreTimer);
  scoreTimer = setInterval(() => {
    if (!isRunning) return;
    score++;
    scoreEl.textContent = score;
    if (score % 10 === 0) soundScore();
    updateSpeed();
  }, 500);

  clearInterval(collisionTimer);
  collisionTimer = setInterval(checkCollision, 50);

  if (audioCtx.state === 'suspended') audioCtx.resume();
}

/* ---------- Game Over ---------- */
function gameOver() {
  if (!isRunning) return;

  isRunning = false;
  container.classList.remove('running');

  clearInterval(scoreTimer);
  clearInterval(collisionTimer);

  finalScore.textContent = score;
  gameOverEl.classList.add('visible');
  startBtn.disabled = false;

  soundOver();
}

/* ---------- Кнопки ---------- */
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => {
  gameOverEl.classList.remove('visible');
  startGame();
});