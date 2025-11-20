/**
 * RENDER A HOW TO PLAY INSTRUCTIONS MODAL
 */
const body = document.querySelector('body'); // get the body from the dom

const howToPlayModal = `
    <div class="fixed inset-0 bg-opacity-75 flex justify-center items-center z-50 bg-black/50 backdrop-blur-none" id="howToPlayBackdrop">
        <div class="bg-cyan-500 md:w-[60vw] w-90 relative -left-7 -top-15 md:top-0 md:translate-y-0 md:translate-x-0 h-[90vh] p-8 rounded-md shadow-2xl flex flex-col items-center space-y-2 box border-5 border-black">
            <div class="w-full h-full mb-2 overflow-scroll-x">

            </div>
            <button class="p-4 text-black font-bold box bg-white rounded-lg -mb-4 hover:bg-gray-300 transition duration-150" id="closeBtn">DONE</button>
        </div>
    </div>
`;

const howToPlayBtn = document.getElementById('howToPlay').addEventListener('click', () => {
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


