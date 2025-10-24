/**
 * AccessChat - Users Discovery Module
 * Handles user search and discovery
 */

class UsersManager {
    constructor() {
        this.usersSearch = document.getElementById('users-search');
        this.usersList = document.getElementById('users-list');

        this.attachEventListeners();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.usersSearch.addEventListener('input', (e) => this.searchUsers(e.target.value));
    }

    /**
     * Search users
     */
    searchUsers(query) {
        const usersList = document.getElementById('users-list');
        usersList.innerHTML = '';

        if (!query.trim()) {
            usersList.innerHTML = '<p class="empty-state">Search for users to add them to your contacts.</p>';
            return;
        }

        const lowerQuery = query.toLowerCase();
        const results = window.app.users.filter(user => {
            if (user.id === window.app.currentUser.id) return false; // Don't show self
            return user.name.toLowerCase().includes(lowerQuery) ||
                   user.email.toLowerCase().includes(lowerQuery);
        });

        if (results.length === 0) {
            usersList.innerHTML = '<p class="empty-state">No users found matching your search.</p>';
            this.announceToScreenReader(`No users found matching "${query}"`);
            return;
        }

        results.forEach(user => {
            const userCard = window.app.createUserCard(user);
            usersList.appendChild(userCard);
        });

        this.announceToScreenReader(`Found ${results.length} user${results.length !== 1 ? 's' : ''} matching "${query}"`);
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

// Initialize users manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.users = new UsersManager();
});

