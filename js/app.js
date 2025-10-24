/**
 * AccessChat - Main Application Controller
 * Manages app state, navigation, and core functionality
 */

class AccessChatApp {
    constructor() {
        this.currentUser = null;
        this.users = [];
        this.contacts = [];
        this.conversations = [];
        this.messages = {};
        this.currentChatId = null;
        this.onlineUsers = new Set();
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadAppState();
        this.checkAuthStatus();
    }

    /**
     * Initialize DOM element references
     */
    initializeElements() {
        // Screens
        this.authScreen = document.getElementById('auth-screen');
        this.mainScreen = document.getElementById('main-screen');

        // Navigation
        this.navInbox = document.getElementById('nav-inbox');
        this.navContacts = document.getElementById('nav-contacts');
        this.navUsers = document.getElementById('nav-users');

        // Views
        this.inboxView = document.getElementById('inbox-view');
        this.contactsView = document.getElementById('contacts-view');
        this.usersView = document.getElementById('users-view');
        this.chatView = document.getElementById('chat-view');

        // User Menu
        this.userMenuBtn = document.getElementById('user-menu-btn');
        this.userMenu = document.getElementById('user-menu');
        this.userInitial = document.getElementById('user-initial');
        this.logoutBtn = document.getElementById('logout-btn');
        this.profileBtn = document.getElementById('profile-btn');
        this.settingsBtn = document.getElementById('settings-btn');

        // Online Status
        this.onlineStatus = document.getElementById('online-status');

        // Notification
        this.notificationToast = document.getElementById('notification-toast');

        // Live Region for Screen Readers
        this.srLiveRegion = document.getElementById('sr-live-region');
    }

    /**
     * Attach event listeners to elements
     */
    attachEventListeners() {
        // Navigation
        this.navInbox.addEventListener('click', () => this.showView('inbox'));
        this.navContacts.addEventListener('click', () => this.showView('contacts'));
        this.navUsers.addEventListener('click', () => this.showView('users'));

        // User Menu
        this.userMenuBtn.addEventListener('click', () => this.toggleUserMenu());
        this.logoutBtn.addEventListener('click', () => this.logout());
        this.profileBtn.addEventListener('click', () => this.showProfile());
        this.settingsBtn.addEventListener('click', () => this.showSettings());

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.userMenuBtn.contains(e.target) && !this.userMenu.contains(e.target)) {
                this.userMenu.hidden = true;
                this.userMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Simulate online status
        window.addEventListener('online', () => this.setOnlineStatus(true));
        window.addEventListener('offline', () => this.setOnlineStatus(false));

        // Simulate users coming online/offline
        this.simulateUserActivity();
    }

    /**
     * Check authentication status
     */
    checkAuthStatus() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            this.currentUser = JSON.parse(user);
            this.showMainApp();
        } else {
            this.showAuthScreen();
        }
    }

    /**
     * Show authentication screen
     */
    showAuthScreen() {
        this.authScreen.classList.add('active');
        this.mainScreen.classList.remove('active');
    }

    /**
     * Show main application
     */
    showMainApp() {
        this.authScreen.classList.remove('active');
        this.mainScreen.classList.add('active');
        this.updateUserDisplay();
        this.loadAppData();
        this.announceToScreenReader(`Welcome back, ${this.currentUser.name}. Application loaded.`);
    }

    /**
     * Update user display in sidebar
     */
    updateUserDisplay() {
        if (this.currentUser) {
            const initial = this.currentUser.name.charAt(0).toUpperCase();
            this.userInitial.textContent = initial;
            this.userInitial.setAttribute('aria-label', `${this.currentUser.name}'s profile`);
        }
    }

    /**
     * Toggle user menu visibility
     */
    toggleUserMenu() {
        const isHidden = this.userMenu.hidden;
        this.userMenu.hidden = !isHidden;
        this.userMenuBtn.setAttribute('aria-expanded', !isHidden);
        
        if (!isHidden) {
            this.announceToScreenReader('User menu opened');
        }
    }

    /**
     * Show specific view
     */
    showView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            item.removeAttribute('aria-current');
        });

        // Show selected view
        let viewElement, navElement, ariaLabel;

        switch (viewName) {
            case 'inbox':
                viewElement = this.inboxView;
                navElement = this.navInbox;
                ariaLabel = 'Messages view';
                this.loadConversations();
                break;
            case 'contacts':
                viewElement = this.contactsView;
                navElement = this.navContacts;
                ariaLabel = 'Contacts view';
                this.loadContacts();
                break;
            case 'users':
                viewElement = this.usersView;
                navElement = this.navUsers;
                ariaLabel = 'Find users view';
                this.loadUsers();
                break;
            default:
                return;
        }

        viewElement.classList.add('active');
        navElement.classList.add('active');
        navElement.setAttribute('aria-current', 'page');
        this.announceToScreenReader(ariaLabel);
    }

    /**
     * Load conversations for inbox
     */
    loadConversations() {
        const conversationsList = document.getElementById('conversations-list');
        conversationsList.innerHTML = '';

        if (this.conversations.length === 0) {
            conversationsList.innerHTML = '<p class="empty-state">No conversations yet. Start chatting!</p>';
            return;
        }

        this.conversations.forEach(conv => {
            const convElement = document.createElement('div');
            convElement.className = 'conversation-item';
            convElement.setAttribute('role', 'button');
            convElement.setAttribute('tabindex', '0');
            convElement.setAttribute('aria-label', `Conversation with ${conv.name}`);

            const avatar = document.createElement('div');
            avatar.className = 'conversation-avatar';
            avatar.textContent = conv.name.charAt(0).toUpperCase();
            avatar.setAttribute('aria-hidden', 'true');

            const info = document.createElement('div');
            info.className = 'conversation-info';

            const name = document.createElement('div');
            name.className = 'conversation-name';
            name.textContent = conv.name;

            const preview = document.createElement('div');
            preview.className = 'conversation-preview';
            preview.textContent = conv.lastMessage || 'No messages yet';

            const time = document.createElement('div');
            time.className = 'conversation-time';
            time.textContent = this.formatTime(conv.lastMessageTime);

            info.appendChild(name);
            info.appendChild(preview);

            convElement.appendChild(avatar);
            convElement.appendChild(info);
            convElement.appendChild(time);

            convElement.addEventListener('click', () => this.openChat(conv.id, conv.name));
            convElement.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    this.openChat(conv.id, conv.name);
                }
            });

            conversationsList.appendChild(convElement);
        });
    }

    /**
     * Load contacts
     */
    loadContacts() {
        const contactsList = document.getElementById('contacts-list');
        contactsList.innerHTML = '';

        if (this.contacts.length === 0) {
            contactsList.innerHTML = '<p class="empty-state">No contacts yet. Add one to get started!</p>';
            return;
        }

        this.contacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = 'contact-item';

            const info = document.createElement('div');
            info.className = 'contact-info';
            info.setAttribute('role', 'button');
            info.setAttribute('tabindex', '0');
            info.setAttribute('aria-label', `Contact: ${contact.name}`);

            const avatar = document.createElement('div');
            avatar.className = 'contact-avatar';
            avatar.textContent = contact.name.charAt(0).toUpperCase();
            avatar.setAttribute('aria-hidden', 'true');

            const details = document.createElement('div');
            details.className = 'contact-details';

            const name = document.createElement('div');
            name.className = 'contact-name';
            name.textContent = contact.name;

            const email = document.createElement('div');
            email.className = 'contact-email';
            email.textContent = contact.email;

            const status = document.createElement('div');
            status.className = 'contact-status';
            const statusIndicator = document.createElement('span');
            statusIndicator.className = `status-indicator ${this.onlineUsers.has(contact.id) ? 'online' : 'offline'}`;
            statusIndicator.setAttribute('aria-hidden', 'true');
            const statusText = document.createElement('span');
            statusText.textContent = this.onlineUsers.has(contact.id) ? 'Online' : 'Offline';
            status.appendChild(statusIndicator);
            status.appendChild(statusText);

            details.appendChild(name);
            details.appendChild(email);
            details.appendChild(status);

            info.appendChild(avatar);
            info.appendChild(details);

            const actions = document.createElement('div');
            actions.className = 'contact-actions';

            const messageBtn = document.createElement('button');
            messageBtn.className = 'btn btn-small';
            messageBtn.textContent = 'Message';
            messageBtn.setAttribute('aria-label', `Send message to ${contact.name}`);
            messageBtn.addEventListener('click', () => this.openChat(contact.id, contact.name));

            const editBtn = document.createElement('button');
            editBtn.className = 'btn btn-small';
            editBtn.textContent = 'Edit';
            editBtn.setAttribute('aria-label', `Edit contact ${contact.name}`);
            editBtn.addEventListener('click', () => this.editContact(contact.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-small btn-danger';
            deleteBtn.textContent = 'Delete';
            deleteBtn.setAttribute('aria-label', `Delete contact ${contact.name}`);
            deleteBtn.addEventListener('click', () => this.deleteContact(contact.id));

            actions.appendChild(messageBtn);
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            contactElement.appendChild(info);
            contactElement.appendChild(actions);

            info.addEventListener('click', () => this.openChat(contact.id, contact.name));
            info.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    this.openChat(contact.id, contact.name);
                }
            });

            contactsList.appendChild(contactElement);
        });
    }

    /**
     * Load users for discovery
     */
    loadUsers() {
        const usersList = document.getElementById('users-list');
        const onlineUsersList = document.getElementById('online-users-list');

        usersList.innerHTML = '';
        onlineUsersList.innerHTML = '';

        const allUsers = this.users.filter(u => u.id !== this.currentUser.id);

        if (allUsers.length === 0) {
            usersList.innerHTML = '<p class="empty-state">No users found.</p>';
            return;
        }

        // Display online users
        const onlineUsersArray = allUsers.filter(u => this.onlineUsers.has(u.id));
        if (onlineUsersArray.length > 0) {
            onlineUsersArray.forEach(user => {
                const userCard = this.createUserCard(user);
                onlineUsersList.appendChild(userCard);
            });
        } else {
            onlineUsersList.innerHTML = '<p class="empty-state">No users online.</p>';
        }

        // Display all users
        allUsers.forEach(user => {
            const userCard = this.createUserCard(user);
            usersList.appendChild(userCard);
        });
    }

    /**
     * Create user card element
     */
    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card';
        card.setAttribute('role', 'article');

        const avatar = document.createElement('div');
        avatar.className = 'user-card-avatar';
        avatar.textContent = user.name.charAt(0).toUpperCase();
        avatar.setAttribute('aria-hidden', 'true');

        const name = document.createElement('div');
        name.className = 'user-card-name';
        name.textContent = user.name;

        const email = document.createElement('div');
        email.className = 'user-card-email';
        email.textContent = user.email;

        const status = document.createElement('div');
        status.className = 'user-card-status';
        const statusIndicator = document.createElement('span');
        statusIndicator.className = `status-indicator ${this.onlineUsers.has(user.id) ? 'online' : 'offline'}`;
        statusIndicator.setAttribute('aria-hidden', 'true');
        const statusText = document.createElement('span');
        statusText.textContent = this.onlineUsers.has(user.id) ? 'Online' : 'Offline';
        status.appendChild(statusIndicator);
        status.appendChild(statusText);

        const actions = document.createElement('div');
        actions.className = 'user-card-actions';

        const addBtn = document.createElement('button');
        addBtn.className = 'btn';
        addBtn.textContent = this.isContact(user.id) ? 'Remove' : 'Add';
        addBtn.setAttribute('aria-label', `${this.isContact(user.id) ? 'Remove' : 'Add'} ${user.name} as contact`);
        addBtn.addEventListener('click', () => {
            if (this.isContact(user.id)) {
                this.deleteContact(user.id);
            } else {
                this.addContactFromUser(user);
            }
        });

        const messageBtn = document.createElement('button');
        messageBtn.className = 'btn';
        messageBtn.textContent = 'Message';
        messageBtn.setAttribute('aria-label', `Send message to ${user.name}`);
        messageBtn.addEventListener('click', () => this.openChat(user.id, user.name));

        actions.appendChild(addBtn);
        actions.appendChild(messageBtn);

        card.appendChild(avatar);
        card.appendChild(name);
        card.appendChild(email);
        card.appendChild(status);
        card.appendChild(actions);

        return card;
    }

    /**
     * Check if user is in contacts
     */
    isContact(userId) {
        return this.contacts.some(c => c.id === userId);
    }

    /**
     * Add contact from user discovery
     */
    addContactFromUser(user) {
        const contact = {
            id: user.id,
            name: user.name,
            email: user.email,
            addedDate: new Date().toISOString()
        };

        this.contacts.push(contact);
        this.saveAppState();
        this.showNotification(`${user.name} added to contacts`, 'success');
        this.announceToScreenReader(`${user.name} has been added to your contacts`);
        this.loadUsers();
    }

    /**
     * Open chat with user
     */
    openChat(userId, userName) {
        this.currentChatId = userId;

        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Hide nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            item.removeAttribute('aria-current');
        });

        // Show chat view
        this.chatView.classList.add('active');

        // Update chat header
        document.getElementById('chat-title').textContent = userName;
        document.getElementById('chat-status').textContent = 
            this.onlineUsers.has(userId) ? 'Online' : 'Offline';

        // Load messages
        this.loadChatMessages(userId);

        this.announceToScreenReader(`Chat with ${userName} opened`);
    }

    /**
     * Load chat messages
     */
    loadChatMessages(userId) {
        const messagesContainer = document.getElementById('messages-container');
        messagesContainer.innerHTML = '';

        const messages = this.messages[userId] || [];

        if (messages.length === 0) {
            messagesContainer.innerHTML = '<p class="empty-state">No messages yet. Start the conversation!</p>';
            return;
        }

        messages.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.className = `message ${msg.sender === this.currentUser.id ? 'own' : ''}`;
            messageElement.setAttribute('role', 'article');

            const avatar = document.createElement('div');
            avatar.className = 'message-avatar';
            avatar.textContent = msg.senderName.charAt(0).toUpperCase();
            avatar.setAttribute('aria-hidden', 'true');

            const content = document.createElement('div');
            content.className = 'message-content';

            const text = document.createElement('p');
            text.className = 'message-text';
            text.textContent = msg.text;

            const time = document.createElement('div');
            time.className = 'message-time';
            time.textContent = this.formatTime(msg.timestamp);

            content.appendChild(text);
            content.appendChild(time);

            messageElement.appendChild(avatar);
            messageElement.appendChild(content);

            messagesContainer.appendChild(messageElement);
        });

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    /**
     * Format timestamp
     */
    formatTime(timestamp) {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    }

    /**
     * Edit contact
     */
    editContact(contactId) {
        const contact = this.contacts.find(c => c.id === contactId);
        if (!contact) return;

        const modal = document.getElementById('edit-contact-modal');
        const nameInput = document.getElementById('edit-contact-name');
        const form = document.getElementById('edit-contact-form');

        nameInput.value = contact.name;

        modal.hidden = false;
        nameInput.focus();

        const handleSubmit = (e) => {
            e.preventDefault();
            contact.name = nameInput.value;
            this.saveAppState();
            modal.hidden = true;
            form.removeEventListener('submit', handleSubmit);
            this.showNotification('Contact updated', 'success');
            this.announceToScreenReader(`Contact ${contact.name} has been updated`);
            this.loadContacts();
        };

        form.addEventListener('submit', handleSubmit);
    }

    /**
     * Delete contact
     */
    deleteContact(contactId) {
        if (!confirm('Are you sure you want to delete this contact?')) return;

        this.contacts = this.contacts.filter(c => c.id !== contactId);
        this.saveAppState();
        this.showNotification('Contact deleted', 'success');
        this.announceToScreenReader('Contact has been deleted');
        this.loadContacts();
    }

    /**
     * Logout
     */
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            this.currentUser = null;
            this.userMenu.hidden = true;
            this.showAuthScreen();
            this.announceToScreenReader('You have been logged out');
        }
    }

    /**
     * Show profile (placeholder)
     */
    showProfile() {
        alert(`Profile: ${this.currentUser.name}\nEmail: ${this.currentUser.email}`);
    }

    /**
     * Show settings (placeholder)
     */
    showSettings() {
        alert('Settings page coming soon');
    }

    /**
     * Set online status
     */
    setOnlineStatus(isOnline) {
        const indicator = this.onlineStatus.querySelector('.status-indicator');
        const text = this.onlineStatus.querySelector('span:last-child');

        if (isOnline) {
            indicator.className = 'status-indicator online';
            text.textContent = 'Online';
            this.announceToScreenReader('You are now online');
        } else {
            indicator.className = 'status-indicator offline';
            text.textContent = 'Offline';
            this.announceToScreenReader('You are now offline');
        }
    }

    /**
     * Show notification toast
     */
    showNotification(message, type = 'info') {
        this.notificationToast.textContent = message;
        this.notificationToast.className = `notification-toast show ${type}`;

        setTimeout(() => {
            this.notificationToast.classList.remove('show');
        }, 3000);
    }

    /**
     * Announce message to screen readers
     */
    announceToScreenReader(message) {
        this.srLiveRegion.textContent = message;
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        if (e.altKey) {
            switch (e.key.toLowerCase()) {
                case 'a':
                    e.preventDefault();
                    document.getElementById('accessibility-btn').click();
                    break;
                case 'h':
                    e.preventDefault();
                    document.getElementById('keyboard-help').hidden = 
                        !document.getElementById('keyboard-help').hidden;
                    break;
                case 'm':
                    e.preventDefault();
                    this.showView('inbox');
                    break;
                case 'c':
                    e.preventDefault();
                    this.showView('contacts');
                    break;
                case 'u':
                    e.preventDefault();
                    this.showView('users');
                    break;
            }
        }
    }

    /**
     * Load app state from storage
     */
    loadAppState() {
        const state = localStorage.getItem('appState');
        if (state) {
            const data = JSON.parse(state);
            this.contacts = data.contacts || [];
            this.conversations = data.conversations || [];
            this.messages = data.messages || {};
        }

        // Load all users
        const allUsers = localStorage.getItem('allUsers');
        if (allUsers) {
            this.users = JSON.parse(allUsers);
        }
    }

    /**
     * Save app state to storage
     */
    saveAppState() {
        const state = {
            contacts: this.contacts,
            conversations: this.conversations,
            messages: this.messages
        };
        localStorage.setItem('appState', JSON.stringify(state));
    }

    /**
     * Load app data
     */
    loadAppData() {
        this.loadAppState();
        this.showView('inbox');
    }

    /**
     * Simulate user activity (online/offline)
     */
    simulateUserActivity() {
        // Add some demo users
        const demoUsers = [
            { id: 'user1', name: 'Alice Johnson', email: 'alice@example.com' },
            { id: 'user2', name: 'Bob Smith', email: 'bob@example.com' },
            { id: 'user3', name: 'Carol White', email: 'carol@example.com' },
            { id: 'user4', name: 'David Brown', email: 'david@example.com' },
            { id: 'user5', name: 'Emma Davis', email: 'emma@example.com' }
        ];

        this.users = demoUsers;
        localStorage.setItem('allUsers', JSON.stringify(demoUsers));

        // Simulate online status changes
        setInterval(() => {
            const randomUser = demoUsers[Math.floor(Math.random() * demoUsers.length)];
            if (this.onlineUsers.has(randomUser.id)) {
                this.onlineUsers.delete(randomUser.id);
            } else {
                this.onlineUsers.add(randomUser.id);
            }

            // Update UI if viewing users or contacts
            if (this.usersView.classList.contains('active')) {
                this.loadUsers();
            }
            if (this.contactsView.classList.contains('active')) {
                this.loadContacts();
            }
        }, 15000); // Change every 15 seconds

        // Initialize some users as online
        this.onlineUsers.add('user1');
        this.onlineUsers.add('user3');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AccessChatApp();
});

