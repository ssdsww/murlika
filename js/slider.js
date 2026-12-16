/* Карусель: автопрокрутка, стрелки, точки */
const slides = document.querySelectorAll('.slide');
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let current = 0;
let timer = null;

slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.addEventListener('click', () => { goTo(i); restart(); });
  dotsContainer.appendChild(dot);
});
const dots = dotsContainer.querySelectorAll('button');

function goTo(i) {
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');

  current = (i + slides.length) % slides.length;

  slides[current].classList.add('active');
  dots[current].classList.add('active');
}

function next() { goTo(current + 1); }
function prev() { goTo(current - 1); }

nextBtn.addEventListener('click', () => { next(); restart(); });
prevBtn.addEventListener('click', () => { prev(); restart(); });

function start() { timer = setInterval(next, 4500); }
function restart() { clearInterval(timer); start(); }

goTo(0);
start();