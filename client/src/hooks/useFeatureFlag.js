/**
 * Feature Flag Hook for Kleeoh Enterprise Medical Platform
 * Provides feature flag functionality with subscription tier integration
 */

import { useSelector } from 'react-redux';

/**
 * Hook to check if a specific feature flag is enabled
 * @param {string} flagName - Name of the feature flag to check
 * @returns {boolean} - Whether the feature flag is enabled
 */
export const useFeatureFlag = (flagName) => {
  const { featureFlags, organization } = useSelector(state => state.auth || {});

  // If no feature flags object exists, return default values for common flags
  if (!featureFlags) {
    // Default feature flags for development/testing
    const defaultFlags = {
      'DASHBOARD_REVENUE_WIDGET': true,
      'PATIENT_ADVANCED_STATS': true,
      'HMS_IPD_PAGE': true,
      'HMS_IPD_MANAGEMENT': true,
      'HMS_BED_MANAGEMENT': true,
      'HMS_OPD_PAGE': true,
      'HMS_OPD_HEALTH_CHECKUP': true,
      'HMS_OPD_RECEIPT': true,
      'HMS_APPOINTMENT_MANAGEMENT': true,
      'HMS_IPD_INTERIM_BILL': true,
      'HMS_IPD_FINAL_BILL': true,
      'HMS_OT_SHEET': true,
      'DOCTOR_PERFORMANCE_ANALYTICS': true,
      'PHARMACY_MODULE': true,
      'PHARMACY_ADVANCED_INVENTORY': true,
      'DENTAL_MODULE': true,
      'CORE_DASHBOARD_PAGE': true,
      'CORE_PATIENTS_PAGE': true,
      'CORE_SETTINGS_PAGE': true,
      'APPOINTMENT_CALENDAR': true,
      'CORE_APPOINTMENT_MANAGEMENT': true,
      'ADMIN_ACCESS': true,
      'PATIENT_PHOTO_UPLOAD': false,
      'QR_HEALTH_RECORDS_GENERATION': false,
      'AI_INSIGHTS_PAGE': false,
      'VOICE_TO_TEXT_TRANSCRIPTION': false,
      'OCR_INSURANCE_CARD_SCAN': false,
      'TELEMEDICINE_VIDEO_CALLS': false,
      'WHITE_LABEL_BRANDING': false
    };

    return defaultFlags[flagName] || false;
  }

  // Check if flag exists in feature flags
  if (featureFlags.hasOwnProperty(flagName)) {
    return featureFlags[flagName];
  }

  // Subscription tier-based defaults
  if (organization?.subscription_tier) {
    const tier = organization.subscription_tier;

    // Tier-based feature access
    const tierAccess = {
      starter: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE'
      ],
      professional: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE',
        'DASHBOARD_REVENUE_WIDGET',
        'PATIENT_ADVANCED_STATS',
        'HMS_IPD_PAGE',
        'DENTAL_MODULE',
        'PHARMACY_MODULE',
        'PATIENT_PHOTO_UPLOAD',
        'QR_HEALTH_RECORDS_GENERATION'
      ],
      enterprise: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE',
        'DASHBOARD_REVENUE_WIDGET',
        'PATIENT_ADVANCED_STATS',
        'HMS_IPD_PAGE',
        'HMS_IPD_MANAGEMENT',
        'HMS_BED_MANAGEMENT',
        'DOCTOR_PERFORMANCE_ANALYTICS',
        'DENTAL_MODULE',
        'PHARMACY_MODULE',
        'PHARMACY_ADVANCED_INVENTORY',
        'PATIENT_PHOTO_UPLOAD',
        'QR_HEALTH_RECORDS_GENERATION',
        'AI_INSIGHTS_PAGE',
        'VOICE_TO_TEXT_TRANSCRIPTION',
        'OCR_INSURANCE_CARD_SCAN',
        'TELEMEDICINE_VIDEO_CALLS'
      ],
      multi_location: [
        // All enterprise features plus
        'WHITE_LABEL_BRANDING',
        'MULTI_LOCATION_MANAGEMENT',
        'API_ACCESS_ENABLED',
        'CUSTOM_INTEGRATIONS'
      ]
    };

    // Check if flag is available for current tier
    if (tierAccess[tier] && tierAccess[tier].includes(flagName)) {
      return true;
    }

    // Check higher tiers
    if (tier === 'multi_location' && tierAccess.enterprise?.includes(flagName)) {
      return true;
    }
    if ((tier === 'enterprise' || tier === 'multi_location') && tierAccess.professional?.includes(flagName)) {
      return true;
    }
  }

  // Default to false if not found
  return false;
};

/**
 * Hook to check multiple feature flags at once
 * @param {string[]} flagNames - Array of feature flag names to check
 * @returns {Object} - Object with flag names as keys and boolean values
 */
export const useFeatureFlags = (flagNames) => {
  const { featureFlags } = useSelector(state => state.auth || {});

  return flagNames.reduce((acc, flagName) => {
    acc[flagName] = useFeatureFlag(flagName);
    return acc;
  }, {});
};

/**
 * Hook to check if ALL specified feature flags are enabled
 * @param {string[]} flagNames - Array of feature flag names that must ALL be true
 * @returns {boolean} - True only if ALL flags are enabled
 */
export const useRequiredFeatureFlags = (flagNames) => {
  const flags = useFeatureFlags(flagNames);
  return flagNames.every(flag => flags[flag]);
};

/**
 * Hook to check if ANY of the specified feature flags are enabled
 * @param {string[]} flagNames - Array of feature flag names where ANY can be true
 * @returns {boolean} - True if ANY flag is enabled
 */
export const useAnyFeatureFlag = (flagNames) => {
  const flags = useFeatureFlags(flagNames);
  return flagNames.some(flag => flags[flag]);
};

/**
 * Hook to get the user's subscription tier
 * @returns {string} - Current subscription tier
 */
export const useSubscriptionTier = () => {
  const { organization } = useSelector(state => state.auth || {});
  return organization?.subscription_tier || 'starter';
};

/**
 * Hook to check if user has access to a specific subscription tier or higher
 * @param {string} requiredTier - Minimum tier required
 * @returns {boolean} - Whether user has access to the tier
 */
export const useHasSubscriptionTier = (requiredTier) => {
  const currentTier = useSubscriptionTier();

  const tierHierarchy = {
    starter: 1,
    professional: 2,
    enterprise: 3,
    multi_location: 4
  };

  return tierHierarchy[currentTier] >= tierHierarchy[requiredTier];
};

export default useFeatureFlag;