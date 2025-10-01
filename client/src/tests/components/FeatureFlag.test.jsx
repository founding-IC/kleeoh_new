/**
 * FeatureFlag Component Tests
 * Tests for feature flag wrapper components and subscription gates
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';

import { FeatureFlag, SubscriptionGate, ModuleGate } from '../../components/feature-controlled';
import authSlice from '../../store/slices/authSlice';

// Mock feature flag selectors
const createMockStore = (featureFlags = {}, subscriptionTier = 'starter') => {
  return configureStore({
    reducer: {
      auth: authSlice.reducer,
    },
    preloadedState: {
      auth: {
        user: {
          id: 1,
          username: 'testuser',
          org_id: 1,
          subscription_tier: subscriptionTier,
        },
        token: 'mock-token',
        isAuthenticated: true,
        featureFlags: {
          'TEST_FEATURE': false,
          'PROFESSIONAL_FEATURE': false,
          'ENTERPRISE_FEATURE': false,
          'AI_ASSISTANT_MODULE': false,
          'HMS_MODULE': false,
          ...featureFlags,
        },
      },
    },
  });
};

const renderWithProvider = (component, featureFlags = {}, subscriptionTier = 'starter') => {
  const store = createMockStore(featureFlags, subscriptionTier);
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

describe('FeatureFlag Component', () => {
  test('renders children when feature flag is enabled', () => {
    renderWithProvider(
      <FeatureFlag flag="TEST_FEATURE">
        <div>Feature Content</div>
      </FeatureFlag>,
      { 'TEST_FEATURE': true }
    );

    expect(screen.getByText('Feature Content')).toBeInTheDocument();
  });

  test('does not render children when feature flag is disabled', () => {
    renderWithProvider(
      <FeatureFlag flag="TEST_FEATURE">
        <div>Feature Content</div>
      </FeatureFlag>,
      { 'TEST_FEATURE': false }
    );

    expect(screen.queryByText('Feature Content')).not.toBeInTheDocument();
  });

  test('renders fallback when feature flag is disabled and fallback is provided', () => {
    renderWithProvider(
      <FeatureFlag
        flag="TEST_FEATURE"
        fallback={<div>Fallback Content</div>}
      >
        <div>Feature Content</div>
      </FeatureFlag>,
      { 'TEST_FEATURE': false }
    );

    expect(screen.queryByText('Feature Content')).not.toBeInTheDocument();
    expect(screen.getByText('Fallback Content')).toBeInTheDocument();
  });

  test('renders children when all required flags are enabled', () => {
    renderWithProvider(
      <FeatureFlag requireAll={['TEST_FEATURE', 'PROFESSIONAL_FEATURE']}>
        <div>Feature Content</div>
      </FeatureFlag>,
      {
        'TEST_FEATURE': true,
        'PROFESSIONAL_FEATURE': true
      }
    );

    expect(screen.getByText('Feature Content')).toBeInTheDocument();
  });

  test('does not render children when not all required flags are enabled', () => {
    renderWithProvider(
      <FeatureFlag requireAll={['TEST_FEATURE', 'PROFESSIONAL_FEATURE']}>
        <div>Feature Content</div>
      </FeatureFlag>,
      {
        'TEST_FEATURE': true,
        'PROFESSIONAL_FEATURE': false
      }
    );

    expect(screen.queryByText('Feature Content')).not.toBeInTheDocument();
  });

  test('renders children when any required flags are enabled', () => {
    renderWithProvider(
      <FeatureFlag requireAny={['TEST_FEATURE', 'PROFESSIONAL_FEATURE']}>
        <div>Feature Content</div>
      </FeatureFlag>,
      {
        'TEST_FEATURE': false,
        'PROFESSIONAL_FEATURE': true
      }
    );

    expect(screen.getByText('Feature Content')).toBeInTheDocument();
  });

  test('does not render children when no required flags are enabled', () => {
    renderWithProvider(
      <FeatureFlag requireAny={['TEST_FEATURE', 'PROFESSIONAL_FEATURE']}>
        <div>Feature Content</div>
      </FeatureFlag>,
      {
        'TEST_FEATURE': false,
        'PROFESSIONAL_FEATURE': false
      }
    );

    expect(screen.queryByText('Feature Content')).not.toBeInTheDocument();
  });
});

describe('SubscriptionGate Component', () => {
  test('renders children when user has required subscription tier', () => {
    renderWithProvider(
      <SubscriptionGate requiredTier="professional">
        <div>Professional Content</div>
      </SubscriptionGate>,
      {},
      'professional'
    );

    expect(screen.getByText('Professional Content')).toBeInTheDocument();
  });

  test('shows upgrade prompt when user does not have required subscription tier', () => {
    renderWithProvider(
      <SubscriptionGate
        requiredTier="professional"
        featureName="Advanced Features"
        featureDescription="Access to advanced functionality"
      >
        <div>Professional Content</div>
      </SubscriptionGate>,
      {},
      'starter'
    );

    expect(screen.queryByText('Professional Content')).not.toBeInTheDocument();
    expect(screen.getByText(/Advanced Features Requires Upgrade/)).toBeInTheDocument();
    expect(screen.getByText('Upgrade Now')).toBeInTheDocument();
  });

  test('shows professional tier upgrade for starter users', () => {
    renderWithProvider(
      <SubscriptionGate
        requiredTier="professional"
        featureName="Professional Features"
      >
        <div>Professional Content</div>
      </SubscriptionGate>,
      {},
      'starter'
    );

    expect(screen.getByText(/Upgrade to Professional/)).toBeInTheDocument();
    expect(screen.getByText('$149')).toBeInTheDocument();
  });

  test('shows enterprise tier upgrade for professional users', () => {
    renderWithProvider(
      <SubscriptionGate
        requiredTier="enterprise"
        featureName="Enterprise Features"
      >
        <div>Enterprise Content</div>
      </SubscriptionGate>,
      {},
      'professional'
    );

    expect(screen.getByText(/Upgrade to Enterprise/)).toBeInTheDocument();
    expect(screen.getByText('$299')).toBeInTheDocument();
  });

  test('shows current and required tier information', () => {
    renderWithProvider(
      <SubscriptionGate
        requiredTier="enterprise"
        featureName="Enterprise Features"
      >
        <div>Enterprise Content</div>
      </SubscriptionGate>,
      {},
      'professional'
    );

    expect(screen.getByText(/Current: Professional/)).toBeInTheDocument();
    expect(screen.getByText(/Required: Enterprise/)).toBeInTheDocument();
  });

  test('renders custom upgrade component when provided', () => {
    const customUpgrade = <div>Custom Upgrade Message</div>;

    renderWithProvider(
      <SubscriptionGate
        requiredTier="professional"
        customUpgradeComponent={customUpgrade}
      >
        <div>Professional Content</div>
      </SubscriptionGate>,
      {},
      'starter'
    );

    expect(screen.getByText('Custom Upgrade Message')).toBeInTheDocument();
    expect(screen.queryByText('Upgrade Now')).not.toBeInTheDocument();
  });

  test('hides upgrade card when showUpgradeCard is false', () => {
    renderWithProvider(
      <SubscriptionGate
        requiredTier="professional"
        showUpgradeCard={false}
      >
        <div>Professional Content</div>
      </SubscriptionGate>,
      {},
      'starter'
    );

    expect(screen.queryByText(/Requires Upgrade/)).not.toBeInTheDocument();
  });
});

describe('ModuleGate Component', () => {
  test('renders children when user has required module', () => {
    renderWithProvider(
      <ModuleGate requiredModule="ai_assistant">
        <div>AI Content</div>
      </ModuleGate>,
      { 'AI_ASSISTANT_MODULE': true }
    );

    expect(screen.getByText('AI Content')).toBeInTheDocument();
  });

  test('shows module upgrade prompt when user does not have required module', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="ai_assistant"
        featureName="AI Features"
      >
        <div>AI Content</div>
      </ModuleGate>,
      { 'AI_ASSISTANT_MODULE': false }
    );

    expect(screen.queryByText('AI Content')).not.toBeInTheDocument();
    expect(screen.getByText(/AI Features Requires AI Assistant/)).toBeInTheDocument();
  });

  test('shows correct module information for HMS module', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="hms"
        featureName="Hospital Management"
      >
        <div>HMS Content</div>
      </ModuleGate>,
      { 'HMS_MODULE': false }
    );

    expect(screen.getByText(/Hospital Management Requires Hospital Management System/)).toBeInTheDocument();
    expect(screen.getByText('$30')).toBeInTheDocument();
    expect(screen.getByText('OPD & IPD Management')).toBeInTheDocument();
  });

  test('shows correct module information for AI Assistant module', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="ai_assistant"
        featureName="AI Features"
      >
        <div>AI Content</div>
      </ModuleGate>,
      { 'AI_ASSISTANT_MODULE': false }
    );

    expect(screen.getByText(/AI Features Requires AI Assistant/)).toBeInTheDocument();
    expect(screen.getByText('$50')).toBeInTheDocument();
    expect(screen.getByText('Diagnostic Suggestions')).toBeInTheDocument();
    expect(screen.getByText('Clinical Decision Support')).toBeInTheDocument();
  });

  test('shows correct module information for Dental module', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="dental"
        featureName="Dental Features"
      >
        <div>Dental Content</div>
      </ModuleGate>,
      { 'DENTAL_MODULE': false }
    );

    expect(screen.getByText(/Dental Features Requires Dental Practice Management/)).toBeInTheDocument();
    expect(screen.getByText('$25')).toBeInTheDocument();
    expect(screen.getByText('Dental Procedures Tracking')).toBeInTheDocument();
  });

  test('shows error for unknown module', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="unknown_module"
        featureName="Unknown Features"
      >
        <div>Unknown Content</div>
      </ModuleGate>
    );

    expect(screen.getByText(/Unknown module: unknown_module/)).toBeInTheDocument();
  });

  test('renders custom module component when provided', () => {
    const customModule = <div>Custom Module Message</div>;

    renderWithProvider(
      <ModuleGate
        requiredModule="ai_assistant"
        customModuleComponent={customModule}
      >
        <div>AI Content</div>
      </ModuleGate>,
      { 'AI_ASSISTANT_MODULE': false }
    );

    expect(screen.getByText('Custom Module Message')).toBeInTheDocument();
    expect(screen.queryByText('Add AI Assistant')).not.toBeInTheDocument();
  });

  test('hides module card when showModuleCard is false', () => {
    renderWithProvider(
      <ModuleGate
        requiredModule="ai_assistant"
        showModuleCard={false}
      >
        <div>AI Content</div>
      </ModuleGate>,
      { 'AI_ASSISTANT_MODULE': false }
    );

    expect(screen.queryByText(/Requires AI Assistant/)).not.toBeInTheDocument();
  });
});