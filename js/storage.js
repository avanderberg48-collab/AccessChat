/**
 * AccessChat - Storage Module
 * Handles local storage management for offline functionality
 */

class StorageManager {
    /**
     * Save user data
     */
    static saveUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    /**
     * Get current user
     */
    static getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Remove current user (logout)
     */
    static removeCurrentUser() {
        localStorage.removeItem('currentUser');
    }

    /**
     * Save all users
     */
    static saveAllUsers(users) {
        localStorage.setItem('allUsers', JSON.stringify(users));
    }

    /**
     * Get all users
     */
    static getAllUsers() {
        const users = localStorage.getItem('allUsers');
        return users ? JSON.parse(users) : [];
    }

    /**
     * Save app state
     */
    static saveAppState(state) {
        localStorage.setItem('appState', JSON.stringify(state));
    }

    /**
     * Get app state
     */
    static getAppState() {
        const state = localStorage.getItem('appState');
        return state ? JSON.parse(state) : {
            contacts: [],
            conversations: [],
            messages: {}
        };
    }

    /**
     * Save accessibility preferences
     */
    static saveAccessibilityPreferences(preferences) {
        localStorage.setItem('accessibilityPreferences', JSON.stringify(preferences));
    }

    /**
     * Get accessibility preferences
     */
    static getAccessibilityPreferences() {
        const prefs = localStorage.getItem('accessibilityPreferences');
        return prefs ? JSON.parse(prefs) : null;
    }

    /**
     * Clear all data
     */
    static clearAllData() {
        localStorage.clear();
    }

    /**
     * Export user data as JSON
     */
    static exportUserData() {
        const data = {
            user: this.getCurrentUser(),
            contacts: this.getAppState().contacts,
            conversations: this.getAppState().conversations,
            messages: this.getAppState().messages,
            accessibility: this.getAccessibilityPreferences(),
            exportDate: new Date().toISOString()
        };

        return JSON.stringify(data, null, 2);
    }

    /**
     * Import user data from JSON
     */
    static importUserData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.user) {
                this.saveUser(data.user);
            }

            if (data.contacts || data.conversations || data.messages) {
                const state = {
                    contacts: data.contacts || [],
                    conversations: data.conversations || [],
                    messages: data.messages || {}
                };
                this.saveAppState(state);
            }

            if (data.accessibility) {
                this.saveAccessibilityPreferences(data.accessibility);
            }

            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    /**
     * Get storage usage
     */
    static getStorageUsage() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }

    /**
     * Check if storage is available
     */
    static isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
}

// Make StorageManager globally available
window.StorageManager = StorageManager;

