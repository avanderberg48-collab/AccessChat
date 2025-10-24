/**
 * AccessChat - Contacts Module
 * Handles contact management (add, edit, delete, search)
 */

class ContactsManager {
    constructor() {
        this.addContactBtn = document.getElementById('add-contact-btn');
        this.addContactModal = document.getElementById('add-contact-modal');
        this.addContactForm = document.getElementById('add-contact-form');
        this.contactsSearch = document.getElementById('contacts-search');
        this.editContactModal = document.getElementById('edit-contact-modal');
        this.editContactForm = document.getElementById('edit-contact-form');

        this.attachEventListeners();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.addContactBtn.addEventListener('click', () => this.openAddContactModal());
        this.addContactForm.addEventListener('submit', (e) => this.handleAddContact(e));
        this.contactsSearch.addEventListener('input', (e) => this.searchContacts(e.target.value));

        // Close modals
        document.querySelectorAll('.modal .close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                modal.hidden = true;
            });
        });

        // Close modal on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.addContactModal.hidden = true;
                this.editContactModal.hidden = true;
            }
        });

        // Close modal on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.hidden = true;
                }
            });
        });
    }

    /**
     * Open add contact modal
     */
    openAddContactModal() {
        this.addContactForm.reset();
        this.addContactModal.hidden = false;
        document.getElementById('contact-email').focus();
        this.announceToScreenReader('Add contact dialog opened');
    }

    /**
     * Handle add contact form submission
     */
    handleAddContact(e) {
        e.preventDefault();

        const email = document.getElementById('contact-email').value.trim();
        const name = document.getElementById('contact-name').value.trim();

        if (!email) {
            this.showError('Please enter an email address');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        // Check if user exists
        const user = this.findUserByEmail(email);
        if (!user) {
            this.showError('User not found');
            this.announceToScreenReader('User not found');
            return;
        }

        // Check if already in contacts
        if (window.app.contacts.some(c => c.id === user.id)) {
            this.showError('This user is already in your contacts');
            return;
        }

        // Check if trying to add self
        if (user.id === window.app.currentUser.id) {
            this.showError('You cannot add yourself as a contact');
            return;
        }

        // Add contact
        const contact = {
            id: user.id,
            name: name || user.name,
            email: user.email,
            addedDate: new Date().toISOString()
        };

        window.app.contacts.push(contact);
        window.app.saveAppState();

        // Close modal
        this.addContactModal.hidden = true;
        this.addContactForm.reset();

        // Show success
        this.showSuccess(`${contact.name} added to contacts`);
        this.announceToScreenReader(`${contact.name} has been added to your contacts`);

        // Reload contacts list
        window.app.loadContacts();
    }

    /**
     * Search contacts
     */
    searchContacts(query) {
        const contactsList = document.getElementById('contacts-list');
        const items = contactsList.querySelectorAll('.contact-item');

        if (!query) {
            items.forEach(item => item.style.display = '');
            return;
        }

        const lowerQuery = query.toLowerCase();
        items.forEach(item => {
            const name = item.querySelector('.contact-name').textContent.toLowerCase();
            const email = item.querySelector('.contact-email').textContent.toLowerCase();

            if (name.includes(lowerQuery) || email.includes(lowerQuery)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });

        this.announceToScreenReader(`Showing contacts matching "${query}"`);
    }

    /**
     * Find user by email
     */
    findUserByEmail(email) {
        const users = window.app.users || [];
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Show error message
     */
    showError(message) {
        const toast = document.getElementById('notification-toast');
        toast.textContent = message;
        toast.className = 'notification-toast show error';
        this.announceToScreenReader(`Error: ${message}`);

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        const toast = document.getElementById('notification-toast');
        toast.textContent = message;
        toast.className = 'notification-toast show';

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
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

// Initialize contacts manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.contacts = new ContactsManager();
});

