/**
 * SubscriptionGate Component for Kleeoh Enterprise Medical Platform
 * Controls access to features based on subscription tiers
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Box, Paper, Typography, Button, Chip, Grid } from '@mui/material';
import {
  Lock as LockIcon,
  Star as StarIcon,
  Upgrade as UpgradeIcon
} from '@mui/icons-material';
import { useHasSubscriptionTier, useSubscriptionTier } from '../../hooks/useFeatureFlag';

/**
 * SubscriptionGate component that blocks access based on subscription tier
 */
export const SubscriptionGate = ({
  requiredTier,
  requiredModule,
  children,
  showUpgradeCard = true,
  customUpgradeComponent = null,
  featureName = 'This feature',
  featureDescription = 'Access advanced functionality'
}) => {
  const currentTier = useSubscriptionTier();
  const hasAccess = useHasSubscriptionTier(requiredTier);

  // If user has access, render children
  if (hasAccess) {
    return children;
  }

  // If custom upgrade component is provided, use it
  if (customUpgradeComponent) {
    return customUpgradeComponent;
  }

  // If not showing upgrade card, return null
  if (!showUpgradeCard) {
    return null;
  }

  // Tier information for upgrade prompts
  const tierInfo = {
    professional: {
      name: 'Professional',
      price: '$149',
      color: 'primary',
      icon: <StarIcon />,
      features: [
        'Advanced Patient Management',
        'Photo Upload & QR Codes',
        'Basic Analytics',
        'Multi-module Access'
      ]
    },
    enterprise: {
      name: 'Enterprise',
      price: '$299',
      color: 'secondary',
      icon: <UpgradeIcon />,
      features: [
        'AI-Powered Insights',
        'Voice-to-Text Transcription',
        'OCR Document Processing',
        'Telemedicine Integration',
        'Advanced Analytics'
      ]
    },
    multi_location: {
      name: 'Multi-Location',
      price: '$499',
      color: 'info',
      icon: <LockIcon />,
      features: [
        'White-Label Branding',
        'API Access',
        'Multi-Location Management',
        'Custom Integrations',
        'Unlimited Everything'
      ]
    }
  };

  const targetTier = tierInfo[requiredTier];

  return (
    <Box sx={{ p: 3 }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          textAlign: 'center',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          border: '2px solid #e0e0e0'
        }}
      >
        <Box sx={{ mb: 3 }}>
          <LockIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" component="h2" gutterBottom>
            {featureName} Requires Upgrade
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {featureDescription}
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3 }}>
            <Chip
              label={`Current: ${currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}`}
              color="default"
              variant="outlined"
            />
            <Chip
              label={`Required: ${targetTier?.name || requiredTier}`}
              color={targetTier?.color || 'primary'}
              icon={targetTier?.icon}
            />
          </Box>
        </Box>

        {targetTier && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Upgrade to {targetTier.name}
            </Typography>
            <Typography variant="h4" color="primary" gutterBottom>
              {targetTier.price}<Typography component="span" variant="body2">/month</Typography>
            </Typography>

            <Grid container spacing={1} sx={{ mt: 2, justifyContent: 'center' }}>
              {targetTier.features.map((feature, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Typography variant="body2" color="text.secondary">
                    ✓ {feature}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<UpgradeIcon />}
            onClick={() => {
              // Navigate to upgrade page
              console.log('Upgrade to:', requiredTier);
              // In real app: navigate('/billing/upgrade', { state: { targetTier: requiredTier } });
            }}
          >
            Upgrade Now
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => {
              // Show more pricing info
              console.log('View pricing for:', requiredTier);
              // In real app: navigate('/pricing');
            }}
          >
            View Pricing
          </Button>
        </Box>

        {requiredModule && (
          <Box sx={{ mt: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              This feature is part of the <strong>{requiredModule}</strong> module
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

SubscriptionGate.propTypes = {
  requiredTier: PropTypes.oneOf(['professional', 'enterprise', 'multi_location']).isRequired,
  requiredModule: PropTypes.string,
  children: PropTypes.node.isRequired,
  showUpgradeCard: PropTypes.bool,
  customUpgradeComponent: PropTypes.node,
  featureName: PropTypes.string,
  featureDescription: PropTypes.string
};

export default SubscriptionGate;