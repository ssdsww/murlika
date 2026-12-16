/* =========================================================
   Хватайка
   ========================================================= */

const container  = document.getElementById('catchContainer');
const catcher    = document.getElementById('catcher');
const scoreEl    = document.getElementById('score');
const livesEl    = document.getElementById('lives');
const finalScore = document.getElementById('finalScore');
const gameOverEl = document.getElementById('gameOver');
const startBtn   = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

let isRunning = false;
let score     = 0;
let lives     = 3;
let catX      = 50;
let keys      = { left: false, right: false };
let spawnTimer = null;
let moveTimer  = null;
let spawnDelay = 900;
let items      = [];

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

const soundGood = () => { beep(700, 0.08, 'triangle'); setTimeout(() => beep(950, 0.08, 'triangle'), 70); };
const soundBad  = () => beep(180, 0.25, 'sawtooth');
const soundOver = () => { beep(240, 0.2, 'sawtooth'); setTimeout(() => beep(140, 0.4, 'sawtooth'), 140); };

/* ---------- Движение кошечки ---------- */
function moveCat() {
  if (!isRunning) return;

  if (keys.left)  catX -= 2.2;
  if (keys.right) catX += 2.2;

  catX = Math.max(8, Math.min(92, catX));
  catcher.style.left = catX + '%';
}

/* ---------- Клавиатура ---------- */
document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft')  { keys.left = true;  e.preventDefault(); }
  if (e.code === 'ArrowRight') { keys.right = true; e.preventDefault(); }
  if (e.code === 'Space') {
    e.preventDefault();
    if (!isRunning) startGame();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft')  keys.left = false;
  if (e.code === 'ArrowRight') keys.right = false;
});

/* ---------- Мышь ---------- */
container.addEventListener('mousemove', (e) => {
  if (!isRunning) return;
  const rect = container.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  catX = Math.max(8, Math.min(92, x));
  catcher.style.left = catX + '%';
});

/* ---------- Создание объекта ---------- */
function spawnItem() {
  if (!isRunning) return;

  const isBone = Math.random() < 0.32;
  const el = document.createElement('div');

  el.className = 'falling ' + (isBone ? 'bone' : 'fish');
  el.textContent = isBone ? '🦴' : '🐟';

  const x = 5 + Math.random() * 90;
  const speed = 2.5 + Math.random() * 2 + score * 0.03;

  el.style.left = x + '%';
  container.appendChild(el);

  items.push({ el, x, y: -50, speed, type: isBone ? 'bone' : 'fish' });
}

/* ---------- Игровой цикл ---------- */
function tick() {
  if (!isRunning) return;

  const containerRect = container.getBoundingClientRect();
  const catRect       = catcher.getBoundingClientRect();

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.speed;
    it.el.style.top = it.y + 'px';

    const itemRect = it.el.getBoundingClientRect();

    const overlapX =
      itemRect.right > catRect.left + 8 &&
      itemRect.left  < catRect.right - 8;

    const caught =
      overlapX &&
      itemRect.bottom >= catRect.top + 6 &&
      itemRect.bottom <= catRect.bottom + 14;

    if (caught) {
      if (it.type === 'fish') {
        score++;
        scoreEl.textContent = score;
        soundGood();

        if (score % 5 === 0 && spawnDelay > 380) {
          spawnDelay -= 90;
          restartSpawn();
        }
      } else {
        lives--;
        livesEl.textContent = '❤️'.repeat(Math.max(0, lives));
        soundBad();

        if (lives <= 0) {
          removeItem(i);
          gameOver();
          return;
        }
      }

      removeItem(i);
      continue;
    }

    if (it.y > containerRect.height + 60) {
      removeItem(i);
    }
  }
}

function removeItem(index) {
  items[index].el.remove();
  items.splice(index, 1);
}

/* ---------- Спавн ---------- */
function startSpawn() {
  clearInterval(spawnTimer);
  spawnTimer = setInterval(spawnItem, spawnDelay);
}

function restartSpawn() { startSpawn(); }

/* ---------- Старт ---------- */
function startGame() {
  if (isRunning) return;

  isRunning = true;
  score = 0;
  lives = 3;
  catX = 50;
  spawnDelay = 900;

  items.forEach(it => it.el.remove());
  items = [];

  scoreEl.textContent = '0';
  livesEl.textContent = '❤️❤️❤️';
  catcher.style.left = '50%';
  gameOverEl.classList.remove('visible');
  startBtn.disabled = true;

  startSpawn();
  clearInterval(moveTimer);
  moveTimer = setInterval(tick, 20);

  if (audioCtx.state === 'suspended') audioCtx.resume();
}

/* ---------- Game Over ---------- */
function gameOver() {
  if (!isRunning) return;

  isRunning = false;
  startBtn.disabled = false;

  clearInterval(spawnTimer);
  clearInterval(moveTimer);

  finalScore.textContent = score;
  gameOverEl.classList.add('visible');
  soundOver();
}

/* ---------- Кнопки ---------- */
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => {
  gameOverEl.classList.remove('visible');
  startGame();
});

setInterval(moveCat, 16);