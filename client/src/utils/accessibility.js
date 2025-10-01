// Enterprise Accessibility Utilities - WCAG 2.1 AA compliant
import { auditService } from '../services/auditService';

class AccessibilityManager {
  constructor() {
    this.preferences = this.loadPreferences();
    this.announcements = [];
    this.focusHistory = [];
    this.keyboardNavigation = true;
    this.screenReaderActive = this.detectScreenReader();

    this.initialize();
  }

  // Initialize accessibility features
  initialize() {
    this.setupGlobalKeyboardNavigation();
    this.setupFocusManagement();
    this.setupScreenReaderSupport();
    this.setupHighContrastMode();
    this.setupMotionPreferences();
    this.setupTextScaling();
    this.monitorAccessibilityViolations();
  }

  // Load user accessibility preferences
  loadPreferences() {
    const saved = localStorage.getItem('accessibility_preferences');
    return saved ? JSON.parse(saved) : {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      screenReaderOptimized: false,
      keyboardNavigation: true,
      fontSize: 16,
      colorScheme: 'auto' // 'light', 'dark', 'auto'
    };
  }

  // Save accessibility preferences
  savePreferences() {
    localStorage.setItem('accessibility_preferences', JSON.stringify(this.preferences));
    this.applyPreferences();
    auditService.logActivity('accessibility_preferences_changed', this.preferences);
  }

  // Apply accessibility preferences
  applyPreferences() {
    const root = document.documentElement;

    // High contrast mode
    if (this.preferences.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Large text
    if (this.preferences.largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }

    // Reduced motion
    if (this.preferences.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    // Font size
    root.style.setProperty('--base-font-size', `${this.preferences.fontSize}px`);

    // Color scheme
    if (this.preferences.colorScheme !== 'auto') {
      root.setAttribute('data-theme', this.preferences.colorScheme);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  // Detect screen reader presence
  detectScreenReader() {
    // Check for common screen reader indicators
    const indicators = [
      () => window.navigator.userAgent.includes('NVDA'),
      () => window.navigator.userAgent.includes('JAWS'),
      () => window.speechSynthesis && window.speechSynthesis.getVoices().length > 0,
      () => window.navigator.userAgent.includes('VoiceOver'),
      () => 'webkitSpeechRecognition' in window
    ];

    return indicators.some(indicator => {
      try {
        return indicator();
      } catch {
        return false;
      }
    });
  }

  // Setup global keyboard navigation
  setupGlobalKeyboardNavigation() {
    let tabPressed = false;

    // Show focus indicators only when using keyboard
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        tabPressed = true;
        document.body.classList.add('keyboard-navigation');
      }

      // Skip links (Ctrl+/)
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        this.showSkipLinks();
      }

      // Global shortcuts
      this.handleGlobalShortcuts(e);
    });

    document.addEventListener('mousedown', () => {
      if (tabPressed) {
        tabPressed = false;
        document.body.classList.remove('keyboard-navigation');
      }
    });
  }

  // Handle global keyboard shortcuts
  handleGlobalShortcuts(e) {
    // Alt + H: Go to home/dashboard
    if (e.altKey && e.key === 'h') {
      e.preventDefault();
      window.location.href = '/dashboard';
      this.announce('Navigating to dashboard');
    }

    // Alt + S: Search patients
    if (e.altKey && e.key === 's') {
      e.preventDefault();
      const searchInput = document.querySelector('[data-testid="patient-search"], [aria-label*="search"]');
      if (searchInput) {
        searchInput.focus();
        this.announce('Search field focused');
      }
    }

    // Alt + M: Main content
    if (e.altKey && e.key === 'm') {
      e.preventDefault();
      const mainContent = document.querySelector('main, [role="main"], .main-content');
      if (mainContent) {
        mainContent.focus();
        this.announce('Main content focused');
      }
    }

    // Alt + N: Navigation menu
    if (e.altKey && e.key === 'n') {
      e.preventDefault();
      const nav = document.querySelector('nav, [role="navigation"]');
      if (nav) {
        const firstLink = nav.querySelector('a, button');
        if (firstLink) {
          firstLink.focus();
          this.announce('Navigation menu focused');
        }
      }
    }

    // Escape: Close modals/dropdowns
    if (e.key === 'Escape') {
      this.closeModalsAndDropdowns();
    }
  }

  // Show skip links
  showSkipLinks() {
    let skipLinksContainer = document.getElementById('skip-links');

    if (!skipLinksContainer) {
      skipLinksContainer = document.createElement('div');
      skipLinksContainer.id = 'skip-links';
      skipLinksContainer.className = 'skip-links';
      skipLinksContainer.setAttribute('role', 'navigation');
      skipLinksContainer.setAttribute('aria-label', 'Skip navigation links');

      const skipLinks = [
        { href: '#main-content', text: 'Skip to main content' },
        { href: '#primary-navigation', text: 'Skip to navigation' },
        { href: '#patient-search', text: 'Skip to patient search' },
        { href: '#footer', text: 'Skip to footer' }
      ];

      skipLinks.forEach(link => {
        const skipLink = document.createElement('a');
        skipLink.href = link.href;
        skipLink.textContent = link.text;
        skipLink.className = 'skip-link';
        skipLinksContainer.appendChild(skipLink);
      });

      document.body.insertBefore(skipLinksContainer, document.body.firstChild);
    }

    const firstSkipLink = skipLinksContainer.querySelector('.skip-link');
    if (firstSkipLink) {
      firstSkipLink.focus();
    }
  }

  // Setup focus management
  setupFocusManagement() {
    // Track focus history for modal/dialog management
    document.addEventListener('focusin', (e) => {
      this.focusHistory.push(e.target);
      if (this.focusHistory.length > 10) {
        this.focusHistory.shift();
      }
    });

    // Focus trap for modals
    this.setupFocusTrap();
  }

  // Setup focus trap for modals
  setupFocusTrap() {
    document.addEventListener('keydown', (e) => {
      const modal = document.querySelector('[role="dialog"]:not([aria-hidden="true"])');
      if (modal && e.key === 'Tab') {
        this.trapFocus(modal, e);
      }
    });
  }

  // Trap focus within an element
  trapFocus(element, event) {
    const focusableElements = element.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input[type="text"]:not([disabled]), input[type="radio"]:not([disabled]), input[type="checkbox"]:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        event.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        event.preventDefault();
      }
    }
  }

  // Screen reader announcements
  announce(message, priority = 'polite') {
    const announcement = {
      message,
      priority,
      timestamp: Date.now()
    };

    this.announcements.push(announcement);

    // Create or update live region
    let liveRegion = document.getElementById(`live-region-${priority}`);
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = `live-region-${priority}`;
      liveRegion.setAttribute('aria-live', priority);
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      document.body.appendChild(liveRegion);
    }

    // Clear previous announcement
    liveRegion.textContent = '';

    // Add new announcement after a brief delay
    setTimeout(() => {
      liveRegion.textContent = message;
    }, 100);

    // Clean up old announcements
    setTimeout(() => {
      liveRegion.textContent = '';
      this.announcements = this.announcements.filter(a => a.timestamp !== announcement.timestamp);
    }, 5000);

    // Log accessibility usage
    auditService.logActivity('screen_reader_announcement', { message, priority });
  }

  // Setup screen reader optimizations
  setupScreenReaderSupport() {
    if (this.screenReaderActive) {
      document.body.classList.add('screen-reader-active');

      // Add descriptive text for complex UI elements
      this.enhanceForScreenReaders();

      // Provide audio cues for important actions
      this.setupAudioCues();
    }
  }

  // Enhance UI elements for screen readers
  enhanceForScreenReaders() {
    // Add hidden descriptive text to buttons with only icons
    const iconButtons = document.querySelectorAll('button[aria-label]:not([aria-describedby])');
    iconButtons.forEach(button => {
      const description = this.generateButtonDescription(button);
      if (description) {
        const descId = `desc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const descElement = document.createElement('span');
        descElement.id = descId;
        descElement.className = 'sr-only';
        descElement.textContent = description;
        button.appendChild(descElement);
        button.setAttribute('aria-describedby', descId);
      }
    });

    // Add navigation landmarks
    this.addNavigationLandmarks();

    // Enhance table headers
    this.enhanceTableHeaders();
  }

  // Generate descriptive text for buttons
  generateButtonDescription(button) {
    const ariaLabel = button.getAttribute('aria-label') || '';
    const context = button.closest('[data-context]')?.dataset.context || '';

    if (ariaLabel.includes('edit') && context) {
      return `Edit ${context} information`;
    }
    if (ariaLabel.includes('delete') && context) {
      return `Delete ${context}. This action cannot be undone.`;
    }
    if (ariaLabel.includes('print') && context) {
      return `Print ${context} summary`;
    }

    return '';
  }

  // Add navigation landmarks
  addNavigationLandmarks() {
    // Ensure main content has proper landmark
    const mainContent = document.querySelector('main');
    if (mainContent && !mainContent.getAttribute('aria-label')) {
      mainContent.setAttribute('aria-label', 'Main content');
    }

    // Add navigation labels
    const navs = document.querySelectorAll('nav');
    navs.forEach((nav, index) => {
      if (!nav.getAttribute('aria-label')) {
        const isMain = nav.classList.contains('main-nav') || index === 0;
        nav.setAttribute('aria-label', isMain ? 'Main navigation' : `Secondary navigation ${index}`);
      }
    });
  }

  // Enhance table headers
  enhanceTableHeaders() {
    const tables = document.querySelectorAll('table');
    tables.forEach(table => {
      const headers = table.querySelectorAll('th');
      headers.forEach((header, index) => {
        if (!header.id) {
          header.id = `table-header-${Date.now()}-${index}`;
        }
        if (!header.getAttribute('scope')) {
          header.setAttribute('scope', 'col');
        }
      });

      // Associate data cells with headers
      const rows = table.querySelectorAll('tbody tr');
      rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        cells.forEach((cell, index) => {
          const correspondingHeader = headers[index];
          if (correspondingHeader && !cell.getAttribute('headers')) {
            cell.setAttribute('headers', correspondingHeader.id);
          }
        });
      });
    });
  }

  // Setup audio cues
  setupAudioCues() {
    // Create audio context for system sounds
    if ('AudioContext' in window || 'webkitAudioContext' in window) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

      // Define audio cues
      this.audioCues = {
        success: { frequency: 800, duration: 200 },
        error: { frequency: 300, duration: 400 },
        navigation: { frequency: 600, duration: 150 },
        notification: { frequency: 500, duration: 300 }
      };
    }
  }

  // Play audio cue
  playAudioCue(type) {
    if (!this.audioContext || !this.audioCues[type] || !this.preferences.audioCues) {
      return;
    }

    try {
      const { frequency, duration } = this.audioCues[type];
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration / 1000);
    } catch (error) {
      console.warn('Audio cue failed:', error);
    }
  }

  // Setup high contrast mode
  setupHighContrastMode() {
    // Detect system high contrast preference
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');

    if (mediaQuery.matches && !this.preferences.highContrast) {
      this.preferences.highContrast = true;
      this.savePreferences();
    }

    mediaQuery.addEventListener('change', (e) => {
      if (e.matches) {
        this.preferences.highContrast = true;
        this.savePreferences();
      }
    });
  }

  // Setup motion preferences
  setupMotionPreferences() {
    // Detect system reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (mediaQuery.matches && !this.preferences.reducedMotion) {
      this.preferences.reducedMotion = true;
      this.savePreferences();
    }

    mediaQuery.addEventListener('change', (e) => {
      this.preferences.reducedMotion = e.matches;
      this.savePreferences();
    });
  }

  // Setup text scaling
  setupTextScaling() {
    // Monitor font size changes
    const observer = new MutationObserver(() => {
      this.adjustUIForTextScale();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style']
    });
  }

  // Adjust UI for text scaling
  adjustUIForTextScale() {
    const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const scaleFactor = fontSize / 16; // Assuming 16px is base

    if (scaleFactor > 1.5) {
      document.body.classList.add('large-text-adjustments');
    } else {
      document.body.classList.remove('large-text-adjustments');
    }
  }

  // Close modals and dropdowns on escape
  closeModalsAndDropdowns() {
    // Close modals
    const modals = document.querySelectorAll('[role="dialog"]:not([aria-hidden="true"])');
    modals.forEach(modal => {
      const closeButton = modal.querySelector('[aria-label*="close"], .modal-close, .dialog-close');
      if (closeButton) {
        closeButton.click();
      }
    });

    // Close dropdowns
    const dropdowns = document.querySelectorAll('.dropdown.open, [aria-expanded="true"]');
    dropdowns.forEach(dropdown => {
      dropdown.click();
    });
  }

  // Monitor accessibility violations
  monitorAccessibilityViolations() {
    // Check for common accessibility issues
    setInterval(() => {
      this.checkAccessibilityIssues();
    }, 30000); // Check every 30 seconds

    // Monitor new elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            this.validateElement(node);
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Check for accessibility issues
  checkAccessibilityIssues() {
    const issues = [];

    // Check for images without alt text
    const images = document.querySelectorAll('img:not([alt])');
    if (images.length > 0) {
      issues.push(`${images.length} images missing alt text`);
    }

    // Check for buttons without accessible names
    const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
    const buttonsMissingText = Array.from(buttons).filter(btn => !btn.textContent.trim());
    if (buttonsMissingText.length > 0) {
      issues.push(`${buttonsMissingText.length} buttons missing accessible names`);
    }

    // Check for form inputs without labels
    const inputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
    const inputsMissingLabels = Array.from(inputs).filter(input => {
      const id = input.id;
      return !id || !document.querySelector(`label[for="${id}"]`);
    });
    if (inputsMissingLabels.length > 0) {
      issues.push(`${inputsMissingLabels.length} form inputs missing labels`);
    }

    // Report issues
    if (issues.length > 0) {
      auditService.logActivity('accessibility_violations_detected', { issues });
    }
  }

  // Validate individual elements
  validateElement(element) {
    // This could be expanded with more comprehensive validation
    if (element.tagName === 'IMG' && !element.hasAttribute('alt')) {
      console.warn('Image added without alt text:', element);
    }

    if (element.tagName === 'BUTTON' && !element.textContent.trim() &&
        !element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) {
      console.warn('Button added without accessible name:', element);
    }
  }

  // Public API methods
  updatePreference(key, value) {
    this.preferences[key] = value;
    this.savePreferences();
  }

  getPreferences() {
    return { ...this.preferences };
  }

  increaseFontSize() {
    this.preferences.fontSize = Math.min(this.preferences.fontSize + 2, 24);
    this.savePreferences();
    this.announce('Font size increased');
  }

  decreaseFontSize() {
    this.preferences.fontSize = Math.max(this.preferences.fontSize - 2, 12);
    this.savePreferences();
    this.announce('Font size decreased');
  }

  toggleHighContrast() {
    this.preferences.highContrast = !this.preferences.highContrast;
    this.savePreferences();
    this.announce(this.preferences.highContrast ? 'High contrast enabled' : 'High contrast disabled');
  }

  toggleReducedMotion() {
    this.preferences.reducedMotion = !this.preferences.reducedMotion;
    this.savePreferences();
    this.announce(this.preferences.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled');
  }

  focusMainContent() {
    const main = document.querySelector('main, [role="main"]');
    if (main) {
      main.focus();
      this.announce('Main content focused');
    }
  }

  skipToNavigation() {
    const nav = document.querySelector('nav, [role="navigation"]');
    if (nav) {
      const firstLink = nav.querySelector('a, button');
      if (firstLink) {
        firstLink.focus();
        this.announce('Navigation focused');
      }
    }
  }
}

// Create singleton instance
export const accessibilityManager = new AccessibilityManager();

// Export utility functions
export const {
  announce,
  playAudioCue,
  updatePreference,
  getPreferences,
  increaseFontSize,
  decreaseFontSize,
  toggleHighContrast,
  toggleReducedMotion,
  focusMainContent,
  skipToNavigation
} = accessibilityManager;

// React hook for accessibility
export const useAccessibility = () => {
  const [preferences, setPreferences] = React.useState(accessibilityManager.getPreferences());

  React.useEffect(() => {
    const updatePreferences = () => {
      setPreferences(accessibilityManager.getPreferences());
    };

    // Listen for preference changes
    window.addEventListener('accessibility-preferences-changed', updatePreferences);

    return () => {
      window.removeEventListener('accessibility-preferences-changed', updatePreferences);
    };
  }, []);

  return {
    preferences,
    updatePreference: accessibilityManager.updatePreference.bind(accessibilityManager),
    announce: accessibilityManager.announce.bind(accessibilityManager),
    playAudioCue: accessibilityManager.playAudioCue.bind(accessibilityManager),
    increaseFontSize: accessibilityManager.increaseFontSize.bind(accessibilityManager),
    decreaseFontSize: accessibilityManager.decreaseFontSize.bind(accessibilityManager),
    toggleHighContrast: accessibilityManager.toggleHighContrast.bind(accessibilityManager),
    toggleReducedMotion: accessibilityManager.toggleReducedMotion.bind(accessibilityManager)
  };
};

export default accessibilityManager;