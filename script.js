const gameContainer = document.getElementById('game-container');
const mainText = document.getElementById('main-text');
const subText = document.getElementById('sub-text');
const currentScoreEl = document.getElementById('current-score');
const bestScoreEl = document.getElementById('best-score');

// Game States
const STATE_IDLE = 'idle';
const STATE_READY = 'ready';
const STATE_CLICK = 'click';
const STATE_RESULT = 'result';
const STATE_EARLY = 'early';

let currentState = STATE_IDLE;
let timeoutId = null;
let startTime = 0;
let bestScore = localStorage.getItem('reaction_best_score');

// Initialize best score display
if (bestScore) {
    bestScoreEl.textContent = `${bestScore} ms`;
}

function setState(newState) {
    // Remove old state class
    gameContainer.classList.remove(`state-${currentState}`);
    // Add new state class
    gameContainer.classList.add(`state-${newState}`);
    
    currentState = newState;
    updateUI();
}

function updateUI() {
    switch(currentState) {
        case STATE_IDLE:
            mainText.textContent = '⚡ Reaction Test ⚡';
            subText.textContent = 'Tap anywhere to begin.';
            subText.classList.remove('pulsing');
            break;
        case STATE_READY:
            mainText.textContent = '🛑 Wait for green...';
            subText.textContent = 'Steady...';
            subText.classList.add('pulsing');
            break;
        case STATE_CLICK:
            mainText.textContent = '🟩 GO GO GO! 🟩';
            subText.textContent = 'TAP NOW!';
            subText.classList.remove('pulsing');
            break;
        case STATE_RESULT:
            // Text is updated in the handle interaction logic
            subText.classList.remove('pulsing');
            break;
        case STATE_EARLY:
            mainText.textContent = '❌ Too soon! ❌';
            subText.textContent = 'Patience is key. Tap to try again.';
            subText.classList.remove('pulsing');
            break;
    }
    
    // Add a small pop animation to the main text
    mainText.style.transform = 'scale(0.95)';
    setTimeout(() => {
        mainText.style.transform = 'scale(1)';
    }, 50);
}

function startGame() {
    setState(STATE_READY);
    
    // Random delay between 2 and 5 seconds
    const delay = Math.random() * 3000 + 2000;
    
    timeoutId = setTimeout(() => {
        setState(STATE_CLICK);
        startTime = performance.now();
    }, delay);
}

function handleInteraction(e) {
    // Prevent default to avoid double-firing on touch devices
    if (e.cancelable) e.preventDefault();

    if (currentState === STATE_IDLE || currentState === STATE_EARLY || currentState === STATE_RESULT) {
        startGame();
    } else if (currentState === STATE_READY) {
        // User clicked too early
        clearTimeout(timeoutId);
        setState(STATE_EARLY);
    } else if (currentState === STATE_CLICK) {
        // User clicked on green!
        const endTime = performance.now();
        const reactionTime = Math.round(endTime - startTime);
        
        mainText.textContent = `⏱️ ${reactionTime} ms`;
        subText.textContent = 'Tap to play again 🔄';
        currentScoreEl.textContent = `${reactionTime} ms`;
        
        setState(STATE_RESULT);
        
        // Update best score
        if (!bestScore || reactionTime < parseInt(bestScore)) {
            bestScore = reactionTime;
            localStorage.setItem('reaction_best_score', bestScore);
            bestScoreEl.textContent = `${bestScore} ms`;
            subText.textContent = '🏆 NEW RECORD! Tap to play again 🔄';
        }
    }
}

// Event Listeners for both mouse and touch for fastest response
gameContainer.addEventListener('mousedown', handleInteraction);
gameContainer.addEventListener('touchstart', handleInteraction, { passive: false });

// Initial UI setup
updateUI();
