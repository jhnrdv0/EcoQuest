// --- Configuration ---
const levels = {
    1: { 
        dayDuration: 1400, 
        sunSpeedText: "Slow",
        instruction: "Get 100% Battery. The sun is moving slowly."
    },
    2: { 
        dayDuration: 1100, 
        sunSpeedText: "Normal",
        instruction: "The sun is moving faster now! Keep up."
    },
    3: { 
        dayDuration: 850, 
        sunSpeedText: "Fast",
        instruction: "Cloudy day! You need perfect efficiency."
    },
    4: { 
        dayDuration: 600, 
        sunSpeedText: "Maximum",
        instruction: "Final Level! The sun is blazing fast."
    }
};

// --- State Variables ---
const urlParams = new URLSearchParams(window.location.search);
let currentLevel = parseInt(urlParams.get('level')) || 1;

// FIX: Updated slug to match your new category name "Solar Catcher"
const categorySlug = 'solar-catcher'; 
const progressKey = `${categorySlug}-level`;

let gameRunning = false;
let animationId;
let sunProgress = 0; 
let battery = 0;
let efficiency = 0;
let panelAngle = -Math.PI / 2; // Pointing UP
let panelRotationSpeed = 0.03; 

// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const elLevelDisplay = document.getElementById('current-level');
const elBatteryBar = document.getElementById('hud-battery-bar');
const elBatteryText = document.getElementById('hud-battery-text');
const elEfficiency = document.getElementById('efficiency-display');
const elGameScreen = document.getElementById('gameScreen');
const elHudArea = document.getElementById('hud-area');
const elStartModal = document.getElementById('startModal');
const elGameModal = document.getElementById('gameModal');
const elModalTitle = document.getElementById('modalTitle');
const elModalMessage = document.getElementById('modalMessage');
const elActionBtn = document.getElementById('actionBtn');

// Controls
const keys = { ArrowLeft: false, ArrowRight: false };
const mobileBtn = { left: false, right: false };

// --- Initialization ---

function initGame() {
    if (!levels[currentLevel]) {
        alert("Level not found! Returning to menu.");
        goBack();
        return;
    }
    const config = levels[currentLevel];

    // Setup UI for Start Modal
    document.getElementById('level-title-text').textContent = `Level ${currentLevel}`;
    const instructionP = document.querySelector('#startModal .text-left p:last-child');
    if(instructionP) instructionP.innerHTML = `⚡ Target: <span class="text-green-600 font-bold">100%</span> Battery.<br>Sun Speed: <b>${config.sunSpeedText}</b>`;
}

function startGame() {
    // 1. Reveal Game Screen FIRST
    elStartModal.classList.add('hidden');
    elGameScreen.classList.remove('hidden');
    elHudArea.classList.remove('hidden');
    elHudArea.classList.add('flex');

    // 2. Resize Canvas IMMEDIATELY
    resizeCanvas();

    // 3. Reset Game State
    gameRunning = true;
    sunProgress = 0;
    battery = 0;
    efficiency = 0;
    panelAngle = -Math.PI / 2; 
    
    // 4. Start Loop
    updateUI();
    gameLoop();
}

function resizeCanvas() {
    const container = canvas.parentElement;
    if (container) {
        // Set canvas to match the container's CSS size
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        
        if(!gameRunning) draw(); 
    }
}

// --- Game Loop ---

function gameLoop() {
    if (!gameRunning) return;

    const config = levels[currentLevel];
    
    // 1. Update Sun Position
    sunProgress += 1 / config.dayDuration;

    // Check End of Day
    if (sunProgress >= 1) {
        endGame(false); 
        return;
    }

    // 2. Physics & Inputs
    updatePhysics();
    
    // 3. Draw
    draw();

    // 4. Update UI
    updateUI();

    // 5. Check Win Condition
    if (battery >= 100) {
        endGame(true);
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

function updatePhysics() {
    // Handle Input
    if (keys.ArrowLeft || mobileBtn.left) {
        panelAngle -= panelRotationSpeed;
    }
    if (keys.ArrowRight || mobileBtn.right) {
        panelAngle += panelRotationSpeed;
    }

    if (panelAngle < -Math.PI + 0.1) panelAngle = -Math.PI + 0.1;
    if (panelAngle > -0.1) panelAngle = -0.1;

    const currentSunAngle = -Math.PI + (sunProgress * Math.PI);

    const angleDiff = Math.abs(currentSunAngle - panelAngle);
    
    let rawEff = 0;
    if (angleDiff < 0.6) {
        rawEff = 1 - (angleDiff / 0.6);
    }
    efficiency = Math.max(0, rawEff);

    if (efficiency > 0) {
        battery += 0.18 * efficiency; 
    }
    if (battery > 100) battery = 100;
}

// --- Rendering ---

function draw() {
    const width = canvas.width;
    const height = canvas.height;
    
    // Adjusted pivots for a bigger look
    const pivotX = width / 2;
    const pivotY = height * 0.85; 
    const sunRadius = Math.min(width, height) * 0.75;

    ctx.clearRect(0, 0, width, height);

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (sunProgress < 0.2 || sunProgress > 0.8) {
        skyGrad.addColorStop(0, '#4c1d95'); 
        skyGrad.addColorStop(1, '#f97316'); 
    } else {
        skyGrad.addColorStop(0, '#0ea5e9'); 
        skyGrad.addColorStop(1, '#bfdbfe'); 
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Sun (Made Bigger)
    const currentSunAngle = -Math.PI + (sunProgress * Math.PI);
    const sunX = pivotX + Math.cos(currentSunAngle) * sunRadius;
    const sunY = pivotY + Math.sin(currentSunAngle) * sunRadius;

    ctx.beginPath();
    // FIX: Increased sun size multiplier from 0.06 to 0.09
    ctx.arc(sunX, sunY, width * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = '#fcd34d';
    ctx.shadowBlur = 40;
    ctx.shadowColor = '#fbbf24';
    ctx.fill();
    ctx.shadowBlur = 0;

    // 3. Sun Ray
    if (efficiency > 0.1) {
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.lineTo(pivotX, pivotY - 30);
        ctx.strokeStyle = `rgba(253, 224, 71, ${efficiency * 0.5})`;
        ctx.lineWidth = width * 0.08 * efficiency;
        ctx.stroke();
    }

    // 4. Ground
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, pivotY, width, height - pivotY);

    // 5. Solar Panel (Made Bigger)
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(panelAngle + Math.PI / 2); 

    // Stem
    ctx.fillStyle = '#374151';
    ctx.fillRect(-8, 0, 16, 25);

    // Panel Body Size (Increased)
    const pWidth = width * 0.35; // Was 0.25
    const pHeight = pWidth * 0.25;
    
    if (efficiency > 0.85) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#facc15';
    }

    ctx.fillStyle = '#1e293b'; 
    ctx.fillRect(-pWidth/2, -pHeight, pWidth, pHeight);

    // Cells
    ctx.fillStyle = '#2563eb'; 
    const cellW = pWidth / 4.5;
    const cellH = pHeight * 0.8;
    for(let i=0; i<4; i++) {
        ctx.fillRect((-pWidth/2) + (i*cellW) + (cellW*0.1), -pHeight + (pHeight*0.1), cellW, cellH);
    }

    ctx.restore();
}

function updateUI() {
    elBatteryBar.style.width = `${battery}%`;
    elBatteryText.textContent = `${Math.floor(battery)}%`;
    elLevelDisplay.textContent = currentLevel;

    const effPercent = Math.floor(efficiency * 100);
    elEfficiency.textContent = `${effPercent}% Efficiency`;
    if (effPercent > 80) elEfficiency.className = "text-xl md:text-2xl font-bold text-green-400 text-shadow-lg";
    else if (effPercent > 40) elEfficiency.className = "text-xl md:text-2xl font-bold text-yellow-400 text-shadow-lg";
    else elEfficiency.className = "text-xl md:text-2xl font-bold text-gray-400 text-shadow-lg";
}

// --- Game Over Logic ---

function endGame(isWin) {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    
    elGameModal.classList.remove('hidden');
    elGameModal.classList.add('flex');
    
    const modalContent = elModalTitle.parentElement;
    modalContent.classList.remove('bg-cyan-500', 'bg-red-500', 'bg-green-500');

    if (isWin) {
        modalContent.classList.add('bg-green-500');
        elModalTitle.textContent = "LEVEL COMPLETE!";
        elModalMessage.textContent = "You captured enough solar energy to power the house!";
        
        const lastCompleted = parseInt(localStorage.getItem(progressKey) || '0');
        if (currentLevel > lastCompleted) {
            localStorage.setItem(progressKey, currentLevel);
        }

        const nextLevel = currentLevel + 1;
        if (levels[nextLevel]) {
            elActionBtn.textContent = "NEXT LEVEL ➡️";
            elActionBtn.onclick = () => {
                const newUrl = new URL(window.location);
                newUrl.searchParams.set('level', nextLevel);
                // FIX: removed .reload() - just setting href is enough and prevents race condition
                window.location.href = newUrl.toString();
            };
        } else {
            elActionBtn.textContent = "FINISH GAME 🏆";
            elActionBtn.onclick = () => {
                alert("Congratulations! You are a Solar Master!");
                goBack();
            };
        }

    } else {
        modalContent.classList.add('bg-red-500');
        elModalTitle.textContent = "SUNSET REACHED";
        elModalMessage.textContent = `You only reached ${Math.floor(battery)}% charge. Align the panel better!`;
        
        elActionBtn.textContent = "TRY AGAIN 🔄";
        elActionBtn.onclick = () => {
            elGameModal.classList.add('hidden');
            startGame();
        };
    }
}

function goBack() {
    window.location.href = '../index.html#levels-solar-catcher';
}

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('backBtn').addEventListener('click', goBack);
    document.getElementById('menuBtn').addEventListener('click', goBack);

    window.addEventListener('keydown', (e) => { if(keys.hasOwnProperty(e.code)) keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { if(keys.hasOwnProperty(e.code)) keys[e.code] = false; });

    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');

    if(btnLeft && btnRight) {
        const bindTouch = (btn, dir) => {
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); mobileBtn[dir] = true; });
            btn.addEventListener('touchend', (e) => { e.preventDefault(); mobileBtn[dir] = false; });
            btn.addEventListener('mousedown', () => mobileBtn[dir] = true);
            btn.addEventListener('mouseup', () => mobileBtn[dir] = false);
        };
        bindTouch(btnLeft, 'left');
        bindTouch(btnRight, 'right');
    }

    window.addEventListener('resize', resizeCanvas);
    initGame();
});