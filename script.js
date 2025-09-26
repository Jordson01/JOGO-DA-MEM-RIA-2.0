
const images = [
  "uniforca.jpeg", "esportes.jpeg", "arcanjos.jpeg", "cultura.jpeg", "midia.jpeg",
  "assistentes.jpeg", "atalaia.jpeg", "universitarios.jpeg", "help.jpeg"
];


// === Visual Effects Helpers ===
function addMatchEffects(cards, durationMs=2000){
  cards.forEach(c => c.classList.add('just-matched'));
  // spawn confetti from each matched card
  cards.forEach(c => spawnConfettiFromCard(c, 24, durationMs));
  // remove temporary class after duration
  setTimeout(()=>{
    cards.forEach(c => c.classList.remove('just-matched'));
  }, durationMs);
}

function spawnConfettiFromCard(card, count=20, lifetime=1800){
  // attach confetti to the CARD itself so origin is always correct
  const host = card;
  if (!host) return;

  for (let i=0;i<count;i++){
    const piece = document.createElement('div');
    piece.className = 'confetti-piece green';
    // start from the center of the card
    piece.style.left = '50%';
    piece.style.top  = '50%';

    // random scatter
    const dx = (Math.random()-0.5) * 180; // horizontal spread
    const dy = (Math.random()-0.2) * 200; // vertical spread
    const scale = 0.7 + Math.random()*0.8;

    piece.style.setProperty('--dx', dx+'px');
    piece.style.setProperty('--dy', dy+'px');
    piece.style.setProperty('--scale', scale);

    host.appendChild(piece);
    // clean up
    setTimeout(()=> piece.remove(), lifetime+200);
  }
}
// State
let board, countdownEl, timerContainer, startScreen, gameScreen, restartBtn;
let firstCard = null;
let secondCard = null;
let lock = true;
let attempts = 0;
let attemptsEl;
let playerName = '';
const LB_KEY = 'memory_leaderboard_v1';

document.addEventListener("DOMContentLoaded", () => {
  // Elements
  board = document.getElementById("board");
  countdownEl = document.getElementById("countdown");
  timerContainer = document.getElementById("timer");
  startScreen = document.getElementById("start-screen");
  gameScreen = document.getElementById("game-screen");
  restartBtn = document.getElementById("restart");

  const nameGate = document.getElementById('name-screen');
  const nameInputGate = document.getElementById('player-name-gate');
  const confirmNameBtn = document.getElementById('confirm-name');
  const restartVictoryBtn = document.getElementById("restart-victory");
  attemptsEl = document.getElementById("attempts-count");
  const startBtn = document.getElementById("start-button");

  // Prefill (não pula a tela)
  const savedName = localStorage.getItem('memory_player_name') || '';
  if (savedName && nameInputGate) nameInputGate.value = savedName;

  function showNameGate() {
    const victoryScreen = document.getElementById("victory-screen");
    if (victoryScreen) victoryScreen.style.display = "none";
    if (gameScreen) gameScreen.style.display = "none";
    if (startScreen) startScreen.style.display = "none";
    const nameGate = document.getElementById('name-screen');
    if (nameGate) nameGate.style.display = "flex";
    if (attemptsEl) attemptsEl.textContent = 0;
    attempts = 0; firstCard = null; secondCard = null; lock = true;
  }

  function startNow() {
    const val = (nameInputGate && nameInputGate.value ? nameInputGate.value : '').trim();
    if (!val) { alert('Digite seu nome para continuar.'); return; }
    playerName = val;
    localStorage.setItem('memory_player_name', val);
    if (nameGate) nameGate.style.display = 'none';
    if (startScreen) startScreen.style.display = 'none';
    if (gameScreen) gameScreen.style.display = 'block';
    attempts = 0;
    if (attemptsEl) attemptsEl.textContent = attempts;
    firstCard = null; secondCard = null; lock = true;
    startGame();
  }

  if (confirmNameBtn) confirmNameBtn.addEventListener('click', startNow);
  if (nameInputGate) nameInputGate.addEventListener('keydown', (e) => { if (e.key === 'Enter') startNow(); });

  if (startBtn) startBtn.addEventListener("click", startNow);
  if (restartBtn) restartBtn.addEventListener("click", showNameGate);
  if (restartVictoryBtn) restartVictoryBtn.addEventListener("click", showNameGate);
});

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function createCard(imgSrc) {
  const card = document.createElement("div");
  card.classList.add("card");
  card.innerHTML = `
    <div class="card-inner">
      <div class="card-front">
        <img src="img/${imgSrc}" alt="Projeto" />
      </div>
      <div class="card-back"></div>
    </div>
  `;
  card.addEventListener("click", () => {
    playSound('flip');
    flipCard(card);
  });
  return card;
}

function startGame() {
  board.innerHTML = "";
  const selectedImages = images.flatMap(img => [img, img]); // duplicates (pairs)
  const shuffled = shuffle(selectedImages.slice());
  shuffled.forEach((img, index) => {
    const card = createCard(img);
    card.style.animationDelay = (index * 50) + 'ms';
    board.appendChild(card);
  });

  // Mostrar todas por 5s para memorizar
  const allCards = document.querySelectorAll(".card");
  allCards.forEach(c => c.classList.add("flipped"));

  let countdown = 5;
  countdownEl.textContent = countdown;
  timerContainer.style.display = "block";

  const interval = setInterval(() => {
    countdown--;
    countdownEl.textContent = countdown;
    if (countdown === 0) {
      clearInterval(interval);
      allCards.forEach(c => {
        if (!c.classList.contains("matched")) c.classList.remove("flipped");
      });
      lock = false;
      timerContainer.style.display = "none";
    }
  }, 1000);
}

function flipCard(card) {
  if (lock || card.classList.contains("flipped") || card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
  } else {
    secondCard = card;
    lock = true;
    setTimeout(checkMatch, 800);
  }
}

function checkMatch() {
  // Contabiliza tentativa
  attempts++;
  if (attemptsEl) attemptsEl.textContent = attempts;

  const img1 = firstCard.querySelector(".card-front img").src;
  const img2 = secondCard.querySelector(".card-front img").src;

  if (img1 === img2) {
firstCard.classList.add("matched");
    secondCard.classList.add("matched");
        addMatchEffects([firstCard, secondCard], 2000);
setTimeout(() => {
      playSound('success');
      checkGameEnd();
    }, 300);
  } else {
    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
    }, 400);
  }

  setTimeout(() => {
    firstCard = null;
    secondCard = null;
    lock = false;
  }, 500);
}

function checkGameEnd() {
  const allMatched = document.querySelectorAll(".card.matched").length;
  if (allMatched === 18) {
    showVictory();
  }
}

function showVictory() {
  const victoryScreen = document.getElementById("victory-screen");
  gameScreen.style.display = "none";
  victoryScreen.style.display = "flex";
  victoryScreen.style.opacity = "0";
  setTimeout(() => { victoryScreen.style.opacity = "1"; }, 50);
  const modal = victoryScreen.querySelector('.victory-modal'); if (modal){ modal.classList.remove('enter'); void modal.offsetWidth; modal.classList.add('enter'); }


  const finalAttempts = document.getElementById("final-attempts");
  if (finalAttempts) finalAttempts.textContent = attempts;

  // Ranking
  try {
    const entry = { name: playerName || 'Jogador', attempts, ts: Date.now() };
    const list = JSON.parse(localStorage.getItem(LB_KEY) || '[]');
    list.push(entry);
    list.sort((a,b) => a.attempts - b.attempts || a.ts - b.ts);
    localStorage.setItem(LB_KEY, JSON.stringify(list));

    // Placement
    const idx = list.findIndex(x => x.ts === entry.ts);
    const pos = idx + 1;
    const ord = pos + 'º';
    const placementRank = document.getElementById('placement-rank');
    const placementCongrats = document.getElementById('placement-congrats');
    if (placementRank) placementRank.textContent = `Você ficou em ${ord} lugar`;
    if (placementCongrats) placementCongrats.textContent = `Parabéns!`;

    renderLeaderboard(list);
  } catch(e){}

  launchConfetti();
  launchConfetti();
  playSound('win');
}

function renderLeaderboard(list){
  const ul = document.getElementById('leaderboard-list');
  if (!ul) return;
  ul.innerHTML = '';
  const top = (list || []).slice(0,10);
  top.forEach((row, idx) => {
    const li = document.createElement('li');
    const ordinal = (idx+1) + 'º';
    li.innerHTML = `<span class="name">${ordinal} — ${row.name}</span><span class="attempts">${row.attempts} jogadas</span>`;
    ul.appendChild(li);
  });
}

// Confetti
function launchConfetti() {
  const container = document.querySelector('#victory-screen .confetti');
  if (!container) return;
  container.innerHTML = "";

  const colors = ['#4EF0B8', '#ffd166', '#a3e635'];
  const count = 20;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece' + (Math.random() < 0.3 ? ' small' : '') + (Math.random() < 0.2 ? ' round' : '');
    const left = Math.random() * 100;
    const delay = Math.random() * 2000;
    const duration = 7000 + Math.random() * 4000;

    piece.style.left = left + 'vw';
    piece.style.top = '-20px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = duration + 'ms';
    piece.style.animationDelay = delay + 'ms';
    container.appendChild(piece);
  }
  setTimeout(() => { container.innerHTML = ""; }, 12000);
}

function playSound(type) {
  const audio = new Audio();
  if (type === 'flip') audio.src = 'sounds/flip.wav';
  if (type === 'success') audio.src = 'sounds/match.wav';
  if (type === 'win') audio.src = 'sounds/win.mp3';
  audio.volume = 0.5;
  audio.play().catch(() => {});
}

// Multi-target renderLeaderboard (overrides previous)
function renderLeaderboard(list){
  const lists = [document.getElementById('leaderboard-list'), document.getElementById('leaderboard-list-intro')].filter(Boolean);
  lists.forEach(ul => {
    ul.innerHTML = '';
    const top = (list || []).slice(0,10);
    top.forEach((row, idx) => {
      const li = document.createElement('li');
      const ordinal = (idx+1) + 'º';
      li.innerHTML = `<span class="name">${ordinal} — ${row.name}</span><span class="attempts">${row.attempts} jogadas</span>`;
      ul.appendChild(li);
    });
  });
}

// Extra init: leaderboard + reset
document.addEventListener('DOMContentLoaded', () => {
  try { renderLeaderboard(JSON.parse(localStorage.getItem(LB_KEY) || '[]')); } catch(e) {}

  const resetLbBtn = document.getElementById('reset-leaderboard');
  if (resetLbBtn) {
    resetLbBtn.addEventListener('click', () => {
      const ok = confirm('Tem certeza que deseja resetar o Ranking Geral? Esta ação não pode ser desfeita.');
      if (!ok) return;
      localStorage.removeItem(LB_KEY);
      renderLeaderboard([]);
      const placementRank = document.getElementById('placement-rank');
      const placementCongrats = document.getElementById('placement-congrats');
      if (placementRank) placementRank.textContent = '';
      if (placementCongrats) placementCongrats.textContent = '';
    });
  }
});
