import React from 'react';
import { Alert, AlertTitle, Button, Card, CardContent, Typography, Box } from '@mui/material';
import { Lock as LockIcon, Upgrade as UpgradeIcon } from '@mui/icons-material';

/**
 * FeatureFlag component for controlling feature visibility based on subscription tiers and feature flags
 */
export const FeatureFlag = ({
  feature,
  children,
  fallback = null,
  showUpgradePrompt = true
}) => {
  // For now, we'll assume all features are available since we don't have backend integration yet
  // This will be replaced with actual feature flag checking from Redux store
  const hasAccess = true;

  if (hasAccess) {
    return children;
  }

  if (fallback) {
    return fallback;
  }

  if (showUpgradePrompt) {
    return (
      <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          <LockIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Feature Not Available
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            This feature requires a higher subscription tier. Upgrade your plan to unlock advanced functionality.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Feature: {feature}
          </Typography>
          <Button
            variant="contained"
            startIcon={<UpgradeIcon />}
            color="primary"
            size="large"
            onClick={() => window.location.href = '/subscription'}
          >
            Upgrade Plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
};

/**
 * SubscriptionGate component for controlling access based on subscription tiers
 */
export const SubscriptionGate = ({
  requiredTier,
  children,
  fallback = null,
  showUpgradePrompt = true
}) => {
  // For now, we'll assume user has enterprise tier since we don't have backend integration yet
  // This will be replaced with actual subscription checking from Redux store
  const userTier = 'enterprise';

  const tierHierarchy = {
    'starter': 1,
    'professional': 2,
    'enterprise': 3,
    'multi_location': 4
  };

  const hasAccess = tierHierarchy[userTier] >= tierHierarchy[requiredTier];

  if (hasAccess) {
    return children;
  }

  if (fallback) {
    return fallback;
  }

  if (showUpgradePrompt) {
    return (
      <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          <LockIcon sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Subscription Upgrade Required
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            This feature is available in the <strong>{requiredTier}</strong> plan and above.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Current Plan: {userTier} | Required: {requiredTier}
          </Typography>
          <Button
            variant="contained"
            startIcon={<UpgradeIcon />}
            color="warning"
            size="large"
            onClick={() => window.location.href = '/subscription'}
          >
            Upgrade to {requiredTier}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
};

/**
 * ModuleGate component for controlling access to specific modules
 */
export const ModuleGate = ({
  requiredModule,
  children,
  fallback = null,
  showUpgradePrompt = true
}) => {
  // For now, we'll assume all modules are available since we don't have backend integration yet
  // This will be replaced with actual module checking from Redux store
  const availableModules = ['hms', 'dental', 'pharmacy', 'ai', 'analytics'];

  const hasAccess = availableModules.includes(requiredModule);

  if (hasAccess) {
    return children;
  }

  if (fallback) {
    return fallback;
  }

  if (showUpgradePrompt) {
    return (
      <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          <LockIcon sx={{ fontSize: 64, color: 'info.main', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Module Not Available
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            The <strong>{requiredModule}</strong> module is not included in your current plan.
          </Typography>
          <Button
            variant="contained"
            startIcon={<UpgradeIcon />}
            color="info"
            size="large"
            onClick={() => window.location.href = '/subscription'}
          >
            Add {requiredModule} Module
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
};

/**
 * ComingSoon component for features that are under development
 */
export const ComingSoon = ({
  feature,
  description,
  estimatedDate,
  children = null
}) => {
  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ textAlign: 'center', p: 4 }}>
        <Typography variant="h4" gutterBottom>
          🚀
        </Typography>
        <Typography variant="h5" gutterBottom>
          Coming Soon
        </Typography>
        <Typography variant="h6" color="primary" gutterBottom>
          {feature}
        </Typography>
        {description && (
          <Typography variant="body1" color="text.secondary" paragraph>
            {description}
          </Typography>
        )}
        {estimatedDate && (
          <Typography variant="body2" color="text.secondary">
            Estimated Release: {estimatedDate}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
};

/**
 * Usage tracking hook (placeholder for future implementation)
 */
export const useFeatureUsage = (feature) => {
  // This will track feature usage for analytics
  return {
    trackUsage: () => {
      console.log(`Feature used: ${feature}`);
    }
  };
};

export default FeatureFlag;