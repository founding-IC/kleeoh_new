import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  EventNote,
  AccessTime,
  CheckCircle,
  Cancel,
  Refresh,
  TrendingUp,
  People
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';
import DashboardWidget from '../../DashboardWidget';

const AppointmentStatsWidget = ({ size = 'md', variant = 'default' }) => {
  const [loading, setLoading] = useState(false);
  const [appointmentData, setAppointmentData] = useState(null);
  const { organization } = useSelector(state => state.auth);
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');

  useEffect(() => {
    generateMockAppointmentData();
  }, [organization]);

  const generateMockAppointmentData = () => {
    setLoading(true);

    setTimeout(() => {
      const baseStats = {
        today: {
          total: Math.floor(Math.random() * 50) + 20,
          completed: Math.floor(Math.random() * 30) + 15,
          pending: Math.floor(Math.random() * 15) + 5,
          cancelled: Math.floor(Math.random() * 5) + 1,
          noShow: Math.floor(Math.random() * 3) + 1
        },
        thisWeek: {
          total: Math.floor(Math.random() * 300) + 150,
          completed: Math.floor(Math.random() * 200) + 100,
          avgWaitTime: Math.floor(Math.random() * 30) + 15,
          onTimePerformance: Math.floor(Math.random() * 20) + 75
        },
        upcoming: {
          nextHour: Math.floor(Math.random() * 8) + 2,
          next24Hours: Math.floor(Math.random() * 25) + 15,
          thisWeek: Math.floor(Math.random() * 80) + 40
        }
      };

      // Organization-specific adjustments
      if (organization?.org_type === 'hospital') {
        baseStats.today.total *= 2;
        baseStats.today.completed *= 2;
      } else if (organization?.org_type === 'clinic') {
        baseStats.today.total = Math.floor(baseStats.today.total * 0.6);
      }

      setAppointmentData(baseStats);
      setLoading(false);
    }, 1000);
  };

  const handleRefresh = () => {
    generateMockAppointmentData();
  };

  if (!appointmentData) {
    return (
      <DashboardWidget
        title="Appointment Statistics"
        loading={true}
        size={size}
      />
    );
  }

  const completionRate = Math.round((appointmentData.today.completed / appointmentData.today.total) * 100);
  const pendingRate = Math.round((appointmentData.today.pending / appointmentData.today.total) * 100);

  const renderBasicStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color="primary">
            {appointmentData.today.total}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Today's Total
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color="success.main">
            {appointmentData.today.completed}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Completed
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
          <Typography variant="body2" sx={{ minWidth: 80 }}>
            Progress
          </Typography>
          <LinearProgress
            variant="determinate"
            value={completionRate}
            sx={{ flexGrow: 1, mx: 1, height: 8, borderRadius: 4 }}
          />
          <Typography variant="body2" color="text.secondary">
            {completionRate}%
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );

  const renderAdvancedStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" color="primary">
            {appointmentData.today.total}
          </Typography>
          <Chip
            icon={<TrendingUp />}
            label={`${completionRate}% completed`}
            color="success"
            size="small"
          />
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <CheckCircle color="success" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{appointmentData.today.completed}</Typography>
          <Typography variant="caption">Completed</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <AccessTime color="warning" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{appointmentData.today.pending}</Typography>
          <Typography variant="caption">Pending</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Cancel color="error" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{appointmentData.today.cancelled}</Typography>
          <Typography variant="caption">Cancelled</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <People color="info" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{appointmentData.today.noShow}</Typography>
          <Typography variant="caption">No Show</Typography>
        </Box>
      </Grid>

      {hasAdvancedStats && (
        <>
          <Grid item xs={12}>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Weekly Performance
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Avg Wait Time
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {appointmentData.thisWeek.avgWaitTime} min
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    On-Time Performance
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    {appointmentData.thisWeek.onTimePerformance}%
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ mt: 1, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Upcoming Appointments
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2">Next Hour: {appointmentData.upcoming.nextHour}</Typography>
                  <Typography variant="body2">Next 24h: {appointmentData.upcoming.next24Hours}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2">This Week: {appointmentData.upcoming.thisWeek}</Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </>
      )}
    </Grid>
  );

  return (
    <DashboardWidget
      title="Appointment Statistics"
      subtitle={`${organization?.org_name || 'Medical Practice'} - Today's Schedule`}
      icon={EventNote}
      loading={loading}
      color="primary"
      size={size}
      actions={
        <Tooltip title="Refresh data">
          <IconButton size="small" onClick={handleRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>
      }
      testId="appointment-stats-widget"
    >
      {hasAdvancedStats ? renderAdvancedStats() : renderBasicStats()}
    </DashboardWidget>
  );
};

export default AppointmentStatsWidget;