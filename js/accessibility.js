/**
 * AccessChat - Accessibility Module
 * Handles accessibility features for blind and visually impaired users
 */

class AccessibilityManager {
    constructor() {
        this.accessibilityBtn = document.getElementById('accessibility-btn');
        this.accessibilityPanel = document.getElementById('accessibility-panel');
        this.closeAccessibilityBtn = document.getElementById('close-accessibility');
        
        this.fontSizeSlider = document.getElementById('font-size-slider');
        this.fontSizeDisplay = document.getElementById('font-size-display');
        this.contrastToggle = document.getElementById('contrast-toggle');
        this.textToSpeechToggle = document.getElementById('text-to-speech-toggle');
        this.soundToggle = document.getElementById('sound-toggle');
        this.keyboardHelpToggle = document.getElementById('keyboard-help-toggle');

        this.keyboardHelp = document.getElementById('keyboard-help');
        this.keyboardHelpCloseBtn = this.keyboardHelp.querySelector('.close-btn');

        this.currentFontSize = 16;
        this.textToSpeechEnabled = false;
        this.soundEnabled = true;

        this.initializeAccessibilitySettings();
        this.attachEventListeners();
        this.loadAccessibilityPreferences();
    }

    /**
     * Initialize accessibility settings
     */
    initializeAccessibilitySettings() {
        // Ensure all interactive elements are keyboard accessible
        this.makeElementsKeyboardAccessible();
    }

    /**
     * Make all interactive elements keyboard accessible
     */
    makeElementsKeyboardAccessible() {
        document.querySelectorAll('[role="button"]:not(button)').forEach(el => {
            if (!el.hasAttribute('tabindex')) {
                el.setAttribute('tabindex', '0');
            }
        });
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Accessibility button
        this.accessibilityBtn.addEventListener('click', () => this.toggleAccessibilityPanel());
        this.closeAccessibilityBtn.addEventListener('click', () => this.closeAccessibilityPanel());

        // Font size slider
        this.fontSizeSlider.addEventListener('input', (e) => this.changeFontSize(e.target.value));

        // Contrast toggle
        this.contrastToggle.addEventListener('change', (e) => this.toggleHighContrast(e.target.checked));

        // Text-to-speech toggle
        this.textToSpeechToggle.addEventListener('change', (e) => this.toggleTextToSpeech(e.target.checked));

        // Sound toggle
        this.soundToggle.addEventListener('change', (e) => this.toggleSound(e.target.checked));

        // Keyboard help toggle
        this.keyboardHelpToggle.addEventListener('change', (e) => this.toggleKeyboardHelp(e.target.checked));

        // Keyboard help close button
        this.keyboardHelpCloseBtn.addEventListener('click', () => {
            this.keyboardHelp.hidden = true;
            this.keyboardHelpToggle.checked = false;
        });

        // Close accessibility panel on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.accessibilityPanel.hidden) {
                this.closeAccessibilityPanel();
            }
        });

        // Close accessibility panel on background click
        this.accessibilityPanel.addEventListener('click', (e) => {
            if (e.target === this.accessibilityPanel) {
                this.closeAccessibilityPanel();
            }
        });
    }

    /**
     * Toggle accessibility panel
     */
    toggleAccessibilityPanel() {
        const isHidden = this.accessibilityPanel.hidden;
        this.accessibilityPanel.hidden = !isHidden;
        
        if (!isHidden) {
            this.announceToScreenReader('Accessibility settings panel closed');
        } else {
            this.announceToScreenReader('Accessibility settings panel opened');
            // Focus first element in panel
            setTimeout(() => {
                this.fontSizeSlider.focus();
            }, 100);
        }
    }

    /**
     * Close accessibility panel
     */
    closeAccessibilityPanel() {
        this.accessibilityPanel.hidden = true;
        this.accessibilityBtn.focus();
        this.announceToScreenReader('Accessibility settings panel closed');
    }

    /**
     * Change font size
     */
    changeFontSize(size) {
        this.currentFontSize = parseInt(size);
        document.documentElement.style.fontSize = `${this.currentFontSize}px`;
        this.fontSizeDisplay.textContent = `${this.currentFontSize}px`;

        // Update body classes
        document.body.classList.remove('large-text', 'extra-large-text');
        if (this.currentFontSize >= 22) {
            document.body.classList.add('extra-large-text');
        } else if (this.currentFontSize >= 18) {
            document.body.classList.add('large-text');
        }

        this.saveAccessibilityPreferences();
        this.announceToScreenReader(`Font size changed to ${this.currentFontSize} pixels`);
    }

    /**
     * Toggle high contrast mode
     */
    toggleHighContrast(enabled) {
        if (enabled) {
            document.body.classList.add('high-contrast');
            this.announceToScreenReader('High contrast mode enabled');
        } else {
            document.body.classList.remove('high-contrast');
            this.announceToScreenReader('High contrast mode disabled');
        }
        this.saveAccessibilityPreferences();
    }

    /**
     * Toggle text-to-speech
     */
    toggleTextToSpeech(enabled) {
        this.textToSpeechEnabled = enabled;
        if (enabled) {
            this.announceToScreenReader('Text-to-speech enabled. Messages will be read aloud.');
            this.speak('Text to speech enabled');
        } else {
            this.announceToScreenReader('Text-to-speech disabled');
        }
        this.saveAccessibilityPreferences();
    }

    /**
     * Toggle sound notifications
     */
    toggleSound(enabled) {
        this.soundEnabled = enabled;
        if (enabled) {
            this.announceToScreenReader('Notification sounds enabled');
        } else {
            this.announceToScreenReader('Notification sounds disabled');
        }
        this.saveAccessibilityPreferences();
    }

    /**
     * Toggle keyboard help
     */
    toggleKeyboardHelp(enabled) {
        if (enabled) {
            this.keyboardHelp.hidden = false;
            this.announceToScreenReader('Keyboard shortcuts help opened');
        } else {
            this.keyboardHelp.hidden = true;
            this.announceToScreenReader('Keyboard shortcuts help closed');
        }
    }

    /**
     * Text-to-speech function
     */
    speak(text) {
        if (!this.textToSpeechEnabled || !('speechSynthesis' in window)) {
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        window.speechSynthesis.speak(utterance);
    }

    /**
     * Announce to screen readers
     */
    announceToScreenReader(message) {
        const srLiveRegion = document.getElementById('sr-live-region');
        if (srLiveRegion) {
            srLiveRegion.textContent = message;
        }

        // Also speak if text-to-speech is enabled
        if (this.textToSpeechEnabled) {
            this.speak(message);
        }
    }

    /**
     * Save accessibility preferences to localStorage
     */
    saveAccessibilityPreferences() {
        const preferences = {
            fontSize: this.currentFontSize,
            highContrast: document.body.classList.contains('high-contrast'),
            textToSpeech: this.textToSpeechEnabled,
            sound: this.soundEnabled
        };
        localStorage.setItem('accessibilityPreferences', JSON.stringify(preferences));
    }

    /**
     * Load accessibility preferences from localStorage
     */
    loadAccessibilityPreferences() {
        const saved = localStorage.getItem('accessibilityPreferences');
        if (!saved) return;

        const preferences = JSON.parse(saved);

        if (preferences.fontSize && preferences.fontSize !== 16) {
            this.fontSizeSlider.value = preferences.fontSize;
            this.changeFontSize(preferences.fontSize);
        }

        if (preferences.highContrast) {
            this.contrastToggle.checked = true;
            this.toggleHighContrast(true);
        }

        if (preferences.textToSpeech) {
            this.textToSpeechToggle.checked = true;
            this.textToSpeechEnabled = true;
        }

        if (preferences.sound === false) {
            this.soundToggle.checked = false;
            this.soundEnabled = false;
        }
    }

    /**
     * Enhance focus visibility
     */
    enhanceFocusVisibility() {
        document.body.classList.add('enhanced-focus');
        this.announceToScreenReader('Enhanced focus visibility enabled');
        this.saveAccessibilityPreferences();
    }

    /**
     * Enhance link underlines
     */
    enhanceLinkUnderlines() {
        document.body.classList.add('enhanced-links');
        this.announceToScreenReader('Enhanced link underlines enabled');
        this.saveAccessibilityPreferences();
    }

    /**
     * Increase spacing
     */
    increaseSpacing() {
        document.body.classList.add('enhanced-spacing');
        this.announceToScreenReader('Spacing increased');
        this.saveAccessibilityPreferences();
    }

    /**
     * Apply color blind friendly palette
     */
    applyColorBlindPalette(type) {
        document.body.classList.remove('color-blind-protanopia', 'color-blind-deuteranopia', 'color-blind-tritanopia');
        
        if (type) {
            document.body.classList.add(`color-blind-${type}`);
            this.announceToScreenReader(`${type} color blind friendly palette applied`);
        }
        
        this.saveAccessibilityPreferences();
    }

    /**
     * Apply monochrome mode
     */
    applyMonochromeMode(enabled) {
        if (enabled) {
            document.body.classList.add('monochrome');
            this.announceToScreenReader('Monochrome mode enabled');
        } else {
            document.body.classList.remove('monochrome');
            this.announceToScreenReader('Monochrome mode disabled');
        }
        this.saveAccessibilityPreferences();
    }

    /**
     * Enable dyslexia-friendly font
     */
    enableDyslexiaFriendlyFont(enabled) {
        if (enabled) {
            document.body.classList.add('dyslexia-friendly');
            this.announceToScreenReader('Dyslexia friendly font enabled');
        } else {
            document.body.classList.remove('dyslexia-friendly');
            this.announceToScreenReader('Dyslexia friendly font disabled');
        }
        this.saveAccessibilityPreferences();
    }
}

// Initialize accessibility manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.accessibility = new AccessibilityManager();

    // Speak welcome message
    setTimeout(() => {
        const user = localStorage.getItem('currentUser');
        if (user) {
            const userData = JSON.parse(user);
            window.accessibility.announceToScreenReader(`Welcome to AccessChat, ${userData.name}`);
        }
    }, 1000);
});

