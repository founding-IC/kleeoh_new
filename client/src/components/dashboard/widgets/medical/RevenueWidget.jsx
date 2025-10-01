import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  AttachMoney,
  TrendingUp,
  TrendingDown,
  AccountBalance
} from '@mui/icons-material';
import {
  Box,
  Typography,
  Grid,
  Chip,
  LinearProgress
} from '@mui/material';
import DashboardWidget from '../../DashboardWidget';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';

const RevenueWidget = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revenue, setRevenue] = useState({
    totalRevenue: 0,
    todayRevenue: 0,
    weekRevenue: 0,
    monthRevenue: 0,
    growth: 0,
    target: 0,
    targetProgress: 0
  });

  // Feature flags
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');
  const hasAdvancedRevenue = useFeatureFlag('REVENUE_ADVANCED_ANALYTICS');
  const hasTargetTracking = useFeatureFlag('REVENUE_TARGET_TRACKING');

  // User context
  const { user, organization } = useSelector(state => state.auth);

  useEffect(() => {
    if (hasRevenueWidget) {
      fetchRevenueData();
    }
  }, [hasRevenueWidget]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);

      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 800));

      const mockRevenue = generateMockRevenue();
      setRevenue(mockRevenue);
      setError(null);
    } catch (err) {
      setError('Failed to load revenue data');
      console.error('Revenue data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockRevenue = () => {
    const orgType = organization?.org_type || 'clinic';
    const subscriptionTier = organization?.subscription_tier || 'starter';

    // Generate realistic revenue data based on organization type
    const baseRevenue = {
      clinic: { daily: 2500, monthly: 75000 },
      hospital: { daily: 45000, monthly: 1350000 },
      dental_practice: { daily: 8500, monthly: 255000 },
      pharmacy: { daily: 12000, monthly: 360000 },
      multi_specialty: { daily: 75000, monthly: 2250000 }
    };

    const revenue = baseRevenue[orgType] || baseRevenue.clinic;
    const variance = 0.15; // 15% variance

    const todayRevenue = Math.floor(revenue.daily * (1 + (Math.random() - 0.5) * variance));
    const weekRevenue = Math.floor(todayRevenue * 7 * (1 + (Math.random() - 0.5) * 0.1));
    const monthRevenue = Math.floor(revenue.monthly * (1 + (Math.random() - 0.5) * variance));
    const totalRevenue = monthRevenue;

    const growth = Math.round((Math.random() * 30 - 5) * 10) / 10; // -5% to +25%
    const target = Math.floor(monthRevenue * 1.2);
    const targetProgress = Math.round((monthRevenue / target) * 100);

    return {
      totalRevenue,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      growth,
      target,
      targetProgress
    };
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    if (amount >= 10000000) { // 1 crore
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) { // 1 lakh
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) { // 1 thousand
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount}`;
  };

  const getTrendDirection = () => {
    if (revenue.growth > 5) return 'up';
    if (revenue.growth < -2) return 'down';
    return 'neutral';
  };

  // Don't render if feature flag is disabled
  if (!hasRevenueWidget) {
    return null;
  }

  return (
    <DashboardWidget
      title="Revenue Analytics"
      subtitle="Monthly Performance"
      value={formatCompactCurrency(revenue.monthRevenue)}
      icon={AttachMoney}
      loading={loading}
      error={error}
      trend={getTrendDirection()}
      trendPercentage={revenue.growth}
      color="success"
      size="medium"
      onRefresh={fetchRevenueData}
      testId="revenue-widget"
    >
      <Box>
        {/* Main Revenue Display */}
        <Typography
          variant="h3"
          component="div"
          color="success.main"
          fontWeight="bold"
          sx={{ mb: 2 }}
        >
          {formatCompactCurrency(revenue.monthRevenue)}
        </Typography>

        {/* Revenue Breakdown */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'primary.50', borderRadius: 1 }}>
              <Typography variant="h6" color="primary.main" fontWeight="bold">
                {formatCompactCurrency(revenue.todayRevenue)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Today
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'info.50', borderRadius: 1 }}>
              <Typography variant="h6" color="info.main" fontWeight="bold">
                {formatCompactCurrency(revenue.weekRevenue)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                This Week
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Target Progress (Feature Flag Controlled) */}
        {hasTargetTracking && (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="subtitle2">
                Monthly Target
              </Typography>
              <Typography variant="subtitle2" color="primary">
                {revenue.targetProgress}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(revenue.targetProgress, 100)}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  bgcolor: revenue.targetProgress >= 100 ? 'success.main' : 'primary.main'
                }
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              Target: {formatCompactCurrency(revenue.target)}
            </Typography>
          </Box>
        )}

        {/* Advanced Revenue Metrics (Feature Flag Controlled) */}
        {hasAdvancedRevenue && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Performance Metrics
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                size="small"
                label={`Growth: ${revenue.growth > 0 ? '+' : ''}${revenue.growth}%`}
                color={revenue.growth > 0 ? 'success' : revenue.growth < 0 ? 'error' : 'default'}
                variant="outlined"
                icon={revenue.growth > 0 ? <TrendingUp fontSize="small" /> : revenue.growth < 0 ? <TrendingDown fontSize="small" /> : <AccountBalance fontSize="small" />}
              />
              {hasTargetTracking && (
                <Chip
                  size="small"
                  label={revenue.targetProgress >= 100 ? 'Target Achieved' : `${revenue.targetProgress}% to Target`}
                  color={revenue.targetProgress >= 100 ? 'success' : revenue.targetProgress >= 80 ? 'warning' : 'default'}
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
        )}

        {/* Performance Summary */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mt: 2,
            p: 1,
            bgcolor: 'background.default',
            borderRadius: 1
          }}
        >
          {revenue.growth > 0 ? (
            <TrendingUp fontSize="small" color="success" />
          ) : revenue.growth < 0 ? (
            <TrendingDown fontSize="small" color="error" />
          ) : (
            <AccountBalance fontSize="small" color="action" />
          )}
          <Typography variant="body2" color="text.secondary">
            {revenue.growth > 5 ? 'Excellent' : revenue.growth > 0 ? 'Good' : revenue.growth < -5 ? 'Concerning' : 'Stable'} performance
            {revenue.growth !== 0 && ` (${Math.abs(revenue.growth)}% vs last month)`}
          </Typography>
        </Box>
      </Box>
    </DashboardWidget>
  );
};

export default RevenueWidget;