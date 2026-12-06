
/* =====================================
   AI SIDEKICK - COMPLETE SCRIPT
===================================== */

// HTML Elements
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const voiceBtn = document.getElementById("voiceBtn");
const chatMessages = document.getElementById("chatMessages");
const clearChatBtn = document.getElementById("clearChatBtn");
const newChatBtn = document.getElementById("newChatBtn");
const downloadChatBtn = document.getElementById("downloadChatBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");

// =====================================
// CHAT HISTORY
// =====================================

function saveChatHistory() {
    const messages = [];

    chatMessages.querySelectorAll(".message").forEach((msg) => {
        if (msg.id === "typingIndicator") return;

        const text = msg.querySelector(".message-text")?.textContent || "";

        messages.push({
            text,
            type: msg.classList.contains("user-message") ? "user" : "bot"
        });
    });

    localStorage.setItem("chatHistory", JSON.stringify(messages));
}

function loadChatHistory() {
    const savedMessages = localStorage.getItem("chatHistory");

    if (savedMessages) {
        try {
            const messages = JSON.parse(savedMessages);
            chatMessages.innerHTML = "";

            messages.forEach((msg) => {
                addMessage(msg.text, msg.type, false);
            });
        } catch (error) {
            console.error("History Error:", error);
        }
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// =====================================
// COPY MESSAGE
// =====================================

async function copyMessage(text, button) {
    try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copied!";

        setTimeout(() => {
            button.textContent = "📋 Copy";
        }, 1500);

    } catch (error) {
        button.textContent = "Copy failed";
        console.error(error);
    }
}

// =====================================
// DISPLAY MESSAGE
// =====================================

function addMessage(text, type, save = true) {
    const messageDiv = document.createElement("div");

    messageDiv.classList.add(
        "message",
        type === "user" ? "user-message" : "bot-message"
    );

    const messageText = document.createElement("span");
    messageText.className = "message-text";
    messageText.textContent = text;

    messageDiv.appendChild(messageText);

    if (type === "bot") {

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "📋 Copy";
        copyBtn.type = "button";
        copyBtn.style.cssText =
            "margin:10px 5px 0 0;padding:5px 9px;border:0;border-radius:5px;cursor:pointer;";

        copyBtn.addEventListener("click", () => {
            copyMessage(text, copyBtn);
        });

        messageDiv.appendChild(copyBtn);

        const regenerateBtn = document.createElement("button");
        regenerateBtn.textContent = "🔄 Regenerate";
        regenerateBtn.type = "button";
        regenerateBtn.style.cssText =
            "margin:10px 0 0 5px;padding:5px 9px;border:0;border-radius:5px;cursor:pointer;";

        regenerateBtn.addEventListener("click", () => {
            let previousMessage = messageDiv.previousElementSibling;

            while (previousMessage && !previousMessage.classList.contains("user-message")) {
                previousMessage = previousMessage.previousElementSibling;
            }

            const previousText =
                previousMessage?.querySelector(".message-text")?.textContent;

            if (previousText) {
                regenerateResponse(previousText);
            }
        });

        messageDiv.appendChild(regenerateBtn);
    }

    chatMessages.appendChild(messageDiv);

    if (save) saveChatHistory();

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// =====================================
// TYPING INDICATOR
// =====================================

function showTyping() {
    hideTyping();

    const typingDiv = document.createElement("div");
    typingDiv.id = "typingIndicator";
    typingDiv.className = "message bot-message";
    typingDiv.textContent = "AI is typing";

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
    document.getElementById("typingIndicator")?.remove();
}

// =====================================
// CLEAR CHAT
// =====================================

function clearChat() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    chatMessages.innerHTML = "";
    localStorage.removeItem("chatHistory");
}

// =====================================
// NEW CHAT
// =====================================

function newChat() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    chatMessages.innerHTML = "";
    localStorage.removeItem("chatHistory");

    addMessage(
        "Hello! 👋 I'm your AI Sidekick. How can I help you today?",
        "bot"
    );
}

// =====================================
// AI VOICE OUTPUT
// =====================================

function speakReply(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}

// =====================================
// GEMINI AI API
// =====================================

async function getAIResponse(message) {
    const response = await fetch("https://ai-sidekick-2.onrender.com/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            message: message
        })
    });

    if (!response.ok) {
        throw new Error("API request failed: " + response.status);
    }

    const data = await response.json();

    if (!data.reply) {
        throw new Error("AI response is empty");
    }

    return data.reply;
}

// =====================================
// SEND MESSAGE
// =====================================

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendBtn.disabled) return;

    addMessage(message, "user");

    userInput.value = "";
    sendBtn.disabled = true;

    showTyping();

    try {
        const reply = await getAIResponse(message);

        hideTyping();
        addMessage(reply, "bot");
        speakReply(reply);

    } catch (error) {
        console.error("AI Error:", error);

        hideTyping();
        addMessage(
            "Sorry! Something went wrong. Please check that your backend server is running.",
            "bot"
        );

    } finally {
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// =====================================
// REGENERATE RESPONSE
// =====================================

async function regenerateResponse(message) {
    if (sendBtn.disabled) return;

    sendBtn.disabled = true;
    showTyping();

    try {
        const reply = await getAIResponse(message);

        hideTyping();
        addMessage(reply, "bot");
        speakReply(reply);

    } catch (error) {
        console.error("Regenerate Error:", error);

        hideTyping();
        addMessage("Sorry! Could not regenerate response.", "bot");

    } finally {
        sendBtn.disabled = false;
    }
}

// =====================================
// DOWNLOAD CHAT HISTORY
// =====================================

function downloadChat() {
    const messages = chatMessages.querySelectorAll(".message");

    let chatText = "AI SIDEKICK - CHAT HISTORY\n";
    chatText += "============================\n\n";

    let count = 0;

    messages.forEach((msg) => {
        if (msg.id === "typingIndicator") return;

        const type = msg.classList.contains("user-message")
            ? "You"
            : "AI Sidekick";

        const text = msg.querySelector(".message-text")?.textContent || "";

        if (!text) return;

        chatText += type + ": " + text + "\n\n";
        count++;
    });

    if (count === 0) {
        alert("No chat history available!");
        return;
    }

    const blob = new Blob([chatText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "AI-Sidekick-Chat-History.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =====================================
// VOICE INPUT
// =====================================

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceBtn.addEventListener("click", () => {
        try {
            recognition.start();
            voiceBtn.textContent = "🔴";
        } catch (error) {
            console.log("Voice recognition is already running.");
        }
    });

    recognition.onresult = (event) => {
        userInput.value = event.results[0][0].transcript;
        userInput.focus();
    };

    recognition.onend = () => {
        voiceBtn.textContent = "🎤";
    };

    recognition.onerror = (event) => {
        voiceBtn.textContent = "🎤";
        console.error("Voice Error:", event.error);
        alert("Voice recognition error: " + event.error);
    };

} else {
    voiceBtn.disabled = true;
    voiceBtn.title = "Voice recognition is not supported.";
}

// =====================================
// STOP AI VOICE
// =====================================

stopVoiceBtn.addEventListener("click", () => {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
});

// =====================================
// BUTTON EVENTS
// =====================================

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

clearChatBtn.addEventListener("click", clearChat);
newChatBtn.addEventListener("click", newChat);
downloadChatBtn.addEventListener("click", downloadChat);

// =====================================
// LOAD SAVED CHAT
// =====================================

loadChatHistory();
