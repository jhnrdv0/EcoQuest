/**
 * Converts "WASTE SEGREGATION" to "Waste Segregation"
 * Helper function to convert all caps to Title Case
 * EX: WASTE MANAGEMENT => Waste Management
 */
function toTitleCase(str) {
    return str.toLowerCase().split(' ').map(word => {
        return word.charAt(0).toUpperCase() + word.slice(1);
    }).join(' ');
}
/**
 * Render the 4 level for the 4 category and its category name
 * Based on the categorname and level choosen redirect it to other html file
 */
export function renderLevelSelection(categoryName, containerElement, showCategoryChoicesCallback) {
    const standardizedCategoryName = toTitleCase(categoryName);

    // Dynamically generate the url page based on the categoryName choosen 
    const encodedCategory = encodeURIComponent(standardizedCategoryName);
    const categorySlug = standardizedCategoryName.toLowerCase().replace(/ /g, '-');

    // Define localStorage based on the category of the choosen by the user
    const categoryProgressKey = `${categorySlug}-level`;

    // Store the unlocked lvl and saved it to localStorage
    const lastCompletedLevel = parseInt(localStorage.getItem(categoryProgressKey) || '0');

    // If the user completed the first lvl
    const highestPlayableLevel = lastCompletedLevel + 1;

    // Make the lvl1 playable if the user is new to the game
    const maxUnlockedLevel = Math.max(1, highestPlayableLevel);

    /**
     * HTML FILE NAMES FOR DIR TO BE ASSIGNED BASED ON THE CATEGORY
     */
    const gameFileNames = {
        "Waste Segregation": "waste-segregation.html",
        "Residual Waste Identification": "residual-waste-identification.html",
        "Carbon Budget": "carbon-budget.html",
        "Solar Catcher": "solar-catcher.html"
    };

    const gameFileName = gameFileNames[standardizedCategoryName] || 'index.html'; // Fallback

    // generate lvl links with unlock/lock
    const levelButtonsHtml = Array.from({length: 4}, (_, i) => {
        const level = i + 1;
        const isPlayable = level <= maxUnlockedLevel; // returns bool

        let elementTag = 'a';
        let elementAttributes = '';
        // Base classes for all level blocks
        let elementClasses = 'level-btn box text-white text-[24px] p-3 rounded-lg text-center font-new transition duration-150';
        let levelText = `Level ${level}`;

        if(isPlayable) {
            elementAttributes = `href=\"./games/${gameFileName}?category=${encodedCategory}&level=${level}\"`; // if the lvl is playable direct to the dir
            elementClasses += ` shadow-btn-blue hover:bg-sky-500 border-3 border-black`;
        }else {
            // locked lvls
            elementTag = 'span';
            elementClasses += ' bg-gray-600 cursor-not-allowed shadow-inner-lock opacity-70 border-3 border-black';
            levelText = `🔐 Level ${level}`;
        }

        // RETURN BASED ON THE CONDITION ABOVE ON WHAT TAG HREF TEXT WILL BE DISPLAYED
        return `
            <${elementTag} ${elementAttributes} class="${elementClasses}">
                ${levelText}
            </${elementTag}>
        `;  
    }).join('');

    // Generate the level choices to be rendered for the user
    const levelsHtml = `
        <div class="flex md:flex-row h-screen md:space-x-8 space-x-2 md:px-20 p-1 flex-col-reverse">
            <div class="lg:flex hidden flex-2 md:flex-1">
                <img src="./assets/images/ninja.png" alt="Ninja" class="h-90 md:h-auto">
            </div>
            <div class="flex flex-1 md:flex-2 items-center justify-center">
                <div class="w-full md:h-[60vh] h-[70vh] bg-cyan-500 shadow-2xl box border-5 border-black rounded-lg flex flex-col items-center justify-center relative"> 
                    
                    <button class="back-to-category-btn absolute top-4 left-1/2 transform -translate-x-1/2 z-10" title="Go back">
                        <img src="./assets/images/home.png" alt="Back to Category" class="homesm md:w-40 md:h-30 lg:h-20 w-30 h-30 xl:h-45 pointer-events-none">
                    </button>
                    
                    <div class="flex flex-col items-center justify-center p-8 pt-20 w-full h-full">
                        <h1 class="text-center font-new text-black tex-shadow-lg md:text-4xl text-2xl translate-y-2">
                            ${categoryName.toUpperCase()}
                        </h1>
                        <h2 class="text-xl font-bold mb-6 text-black">Select a Level</h2>
                        <div class="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8">
                            ${levelButtonsHtml}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    containerElement.innerHTML = levelsHtml;
    
    // hash the url dir to direct which is the choosen category
    window.location.hash = `levels-${categorySlug}`;

    // when clicking the back to category btn re render the category choices
    document.querySelector('.back-to-category-btn').addEventListener('click', () => {
        window.location.hash = 'category';
        showCategoryChoicesCallback(); // re render the category choices
    });
}


// FOR THE LEVEL BASE IN HTML

        // document.addEventListener('DOMContentLoaded', () => {
        //     const params = new URLSearchParams(window.location.search);
        //     const level = params.get('level');
            
        //     if (level) {
        //         document.getElementById('game-level').textContent = level;
        //         console.log(`Loading Waste Segregation Level: ${level}`);
                
        //         // You can now pass 'level' to your game-specific script function
        //         // e.g., initializeWasteSegregationGame(level);
        //     } else {
        //         document.getElementById('game-level').textContent = 'N/A';
        //     }
        // });