/**
 * AccessChat - Chat Module
 * Handles messaging functionality
 */

class ChatManager {
    constructor() {
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-message-btn');
        this.backBtn = document.getElementById('back-to-inbox');
        this.messagesContainer = document.getElementById('messages-container');

        this.attachEventListeners();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        this.backBtn.addEventListener('click', () => this.backToInbox());
    }

    /**
     * Send message
     */
    sendMessage() {
        const text = this.messageInput.value.trim();

        if (!text) {
            this.announceToScreenReader('Message cannot be empty');
            return;
        }

        if (!window.app || !window.app.currentChatId || !window.app.currentUser) {
            this.announceToScreenReader('Error: Chat session not initialized');
            return;
        }

        const message = {
            id: 'msg_' + Date.now(),
            sender: window.app.currentUser.id,
            senderName: window.app.currentUser.name,
            recipient: window.app.currentChatId,
            text: text,
            timestamp: new Date().toISOString(),
            read: false
        };

        // Store message
        if (!window.app.messages[window.app.currentChatId]) {
            window.app.messages[window.app.currentChatId] = [];
        }

        window.app.messages[window.app.currentChatId].push(message);

        // Add to conversations if not exists
        const existingConv = window.app.conversations.find(
            c => c.id === window.app.currentChatId
        );

        if (!existingConv) {
            const recipient = window.app.users.find(u => u.id === window.app.currentChatId);
            window.app.conversations.push({
                id: window.app.currentChatId,
                name: recipient ? recipient.name : 'Unknown',
                lastMessage: text,
                lastMessageTime: message.timestamp,
                unreadCount: 0
            });
        } else {
            existingConv.lastMessage = text;
            existingConv.lastMessageTime = message.timestamp;
        }

        // Save state
        window.app.saveAppState();

        // Clear input
        this.messageInput.value = '';
        this.messageInput.focus();

        // Reload messages
        window.app.loadChatMessages(window.app.currentChatId);

        // Announce to screen reader
        this.announceToScreenReader(`Message sent: ${text}`);

        // Simulate reply after delay
        this.simulateReply(window.app.currentChatId);
    }

    /**
     * Simulate a reply from the other user
     */
    simulateReply(userId) {
        const replies = [
            'That sounds great!',
            'I agree with you.',
            'Thanks for letting me know.',
            'How are you doing?',
            'Let me think about that.',
            'Sounds good to me!',
            'I\'ll get back to you soon.',
            'What do you think?',
            'That\'s awesome!',
            'I\'m here to help.'
        ];

        setTimeout(() => {
            if (window.app.currentChatId !== userId) return; // User switched chat

            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            const recipient = window.app.users.find(u => u.id === userId);

            const message = {
                id: 'msg_' + Date.now(),
                sender: userId,
                senderName: recipient ? recipient.name : 'Unknown',
                recipient: window.app.currentUser.id,
                text: randomReply,
                timestamp: new Date().toISOString(),
                read: false
            };

            if (!window.app.messages[userId]) {
                window.app.messages[userId] = [];
            }

            window.app.messages[userId].push(message);
            window.app.saveAppState();

            // Reload messages
            window.app.loadChatMessages(userId);

            // Announce to screen reader
            this.announceToScreenReader(`New message from ${recipient ? recipient.name : 'Unknown'}: ${randomReply}`);

            // Play notification sound if enabled
            if (document.body.classList.contains('sound-enabled') !== false) {
                this.playNotificationSound();
            }
        }, 2000 + Math.random() * 3000);
    }

    /**
     * Play notification sound
     */
    playNotificationSound() {
        // Create a simple beep using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    /**
     * Back to inbox
     */
    backToInbox() {
        window.app.showView('inbox');
    }

    /**
     * Announce to screen readers
     */
    announceToScreenReader(message) {
        const srLiveRegion = document.getElementById('sr-live-region');
        if (srLiveRegion) {
            srLiveRegion.textContent = message;
        }
    }
}

// Initialize chat manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.chat = new ChatManager();
});

