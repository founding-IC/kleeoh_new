/**
 * FeatureFlag Component for Kleeoh Enterprise Medical Platform
 * Wraps components to control visibility based on feature flags and subscription tiers
 */

import React from 'react';
import PropTypes from 'prop-types';
import {
  useFeatureFlag,
  useRequiredFeatureFlags,
  useAnyFeatureFlag,
  useHasSubscriptionTier
} from '../../hooks/useFeatureFlag';

/**
 * FeatureFlag wrapper component that conditionally renders children based on feature flags
 *
 * @param {Object} props
 * @param {string} props.flag - Single feature flag to check
 * @param {string[]} props.requireAll - Array of flags that must ALL be enabled
 * @param {string[]} props.requireAny - Array of flags where ANY can be enabled
 * @param {string} props.requireTier - Minimum subscription tier required
 * @param {React.ReactNode} props.children - Content to render if conditions are met
 * @param {React.ReactNode} props.fallback - Content to render if conditions are not met
 * @param {React.ReactNode} props.upgradePrompt - Custom upgrade prompt component
 * @param {boolean} props.showUpgradePrompt - Whether to show upgrade prompt when access denied
 */
export const FeatureFlag = ({
  flag,
  requireAll = [],
  requireAny = [],
  requireTier,
  children,
  fallback = null,
  upgradePrompt = null,
  showUpgradePrompt = false
}) => {
  // Check individual flag
  const singleFlag = useFeatureFlag(flag);

  // Check multiple flags (ALL must be true)
  const allFlags = useRequiredFeatureFlags(requireAll);

  // Check multiple flags (ANY can be true)
  const anyFlags = useAnyFeatureFlag(requireAny);

  // Check subscription tier
  const hasRequiredTier = useHasSubscriptionTier(requireTier);

  // Determine if feature should be enabled
  const isEnabled =
    (flag ? singleFlag : true) &&
    (requireAll.length > 0 ? allFlags : true) &&
    (requireAny.length > 0 ? anyFlags : true) &&
    (requireTier ? hasRequiredTier : true);

  // Render children if enabled
  if (isEnabled) {
    return children;
  }

  // Show upgrade prompt if requested
  if (showUpgradePrompt && upgradePrompt) {
    return upgradePrompt;
  }

  // Show upgrade prompt with flag information
  if (showUpgradePrompt && !upgradePrompt) {
    return (
      <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-orange-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-orange-800">
              Feature Not Available
            </h3>
            <div className="mt-2 text-sm text-orange-700">
              <p>
                This feature requires a higher subscription tier or additional modules.
                {flag && <span className="block text-xs mt-1">Flag: {flag}</span>}
                {requireTier && <span className="block text-xs">Required tier: {requireTier}</span>}
              </p>
            </div>
            <div className="mt-4">
              <div className="-mx-2 -my-1.5 flex">
                <button
                  type="button"
                  className="bg-orange-50 px-2 py-1.5 rounded-md text-sm font-medium text-orange-800 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-orange-50 focus:ring-orange-600"
                  onClick={() => {
                    // Navigate to upgrade page or show upgrade modal
                    console.log('Upgrade clicked for:', { flag, requireTier, requireAll, requireAny });
                  }}
                >
                  Upgrade Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Return fallback component
  return fallback;
};

FeatureFlag.propTypes = {
  flag: PropTypes.string,
  requireAll: PropTypes.arrayOf(PropTypes.string),
  requireAny: PropTypes.arrayOf(PropTypes.string),
  requireTier: PropTypes.oneOf(['starter', 'professional', 'enterprise', 'multi_location']),
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
  upgradePrompt: PropTypes.node,
  showUpgradePrompt: PropTypes.bool
};

export default FeatureFlag;