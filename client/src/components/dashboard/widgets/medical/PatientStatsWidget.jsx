import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  People,
  PersonAdd,
  TrendingUp,
  AccessTime
} from '@mui/icons-material';
import {
  Box,
  Typography,
  Grid,
  Chip
} from '@mui/material';
import DashboardWidget from '../../DashboardWidget';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';

const PatientStatsWidget = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalPatients: 0,
    newPatientsToday: 0,
    newPatientsWeek: 0,
    activePatients: 0,
    growthRate: 0
  });

  // Feature flags
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');
  const hasGrowthMetrics = useFeatureFlag('PATIENT_GROWTH_METRICS');

  // User context
  const { user, organization } = useSelector(state => state.auth);

  useEffect(() => {
    fetchPatientStats();
  }, []);

  const fetchPatientStats = async () => {
    try {
      setLoading(true);

      // Simulate API call with mock data based on organization type
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockStats = generateMockStats();
      setStats(mockStats);
      setError(null);
    } catch (err) {
      setError('Failed to load patient statistics');
      console.error('Patient stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockStats = () => {
    const orgType = organization?.org_type || 'clinic';
    const subscriptionTier = organization?.subscription_tier || 'starter';

    // Generate realistic data based on organization type and subscription
    const baseStats = {
      clinic: { base: 150, daily: 3, weekly: 18 },
      hospital: { base: 2500, daily: 45, weekly: 280 },
      dental_practice: { base: 800, daily: 12, weekly: 75 },
      pharmacy: { base: 1200, daily: 35, weekly: 220 },
      multi_specialty: { base: 4500, daily: 85, weekly: 520 }
    };

    const stats = baseStats[orgType] || baseStats.clinic;
    const variance = 0.1; // 10% variance

    const totalPatients = Math.floor(stats.base * (1 + (Math.random() - 0.5) * variance));
    const newPatientsToday = Math.floor(stats.daily * (1 + (Math.random() - 0.5) * variance));
    const newPatientsWeek = Math.floor(stats.weekly * (1 + (Math.random() - 0.5) * variance));
    const activePatients = Math.floor(totalPatients * 0.85);
    const growthRate = Math.round((Math.random() * 20 - 5) * 10) / 10; // -5% to +15%

    return {
      totalPatients,
      newPatientsToday,
      newPatientsWeek,
      activePatients,
      growthRate
    };
  };

  const getTrendDirection = () => {
    if (stats.growthRate > 2) return 'up';
    if (stats.growthRate < -2) return 'down';
    return 'neutral';
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <DashboardWidget
      title="Patient Statistics"
      subtitle={`${organization?.org_name || 'Medical Practice'} Patient Data`}
      value={formatNumber(stats.totalPatients)}
      icon={People}
      loading={loading}
      error={error}
      trend={hasGrowthMetrics ? getTrendDirection() : null}
      trendPercentage={hasGrowthMetrics ? stats.growthRate : null}
      color="primary"
      size="medium"
      onRefresh={fetchPatientStats}
      testId="patient-stats-widget"
    >
      <Box>
        {/* Main Stats */}
        <Typography
          variant="h3"
          component="div"
          color="primary.main"
          fontWeight="bold"
          sx={{ mb: 2 }}
        >
          {formatNumber(stats.totalPatients)}
        </Typography>

        {/* Additional Stats Grid */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'success.50', borderRadius: 1 }}>
              <PersonAdd color="success" fontSize="small" />
              <Typography variant="h6" color="success.main" fontWeight="bold">
                {stats.newPatientsToday}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                New Today
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'info.50', borderRadius: 1 }}>
              <TrendingUp color="info" fontSize="small" />
              <Typography variant="h6" color="info.main" fontWeight="bold">
                {stats.newPatientsWeek}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                This Week
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Advanced Stats (Feature Flag Controlled) */}
        {hasAdvancedStats && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Advanced Metrics
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                size="small"
                label={`Active: ${formatNumber(stats.activePatients)}`}
                color="success"
                variant="outlined"
              />
              {hasGrowthMetrics && (
                <Chip
                  size="small"
                  label={`Growth: ${stats.growthRate > 0 ? '+' : ''}${stats.growthRate}%`}
                  color={stats.growthRate > 0 ? 'success' : stats.growthRate < 0 ? 'error' : 'default'}
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
        )}

        {/* Trend Information */}
        {hasGrowthMetrics && (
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
            <AccessTime fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {stats.growthRate > 0 ? 'Growing' : stats.growthRate < 0 ? 'Declining' : 'Stable'} patient base
              {stats.growthRate !== 0 && ` (${Math.abs(stats.growthRate)}% vs last month)`}
            </Typography>
          </Box>
        )}
      </Box>
    </DashboardWidget>
  );
};

export default PatientStatsWidget;