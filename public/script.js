/**
 * Gemini AI Chat Assistant
 * Refactored for better modularity, readability, and aesthetics.
 */

const CHAT_STYLES = `
    /* Reset & Base */
    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        transition: background-color 0.3s ease, color 0.2s ease, border-color 0.2s;
    }

    body {
        font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        background: #f0f7ff;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        margin: 0;
        padding: 20px;
    }

    /* Chat Container */
    .chat-container {
        width: 100%;
        max-width: 800px;
        background: #ffffff;
        border-radius: 24px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        height: 85vh;
        max-height: 700px;
    }

    /* Header */
    .chat-header {
        background: linear-gradient(135deg, #1e88e5, #1565c0);
        padding: 20px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: white;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .chat-header h2 {
        font-size: 1.25rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .chat-header h2::before {
        content: "✨";
        font-size: 1.4rem;
    }

    /* Toggle Switch */
    .toggle-switch {
        position: relative;
        display: inline-block;
        width: 50px;
        height: 26px;
    }

    .toggle-switch input {
        opacity: 0;
        width: 0;
        height: 0;
    }

    .slider {
        position: absolute;
        cursor: pointer;
        top: 0; left: 0; right: 0; bottom: 0;
        background-color: rgba(255, 255, 255, 0.3);
        border-radius: 34px;
        transition: 0.3s;
    }

    .slider:before {
        position: absolute;
        content: "🌙";
        height: 20px;
        width: 20px;
        left: 3px;
        bottom: 3px;
        background-color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        transition: 0.4s cubic-bezier(0.4, 0.0, 0.2, 1);
    }

    input:checked + .slider {
        background-color: #0b5e7e;
    }

    input:checked + .slider:before {
        content: "☀️";
        transform: translateX(24px);
    }

    /* Chat Box & Custom Scrollbar */
    .chat-box {
        flex: 1;
        padding: 24px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
        background: #ffffff;
        scroll-behavior: smooth;
    }

    .chat-box::-webkit-scrollbar {
        width: 6px;
    }
    
    .chat-box::-webkit-scrollbar-track {
        background: transparent;
    }
    
    .chat-box::-webkit-scrollbar-thumb {
        background-color: #cbd5e1;
        border-radius: 10px;
    }

    /* Message Bubbles */
    .message {
        max-width: 82%;
        padding: 12px 18px;
        border-radius: 20px;
        line-height: 1.6;
        word-wrap: break-word;
        font-size: 0.95rem;
        animation: fadeIn 0.3s ease-out;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .user {
        align-self: flex-end;
        background: linear-gradient(135deg, #1e88e5, #1976d2);
        color: white;
        border-bottom-right-radius: 4px;
        box-shadow: 0 4px 12px rgba(30, 136, 229, 0.2);
    }

    .model {
        align-self: flex-start;
        background: #f1f5f9;
        color: #1e293b;
        border-bottom-left-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    .message strong {
        font-weight: 700;
        color: inherit;
    }

    .error {
        align-self: center;
        background: #fef2f2;
        color: #ef4444;
        border: 1px solid #fca5a5;
        font-size: 0.85rem;
        text-align: center;
        border-radius: 12px;
    }

    /* Loading Spinner */
    .loading-spinner {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #64748b;
        font-size: 0.9rem;
    }

    .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid rgba(30, 136, 229, 0.2);
        border-top: 2px solid #1e88e5;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    /* Input Form */
    .input-form {
        display: flex;
        gap: 12px;
        padding: 20px;
        background: #ffffff;
        border-top: 1px solid #f1f5f9;
    }

    .input-form input {
        flex: 1;
        padding: 14px 20px;
        border: 1px solid #e2e8f0;
        border-radius: 30px;
        font-size: 0.95rem;
        outline: none;
        background: #f8fafc;
        transition: all 0.2s;
    }

    .input-form input:focus {
        border-color: #1e88e5;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(30, 136, 229, 0.15);
    }

    .input-form button {
        background: #1e88e5;
        border: none;
        color: white;
        padding: 0 24px;
        border-radius: 30px;
        font-weight: 600;
        cursor: pointer;
        transition: 0.2s;
        font-size: 0.95rem;
    }

    .input-form button:hover:not(:disabled) {
        background: #1565c0;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(21, 101, 192, 0.3);
    }

    .input-form button:disabled {
        background: #94a3b8;
        cursor: not-allowed;
    }

    /* DARK MODE */
    body.dark-mode {
        background: #0f172a;
    }

    body.dark-mode .chat-container {
        background: #1e293b;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    body.dark-mode .chat-header {
        background: #0f172a;
        border-bottom-color: #334155;
    }

    body.dark-mode .chat-box,
    body.dark-mode .input-form {
        background: #1e293b;
        border-top-color: #334155;
    }

    body.dark-mode .model {
        background: #334155;
        color: #f8fafc;
    }

    body.dark-mode .user {
        background: linear-gradient(135deg, #0ea5e9, #0284c7);
    }

    body.dark-mode .input-form input {
        background: #0f172a;
        border-color: #475569;
        color: #f8fafc;
    }

    body.dark-mode .input-form input:focus {
        border-color: #38bdf8;
    }

    body.dark-mode .chat-box::-webkit-scrollbar-thumb {
        background-color: #475569;
    }
`;

class GeminiChatApp {
    constructor() {
        this.conversation = [];
        this.DOM = {};
        this.init();
    }

    init() {
        this.injectStyles();
        this.buildLayout();
        this.cacheDOM();
        this.bindEvents();
        this.initDarkMode();
        
        // Welcome message
        this.appendMessage("Halo! Saya Dokter Boongan. Ada yang bisa saya bantu hari ini?", 'model');
    }

    injectStyles() {
        const style = document.createElement('style');
        style.textContent = CHAT_STYLES;
        document.head.appendChild(style);
    }

    buildLayout() {
        const existingForm = document.getElementById('chat-form');
        const existingBox = document.getElementById('chat-box');
        
        if (document.querySelector('.chat-container')) return;

        const container = document.createElement('div');
        container.className = 'chat-container';
        
        container.innerHTML = `
            <div class="chat-header">
                <h2>Gemini Assistant</h2>
                <label class="toggle-switch">
                    <input type="checkbox" id="darkModeToggle">
                    <span class="slider"></span>
                </label>
            </div>
        `;

        const parent = existingForm.parentNode;
        parent.insertBefore(container, existingForm);

        // Styling the existing form elements logically
        if (existingForm && existingBox) {
            existingForm.classList.add('input-form');
            existingBox.classList.add('chat-box');
            
            container.appendChild(existingBox);
            container.appendChild(existingForm);
        }
    }

    cacheDOM() {
        this.DOM.form = document.getElementById('chat-form');
        this.DOM.input = document.getElementById('user-input');
        this.DOM.chatBox = document.getElementById('chat-box');
        this.DOM.btn = this.DOM.form.querySelector('button');
        this.DOM.darkToggle = document.getElementById('darkModeToggle');
    }

    bindEvents() {
        this.DOM.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.DOM.darkToggle?.addEventListener('change', (e) => this.toggleDarkMode(e.target.checked));
    }

    initDarkMode() {
        const isDark = localStorage.getItem('darkMode') === 'enabled';
        if (isDark) {
            document.body.classList.add('dark-mode');
            if (this.DOM.darkToggle) this.DOM.darkToggle.checked = true;
        }
    }

    toggleDarkMode(isEnabled) {
        document.body.classList.toggle('dark-mode', isEnabled);
        localStorage.setItem('darkMode', isEnabled ? 'enabled' : 'disabled');
    }

    /**
     * Parses simple markdown instead of just removing it.
     * Makes AI responses look much more aesthetic (bold, italic, linebreaks).
     */
    parseMarkdown(text) {
        if (!text) return '';
        // Escape HTML to prevent XSS
        let cleanText = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        
        // Parse **bold** and *italic* and \n to <br>
        cleanText = cleanText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        cleanText = cleanText.replace(/\*(.*?)\*/g, '<em>$1</em>');
        cleanText = cleanText.replace(/\n/g, '<br>');
        
        return cleanText;
    }

    appendMessage(text, role, isLoading = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        if (isLoading) {
            messageDiv.id = 'temp-message';
            messageDiv.classList.add('loading-spinner');
            messageDiv.innerHTML = `<div class="spinner"></div><span>Memproses...</span>`;
        } else {
            messageDiv.innerHTML = this.parseMarkdown(text);
        }

        this.DOM.chatBox.appendChild(messageDiv);
        this.scrollToBottom();
        return messageDiv;
    }

    removeLoadingIndicator() {
        const temp = document.getElementById('temp-message');
        if (temp) temp.remove();
    }

    scrollToBottom() {
        this.DOM.chatBox.scrollTop = this.DOM.chatBox.scrollHeight;
    }

    async handleSubmit(e) {
        e.preventDefault();
        const messageText = this.DOM.input.value.trim();
        if (!messageText) return;

        // Reset input state
        this.DOM.input.value = '';
        this.DOM.btn.disabled = true;

        // Add user message
        this.appendMessage(messageText, 'user');
        this.conversation.push({ role: 'user', text: messageText });

        // Show loading indicator
        this.appendMessage('', 'model', true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conversation: this.conversation })
            });

            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const data = await response.json();
            const aiReplyRaw = data.response || data.result;
            
            if (!aiReplyRaw) throw new Error('Format respons server tidak valid.');

            this.removeLoadingIndicator();
            this.appendMessage(aiReplyRaw, 'model');
            this.conversation.push({ role: 'model', text: aiReplyRaw });

        } catch (err) {
            console.error('Chat Error:', err);
            this.removeLoadingIndicator();
            this.appendMessage(`❌ Gagal terhubung ke server. (${err.message})`, 'error');
        } finally {
            this.DOM.btn.disabled = false;
            this.DOM.input.focus();
        }
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new GeminiChatApp();
});