//CONFIG IMAGES FOR THE RESIDUAL 
const wasteDatabase = {
    "baby-diaper.png": "residual",
    "candy.png": "residual", 
    "car-battery.png": "residual", 
    "potato-chips.png": "residual", 
    "tissue.png": "residual",

    // NEW RESIDUALS
    "styrofoam.png": "residual",    
    "broken-glass.png": "residual", 
    "wet-wipes.png": "residual",    
    "mug.png": "residual",  
    "paint-can.png": "residual",    

    // DISTRACTORS 
    "apple.png": "bio",
    "banana.png": "bio",
    "chicken-bone.png": "bio",
    "egg-shell.png": "bio",
    "leaves.png": "bio",
    "cola.png": "recycle",   
    "glass-jar.png": "recycle",
    "open-box.png": "recycle",
    "paper.png": "recycle",
    "water-bottle.png": "recycle"
};
// CONFIG FOR THE LEVELS
const levels = {
    1: { 
        gridCount: 6,    
        targetCount: 3,  
        lives: 2,        
        time: 30,
        instruction: "Identify 3 items that are Residual Waste. You only have 2 chances to fail!"
    },
    2: { 
        gridCount: 8, 
        targetCount: 5, 
        lives: 3, 
        time: 40,
        instruction: "Level up! Now find 5 Residual items. Be careful, the grid is larger!"
    },
    3: { 
        gridCount: 12, 
        targetCount: 7, 
        lives: 3, 
        time: 45,
        instruction: "Things are getting messy! Find 7 items quickly."
    },
    4: { 
        gridCount: 15, 
        targetCount: 9, 
        lives: 4, 
        time: 50,
        instruction: "Ultimate Challenge! The pile is huge. Find 9 Residual items before time runs out!"
    }
};

// STATE VARIABLES
const urlParams = new URLSearchParams(window.location.search); // check what url and what lvl of the url like .html?level=2
let currentLevel = parseInt(urlParams.get('level')) || 1;
const categorySlug = 'residual-waste-identification';
const progressKey = `${categorySlug}-level`; // used to save the users progress in local storage

/**
 * Game Vars
 */
let foundCount = 0;
let currentLives = 0;
let timeLeft = 0;
let timerInterval;
let isGameActive = false;

// --- DOM ELEMENTS ---
const gameGrid = document.getElementById('gameGrid');
const levelDisplay = document.getElementById('levelDisplay');
const timeDisplay = document.getElementById('timeDisplay');
const foundDisplay = document.getElementById('foundDisplay');
const goalDisplay = document.getElementById('goalDisplay');
const livesDisplay = document.getElementById('livesDisplay');
        
// Modals
const startModal = document.getElementById('startModal');
const startModalLevel = document.getElementById('startModalLevel');
const startModalInstructions = document.getElementById('startModalInstructions');
const startBtn = document.getElementById('startBtn');

const gameModal = document.getElementById('gameModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const actionBtn = document.getElementById('actionBtn');

// INITIALIZATION

/**
* init start of the level function
* Checks if level exists, then shows the start modal
*/
function initLevel() {
    if(!levels[currentLevel]) {
        // If level doesn't exist, likely finished game
        alert("Game Complete!");
        goBack();
        return;
    }
    const cfg = levels[currentLevel];
    showStartModal(cfg);
}

/**
 * Show the Pre-Game Modal (Instructions)
 * Ensures the Game Over modal is closed to prevent overlapping
 */
function showStartModal(cfg) {
    // Ensure other modals are closed
    gameModal.classList.add('hidden');
    gameModal.classList.remove('flex');

    // Update modal text
    startModalLevel.textContent = currentLevel;
    startModalInstructions.textContent = cfg.instruction;
            
    // Show modal
    startModal.classList.remove('hidden');
    startModal.classList.add('flex');

    // Setup Start Button
    startBtn.onclick = () => {
        startModal.classList.add('hidden');
        startModal.classList.remove('flex');
        startGame(cfg);
    };
}

/**
 * Actually start the game logic
 * Reset vars, update HUD, and generate the grid
 */
function startGame(cfg) {
    if (!cfg) {
        console.error("Config missing for level " + currentLevel);
        return;
    }

    // Reset State
    timeLeft = cfg.time;
    foundCount = 0;
    currentLives = cfg.lives;
    isGameActive = true;

    // Update HUD
    levelDisplay.textContent = currentLevel;
    timeDisplay.textContent = timeLeft;
    timeDisplay.classList.remove('text-red-600');
    foundDisplay.textContent = "0";
    goalDisplay.textContent = cfg.targetCount;
    livesDisplay.textContent = currentLives;
            
    // Force Hide Modal (Redundant check)
    gameModal.classList.add('hidden');
    gameModal.classList.remove('flex');

    generateGrid(cfg);
    startTimer();
}

/**
 * Generate the buttons/images for the grid
 * Randomly selects Targets (Residual) and Distractors (Others)
 */
function generateGrid(cfg) {
    gameGrid.innerHTML = '';
            
    // Adjust Grid Columns based on item count
    if (cfg.gridCount <= 6) {
        gameGrid.className = "grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 p-4 w-full max-w-4xl mx-auto";
    } else if (cfg.gridCount <= 10) {
        gameGrid.className = "grid grid-cols-3 md:grid-cols-4 gap-3 p-2 w-full max-w-5xl mx-auto";
    } else {
        gameGrid.className = "grid grid-cols-3 md:grid-cols-5 gap-2 p-2 w-full max-w-6xl mx-auto";
    }

    // 1. Separate items from database
    const allItems = Object.keys(wasteDatabase);
    const targets = allItems.filter(img => wasteDatabase[img] === 'residual');
    const distractors = allItems.filter(img => wasteDatabase[img] !== 'residual');

    // Fix for missing items: Duplicate if needed to meet the counts
    while (targets.length < cfg.targetCount) {
        targets.push(...targets);
    }

    while (distractors.length < (cfg.gridCount - cfg.targetCount)) {
        distractors.push(...distractors);
    }

    // 2. Select Items
    const shuffledTargets = targets.sort(() => 0.5 - Math.random()).slice(0, cfg.targetCount);
    const distractorCount = cfg.gridCount - cfg.targetCount;
    const shuffledDistractors = distractors.sort(() => 0.5 - Math.random()).slice(0, distractorCount);

    // 3. Combine and Shuffle
    const levelItems = [...shuffledTargets, ...shuffledDistractors].sort(() => 0.5 - Math.random());

    // 4. Render buttons
    levelItems.forEach(filename => {
        const type = wasteDatabase[filename];
        const btn = document.createElement('button');
                    
        // Base Styling
        btn.className = `relative bg-white box rounded-xl p-2 md:p-4 flex items-center justify-center aspect-square hover:bg-gray-50 active:scale-95 transition-all group`;

        const img = document.createElement('img');
        img.src = `../assets/images/waste/${filename}`;
        img.alt = type;
        img.className = "w-full h-full object-contain pointer-events-none drop-shadow-md";
                    
        // Fallback for missing images
        img.onerror = function() {
            this.style.display = 'none';
            btn.innerHTML = '<span class="text-4xl">❓</span>';
        };

        btn.appendChild(img);
        btn.onclick = () => handleItemClick(btn, type, cfg.targetCount); // Attach Click Listener
        gameGrid.appendChild(btn);
    });
}

// GAMEPLAY LOGIC

/**
 * Handle user clicking on an item
 * Checks if the item is residual (correct) or not
 */
function handleItemClick(btn, type, goal) {
    if (!isGameActive || btn.disabled) return;

    if (type === 'residual') {
        // Correct answer
        foundCount++;
        foundDisplay.textContent = foundCount;
                    
        // Visuals: Green styling
        btn.classList.remove('bg-white', 'hover:bg-gray-50');
        btn.classList.add('bg-green-400', 'animate-pop');
        btn.disabled = true;

        // Add Checkmark
        const check = document.createElement('div');
        check.className = "absolute inset-0 flex items-center justify-center text-4xl font-bold text-white text-shadow-lg";
        check.innerHTML = "✅";
        btn.appendChild(check);

        // Check Win
        if (foundCount >= goal) {
            endGame(true);
        }
    } else {
        // Wrong Answer
        currentLives--;
        livesDisplay.textContent = currentLives;
                
        // Visuals: Red styling & Shake
        btn.classList.add('bg-red-400', 'animate-shake');
        setTimeout(() => btn.classList.remove('animate-shake'), 500);
        btn.disabled = true;

        // Vibrate phone if supported
        if (navigator.vibrate) navigator.vibrate(200);

        // Check Loss
        if (currentLives <= 0) {
            endGame(false);
        }
    }
}

// TIME COUNTDOWN
function startTimer() {
    clearInterval(timerInterval); // clear existing time
        timerInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;

        // if less than 5 secs, turn the text into red
        if(timeLeft <= 5) timeDisplay.classList.add('text-red-600');

        // If time runs out, end the game as a loss
        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);
        }

// END GAME LOGIC
function endGame(isWin) {
    isGameActive = false;
    clearInterval(timerInterval);
            
    gameModal.classList.remove('hidden'); // Show the popup
    gameModal.classList.add('flex');

    if (isWin) {
        // WIN STATE
        modalTitle.textContent = "LEVEL COMPLETE!";
        modalMessage.textContent = "Awesome! You spotted all the residual waste.";
                
        // Save Progress
        const savedLevel = parseInt(localStorage.getItem(progressKey) || '0');
        if(currentLevel > savedLevel) {
            localStorage.setItem(progressKey, currentLevel);
        }

        // CHECK IF FINAL LEVEL
        const maxLevels = Object.keys(levels).length;
                
        if (currentLevel >= maxLevels) {
            // Game Finished
            actionBtn.textContent = "FINISH GAME 🏆";
            actionBtn.onclick = () => {
                alert("Congratulations! You finished all levels!");
                goBack();
            };
        } else {
            // Next Level Exists
            actionBtn.textContent = "NEXT LEVEL ➡️";
            actionBtn.onclick = () => {
            // Hide this modal immediately so it doesn't overlap the next Start Modal
            gameModal.classList.add('hidden');
            gameModal.classList.remove('flex');

            const nextLevel = currentLevel + 1;
            if(levels[nextLevel]) {
                // Reload page with new level number
                const newUrl = new URL(window.location);
                newUrl.searchParams.set('level', nextLevel);
                window.history.pushState({}, '', newUrl);
                currentLevel = nextLevel;
                initLevel();
                }
            };
        }
    } else {
        // LOSE STATE
        modalTitle.textContent = "TRY AGAIN";
        modalMessage.textContent = currentLives <= 0 ? "You ran out of lives!" : "Time ran out!";
                
        actionBtn.textContent = "RETRY 🔄";
        actionBtn.onclick = () => {
            // Hide this modal immediately before restarting
            gameModal.classList.add('hidden');
            gameModal.classList.remove('flex');
                    
            startGame(levels[currentLevel]);
            };
    }
}

// fn to go back category level choices
function goBack() {
    window.location.href = '../index.html#levels-residual-waste-identification';
}

// Waits for the HTML to fully load before running the game
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('backBtn').addEventListener('click', goBack);
    document.getElementById('menuBtn').addEventListener('click', goBack);
    initLevel();
});