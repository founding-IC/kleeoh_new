import React, { useState, useEffect, createContext, useContext } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import enterprisePreferences from '../../utils/enterprisePreferences';

// Onboarding Components
// import OnboardingChatbot from './OnboardingChatbot'; // Temporarily disabled
import SetupWizard from './SetupWizard';
import FeatureDiscoveryTour from './FeatureDiscoveryTour';
import UserProgressTracker from './UserProgressTracker';
import ContextualHelp from './ContextualHelp';

import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

// Create Onboarding Context
const OnboardingContext = createContext();

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
};

const OnboardingProvider = ({ children }) => {
  const [onboardingState, setOnboardingState] = useState({
    showSetupWizard: false,
    showFeatureTour: false,
    showChatbot: true,
    showProgressTracker: true,
    showContextualHelp: true,
    currentStep: 'welcome',
    completedSteps: new Set(),
    tourType: 'comprehensive'
  });

  const location = useLocation();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  useEffect(() => {
    if (user && organization) {
      initializeOnboarding();
    }
  }, [user, organization, location.pathname]);

  const initializeOnboarding = () => {
    const onboardingStatus = checkOnboardingStatus();
    const shouldShowComponents = determineComponentVisibility();

    setOnboardingState(prev => ({
      ...prev,
      ...shouldShowComponents,
      currentStep: onboardingStatus.currentStep,
      completedSteps: new Set(onboardingStatus.completedSteps)
    }));
  };

  const checkOnboardingStatus = () => {
    if (!user?.id || !organization?.id) {
      return {
        currentStep: 'welcome',
        completedSteps: [],
        isFirstTime: true,
        setupCompleted: false,
        tourCompleted: false,
        lastActiveDate: new Date().toISOString()
      };
    }

    // Use enterprise preference system
    const stats = enterprisePreferences.getOnboardingStats(user.id, organization.id);
    const setupCompleted = stats.completed;
    const isFirstTime = !setupCompleted && stats.skipCount === 0;

    return {
      currentStep: setupCompleted ? 'completed' : 'setup_wizard',
      completedSteps: setupCompleted ? ['setup_wizard'] : [],
      isFirstTime,
      setupCompleted,
      tourCompleted: setupCompleted, // For now, link tour to setup completion
      lastActiveDate: new Date().toISOString(),
      skipCount: stats.skipCount,
      maxSkipsReached: stats.maxSkipsReached,
      nextAllowedDate: stats.nextAllowedDate,
      canShow: stats.canShow
    };
  };

  const saveOnboardingStatus = (status) => {
    // Enterprise system handles persistence automatically
    // This function is kept for backward compatibility
    console.log('Onboarding status updated:', status);
  };

  const determineComponentVisibility = () => {
    const currentPath = location.pathname;
    const onboardingStatus = checkOnboardingStatus();
    const now = new Date();

    // Default visibility settings
    let visibility = {
      showSetupWizard: false,
      showFeatureTour: false,
      showChatbot: true,
      showProgressTracker: true,
      showContextualHelp: true
    };

    // Enterprise logic for setup wizard
    const shouldShowSetupWizard = () => {
      // Use enterprise preference system to determine visibility
      if (!user?.id || !organization?.id) return false;

      return enterprisePreferences.shouldShowOnboarding(user.id, organization.id);
    };

    visibility.showSetupWizard = shouldShowSetupWizard();

    // Show feature tour when user navigates to new pages (only if setup is done)
    if (onboardingStatus.setupCompleted && !onboardingStatus.tourCompleted && shouldShowTourForPage(currentPath)) {
      visibility.showFeatureTour = true;
    }

    // Hide all onboarding on auth pages
    if (currentPath.includes('/login') || currentPath.includes('/register')) {
      visibility.showChatbot = false;
      visibility.showProgressTracker = false;
      visibility.showContextualHelp = false;
      visibility.showSetupWizard = false;
      visibility.showFeatureTour = false;
    }

    // Hide progress tracker on full-screen pages
    if (currentPath.includes('/reports') || currentPath.includes('/analytics')) {
      visibility.showProgressTracker = false;
    }

    return visibility;
  };

  const shouldShowTourForPage = (path) => {
    const tourablePages = [
      '/dashboard',
      '/patients',
      '/appointments',
      '/billing',
      '/ai/insights',
      '/analytics'
    ];

    return tourablePages.some(page => path.startsWith(page));
  };

  const handleSetupComplete = (setupData) => {
    if (!user?.id || !organization?.id) return;

    // Use enterprise preference system
    enterprisePreferences.completeOnboarding(user.id, organization.id, setupData);

    setOnboardingState(prev => ({
      ...prev,
      showSetupWizard: false,
      showFeatureTour: true,
      currentStep: 'feature_discovery'
    }));

    console.log('✅ Setup completed with enterprise tracking');
  };

  const handleSetupSkip = (reason = 'user_skip') => {
    if (!user?.id || !organization?.id) return;

    // Use enterprise preference system
    const skipResult = enterprisePreferences.skipOnboarding(user.id, organization.id, reason);

    setOnboardingState(prev => ({
      ...prev,
      showSetupWizard: false,
      currentStep: 'setup_skipped'
    }));

    console.log('⏭️ Setup skipped with enterprise tracking:', skipResult);
  };

  const handleSetupClose = (action = 'dismiss') => {
    if (!user?.id || !organization?.id) return;

    // Enterprise behavior: Different actions for close
    if (action === 'complete') {
      handleSetupComplete({});
    } else if (action === 'skip') {
      handleSetupSkip('user_dismissed');
    } else {
      // Temporary dismiss
      handleSetupSkip('user_dismissed');
    }
  };

  const handleTourComplete = (tourData) => {
    const status = checkOnboardingStatus();
    const updatedStatus = {
      ...status,
      tourCompleted: true,
      currentStep: 'onboarding_complete',
      completedSteps: [...status.completedSteps, 'feature_tour']
    };

    saveOnboardingStatus(updatedStatus);
    setOnboardingState(prev => ({
      ...prev,
      showFeatureTour: false,
      currentStep: 'onboarding_complete'
    }));
  };

  const handleActionClick = (actionUrl) => {
    // Navigate to the specified URL
    if (actionUrl) {
      window.location.href = actionUrl;
    }
  };

  const handleMilestoneComplete = (milestone, data) => {
    const status = checkOnboardingStatus();
    const updatedStatus = {
      ...status,
      completedSteps: [...status.completedSteps, milestone],
      lastActiveDate: new Date().toISOString()
    };

    saveOnboardingStatus(updatedStatus);
    setOnboardingState(prev => ({
      ...prev,
      completedSteps: new Set([...prev.completedSteps, milestone])
    }));
  };

  const toggleComponent = (componentName, visible) => {
    setOnboardingState(prev => ({
      ...prev,
      [componentName]: visible
    }));
  };

  const resetOnboarding = () => {
    const userOnboardingKey = `kleeoh_onboarding_${user?.id}`;
    localStorage.removeItem(userOnboardingKey);
    initializeOnboarding();
  };

  const contextValue = {
    onboardingState,
    setOnboardingState,
    handleSetupComplete,
    handleSetupSkip,
    handleSetupClose,
    handleTourComplete,
    handleActionClick,
    handleMilestoneComplete,
    toggleComponent,
    resetOnboarding,
    // Enterprise methods
    forceShowSetupWizard: () => {
      const status = checkOnboardingStatus();
      const updatedStatus = { ...status, forceShow: true };
      saveOnboardingStatus(updatedStatus);
      setOnboardingState(prev => ({ ...prev, showSetupWizard: true }));
    },
    markSetupCompleted: () => handleSetupComplete({}),
    getOnboardingStatus: checkOnboardingStatus,
    user,
    organization,
    featureFlags
  };

  return (
    <OnboardingContext.Provider value={contextValue}>
      {children}

      {/* Only render onboarding components if user is authenticated */}
      {user && organization && (
        <>
          {/* Setup Wizard - Shows for new users */}
          {onboardingState.showSetupWizard && (
            <SetupWizard
              open={onboardingState.showSetupWizard}
              onClose={handleSetupClose}
              onComplete={handleSetupComplete}
              onSkip={handleSetupSkip}
              allowSkip={true}
              allowDismiss={true}
              showProgress={true}
            />
          )}

          {/* Feature Discovery Tour - Shows after setup or on new pages */}
          {onboardingState.showFeatureTour && (
            <FeatureDiscoveryTour
              open={onboardingState.showFeatureTour}
              onClose={() => toggleComponent('showFeatureTour', false)}
              onComplete={handleTourComplete}
              tourType={onboardingState.tourType}
              autoStart={true}
            />
          )}

          {/* Onboarding Chatbot - Persistent help and guidance */}
          {/* Temporarily disabled due to import issues */}
          {false && onboardingState.showChatbot && (
            <div>
              {/* <OnboardingChatbot
                visible={onboardingState.showChatbot}
                currentPage={location.pathname}
                onActionClick={handleActionClick}
                minimizable={true}
                position="bottom-left"
              /> */}
            </div>
          )}

          {/* User Progress Tracker - Shows user's onboarding progress */}
          {onboardingState.showProgressTracker && (
            <UserProgressTracker
              visible={onboardingState.showProgressTracker}
              position="bottom-right"
              minimizable={true}
              onActionClick={handleActionClick}
              onMilestoneComplete={handleMilestoneComplete}
            />
          )}

          {/* Contextual Help - Page-specific help and support */}
          {onboardingState.showContextualHelp && (
            <ContextualHelp
              position={{ bottom: 24, right: 100 }} // Positioned to avoid conflicts
              autoShow={false}
              showNotifications={true}
            />
          )}
        </>
      )}
    </OnboardingContext.Provider>
  );
};

// Higher Order Component for easy integration
export const withOnboarding = (WrappedComponent) => {
  return (props) => (
    <OnboardingProvider>
      <WrappedComponent {...props} />
    </OnboardingProvider>
  );
};

// Hook for triggering specific onboarding actions
export const useOnboardingActions = () => {
  const { onboardingState, setOnboardingState, handleActionClick } = useOnboarding();

  const triggerFeatureTour = (tourType = 'comprehensive', targetFeatures = []) => {
    setOnboardingState(prev => ({
      ...prev,
      showFeatureTour: true,
      tourType,
      targetFeatures
    }));
  };

  const showSetupWizard = () => {
    setOnboardingState(prev => ({
      ...prev,
      showSetupWizard: true
    }));
  };

  const highlightFeature = (featureName) => {
    // Trigger contextual help for specific feature
    handleActionClick(`/help/feature/${featureName}`);
  };

  return {
    triggerFeatureTour,
    showSetupWizard,
    highlightFeature,
    onboardingState
  };
};

export default OnboardingProvider;