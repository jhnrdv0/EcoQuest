import { renderLevelSelection } from "./level.js";
/**
 * RENDER A HOW TO PLAY INSTRUCTIONS MODAL
 * SHOW CATEGORY FOR THE USER TO CHOOSE WITH HASH TO AVOID RELOAD
 */
const body = document.querySelector('body'); // get the body from the dom
const category = document.getElementById('category');
const mainSection = document.getElementById('mainSection');
const membersHeader = document.querySelector('header');

// render category choices html elements
const categoryHtml = `
    <div class="flex md:flex-row h-screen md:space-x-8 space-x-2 md:px-20 p-1 flex-col-reverse">
        <div class="lg:flex flex-2 hidden md:flex-1">
            <img src="./assets/images/ninja.png" alt="Ninja" class="h-90 md:h-auto">
        </div>
        <div class="flex flex-1 md:flex-2 items-center justify-center">
            <div class="w-full h-[70vh] lg:h-[60vh] bg-cyan-500 shadow-2xl box border-5 border-black rounded-lg flex flex-col items-center justify-center">
                <div class="flex items-center justify-center">
                    <button class="mt-2" id="homeBtn" title="Go back">
                        <img src="./assets/images/home.png" alt="Home" class="md:w-40 md:h-30 w-30 h-20 lg:h-18 xl:h-30" title="Go back">
                    </button>
                    <h1 class="text-center font-new text-black tex-shadow-lg xl:text-8xl text-5xl mt-4 translate-y-1">Category</h1>
                </div>
                <div class="w-[90%] h-[60vh] flex flex-col items-center justify-center space-y-4 md:space-y-10"> 
                    <div class="flex flex-col md:grid md:grid-cols-2 gap-4 w-full md:gap-10 items-center">
                        <button class="box shadow-btn-brown category-choices category-link w-full" data-category="WASTE SEGREGATION">
                            WASTE SEGREGATION
                        </button>    
                        <button class="box shadow-btn-brown category-choices category-link w-full md:text-[25px] text-[16px] lg:text-[18px] xl:text-3xl" data-category="RESIDUAL WASTE IDENTIFICATION">
                            RESIDUAL WASTE IDENTIFICATION
                        </button>    
                        <button class="box shadow-btn-brown category-choices category-link w-full" data-category="CARBON BUDGET">
                            CARBON BUDGET
                        </button>    
                        <button class="box shadow-btn-brown category-choices category-link w-full" data-category="SOLAR CATCHER">
                            SOLAR CATCHER
                        </button>    
                    </div>
                </div>
            </div>
        </div>
    </div>
`;

// Render Members Modal
const membersModal = `
    <div class="fixed inset-0 bg-opacity-75 flex justify-center items-center z-50 bg-black/50 backdrop-blur-none" id="membersBackdrop">
        <div class="bg-cyan-500 md:w-[50vw] w-[90%] max-w-2xl relative h-auto max-h-[85vh] p-4 md:p-8 rounded-xl shadow-2xl flex flex-col items-center space-y-4 box border-5 border-black">
            
            <div class="w-full overflow-y-auto custom-scrollbar p-4 bg-white/50 rounded-lg shadow-inner border-2 border-black">
                <h1 class="font-new text-4xl md:text-5xl text-black text-center mb-6 pb-2 border-b-4 border-black font-extrabold text-shadow-md">
                    GROUP 2
                </h1>
                
                <div class="p-6 bg-white rounded-lg border border-gray-300 shadow-md flex flex-col items-center">
                    <ul class="space-y-3 text-center text-black font-bold text-sm md:text-xl tracking-wide">
                        <li class="hover:scale-105 transition-transform">RAMONEDA - JHONRHEN</li>
                        <li class="hover:scale-105 transition-transform">BARBERO - JANREY</li>
                        <li class="hover:scale-105 transition-transform">AGUILAR - JHONARD</li>
                        <li class="hover:scale-105 transition-transform">LAVADOR - CLIFFORD</li>
                        <li class="hover:scale-105 transition-transform">POGOY - MARK</li>
                        <li class="hover:scale-105 transition-transform">VIERNES - ALDRENE</li>
                        <li class="hover:scale-105 transition-transform">ESPAÑOLA - DHALE LAURITO</li>
                        <li class="hover:scale-105 transition-transform">PAROT - VENZ</li>
                        <li class="hover:scale-105 transition-transform">MENDOZA - SPYRONE</li>
                    </ul>
                </div>
            </div>

            <button class="p-3 w-32 text-black font-bold box bg-white rounded-lg hover:bg-gray-300 transition duration-150 shadow-btn-red" id="closeMembersBtn">
                CLOSE
            </button>
        </div>
    </div>
`;

// render how to play instructions`  
const howToPlayModal = `
    <div class="fixed inset-0 bg-opacity-75 flex justify-center items-center z-50 bg-black/50 backdrop-blur-none" id="howToPlayBackdrop">
        <div class="bg-cyan-500 md:w-[60vw] w-[95%] max-w-4xl relative h-[90vh] p-4 md:p-8 rounded-xl shadow-2xl flex flex-col items-center space-y-2 box border-5 border-black">
            <div class="w-full h-full overflow-y-auto custom-scrollbar p-2 md:p-4 bg-white/50 rounded-lg shadow-inner border-2 border-black">
                <h1 class="font-new text-4xl md:text-5xl text-black text-center mb-4 pb-2 border-b-4 border-black font-extrabold text-shadow-md">
                    EcoQuest: Save the Planet - How to Play
                </h1>
                <div class="mb-6 p-3 bg-white rounded-lg border border-gray-300 shadow-md">
                    <h2 class="text-2xl font-bold text-green-700 mb-2 flex items-center gap-2">
                        <span class="text-3xl">🌎</span> Introduction
                    </h2>
                    <p class="text-gray-800 text-lg">
                        Welcome to EcoQuest! This educational game challenges you across different environmental topics. Successfully complete missions to unlock new levels and become a true eco-hero. Master the categories to help save the planet!
                    </p>
                </div>

                <div class="mb-6 p-3 bg-white rounded-lg border border-gray-300 shadow-md">
                    <h2 class="text-2xl font-bold text-blue-700 mb-3 flex items-center gap-2">
                        <span class="text-3xl">💡</span> 
                    </h2>
                    <ul class="list-disc space-y-2 pl-6 text-gray-800 text-lg">
                        <li>Levels: There are currently 4 distinct levels within each of the four main game categories.</li>
                        <li>Categories: The game is divided into four main environmental challenges: Waste Segregation, Carbon Budget, Residual Waste Identification, and Solar Catcher.</li>
                        <li>Progression: You must complete a level to unlock the next level in that specific category.</li>
                        <li>Waste Segregation Goal: Drag and drop various trash items into the correct Bio, Recycle, or Residual bins within a time limit. </li>
                        <li>Carbon Budget Goal: Select a required number of low-carbon activities while staying under a specific CO₂ emission budget for the day.</li>
                        <li>Residual Waste Identification Goal: Quickly tap on or select all the designated residual waste items from a grid of different materials.</li>
                        <li>Solar Catcher Goal: Adjust a solar panel's angle to catch falling sun rays and charge a battery to 100% before the day ends.</li>
                        <li>Lives/Failures: In games like Residual Waste Identification, you have limited lives (e.g., 2) before you lose the level.</li>
                        <li>Time Limits: Every level in the segregation and residual games has a strict time limit (e.g., 30 seconds).</li>
                        <li>Replayability: You can replay any unlocked level to try and improve your score or strategy.</li>
                    </ul>
                </div>

                <!-- Quick Instructions -->
                <div class="p-3 bg-white rounded-lg border border-gray-300 shadow-md">
                    <h2 class="text-2xl font-bold text-red-700 mb-3 flex items-center gap-2">
                        <span class="text-3xl">🕹️</span> Quick Instructions
                    </h2>
                    <ol class="list-decimal space-y-2 pl-6 text-gray-800 text-lg">
                        <li>Select a Category: Choose one of the four eco-themed categories from the main menu to begin your adventure.</li>
                        <li>Choose a Level: Start with Level 1; complete it to automatically unlock the next level in that category.</li>
                        <li>Read the Goal: Always check the start-up modal for the specific goal, budget, or time limit for the current mission.</li>
                        <li>Segregate Waste: For Waste Segregation, drag the item to the correct bin (Bio, Recycle, or Residual) before the time runs out.</li>
                        <li>Manage Carbon: For Carbon Budget, click on activities to see their CO₂ cost and ensure your total remains below the maximum budget.</li>
                        <li>Identify Residuals: In the Residual game, swiftly click only the items that belong to the residual waste category. Wrong taps cost you a life.</li>
                        <li>Catch the Sun: In the Solar Catcher game, use the left/right controls to rotate the panel and maximize energy from the sun.</li>
                        <li>Watch the Timer/Budget: Keep a close eye on the timer or CO₂ budget displayed in the HUD; running out means a loss.</li>
                        <li>Advance to Next: Upon successfully completing a level, press the "NEXT LEVEL" button to continue your eco-quest.</li>
                        <li>Use Mobile Controls: If playing on a touch device, use the on-screen left/right buttons for rotation and simple taps for selections.</li>
                    </ol>
                </div>

            </div>

            <button class="p-4 text-black font-bold box bg-white rounded-lg -mb-4 hover:bg-gray-300 transition duration-150" id="closeBtn">DONE</button>
        </div>
    </div>
`;

// Show Members Modal
document.getElementById('membersButton').addEventListener('click', () => {
    // Insert the modal into the body
    body.insertAdjacentHTML('beforeend', membersModal); 

    const membersBackdrop = document.getElementById('membersBackdrop');
    const closeMembersBtn = document.getElementById('closeMembersBtn');

    // Close logic for Button
    if(closeMembersBtn) {
        closeMembersBtn.addEventListener('click', () => {
            if (membersBackdrop) membersBackdrop.remove();
        });
    }

    // Close logic for Backdrop click
    if(membersBackdrop) {
        membersBackdrop.addEventListener('click', (event) => {
            if(event.target === membersBackdrop) {
                membersBackdrop.remove();
            }
        });
    }
});

document.getElementById('howToPlay').addEventListener('click', () => {
    // Insert the modal from the body
    body.insertAdjacentHTML('beforeend', howToPlayModal); // beforeend specifies where to put the howtoplay modal, end before the </body>

    const modalElement = document.getElementById('howToPlayBackdrop');

    // get the close btn element from the render modal
    const closeBtn = document.getElementById('closeBtn');

    if(closeBtn) {
        closeBtn.addEventListener('click', () => {
            // Remove the modal from the body using its backdrop ID
            
            if (modalElement) {
                modalElement.remove(); // remove from the body
            }
        });
    }

    // Close the Modal if click outside
    if(modalElement) {
        modalElement.addEventListener('click', (event) => {
            if(event.target === modalElement) {
                modalElement.remove(); // remove from the body
            }
        });
    }
});

function showCategoryChoices() {
    category.innerHTML = categoryHtml;
    mainSection.classList.add('hidden');
    category.classList.remove('hidden');

    if(membersHeader) membersHeader.classList.add('hidden');

    // Re-attach listener after innerHTML
    setUpHomeButton(); // Re attach listener after the render of category
}

/**
 * Attach btn listener to show the main section to the rendered category div
 */
function setUpHomeButton() {
    const homeBtn = document.getElementById('homeBtn');

    if(homeBtn) {
        homeBtn.addEventListener('click', () => {
            
            window.location.hash = 'home'; 

            mainSection.classList.remove('hidden');
            category.classList.add('hidden');

            // Show members btn
            if(membersHeader) membersHeader.classList.remove('hidden');
        });
    }
}

/**
 * Render category with hash to the url or window to avoid reload the full index.html
 */
function renderCategory() {
    const renderCategoryBtn = document.getElementById('renderCategory'); 

    renderCategoryBtn.addEventListener('click', () =>{ 
        window.location.hash = 'category';
        showCategoryChoices();
    });

    // Event delegation for category links
    category.addEventListener('click', (event) => {
        const target = event.target.closest('.category-link'); // get the data-link="category-name";
        
        if (target) {
            event.preventDefault(); // Prevent the page jump from href="#"
            const categoryName = target.dataset.category;
            
            // Call the function from level.js, passing the category and a callback
            renderLevelSelection(categoryName, category, showCategoryChoices);
        }
    });
}

/**
 * Check the initial hash if the user reload it will still show the category div
 * and hide the mainSection
 */
function checkInitialHash() {
    const currentHash = window.location.hash;
    // Condition to check if we display the category
    if (currentHash.startsWith("#levels-")) {
        // extract category slug like waste segregation
        const slug = currentHash.substring(8);

        const categoryName = slug.split('-')
                                 .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                                 .join(' ');

        renderLevelSelection(categoryName, category, showCategoryChoices);

        mainSection.classList.add('hidden');
        category.classList.remove('hidden');
        if(membersHeader) membersHeader.classList.add('hidden');
    }else if(currentHash === "#category") {
        showCategoryChoices();
        mainSection.classList.add('hidden');
        category.classList.remove('hidden');
        if(membersHeader) membersHeader.classList.add('hidden');
    }else if(currentHash === "" || "#home") {
        mainSection.classList.remove('hidden');
        category.classList.add('hidden');
        if(membersHeader) membersHeader.classList.remove('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    checkInitialHash();
    renderCategory();
});