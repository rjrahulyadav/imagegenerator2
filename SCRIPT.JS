// --- DOM Element Selection ---
const generateBtn = document.getElementById('generate-btn');
const buttonText = document.getElementById('button-text');
const buttonIcon = document.getElementById('button-icon');
const promptInput = document.getElementById('prompt');
const loader = document.getElementById('loader');
const generatedImage = document.getElementById('generated-image');
const placeholder = document.getElementById('placeholder');
const errorMessage = document.getElementById('error-message');
const downloadBtn = document.getElementById('download-btn');
const downloadContainer = document.getElementById('download-container');

// --- API Key (CRITICAL SECURITY RISK: DO NOT EXPOSE IN A PUBLIC WEBSITE) ---
const apiKey = "AIzaSyBiGfrOAZ2uN1vfw-ZX8bqiFE3KKkzmJ_w";

// --- Main Function to Handle Image Generation ---
async function generateImageHandler() {
    const userPrompt = promptInput.value.trim();
    if (!userPrompt) {
        promptInput.classList.add('animate-bounce');
        setTimeout(() => {
            promptInput.classList.remove('animate-bounce');
        }, 1000);
        return;
    }

    setLoadingState(true);

    try {
        if (!apiKey || apiKey.includes("YOUR_API_KEY")) {
            throw new Error("API key not found in script.js. Please add your key.");
        }

        const apiUrl = `https://generativelanguage.googleapis.com/v1/models/imagegeneration@006:generateImage?key=${apiKey}`;

        const payload = {
            "prompt": {
                "text": userPrompt
            }
        };

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const result = await response.json();
        const base64Data = result?.images?.[0]?.b64Json;

        if (base64Data) {
            const imageUrl = `data:image/png;base64,${base64Data}`;
            displayImage(imageUrl);
        } else {
            throw new Error("No image data found in the API response. The prompt may have been blocked by safety filters.");
        }

    } catch (error) {
        console.error('Error generating image:', error);
        displayError(error.message);
    } finally {
        setLoadingState(false);
    }
}

// --- Event Listeners ---
generateBtn.addEventListener('click', generateImageHandler);

promptInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        generateImageHandler();
    }
});

downloadBtn.addEventListener('click', () => {
    if (generatedImage.src) {
        const link = document.createElement('a');
        link.href = generatedImage.src;
        link.download = 'ai-generated-image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});

// --- UI Helper Functions ---
function setLoadingState(isLoading) {
    generateBtn.disabled = isLoading;
    if (isLoading) {
        buttonText.textContent = 'Generating...';
        buttonIcon.innerHTML = `<svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`;
        loader.classList.remove('hidden');
        placeholder.classList.add('hidden');
        generatedImage.classList.add('hidden');
        errorMessage.classList.add('hidden');
        downloadContainer.classList.add('hidden');
    } else {
        buttonText.textContent = 'Generate Image';
        buttonIcon.innerHTML = `<svg class="w-6 h-6 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 22.5l-.648-1.938a3.375 3.375 0 00-2.672-2.672L11.25 18l1.938-.648a3.375 3.375 0 002.672-2.672L16.25 13l.648 1.938a3.375 3.375 0 002.672 2.672L21.25 18l-1.938.648a3.375 3.375 0 00-2.672 2.672z" /></svg>`;
        loader.classList.add('hidden');
    }
}

function displayImage(imageUrl) {
    generatedImage.src = imageUrl;
    generatedImage.classList.remove('hidden');
    downloadContainer.classList.remove('hidden');
    placeholder.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

function displayError(message) {
    errorMessage.innerHTML = `<p class="font-bold">Sorry, an error occurred:</p><p class="text-sm text-red-300 mt-1">${message}</p>`;
    errorMessage.classList.remove('hidden');
    placeholder.classList.remove('hidden');
    generatedImage.classList.add('hidden');
    downloadContainer.classList.add('hidden');
}