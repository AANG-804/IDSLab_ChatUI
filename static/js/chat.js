class ChatApp {
    constructor() {
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-btn');
        this.messagesContainer = document.getElementById('messages');
        this.welcomeMessage = document.getElementById('welcome-message');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.connectionStatus = document.getElementById('connection-status');
        this.newChatBtn = document.getElementById('new-chat-btn');
        this.errorModal = new bootstrap.Modal(document.getElementById('error-modal'));
        this.errorMessage = document.getElementById('error-message');
        
        this.isTyping = false;
        this.messageCount = 0;
        
        this.init();
    }
    
    init() {
        // Event listeners
        document.getElementById('message-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });
        
        this.newChatBtn.addEventListener('click', () => {
            this.startNewChat();
        });
        
        // Auto-focus input
        this.messageInput.focus();
        
        // Check connection status
        this.checkStatus();
        
        // Enter key support
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isTyping) return;
        
        // Add user message
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.hideWelcomeMessage();
        
        // Show typing indicator
        this.showTyping();
        
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Add bot response
                this.addMessage(data.message, 'bot');
                this.updateConnectionStatus('connected');
            } else {
                throw new Error(data.error || 'Unknown error occurred');
            }
        } catch (error) {
            console.error('Chat error:', error);
            this.showError(error.message || '메시지 전송 중 오류가 발생했습니다.');
            this.updateConnectionStatus('error');
        } finally {
            this.hideTyping();
        }
    }
    
    addMessage(content, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'message-bubble';
        bubbleDiv.textContent = content;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = new Date().toLocaleTimeString('ko-KR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        messageDiv.appendChild(bubbleDiv);
        messageDiv.appendChild(timeDiv);
        this.messagesContainer.appendChild(messageDiv);
        
        this.scrollToBottom();
        this.messageCount++;
    }
    
    showTyping() {
        this.isTyping = true;
        this.typingIndicator.classList.remove('d-none');
        this.sendBtn.disabled = true;
        this.sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span class="d-none d-sm-inline ms-1">전송중</span>';
        this.scrollToBottom();
    }
    
    hideTyping() {
        this.isTyping = false;
        this.typingIndicator.classList.add('d-none');
        this.sendBtn.disabled = false;
        this.sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i><span class="d-none d-sm-inline ms-1">전송</span>';
        this.messageInput.focus();
    }
    
    hideWelcomeMessage() {
        if (this.welcomeMessage && this.messageCount === 0) {
            this.welcomeMessage.style.display = 'none';
        }
    }
    
    scrollToBottom() {
        const container = document.getElementById('messages-container');
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 100);
    }
    
    async startNewChat() {
        if (this.isTyping) return;
        
        this.newChatBtn.disabled = true;
        this.newChatBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>새 대화';
        
        try {
            const response = await fetch('/api/new-chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            if (response.ok) {
                // Clear messages
                this.messagesContainer.innerHTML = '';
                this.welcomeMessage.style.display = 'block';
                this.messageCount = 0;
                this.messageInput.focus();
                this.updateConnectionStatus('connected');
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Failed to start new chat');
            }
        } catch (error) {
            console.error('New chat error:', error);
            this.showError('새 대화를 시작하는 중 오류가 발생했습니다.');
        } finally {
            this.newChatBtn.disabled = false;
            this.newChatBtn.innerHTML = '<i class="fas fa-plus me-1"></i>새 대화';
        }
    }
    
    async checkStatus() {
        try {
            const response = await fetch('/api/status');
            if (response.ok) {
                this.updateConnectionStatus('connected');
            } else {
                this.updateConnectionStatus('error');
            }
        } catch (error) {
            console.error('Status check failed:', error);
            this.updateConnectionStatus('error');
        }
    }
    
    updateConnectionStatus(status) {
        const statusElement = this.connectionStatus;
        
        if (status === 'connected') {
            statusElement.className = 'badge bg-success';
            statusElement.innerHTML = '<i class="fas fa-circle me-1"></i>연결됨';
        } else {
            statusElement.className = 'badge bg-danger';
            statusElement.innerHTML = '<i class="fas fa-circle me-1"></i>연결 오류';
        }
    }
    
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorModal.show();
    }
}

// Initialize the chat app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});
