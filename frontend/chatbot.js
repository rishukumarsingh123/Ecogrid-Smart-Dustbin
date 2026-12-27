
// ======================================
// ECOGRID AI CHATBOT CONFIGURATION
// ======================================

const CHAT_API = "http://localhost:5000/chat";

const conversationHistory = [];

let isSending = false;

// ======================================
// DOM ELEMENTS
// ======================================

const chatToggle = document.getElementById("chatToggle");
const chatClose = document.getElementById("chatClose");
const chatWindow = document.getElementById("chatWindow");

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

// ======================================
// CHECK REQUIRED ELEMENTS
// ======================================

if (
    !chatToggle ||
    !chatClose ||
    !chatWindow ||
    !chatForm ||
    !chatInput ||
    !chatMessages
) {
    console.error(
        "EcoGrid chatbot: Required HTML elements not found."
    );
} else {

    initializeChatbot();

}

// ======================================
// MARKDOWN FORMATTER
// ======================================

function formatBotMessage(element, message) {

    if (
        typeof marked === "undefined" ||
        typeof DOMPurify === "undefined"
    ) {
        console.warn(
            "Marked or DOMPurify is missing. Displaying plain text."
        );

        element.textContent = message;
        return;
    }

    try {

        const formattedHTML = marked.parse(message, {
            breaks: true,
            gfm: true
        });

        element.innerHTML = DOMPurify.sanitize(formattedHTML);

    } catch (error) {

        console.error("Markdown rendering error:", error);

        element.textContent = message;

    }

}

// ======================================
// SCROLL TO BOTTOM
// ======================================

function scrollToBottom() {

    chatMessages.scrollTop = chatMessages.scrollHeight;

}

// ======================================
// OPEN CHATBOT
// ======================================

function openChat() {

    chatWindow.classList.add("open");

    chatWindow.setAttribute("aria-hidden", "false");

    chatToggle.setAttribute("aria-expanded", "true");

    chatInput.focus();

    scrollToBottom();

}

// ======================================
// CLOSE CHATBOT
// ======================================

function closeChat() {

    chatWindow.classList.remove("open");

    chatWindow.setAttribute("aria-hidden", "true");

    chatToggle.setAttribute("aria-expanded", "false");

}

// ======================================
// ADD MESSAGE
// ======================================

function addMessage(message, type) {

    const div = document.createElement("div");

    div.className = type;

    if (type === "bot-message") {

        formatBotMessage(div, message);

    } else {

        // User messages are always plain text.
        div.textContent = message;

    }

    chatMessages.appendChild(div);

    scrollToBottom();

    return div;

}

// ======================================
// SEND MESSAGE TO GEMINI
// ======================================

async function sendMessageToGemini(userMessage) {

    conversationHistory.push({
        role: "user",
        content: userMessage
    });

    try {

        console.log("Sending request to:", CHAT_API);

        const response = await fetch(CHAT_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                messages: conversationHistory.slice(-20)

            })

        });

        // Read backend response.

        const responseText = await response.text();

        console.log("Backend status:", response.status);

        let data;

        try {

            data = JSON.parse(responseText);

        } catch {

            throw new Error(
                "Backend returned invalid JSON. Check the API endpoint."
            );

        }

        // Check HTTP response.

        if (!response.ok) {

            throw new Error(
                data.error ||
                data.message ||
                `Server error: ${response.status}`
            );

        }

        // Validate Gemini response.

        if (
            !data.reply ||
            typeof data.reply !== "string"
        ) {

            throw new Error(
                "Empty response received from Gemini."
            );

        }

        // Save assistant response.

        conversationHistory.push({
            role: "assistant",
            content: data.reply
        });

        return data.reply;

    } catch (error) {

        console.error("EcoGrid Gemini Error:", error);

        // Remove failed user message from history.

        const lastMessage = conversationHistory[
            conversationHistory.length - 1
        ];

        if (
            lastMessage &&
            lastMessage.role === "user" &&
            lastMessage.content === userMessage
        ) {

            conversationHistory.pop();

        }

        throw error;

    }

}

// ======================================
// CHAT FORM SUBMISSION
// ======================================

async function handleChatSubmit(event) {

    event.preventDefault();

    if (isSending) return;

    const message = chatInput.value.trim();

    if (!message) return;

    // Display user message.

    addMessage(message, "user-message");

    // Clear input.

    chatInput.value = "";

    // Prevent multiple requests.

    isSending = true;

    const submitButton = chatForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.disabled = true;
    }

    chatInput.disabled = true;

    // Show loading message.

    const loading = addMessage(
        "EcoGrid AI is thinking...",
        "bot-message loading"
    );

    try {

        // Request Gemini response.

        const reply = await sendMessageToGemini(message);

        // Display formatted Gemini response.

        loading.classList.remove("loading");

        formatBotMessage(loading, reply);

    } catch (error) {

        console.error("Chatbot request failed:", error);

        loading.classList.remove("loading");

        loading.textContent =
            "Sorry, EcoGrid AI is temporarily unavailable. Please try again.";

    } finally {

        // Restore input.

        isSending = false;

        if (submitButton) {
            submitButton.disabled = false;
        }

        chatInput.disabled = false;

        scrollToBottom();

        chatInput.focus();

    }

}

// ======================================
// INITIALIZE CHATBOT
// ======================================

function initializeChatbot() {

    // Open chatbot.

    chatToggle.addEventListener("click", openChat);

    // Close chatbot.

    chatClose.addEventListener("click", closeChat);

    // Submit message.

    chatForm.addEventListener(
        "submit",
        handleChatSubmit
    );

    // Enter key support.

    chatInput.addEventListener("keydown", (event) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            if (!isSending) {
                chatForm.requestSubmit();
            }

        }

    });

    // Initial accessibility state.

    chatWindow.setAttribute("aria-hidden", "true");

    chatToggle.setAttribute("aria-expanded", "false");

    console.log(
        "EcoGrid AI chatbot initialized successfully."
    );

}
