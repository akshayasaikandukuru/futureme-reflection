// State variables to hold profile and chat history
let userProfile = null;
let chatHistory = [];
let loadingInterval = null;

// DOM Elements
const form = document.getElementById('futureme-form');
const submitBtn = document.getElementById('submit-btn');
const loadingState = document.getElementById('loading-state');
const loadingText = document.getElementById('loading-text');
const resultContainer = document.getElementById('result-container');

// Result display fields
const resultMessage = document.getElementById('result-message');
const resultIdentity = document.getElementById('result-identity');
const resultMoves = document.getElementById('result-moves');
const resultHabit = document.getElementById('result-habit');
const resultWarning = document.getElementById('result-warning');
const resultMantra = document.getElementById('result-mantra');

// Navigation & Actions
const navChatLink = document.getElementById('nav-chat-link');
const copyBtn = document.getElementById('copy-btn');
const regenerateBtn = document.getElementById('regenerate-btn');
const chatTransitionBtn = document.getElementById('chat-transition-btn');

// Chat Portal
const chatPortal = document.getElementById('chat-portal');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const typingIndicator = document.getElementById('typing-indicator');
const chatTitleName = document.getElementById('chat-title-name');
const chatTitleTone = document.getElementById('chat-title-tone');

// API Base URL (Port 5000 for local development, relative path /api for Netlify production)
const API_BASE = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
    ? 'http://localhost:5000/api'
    : '/api';

// Loading Messages to cycle through for premium feel
const loadingMessages = [
    "Establishing quantum timeline connection...",
    "Scanning your goals and ambitions...",
    "Analyzing bottlenecks and struggles...",
    "Retrieving memories from your future self...",
    "Synthesizing optimal daily habits...",
    "Formulating warnings and mantras...",
    "Decrypting timeline transmission..."
];

// Custom Toast Notification System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Add simple icon based on type
    const icon = type === 'success' 
        ? `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`
        : `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    // Smoothly remove toast
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        setTimeout(() => {
            container.removeChild(toast);
        }, 400);
    }, 3500);
}

// Start loading messages animation
function startLoadingAnimation() {
    let index = 0;
    loadingText.innerText = loadingMessages[0];
    loadingState.style.display = 'flex';
    
    loadingInterval = setInterval(() => {
        index = (index + 1) % loadingMessages.length;
        loadingText.innerText = loadingMessages[index];
    }, 2000);
}

// Stop loading messages animation
function stopLoadingAnimation() {
    clearInterval(loadingInterval);
    loadingState.style.display = 'none';
}

// Handle Reflection Form Submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Collect values
    const name = document.getElementById('name').value.trim();
    const age = document.getElementById('age').value.trim();
    const goal = document.getElementById('goal').value.trim();
    const struggle = document.getElementById('struggle').value.trim();
    const oneYearVision = document.getElementById('one-year-vision').value.trim();
    const tone = document.getElementById('tone').value;

    // Validation check
    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
        showToast("Please fill in all details.", "error");
        return;
    }

    // Save profile locally
    userProfile = { name, age, goal, struggle, oneYearVision, tone };

    // Update UI state
    submitBtn.disabled = true;
    submitBtn.innerText = "Connecting timeline...";
    resultContainer.style.display = 'none';
    chatPortal.style.display = 'none';
    navChatLink.style.display = 'none';
    
    startLoadingAnimation();

    try {
        const response = await fetch(`${API_BASE}/generate-futureme`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userProfile)
        });

        const result = await response.json();

        if (result.success && result.data) {
            populateResult(result.data);
            showToast("Transmission received successfully!");
        } else {
            throw new Error(result.error || "Failed to receive transmission.");
        }
    } catch (error) {
        console.error(error);
        showToast("FutureMe could not respond right now. Try again.", "error");
    } finally {
        stopLoadingAnimation();
        submitBtn.disabled = false;
        submitBtn.innerText = "Generate My FutureMe";
    }
});

// Populate Generated Result on Card
function populateResult(data) {
    resultMessage.innerText = `"${data.message}"`;
    resultIdentity.innerText = data.futureIdentity;
    
    // Populate moves list
    resultMoves.innerHTML = '';
    data.nextMoves.forEach(move => {
        const li = document.createElement('li');
        li.innerText = move;
        resultMoves.appendChild(li);
    });

    resultHabit.innerText = data.habit;
    resultWarning.innerText = data.warning;
    resultMantra.innerText = data.mantra;

    // Show result card and scroll to it
    resultContainer.style.display = 'block';
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Enable chat button and links
    chatTransitionBtn.style.display = 'inline-flex';
    navChatLink.style.display = 'inline';

    // Update Chat Info Header
    chatTitleName.innerText = `FutureSelf (${userProfile.name})`;
    chatTitleTone.innerText = `Tone: ${userProfile.tone}`;

    // Reset Chat Portal
    chatMessages.innerHTML = `
        <div class="message-bubble futureme-bubble">
            <div class="message-sender">FutureMe</div>
            <div class="message-text">Hello, ${userProfile.name}. I am the version of you who already made it to where you want to be. I see the struggles you're dealing with today. Let's discuss your current bottlenecks and path. What details can I help clarify?</div>
        </div>
    `;
    chatHistory = [
        { role: 'futureme', message: `Hello, ${userProfile.name}. I am the version of you who already made it to where you want to be. I see the struggles you're dealing with today. Let's discuss your current bottlenecks and path. What details can I help clarify?` }
    ];
}

// Copy wisdom to Clipboard
copyBtn.addEventListener('click', () => {
    if (!userProfile) return;

    const movesText = Array.from(resultMoves.children).map((li, i) => `${i + 1}. ${li.innerText}`).join('\n');
    
    const textToCopy = `FUTUREME TRANSMISSION SUMMARY
---------------------------------------------
Dear Current Self (${userProfile.name}, Age ${userProfile.age}),

${resultMessage.innerText}

Future Identity:
${resultIdentity.innerText}

Next 3 Moves:
${movesText}

One Habit to Start Today:
${resultHabit.innerText}

Warning from Future Self:
${resultWarning.innerText}

Daily Mantra:
${resultMantra.innerText}
---------------------------------------------
Generated by FutureMe Portal`;

    navigator.clipboard.writeText(textToCopy)
        .then(() => showToast("Wisdom copied to clipboard!"))
        .catch(err => {
            console.error("Clipboard copy failed:", err);
            showToast("Failed to copy wisdom. Please copy manually.", "error");
        });
});

// Regenerate Submission
regenerateBtn.addEventListener('click', () => {
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.dispatchEvent(new Event('submit'));
});

// Open Chat Section and Scroll
chatTransitionBtn.addEventListener('click', () => {
    chatPortal.style.display = 'block';
    chatPortal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    chatInput.focus();
});

// Navigate via nav chat link
navChatLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (chatPortal.style.display !== 'none') {
        chatPortal.scrollIntoView({ behavior: 'smooth', block: 'start' });
        chatInput.focus();
    } else {
        chatPortal.style.display = 'block';
        chatPortal.scrollIntoView({ behavior: 'smooth', block: 'start' });
        chatInput.focus();
    }
});

// Chat form submission logic
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const question = chatInput.value.trim();
    if (!question || !userProfile) return;

    // Clear input field
    chatInput.value = '';

    // Append user message to state and DOM
    appendMessage('user', question);
    chatHistory.push({ role: 'user', message: question });

    // Show typing state
    typingIndicator.style.display = 'flex';
    scrollChatToBottom();

    // Disable input
    chatInput.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/chat-futureme`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userProfile: userProfile,
                chatHistory: chatHistory,
                question: question
            })
        });

        const result = await response.json();

        if (result.success && result.reply) {
            typingIndicator.style.display = 'none';
            appendMessage('futureme', result.reply);
            chatHistory.push({ role: 'futureme', message: result.reply });
        } else {
            throw new Error(result.error || "Could not reach your future self.");
        }
    } catch (error) {
        console.error(error);
        typingIndicator.style.display = 'none';
        appendMessage('futureme', "FutureMe is encountering timeline static right now. Let me try again in a moment.");
        showToast("Static in communication. Please try again.", "error");
    } finally {
        chatInput.disabled = false;
        chatInput.focus();
        scrollChatToBottom();
    }
});

// Append message bubbles to chat layout
function appendMessage(role, text) {
    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${role === 'user' ? 'user-bubble' : 'futureme-bubble'}`;
    
    const sender = document.createElement('div');
    sender.className = 'message-sender';
    sender.innerText = role === 'user' ? 'Current Self' : 'FutureMe';
    
    const messageText = document.createElement('div');
    messageText.className = 'message-text';
    messageText.innerText = text;

    bubble.appendChild(sender);
    bubble.appendChild(messageText);
    
    chatMessages.appendChild(bubble);
}

// Scroll chat panel to bottom
function scrollChatToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
