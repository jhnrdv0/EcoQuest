// --- Configuration Data ---
const carbonActivities = {
    "Bus (10km)": { cost: 0.5, icon: "🚌", isLowCarbon: true },
    "Large Car (10km)": { cost: 2.0, icon: "🚗", isLowCarbon: false },
    "Bicycle (10km)": { cost: 0.0, icon: "🚲", isLowCarbon: true },
    "Short Flight": { cost: 15.0, icon: "✈️", isLowCarbon: false },
    "Long-Haul Business Class Flight": { cost: 40.0, icon: "🛫", isLowCarbon: false }, // Extreme cost added
    "Beef Meal": { cost: 3.5, icon: "🥩", isLowCarbon: false },
    "Vegan Meal": { cost: 0.2, icon: "🥗", isLowCarbon: true },
    "Heating to 22°C": { cost: 1.5, icon: "🔥", isLowCarbon: false },
    "Heating to 18°C": { cost: 0.4, icon: "🧥", isLowCarbon: true },
    "Buy New Clothes": { cost: 6.0, icon: "🛍️", isLowCarbon: false },
    "Buy Second-Hand": { cost: 0.1, icon: "♻️", isLowCarbon: true },
    "Disposable Coffee Cup": { cost: 0.1, icon: "☕", isLowCarbon: false },
    "Reusable Coffee Cup": { cost: 0.0, icon: "🥤", isLowCarbon: true },
    "Recycling": { cost: -0.2, icon: "🔄", isLowCarbon: true }, // Negative cost means saving carbon!
    "Landfill Disposal": { cost: 0.8, icon: "🗑️", isLowCarbon: false },
    "Plant a Tree": { cost: -0.5, icon: "🌱", isLowCarbon: true },
    "Leave Lights On": { cost: 0.5, icon: "💡", isLowCarbon: false },
    "LED Bulbs": { cost: 0.1, icon: "🔦", isLowCarbon: true },
    "Cold Wash Laundry": { cost: 0.2, icon: "🧺", isLowCarbon: true },
    "Hot Wash Laundry": { cost: 1.0, icon: "♨️", isLowCarbon: false },
    "Daily Car Commute (Solo)": { cost: 4.5, icon: "🚦", isLowCarbon: false }, 
    "High-Speed Train (Long)": { cost: 8.0, icon: "🚄", isLowCarbon: false }, // Higher than Short Flight but less than Business
    "Large SUV Purchase": { cost: 10.0, icon: "🚙", isLowCarbon: false }, // Embodied carbon of manufacturing
    "Out-of-Season Imported Fruit": { cost: 2.5, icon: "🍇", isLowCarbon: false }
};

// --- Dynamic Level Configuration (MADE HARDER) ---
function getLevelConfig(levelNumber) {
    // Difficulty Scaling
    const numChoices = 4 + (levelNumber * 2); 
    
    // **DIFFICULTY CHANGE 1: REDUCE STARTING BUDGET**
    const budget = 3.0 + ((levelNumber - 1) * 0.2); // Starts at 3.0, increases by 0.2 each level
    
    // **DIFFICULTY CHANGE 2: INCREASE TARGET LOW CARBON CHOICES**
    const targetLowCarbonChoices = 4 + Math.floor((levelNumber - 1) * 1.5); // Starts at 4, increases by 1 or 2 faster

    return {
        name: `Level ${levelNumber}`,
        numChoices: numChoices,
        budget: parseFloat(budget.toFixed(1)), 
        targetLowCarbonChoices: targetLowCarbonChoices,
    };
}

const levels = {
    1: getLevelConfig(1),
    2: getLevelConfig(2),
    3: getLevelConfig(3),
    4: getLevelConfig(4),
};

// --- Game State Variables ---
let currentLevel = 1;
let currentBudget = 0;
let initialBudget = 0; // To calculate bar percentage
let lowCarbonChoicesMade = 0;
let totalLowCarbonChoicesNeeded = 0;
let gameActive = false;
let activitiesInPlay = [];

// --- UI Elements ---
// (Cached in DOMContentLoaded)
let elCurrentBudget;
let elBudgetBar;
let elBudgetContainer;
let elLevelDisplay;
let elCurrentGoal;
let elMaxGoal;
let elInstruction;
let elChoicesContainer;
let elStartModal;
let elGameScreen;
let elHudArea;
let elGameModal;
let elModalTitle;
let elModalMessage;
let elActionBtn;

// --- Helper Functions ---
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[currentIndex], array[randomIndex]];
    }
    return array;
}

function vibrateElement(element) {
    element?.classList.add('animate-shake');
    setTimeout(() => {
        element?.classList.remove('animate-shake');
    }, 500);
}

// --- Core Game Logic ---

function startGame(config) {
    gameActive = true;
    currentBudget = config.budget;
    initialBudget = config.budget;
    lowCarbonChoicesMade = 0;
    totalLowCarbonChoicesNeeded = config.targetLowCarbonChoices;
    
    // Update HUD
    elCurrentBudget.textContent = currentBudget.toFixed(1);
    elCurrentGoal.textContent = "0";
    elMaxGoal.textContent = totalLowCarbonChoicesNeeded;
    elLevelDisplay.textContent = currentLevel;
    
    // Reset Budget Bar visuals
    updateBudgetVisuals();

    // Set Objective Text
    elInstruction.innerHTML = `
        Find <span class="text-green-600 font-bold">${totalLowCarbonChoicesNeeded}</span> low-carbon options. 
        Keep budget above <span class="text-red-600 font-bold">0.0 kg</span>.
    `;

    // 1. Select activities
    const allActivities = Object.keys(carbonActivities);
    const lowCarbonKeys = allActivities.filter(key => carbonActivities[key].isLowCarbon);
    const highCarbonKeys = allActivities.filter(key => !carbonActivities[key].isLowCarbon);

    // Ensure solvable grid: Ensure enough low carbon options exist to meet goal
    const guaranteedLow = shuffle(lowCarbonKeys).slice(0, Math.max(config.targetLowCarbonChoices + 1, config.numChoices / 2));
    
    // Fill rest with high carbon
    const remainingCount = config.numChoices - guaranteedLow.length;
    const fillers = shuffle(highCarbonKeys).slice(0, remainingCount);

    activitiesInPlay = shuffle([...guaranteedLow, ...fillers]);
    
    // 2. Render Cards
    renderChoiceCards();
}

function renderChoiceCards() {
    elChoicesContainer.innerHTML = '';
    
    activitiesInPlay.forEach(activityName => {
        const activity = carbonActivities[activityName];
        
        // Determine color for cost text
        const costColor = activity.cost <= 0 ? 'text-green-600' : 'text-red-600';
        const costSign = activity.cost > 0 ? '-' : '+';
        const displayCost = Math.abs(activity.cost).toFixed(1);

        const card = document.createElement('button');
        // Tailwind classes for the card
        card.className = `choice-card w-full box bg-white text-black p-3 md:p-4 rounded-xl flex flex-col items-center justify-center text-center relative group`;
        
        card.innerHTML = `
            <div class="text-4xl md:text-5xl mb-2">${activity.icon}</div>
            <div class="font-bold text-sm md:text-lg leading-tight mb-1">${activityName}</div>
            <div class="text-sm font-extrabold ${costColor}">
                ${costSign}${displayCost} kg CO₂
            </div>
            <div class="status-overlay absolute inset-0 bg-white/80 z-10 hidden flex-col items-center justify-center rounded-xl">
                <span class="status-icon text-5xl"></span>
            </div>
        `;

        card.onclick = () => handleChoiceClick(card, activityName, activity);
        elChoicesContainer.appendChild(card);
    });
}

function updateBudgetVisuals() {
    // 1. Update Bar Width
    let percentage = (currentBudget / initialBudget) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    elBudgetBar.style.width = `${percentage}%`;

    // 2. Update Color Schemes based on % remaining
    elBudgetContainer.classList.remove('bg-gray-700', 'bg-yellow-600', 'bg-red-600', 'bg-green-700');
    elBudgetBar.classList.remove('bg-green-500', 'bg-yellow-400', 'bg-red-500');

    if (currentBudget <= 0) {
        elBudgetContainer.classList.add('bg-red-600');
        elBudgetBar.classList.add('bg-red-500');
    } else if (percentage < 30) {
        elBudgetContainer.classList.add('bg-yellow-600');
        elBudgetBar.classList.add('bg-yellow-400');
    } else {
        elBudgetContainer.classList.add('bg-gray-700');
        elBudgetBar.classList.add('bg-green-500');
    }

    elCurrentBudget.textContent = currentBudget.toFixed(1);
}

function handleChoiceClick(cardBtn, name, activity) {
    if (!gameActive || cardBtn.disabled) return;

    // Apply Cost
    currentBudget -= activity.cost;
    
    // Disable button to prevent double clicks
    cardBtn.disabled = true;
    cardBtn.classList.add('cursor-not-allowed');

    // Show Feedback Overlay
    const overlay = cardBtn.querySelector('.status-overlay');
    const icon = cardBtn.querySelector('.status-icon');
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');

    if (activity.isLowCarbon) {
        // Good Choice
        lowCarbonChoicesMade++;
        elCurrentGoal.textContent = lowCarbonChoicesMade;
        
        cardBtn.classList.add('ring-4', 'ring-green-500');
        icon.textContent = "✅";
    } else {
        // Bad Choice
        cardBtn.classList.add('ring-4', 'ring-red-500');
        icon.textContent = "❌";
        vibrateElement(elBudgetContainer); // Shake the budget bar
    }

    updateBudgetVisuals();
    checkGameStatus();
}

function checkGameStatus() {
    // 1. FAIL: Budget Depleted
    if (currentBudget < 0) {
        endGame(false, "budget");
        return;
    }

    // 2. WIN: Goal Met & Budget Safe
    if (lowCarbonChoicesMade >= totalLowCarbonChoicesNeeded) {
        // Delay slightly to let user see the last checkmark
        setTimeout(() => {
             endGame(true, "win");
        }, 500);
    }
}

function endGame(isWin, reason) {
    gameActive = false;
    
    elGameModal.classList.remove('hidden');
    elGameModal.classList.add('flex');

    const modalContent = elModalTitle.parentElement;
    modalContent.classList.remove('bg-cyan-500', 'bg-red-500', 'bg-green-500');

    if (isWin) {
        modalContent.classList.add('bg-green-500');
        elModalTitle.textContent = "LEVEL COMPLETE!";
        elModalMessage.textContent = `Excellent! You found ${lowCarbonChoicesMade} low-carbon items and saved the budget!`;

        // Save Progress
        const progressKey = 'carbon-budget-level';
        const lastCompletedLevel = parseInt(localStorage.getItem(progressKey) || '0');
        if (currentLevel > lastCompletedLevel) {
            localStorage.setItem(progressKey, currentLevel);
        }

        // Setup Next Level Button
        const nextLevel = currentLevel + 1;
        if (levels[nextLevel]) {
            elActionBtn.textContent = "NEXT LEVEL ➡️";
            elActionBtn.onclick = () => {
                const newUrl = new URL(window.location);
                newUrl.searchParams.set('level', nextLevel);
                window.location.href = newUrl.toString();
            };
        } else {
            elActionBtn.textContent = "FINISH GAME 🏆";
            elActionBtn.onclick = () => {
                alert("You are a Carbon Budget Master!");
                goBack();
            };
        }

    } else {
        modalContent.classList.add('bg-red-500');
        elModalTitle.textContent = "GAME OVER";
        elModalMessage.textContent = "You ran out of Carbon Budget! High-carbon activities are expensive for the planet.";
        
        elActionBtn.textContent = "TRY AGAIN 🔄";
        elActionBtn.onclick = () => {
            elGameModal.classList.add('hidden');
            startGame(levels[currentLevel]);
        };
    }
}

function goBack() {
    window.location.href = '../index.html#levels-carbon-budget';
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Get Elements
    elCurrentBudget = document.getElementById('current-budget');
    elBudgetBar = document.getElementById('budget-bar');
    elBudgetContainer = document.getElementById('budget-container');
    elLevelDisplay = document.getElementById('current-level');
    elCurrentGoal = document.getElementById('current-goal');
    elMaxGoal = document.getElementById('max-goal');
    elInstruction = document.getElementById('instruction-text');
    elChoicesContainer = document.getElementById('choices-container');
    
    elStartModal = document.getElementById('startModal');
    elGameScreen = document.getElementById('gameScreen');
    elHudArea = document.getElementById('hud-area');
    
    elGameModal = document.getElementById('gameModal');
    elModalTitle = document.getElementById('modalTitle');
    elModalMessage = document.getElementById('modalMessage');
    elActionBtn = document.getElementById('actionBtn');

    // 2. Navigation
    document.getElementById('backBtn')?.addEventListener('click', goBack);
    document.getElementById('menuBtn')?.addEventListener('click', goBack);

    // 3. Determine Level
    const params = new URLSearchParams(window.location.search);
    const lvlParam = parseInt(params.get('level'));
    currentLevel = (lvlParam && levels[lvlParam]) ? lvlParam : 1;
    const config = levels[currentLevel];

    // 4. Update Start Modal Text
    document.getElementById('level-title-text').textContent = config.name;
    document.getElementById('start-instruction-text').innerHTML = `
        Your goal: Select <b>${config.targetLowCarbonChoices}</b> eco-friendly activities.<br>
        Your Budget: <b>${config.budget.toFixed(1)} kg CO₂</b>.<br>
        Watch out! High-carbon choices drain your budget fast.
    `;

    // 5. Start Button Logic
    document.getElementById('startBtn').addEventListener('click', () => {
        elStartModal.classList.add('hidden');
        elGameScreen.classList.remove('hidden');
        elHudArea.classList.remove('hidden');
        elHudArea.classList.add('flex');
        
        startGame(config);
    });
});