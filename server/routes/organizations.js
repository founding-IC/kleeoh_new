/**
 * Organization management routes for Kleeoh Enterprise Medical Platform
 * Handles subscription management, feature flags, and organization settings
 */

import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from './auth.js';
import featureFlagService from '../services/featureFlagService.js';
import { injectFeatureFlags } from '../middleware/featureFlag.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(injectFeatureFlags);

// Get current organization details
router.get('/current', async (req, res) => {
  try {
    const orgId = req.user.org_id;

    const orgQuery = `
      SELECT
        o.*,
        s.plan_type,
        s.plan_price,
        s.billing_cycle,
        s.current_period_start,
        s.current_period_end,
        s.payment_status,
        s.active_addons,
        s.monthly_credits,
        s.credits_used,
        s.next_billing_date
      FROM organizations o
      LEFT JOIN subscriptions s ON o.id = s.org_id AND s.status = 'active'
      WHERE o.id = $1
    `;

    const result = await query(orgQuery, [orgId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Organization not found',
        message: 'Organization not found'
      });
    }

    const org = result.rows[0];

    // Calculate usage statistics
    const usageQuery = `
      SELECT
        COUNT(CASE WHEN p.status = 'Active' THEN 1 END) as patients_count,
        COUNT(CASE WHEN u.status = 'active' THEN 1 END) as users_count
      FROM patients p
      FULL OUTER JOIN users u ON p.org_id = u.org_id
      WHERE p.org_id = $1 OR u.org_id = $1
    `;

    const usageResult = await query(usageQuery, [orgId]);
    const usage = usageResult.rows[0];

    // Get feature usage stats
    const featureUsageQuery = `
      SELECT
        flag_name,
        COUNT(*) as usage_count,
        DATE_TRUNC('month', used_at) as month
      FROM feature_usage_log
      WHERE org_id = $1
        AND used_at >= DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY flag_name, DATE_TRUNC('month', used_at)
      ORDER BY usage_count DESC
      LIMIT 10
    `;

    const featureUsageResult = await query(featureUsageQuery, [orgId]);

    const organizationData = {
      id: org.id,
      orgCode: org.org_code,
      orgName: org.org_name,
      orgType: org.org_type,
      subscriptionTier: org.subscription_tier,
      subscriptionStatus: org.subscription_status,
      trialEndsAt: org.trial_ends_at,
      enabledModules: org.enabled_modules || [],
      featureFlags: org.feature_flags || {},
      usageLimits: org.usage_limits || {},
      contact: {
        email: org.email,
        phone: org.phone,
        website: org.website
      },
      address: {
        line1: org.address_line1,
        line2: org.address_line2,
        city: org.city,
        state: org.state,
        country: org.country,
        pincode: org.pincode
      },
      branding: {
        logoUrl: org.logo_url,
        primaryColor: org.primary_color,
        secondaryColor: org.secondary_color
      },
      subscription: {
        planType: org.plan_type,
        planPrice: org.plan_price,
        billingCycle: org.billing_cycle,
        currentPeriodStart: org.current_period_start,
        currentPeriodEnd: org.current_period_end,
        paymentStatus: org.payment_status,
        activeAddons: org.active_addons || [],
        monthlyCredits: org.monthly_credits || {},
        creditsUsed: org.credits_used || {},
        nextBillingDate: org.next_billing_date
      },
      usage: {
        patients: parseInt(usage.patients_count) || 0,
        users: parseInt(usage.users_count) || 0,
        featureUsage: featureUsageResult.rows
      },
      createdAt: org.created_at,
      updatedAt: org.updated_at
    };

    res.json({
      success: true,
      data: {
        organization: organizationData
      }
    });

  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch organization',
      message: error.message
    });
  }
});

// Get organization feature flags
router.get('/features', async (req, res) => {
  try {
    const orgId = req.user.org_id;

    // Get comprehensive feature flags from service
    const featureFlags = await featureFlagService.getOrgFeatureFlags(orgId);

    // Get feature usage statistics
    const usageStatsQuery = `
      SELECT
        flag_name,
        COUNT(*) as total_uses,
        COUNT(*) FILTER (WHERE used_at >= CURRENT_DATE - INTERVAL '30 days') as uses_last_30_days,
        COUNT(*) FILTER (WHERE used_at >= CURRENT_DATE - INTERVAL '7 days') as uses_last_7_days,
        MAX(used_at) as last_used
      FROM feature_usage_log
      WHERE org_id = $1
      GROUP BY flag_name
      ORDER BY total_uses DESC
    `;

    const usageStatsResult = await query(usageStatsQuery, [orgId]);
    const usageStats = usageStatsResult.rows.reduce((acc, row) => {
      acc[row.flag_name] = {
        totalUses: parseInt(row.total_uses),
        usesLast30Days: parseInt(row.uses_last_30_days),
        usesLast7Days: parseInt(row.uses_last_7_days),
        lastUsed: row.last_used
      };
      return acc;
    }, {});

    // Get available upgrade options
    const upgradeOptions = getUpgradeOptions(featureFlags.tier);

    res.json({
      success: true,
      data: {
        featureFlags,
        usageStats,
        upgradeOptions
      }
    });

  } catch (error) {
    console.error('Get features error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch features',
      message: error.message
    });
  }
});

// Get subscription details and billing history
router.get('/subscription', async (req, res) => {
  try {
    const orgId = req.user.org_id;

    const subscriptionQuery = `
      SELECT
        s.*,
        o.org_name,
        o.subscription_tier
      FROM subscriptions s
      JOIN organizations o ON s.org_id = o.id
      WHERE s.org_id = $1 AND s.status = 'active'
      ORDER BY s.created_at DESC
      LIMIT 1
    `;

    const result = await query(subscriptionQuery, [orgId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active subscription found',
        message: 'No active subscription found for this organization'
      });
    }

    const subscription = result.rows[0];

    // Mock billing history - in production this would come from payment provider
    const billingHistory = [
      {
        id: 1,
        date: '2024-09-01',
        amount: 149.00,
        status: 'paid',
        description: 'Professional Plan - Monthly',
        invoiceUrl: '/invoices/INV-001'
      },
      {
        id: 2,
        date: '2024-08-01',
        amount: 149.00,
        status: 'paid',
        description: 'Professional Plan - Monthly',
        invoiceUrl: '/invoices/INV-002'
      }
    ];

    // Calculate usage vs limits
    const usageLimits = subscription.monthly_credits || {};
    const usageActual = subscription.credits_used || {};
    const usagePercentage = {};

    Object.keys(usageLimits).forEach(key => {
      const limit = usageLimits[key];
      const used = usageActual[key] || 0;
      usagePercentage[key] = limit === 'unlimited' ? 0 : (used / limit) * 100;
    });

    const subscriptionData = {
      id: subscription.id,
      orgName: subscription.org_name,
      subscriptionId: subscription.subscription_id,
      planType: subscription.plan_type,
      planPrice: subscription.plan_price,
      billingCycle: subscription.billing_cycle,
      status: subscription.status,
      currentPeriodStart: subscription.current_period_start,
      currentPeriodEnd: subscription.current_period_end,
      nextBillingDate: subscription.next_billing_date,
      paymentStatus: subscription.payment_status,
      autoRenewal: subscription.auto_renewal,
      activeAddons: subscription.active_addons || [],
      addonTotal: subscription.addon_total,
      monthlyCredits: usageLimits,
      creditsUsed: usageActual,
      usagePercentage,
      overage: subscription.overage_charges || 0,
      billingHistory,
      createdAt: subscription.created_at
    };

    res.json({
      success: true,
      data: {
        subscription: subscriptionData
      }
    });

  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch subscription',
      message: error.message
    });
  }
});

// Update organization settings
router.put('/settings', async (req, res) => {
  try {
    const orgId = req.user.org_id;
    const {
      orgName,
      email,
      phone,
      website,
      address,
      branding,
      workingHours,
      notificationPreferences
    } = req.body;

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    let paramIndex = 1;

    if (orgName) {
      updateFields.push(`org_name = $${paramIndex}`);
      updateValues.push(orgName);
      paramIndex++;
    }

    if (email) {
      updateFields.push(`email = $${paramIndex}`);
      updateValues.push(email);
      paramIndex++;
    }

    if (phone) {
      updateFields.push(`phone = $${paramIndex}`);
      updateValues.push(phone);
      paramIndex++;
    }

    if (website) {
      updateFields.push(`website = $${paramIndex}`);
      updateValues.push(website);
      paramIndex++;
    }

    if (address) {
      if (address.line1) {
        updateFields.push(`address_line1 = $${paramIndex}`);
        updateValues.push(address.line1);
        paramIndex++;
      }
      if (address.line2) {
        updateFields.push(`address_line2 = $${paramIndex}`);
        updateValues.push(address.line2);
        paramIndex++;
      }
      if (address.city) {
        updateFields.push(`city = $${paramIndex}`);
        updateValues.push(address.city);
        paramIndex++;
      }
      if (address.state) {
        updateFields.push(`state = $${paramIndex}`);
        updateValues.push(address.state);
        paramIndex++;
      }
      if (address.pincode) {
        updateFields.push(`pincode = $${paramIndex}`);
        updateValues.push(address.pincode);
        paramIndex++;
      }
    }

    if (branding) {
      if (branding.primaryColor) {
        updateFields.push(`primary_color = $${paramIndex}`);
        updateValues.push(branding.primaryColor);
        paramIndex++;
      }
      if (branding.secondaryColor) {
        updateFields.push(`secondary_color = $${paramIndex}`);
        updateValues.push(branding.secondaryColor);
        paramIndex++;
      }
      if (branding.logoUrl) {
        updateFields.push(`logo_url = $${paramIndex}`);
        updateValues.push(branding.logoUrl);
        paramIndex++;
      }
    }

    if (workingHours) {
      updateFields.push(`working_hours = $${paramIndex}`);
      updateValues.push(JSON.stringify(workingHours));
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update',
        message: 'Please provide valid fields to update'
      });
    }

    updateFields.push(`updated_at = NOW()`);
    updateValues.push(orgId);

    const updateQuery = `
      UPDATE organizations
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(updateQuery, updateValues);

    res.json({
      success: true,
      message: 'Organization settings updated successfully',
      data: {
        organization: result.rows[0]
      }
    });

  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update organization',
      message: error.message
    });
  }
});

// Get upgrade options based on current tier
function getUpgradeOptions(currentTier) {
  const plans = {
    starter: {
      next: 'professional',
      features: ['All HMS modules', 'Patient photo upload', 'QR code generation', '2000 patient limit'],
      price: 149
    },
    professional: {
      next: 'enterprise',
      features: ['AI insights', 'Advanced analytics', 'Telemedicine', 'Unlimited patients'],
      price: 299
    },
    enterprise: {
      next: 'multi_location',
      features: ['White label branding', 'API access', 'Multi-location support', 'Unlimited everything'],
      price: 499
    }
  };

  return plans[currentTier] || null;
}

// Request subscription upgrade
router.post('/upgrade', async (req, res) => {
  try {
    const orgId = req.user.org_id;
    const { targetPlan, addons = [] } = req.body;

    // Validate target plan
    const validPlans = ['professional', 'enterprise', 'multi_location'];
    if (!validPlans.includes(targetPlan)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid plan',
        message: 'Please select a valid plan'
      });
    }

    // Get current subscription
    const currentSub = await query(
      'SELECT plan_type FROM subscriptions WHERE org_id = $1 AND status = $2',
      [orgId, 'active']
    );

    if (currentSub.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No active subscription found'
      });
    }

    // Mock upgrade process - in production this would integrate with payment provider
    const upgradeRequest = {
      id: `UPG_${Date.now()}`,
      orgId,
      currentPlan: currentSub.rows[0].plan_type,
      targetPlan,
      addons,
      requestedAt: new Date().toISOString(),
      status: 'pending',
      estimatedEffectiveDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };

    res.json({
      success: true,
      message: 'Upgrade request submitted successfully',
      data: {
        upgradeRequest
      }
    });

  } catch (error) {
    console.error('Subscription upgrade error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process upgrade',
      message: error.message
    });
  }
});

// Get usage analytics
router.get('/usage-analytics', async (req, res) => {
  try {
    const orgId = req.user.org_id;
    const { period = '30' } = req.query;

    // Feature usage over time
    const featureUsageQuery = `
      SELECT
        DATE_TRUNC('day', used_at) as date,
        flag_name,
        COUNT(*) as usage_count
      FROM feature_usage_log
      WHERE org_id = $1
        AND used_at >= CURRENT_DATE - INTERVAL '${period} days'
      GROUP BY DATE_TRUNC('day', used_at), flag_name
      ORDER BY date DESC, usage_count DESC
    `;

    const featureUsageResult = await query(featureUsageQuery, [orgId]);

    // Most used features
    const topFeaturesQuery = `
      SELECT
        flag_name,
        COUNT(*) as total_usage,
        COUNT(DISTINCT DATE_TRUNC('day', used_at)) as days_used
      FROM feature_usage_log
      WHERE org_id = $1
        AND used_at >= CURRENT_DATE - INTERVAL '${period} days'
      GROUP BY flag_name
      ORDER BY total_usage DESC
      LIMIT 10
    `;

    const topFeaturesResult = await query(topFeaturesQuery, [orgId]);

    const usageAnalytics = {
      period: `${period} days`,
      featureUsageOverTime: featureUsageResult.rows,
      topFeatures: topFeaturesResult.rows,
      summary: {
        totalFeatureUses: featureUsageResult.rows.reduce((sum, row) => sum + parseInt(row.usage_count), 0),
        uniqueFeaturesUsed: [...new Set(featureUsageResult.rows.map(row => row.flag_name))].length,
        averageDailyUsage: Math.round(featureUsageResult.rows.reduce((sum, row) => sum + parseInt(row.usage_count), 0) / parseInt(period))
      }
    };

    res.json({
      success: true,
      data: usageAnalytics
    });

  } catch (error) {
    console.error('Usage analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch usage analytics',
      message: error.message
    });
  }
});

export default router;