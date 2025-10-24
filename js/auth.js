/**
 * AccessChat - Authentication Module
 * Handles user login and registration
 */

class AuthenticationManager {
    constructor() {
        this.loginForm = document.getElementById('login-form-element');
        this.registerForm = document.getElementById('register-form-element');
        this.switchToRegisterBtn = document.getElementById('switch-to-register');
        this.switchToLoginBtn = document.getElementById('switch-to-login');
        
        this.loginFormDiv = document.getElementById('login-form');
        this.registerFormDiv = document.getElementById('register-form');

        this.attachEventListeners();
        this.loadUsers();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        
        this.switchToRegisterBtn.addEventListener('click', () => this.switchForm('register'));
        this.switchToLoginBtn.addEventListener('click', () => this.switchForm('login'));
    }

    /**
     * Switch between login and register forms
     */
    switchForm(formType) {
        if (formType === 'register') {
            this.loginFormDiv.classList.remove('active');
            this.registerFormDiv.classList.add('active');
            this.announceToScreenReader('Switched to registration form');
        } else {
            this.registerFormDiv.classList.remove('active');
            this.loginFormDiv.classList.add('active');
            this.announceToScreenReader('Switched to login form');
        }
    }

    /**
     * Handle login form submission
     */
    handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        // Validate email format
        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        // Check credentials
        const user = this.findUser(email);
        if (!user || user.password !== password) {
            this.showError('Invalid email or password');
            this.announceToScreenReader('Login failed: Invalid email or password');
            return;
        }

        // Login successful
        this.loginUser(user);
    }

    /**
     * Handle registration form submission
     */
    handleRegister(e) {
        e.preventDefault();

        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            this.showError('Please fill in all fields');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            this.showError('Password must be at least 6 characters long');
            return;
        }

        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }

        if (this.findUser(email)) {
            this.showError('Email already registered');
            this.announceToScreenReader('Registration failed: Email already registered');
            return;
        }

        // Create new user
        const newUser = {
            id: 'user_' + Date.now(),
            name: name,
            email: email,
            password: password, // In production, this should be hashed
            createdDate: new Date().toISOString()
        };

        this.registerUser(newUser);
    }

    /**
     * Find user by email
     */
    findUser(email) {
        const users = this.getAllUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    /**
     * Get all users from storage
     */
    getAllUsers() {
        const users = localStorage.getItem('allUsers');
        return users ? JSON.parse(users) : [];
    }

    /**
     * Save all users to storage
     */
    saveAllUsers(users) {
        localStorage.setItem('allUsers', JSON.stringify(users));
    }

    /**
     * Register new user
     */
    registerUser(user) {
        const users = this.getAllUsers();
        users.push(user);
        this.saveAllUsers(users);

        // Clear form
        this.registerForm.reset();

        // Show success message
        this.showSuccess('Account created successfully! Please login.');
        this.announceToScreenReader('Account created successfully. Please login with your credentials.');

        // Switch to login form
        setTimeout(() => {
            this.switchForm('login');
        }, 1500);
    }

    /**
     * Login user
     */
    loginUser(user) {
        // Save current user to localStorage
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email
        }));

        // Clear form
        this.loginForm.reset();

        // Show success message
        this.showSuccess('Login successful!');
        this.announceToScreenReader(`Welcome ${user.name}. Login successful.`);

        // Redirect to main app
        setTimeout(() => {
            if (window.app) {
                window.app.showMainApp();
            }
        }, 1000);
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

    /**
     * Load demo users
     */
    loadUsers() {
        const existingUsers = this.getAllUsers();
        if (existingUsers.length === 0) {
            const demoUsers = [
                {
                    id: 'user1',
                    name: 'Alice Johnson',
                    email: 'alice@example.com',
                    password: 'password123',
                    createdDate: new Date().toISOString()
                },
                {
                    id: 'user2',
                    name: 'Bob Smith',
                    email: 'bob@example.com',
                    password: 'password123',
                    createdDate: new Date().toISOString()
                },
                {
                    id: 'user3',
                    name: 'Carol White',
                    email: 'carol@example.com',
                    password: 'password123',
                    createdDate: new Date().toISOString()
                },
                {
                    id: 'user4',
                    name: 'David Brown',
                    email: 'david@example.com',
                    password: 'password123',
                    createdDate: new Date().toISOString()
                },
                {
                    id: 'user5',
                    name: 'Emma Davis',
                    email: 'emma@example.com',
                    password: 'password123',
                    createdDate: new Date().toISOString()
                }
            ];

            this.saveAllUsers(demoUsers);
        }
    }
}

// Initialize authentication when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.auth = new AuthenticationManager();
});

