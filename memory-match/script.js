// 1. Pro Game Data (Font Awesome Classes)
const level1Icons = [
  "fa-solid fa-rocket", 
  "fa-solid fa-robot", 
  "fa-solid fa-laptop-code", 
  "fa-solid fa-user-astronaut", 
  "fa-solid fa-gamepad", 
  "fa-solid fa-ghost"
]; 
const level2Icons = [
  ...level1Icons, 
  "fa-solid fa-headphones", 
  "fa-solid fa-meteor"
]; 
const level3Icons = [
  ...level2Icons, 
  "fa-solid fa-microchip", 
  "fa-solid fa-car-side" 
]; 

const levelTimes = {
  1: 30, 
  2: 60, 
  3: 90  
};

// 2. State Variables
let currentLevel = 1;
let unlockedLevel = 1; 
let currentIcons = level1Icons;
let gameArray = [];
let totalPairs = currentIcons.length;

let moves = 0;
let matches = 0;
let timeRemaining = levelTimes[1];
let timerInterval;

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;

// 3. Dynamic DOM Updaters
function updateTimerDisplay() {
  const timeDisplay = document.getElementById('time-left');
  if (timeDisplay) timeDisplay.textContent = `${timeRemaining}s`;
}

function updateStatsDisplay() {
  const movesDisplay = document.getElementById('moves-count');
  const matchDisplay = document.getElementById('match-count');
  if (movesDisplay) movesDisplay.textContent = moves;
  if (matchDisplay) matchDisplay.textContent = `${matches}/${totalPairs}`;
}

// 4. Timer & Loss Logic
function startTimer() {
  clearInterval(timerInterval); 
  
  timerInterval = setInterval(() => {
    timeRemaining--;
    updateTimerDisplay();

    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      lockBoard = true; 
      
      showModal(
        "Time's Up! ⏰", 
        "You ran out of time before finding all the matches.", 
        "Retry Level", 
        () => loadLevel(currentLevel)
      );
    }
  }, 1000);
}

// 5. Custom Modal Logic
function showModal(title, message, btnText, callback) {
  const modalOverlay = document.getElementById('game-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalMessage = document.getElementById('modal-message');
  const modalActionBtn = document.getElementById('modal-action-btn');

  if (!modalOverlay) {
    alert(`${title}\n${message}`);
    callback();
    return;
  }

  modalTitle.textContent = title;
  modalMessage.textContent = message;
  modalActionBtn.textContent = btnText;
  
  modalActionBtn.onclick = () => {
    modalOverlay.classList.add('hidden');
    callback();
  };
  
  modalOverlay.classList.remove('hidden');
}

// 6. Level Loading
function updateLevelButtons() {
  for (let i = 1; i <= 3; i++) {
    const btn = document.getElementById(`level-${i}`);
    if (!btn) continue;
    
    btn.className = 'level-btn'; 
    if (i > unlockedLevel) {
      btn.classList.add('locked');
      btn.innerHTML = `Level ${i} 🔒`;
    } else {
      btn.innerHTML = `Level ${i}`;
      if (i === currentLevel) btn.classList.add('active');
    }
  }
}

function loadLevel(level) {
  if (level > unlockedLevel) return;

  currentLevel = level;
  const levelDisplay = document.getElementById('current-level-display');
  if (levelDisplay) levelDisplay.textContent = `Level ${currentLevel}`;
  
  timeRemaining = levelTimes[currentLevel]; 
  updateLevelButtons();
  
  const boardElement = document.getElementById('game-board');
  if (level === 1) boardElement.style.gridTemplateColumns = 'repeat(4, 1fr)'; 
  if (level === 2) boardElement.style.gridTemplateColumns = 'repeat(4, 1fr)'; 
  if (level === 3) boardElement.style.gridTemplateColumns = 'repeat(5, 1fr)'; 
  
  if (level === 1) currentIcons = level1Icons;
  if (level === 2) currentIcons = level2Icons;
  if (level === 3) currentIcons = level3Icons;
  
  totalPairs = currentIcons.length;
  gameArray = [...currentIcons, ...currentIcons];
  initializeGame();
}

// 7. Game Initialization
function initializeGame() {
  moves = 0;
  matches = 0;
  hasFlippedCard = false;
  lockBoard = false;
  firstCard = null;
  secondCard = null;

  clearInterval(timerInterval); 
  updateTimerDisplay(); 
  updateStatsDisplay();

  const boardElement = document.getElementById('game-board');
  if (boardElement) boardElement.innerHTML = '';

  for (let i = gameArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [gameArray[i], gameArray[j]] = [gameArray[j], gameArray[i]];
  }

  gameArray.forEach((iconClass) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.icon = iconClass; 

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front"></div>
        <div class="card-back"><i class="${iconClass}"></i></div>
      </div>
    `;

    card.addEventListener('click', flipCard);
    boardElement.appendChild(card);
  });
  
  startTimer(); 
}

// 8. Interaction Logic
function flipCard() {
  if (lockBoard || this === firstCard) return; 

  this.classList.add('flipped');

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  moves++;
  updateStatsDisplay();
  checkForMatch();
}

// 9. Match & Win Logic
function checkForMatch() {
  const isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

  if (isMatch) {
    disableCards();
    matches++;
    updateStatsDisplay();
    
    if (matches === totalPairs) {
      clearInterval(timerInterval); 
      
      setTimeout(() => {
        if (currentLevel === unlockedLevel && unlockedLevel < 3) unlockedLevel++;

        if (currentLevel < 3) {
          showModal(
            "Level Cleared! 🎉", 
            `Awesome! You beat Level ${currentLevel} with ${timeRemaining} seconds left!`, 
            "Play Next Level", 
            () => loadLevel(currentLevel + 1)
          );
        } else {
          showModal(
            "Game Beaten! 🏆", 
            `Incredible! You finished the final level. You are a Memory Master!`, 
            "Play Again", 
            () => { unlockedLevel = 1; loadLevel(1); }
          );
        }
      }, 500);
    }
  } else {
    unflipCards();
  }
}

// 10. State Handlers
function disableCards() {
  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);
  firstCard.classList.add('matched');
  secondCard.classList.add('matched');
  resetBoardState();
}

function unflipCards() {
  lockBoard = true; 
  setTimeout(() => {
    firstCard.classList.remove('flipped');
    secondCard.classList.remove('flipped');
    resetBoardState();
  }, 1000); 
}

function resetBoardState() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

// 11. Event Listeners & Bootstrapper
document.addEventListener('DOMContentLoaded', () => {
  const btn1 = document.getElementById('level-1');
  const btn2 = document.getElementById('level-2');
  const btn3 = document.getElementById('level-3');
  
  if (btn1) btn1.addEventListener('click', () => loadLevel(1));
  if (btn2) btn2.addEventListener('click', () => loadLevel(2));
  if (btn3) btn3.addEventListener('click', () => loadLevel(3));
  
  loadLevel(1);
});