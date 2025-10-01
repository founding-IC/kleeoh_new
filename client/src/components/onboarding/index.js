// Onboarding Components Export
// export { default as OnboardingChatbot } from './OnboardingChatbot'; // Temporarily commented out
export { default as SetupWizard } from './SetupWizard';
export { default as FeatureDiscoveryTour } from './FeatureDiscoveryTour';
export { default as UserProgressTracker } from './UserProgressTracker';
export { default as ContextualHelp } from './ContextualHelp';
export {
  default as OnboardingProvider,
  useOnboarding,
  useOnboardingActions,
  withOnboarding
} from './OnboardingProvider';

// Quick access to commonly used combinations
// Note: Individual components are exported above, this object is for reference only
export const OnboardingComponents = {
  // OnboardingChatbot, // Commented out to avoid circular import issues
  // SetupWizard,
  // FeatureDiscoveryTour,
  // UserProgressTracker,
  // ContextualHelp,
  // OnboardingProvider
};

// Onboarding configuration constants
export const ONBOARDING_CONSTANTS = {
  STORAGE_KEYS: {
    ONBOARDING_STATUS: (userId) => `kleeoh_onboarding_${userId}`,
    PROGRESS: (userId) => `kleeoh_progress_${userId}`,
    HELP_FAVORITES: (userId) => `kleeoh_help_favorites_${userId}`,
    HELP_RECENT: (userId) => `kleeoh_help_recent_${userId}`,
    HELP_VIEWED: (userId) => `kleeoh_help_viewed_${userId}`,
    TOUR_COMPLETED: (userId) => `kleeoh_tour_completed_${userId}`,
    ACHIEVEMENTS: (userId) => `kleeoh_achievements_${userId}`
  },

  ONBOARDING_STEPS: {
    WELCOME: 'welcome',
    SETUP_WIZARD: 'setup_wizard',
    FEATURE_DISCOVERY: 'feature_discovery',
    FIRST_PATIENT: 'first_patient',
    FIRST_APPOINTMENT: 'first_appointment',
    BILLING_SETUP: 'billing_setup',
    ONBOARDING_COMPLETE: 'onboarding_complete'
  },

  TOUR_TYPES: {
    COMPREHENSIVE: 'comprehensive',
    FEATURE_SPECIFIC: 'feature-specific',
    QUICK: 'quick'
  },

  CHAT_MODES: {
    ONBOARDING: 'onboarding',
    CONTEXTUAL_HELP: 'contextual_help',
    FEATURE_GUIDANCE: 'feature_guidance',
    TROUBLESHOOTING: 'troubleshooting'
  }
};

// Default configurations
export const DEFAULT_ONBOARDING_CONFIG = {
  chatbot: {
    visible: true,
    position: 'bottom-left',
    minimizable: true,
    autoShow: true,
    showTypingIndicator: true,
    persistConversation: true
  },

  progressTracker: {
    visible: true,
    position: 'bottom-right',
    minimizable: true,
    showDetailedView: false,
    autoUpdate: true
  },

  contextualHelp: {
    visible: true,
    position: { bottom: 24, right: 100 },
    autoShow: false,
    showNotifications: true
  },

  setupWizard: {
    autoShow: true,
    allowSkip: false,
    saveProgress: true,
    showProgress: true
  },

  featureTour: {
    autoStart: true,
    tourType: 'comprehensive',
    allowSkip: true,
    showProgress: true
  }
};

// Helper functions for onboarding state management
export const onboardingHelpers = {
  /**
   * Check if user has completed a specific onboarding step
   */
  hasCompletedStep: (userId, step) => {
    const status = localStorage.getItem(ONBOARDING_CONSTANTS.STORAGE_KEYS.ONBOARDING_STATUS(userId));
    if (status) {
      const parsed = JSON.parse(status);
      return parsed.completedSteps.includes(step);
    }
    return false;
  },

  /**
   * Mark an onboarding step as completed
   */
  markStepCompleted: (userId, step) => {
    const key = ONBOARDING_CONSTANTS.STORAGE_KEYS.ONBOARDING_STATUS(userId);
    const status = localStorage.getItem(key);
    let parsed = status ? JSON.parse(status) : { completedSteps: [] };

    if (!parsed.completedSteps.includes(step)) {
      parsed.completedSteps.push(step);
      parsed.lastActiveDate = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(parsed));
    }
  },

  /**
   * Get user's overall onboarding progress percentage
   */
  getProgressPercentage: (userId) => {
    const status = localStorage.getItem(ONBOARDING_CONSTANTS.STORAGE_KEYS.ONBOARDING_STATUS(userId));
    if (status) {
      const parsed = JSON.parse(status);
      const totalSteps = Object.keys(ONBOARDING_CONSTANTS.ONBOARDING_STEPS).length;
      return Math.round((parsed.completedSteps.length / totalSteps) * 100);
    }
    return 0;
  },

  /**
   * Reset user's onboarding progress
   */
  resetOnboarding: (userId) => {
    const keys = Object.values(ONBOARDING_CONSTANTS.STORAGE_KEYS).map(fn => fn(userId));
    keys.forEach(key => localStorage.removeItem(key));
  },

  /**
   * Check if user should see onboarding components
   */
  shouldShowOnboarding: (userId, pathname) => {
    const excludedPaths = ['/login', '/register', '/forgot-password', '/reset-password'];
    return !excludedPaths.some(path => pathname.includes(path));
  }
};