// Waste Js

// Object for the image the the type to be check for the game
const wasteDatabase = {
    // BIO / ORGANIC (Green Bin)
    "apple.png": "bio",
    "banana.png": "bio",
    "chicken-bone.png": "bio",
    "egg-shell.png": "bio",
    "food.png": "bio", 
    "leaves.png": "bio",

    // RECYCLE (Blue Bin)
    "cola.png": "recycle",   
    "glass-jar.png": "recycle",
    "open-box.png": "recycle",
    "paper.png": "recycle",
    "water-bottle.png": "recycle",

    // RESIDUAL / HAZARDOUS (Gray Bin)
    "baby-diaper.png": "residual",
    "candy.png": "residual", 
    "car-battery.png": "residual", 
    "potato-chips.png": "residual", 
    "tissue.png": "residual" 
};

/**
 * Level Config
 * Time, Goal, items to be throw in which trashbin
 */
const levels = {
    1: { 
        items: ["apple.png", "cola.png", "candy.png", "leaves.png", "open-box.png"], 
        goal: 5, 
        time: 30 
    },
    2: { 
        items: ["chicken-bone.png", "baby-diaper.png", "glass-jar.png", "tissue.png", "egg-shell.png", "potato-chips.png"], 
        goal: 6, 
        time: 40 
    },
    3: { 
        items: ["car-battery.png", "food.png", "baby-diaper.png", "open-box.png", "cola.png", "candy.png", "leaves.png", "water-bottle.png"], 
        goal: 8, 
        time: 45 
    },
    4: { 
        // The ultimate test
        items: ["car-battery.png", "baby-diaper.png", "apple.png", "cola.png", "glass-jar.png", "chicken-bone.png", "tissue.png", "potato-chips.png", "open-box.png", "banana.png"], 
        goal: 10, 
        time: 50 
    }
};


// State management
const urlParams = new URLSearchParams(window.location.search); // check what url and what lvl of the url like .html?level=2
let currentLevel = parseInt(urlParams.get('level')) || 1;
const categorySlug = 'waste-segregation';
const progressKey = `${categorySlug}-level`; // used to save the users progress in local storage

/**
 * Game Vars
 */
let score = 0;
let timeLeft = 0;
let timerInterval;
let isGameActive = false;

/**
 * DOM Elements
 */
const trashContainer = document.getElementById('trashContainer');
const timeDisplay = document.getElementById('timeDisplay');     
const scoreDisplay = document.getElementById('scoreDisplay');  
const goalDisplay = document.getElementById('goalDisplay');      
const levelDisplay = document.getElementById('levelDisplay');    
const modal = document.getElementById('gameModal');               
const modalTitle = document.getElementById('modalTitle');         
const modalMessage = document.getElementById('modalMessage');   
const actionBtn = document.getElementById('actionBtn'); 

/**
 * init start of the game function
 * function run once, reset the score, and show the image to be drag
 */
function initGame() {
    // Check if the level exist in the config 1-4 levels only
    if(!levels[currentLevel]) {
        alert("Level not found! Returning to menu");
        goBack(); // if user try to directly access other level without finishing first lvl make it goback to home
        return;
    }

    // config for the lvl
    const cfg = levels[currentLevel]; // get lvl and choose 1-4 and get the obj inside
    /**
     * EX OF CFG:
     * currentLevel = 1;
     * returns 
     * { 
     *   items: ["apple.png", "cola.png", "candy.png", "leaves.png", "open-box.png"], 
     *   goal: 5, 
     *   time: 30 
     * }
     */

    // reset vars
    score = 0;
    timeLeft = cfg.time;
    isGameActive = true;

    // Update the ui numbers from the dom
    levelDisplay.textContent = currentLevel;
    scoreDisplay.textContent = "0";
    goalDisplay.textContent = cfg.goal;
    timeDisplay.textContent = timeLeft;
    timeDisplay.classList.remove('text-red-600'); // Remove red color if it was there from a previous game
    modal.classList.add('hidden'); // Hide the win/lose popup
    trashContainer.innerHTML = ''; // Clear any old trash items

    // Loop all the image in the items from the level based on crntLvl of the user and pass it to the function
    cfg.items.forEach((filename) => {
        // get the type to be throw which trash bin from the first obj of wasteDb
        const type = wasteDatabase[filename];
        if(type) {
            createDraggableItem(filename, type); // pass it to the fn to execute the draggin the image
        }else {
            console.error(`Missing type for iamge: ${filename}`);
        }
    });

    startTimer(); // fn to start the count down
}

/**
 * Make the item draggable
 * render a html elements for every trash pass ftom the foreach in the initGame
 * Attach a Drag Events for every elements
 */
function createDraggableItem(filename, type) {
    const el = document.createElement('div');

    // Apply tailwind classes in every element
    el.className = 'trash-item w-16 h-16 md:w-24 md:h-24 bg-white box rounded-xl flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing select-none z-20 hover:scale-105 transition-transform p-2';
    el.dataset.type = type; // Store "bio", "recycle", etc. inside the HTML element from the data ex. data-type="bio" in the html element

    const img = document.createElement('img');

    // create image inside the box
    img.src = `../assets/images/waste/${filename}`; 
    img.alt = type;
    img.className = 'w-full h-full object-contain pointer-events-none'; // pointer-events-none ensures the drag grabs the BOX, not the IMAGE
    
    el.appendChild(img); // append it to the create element el above attach it to the box


    // DESTKTOP MOUSE EVENTS
    /**
     * NEW EVENTS DISCOVERED:
     * 'dragstart', 'dragend', 'touchstart', 'touchmove', 'touchend'
     */
    el.draggable = true; // set the dom draggable to true inside the created el
    el.addEventListener('dragstart', (e) => {
        // When the user start to drag save of what is the type like bio, recycle to dataTransfer so the bin can read it later
        e.dataTransfer.setData('text/plain', type);
        e.dataTransfer.effectAllowed = "move"; // chose move based on drag event in the dom choices: effectAllowed: "none" | "copy" | "copyLink" | "copyMove" | "link" | "linkMove" | "move" | "all" | "uninitialized";
        setTimeout(() => el.classList.add('opacity-50'), 0); // make it see through while dragging
        window.draggedItem = el; // save a reference to the element dragged
    });
    el.addEventListener('dragend', () => {
        el.classList.remove('opacity-50'); // Make it solid when it is undragged by the user
        window.draggedItem = null;
    });

    // MOBILE TOUCH EFVENTS
    // Need events touch for mobile because mobile does not support dragstart
    el.addEventListener('touchstart', handleTouchStart, {passive: false});
    el.addEventListener('touchmove', handleTouchMove, {passive: false});
    el.addEventListener('touchend', handleTouchEnd);

    trashContainer.appendChild(el); // append it in the html elemnt to show image and attach listeners
}

// TIME COUNTDOWN
function startTimer() {
    clearInterval(timerInterval); // clear existing time reset it
    timerInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;

        // if less the 5 secs, turn the texxt into red
        if(timeLeft <= 5) timeDisplay.classList.add('text-red-600');

        // If time runs out, end the game as a loss
        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);
}

// DROG AND DROP GAME LOGIC
const dropZones = document.querySelectorAll('.drop-zone'); // get the 3 trashbin

// Add eventlistener for the drag and drop
dropZones.forEach(zone => {
    // When an item is hovering in the bin part
    zone.addEventListener('dragover', (e) => {
        e.preventDefault(); // allow the dropping
        zone.querySelector('.box').classList.add('scale-105', 'brightness-110'); // Make bin grow slightly
    });
    // When item leaves the bin area
    zone.addEventListener('dragleave', () => {
        zone.querySelector('.box').classList.remove('scale-105', 'brightness-110');
    });
    // When an item is dropped
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.querySelector('.box').classList.remove('scale-105', 'brightness-110');
        // Get the data we saved in 'dragstart'
        const type = e.dataTransfer.getData('text/plain');
        handleDrop(window.draggedItem, zone.dataset.type);
    });
});
/**
 * HANDLE DROPS
 * THIS FUNCTION CHECK IF THE TRASH DRAG IN THE BIN IS CORRECT TYPE TO BE DRAGGED
 */
function handleDrop(item, binType) {
    // Check if its game over or item is null
    if (!item || !isGameActive) return;

    // Compare Item Type Vs Bin Type
    if (item.dataset.type === binType) {
        // Correct answer
        score++;
        scoreDisplay.textContent = score;

        // Animation if correct drog in trashbin
        item.style.transform = "scale(0)";
        item.style.opacity = "0";
        setTimeout(() => item.remove(), 300);

        // Check if the user reached the goal to win
        if (score >= levels[currentLevel].goal) {
            endGame(true);
        }
    }else {
        // Wrong Answer
        // Shake the item turn it red for meantime
        item.classList.add('animate-bounce', 'bg-red-200');

        // Vibrate phone if supported
        if (navigator.vibrate) navigator.vibrate(200);

        // Remove the shake effect after 0.5s
        setTimeout(() => {
            item.classList.remove('animate-bounce', 'bg-red-200');
        }, 500);
    }
}

// MOBILE TOUCH LOGIC
let touchDragItem = null;
let touchOffsetX = 0;
let touchOffsetY = 0;

function handleTouchStart(e) {
    e.preventDefault(); // stop scrolling while dragging
    const touch = e.touches[0];
    touchDragItem = e.currentTarget;

    // Calculate exactly where the finger is inside the box
    const rect = touchDragItem.getBoundingClientRect();
    touchOffsetX = touch.clientX - rect.left;
    touchOffsetY = touch.clientY - rect.top;

    // Make the item float above everything
    touchDragItem.style.position = 'fixed';
    touchDragItem.style.zIndex = '100';
    touchDragItem.style.width = rect.width + 'px';
    touchDragItem.style.height = rect.height + 'px';

    moveElement(touch.clientX, touch.clientY);
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!touchDragItem) return;
    const touch = e.touches[0];
    moveElement(touch.clientX, touch.clientY); // Update position to follow finger
}

function handleTouchEnd(e) {
    if (!touchDragItem) return;

    const touch = e.changedTouches[0];

    // Hide the item for 1 millisecond
    touchDragItem.style.display = 'none'; 
    let elemBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    touchDragItem.style.display = 'flex';

    // Find if the user dropped it on a bin 
    let dropZone = elemBelow ? elemBelow.closest('.drop-zone') : null; // get the dataset of the near elemBelow like data-type="bio"

    if(dropZone) {
        // If user dropped on a bin
        handleDrop(touchDragItem, dropZone.dataset.type);

        if(touchDragItem.parentElement) {
            resetTouchStyle(touchDragItem);
        }
    }else {
        // If drop item is on empty space
        resetTouchStyle(touchDragItem);
    }
    touchDragItem = null;
}

// Update the X/Y coordinates of the item
function moveElement(x, y) {
    touchDragItem.style.left = (x - touchOffsetX) + 'px';
    touchDragItem.style.top = (y - touchOffsetY) + 'px';
}

// Resets the item to its original place in the trash container
function resetTouchStyle(el) {
    el.style.position = 'static';
    el.style.zIndex = '20';
    el.style.transform = 'none';
    el.style.width = ''; 
    el.style.height = ''; 
}

// END GAME LOGIC
function endGame(isWin) {
    isGameActive = false; // Stop user doing anything else
    clearInterval(timerInterval);
    modal.classList.remove('hidden'); // Show the popup
    modal.classList.add('flex');

    if (isWin) {
        // WIN STATE
        modalTitle.textContent = "LEVEL COMPLETE!";
        modalMessage.textContent = "Great job for segregating the waste, it helps improves our environment";

        // Save progress to localStorage so the menu knows next level is unlock
        const savedLevel = parseInt(localStorage.getItem(progressKey) || '0');
        if(currentLevel > savedLevel) {
            localStorage.setItem(progressKey, currentLevel); // save category of the game and level to the local storge
        }

        actionBtn.textContent = "NEXT LEVEL➡️";
        actionBtn.onclick = () => {
            const nextLevel = currentLevel + 1; // make it to the next lvl when clicking the btn
            // Reload page with new level number
            if(levels[nextLevel]) {
                window.location.search = `?category=${urlParams.get('category')}&level=${nextLevel}`; // direct to the next level with just one page file with hash url
            }else {
                alert("You've finished all levels!");
                goBack();
            }
        };
    }else {
        // --- LOSE STATE ---
        modalTitle.textContent = "TRY AGAIN";
        modalMessage.textContent = "Time ran out!";
        actionBtn.textContent = "RETRY 🔄";
        actionBtn.onclick = () => {
            initGame(); // Restart the game without reloading page
        };
    }
}

// fn to go back category level choices
function goBack() {
    window.location.href = '../index.html#levels-waste-segregation';
}

// Waits for the HTML to fully load before running the game
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('backBtn').addEventListener('click', goBack);
    document.getElementById('menuBtn').addEventListener('click', goBack);
    initGame(); // start game directlly
});