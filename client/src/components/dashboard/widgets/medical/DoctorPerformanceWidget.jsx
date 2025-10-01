import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Rating,
  LinearProgress
} from '@mui/material';
import {
  Person,
  TrendingUp,
  Star,
  Schedule,
  Refresh,
  MedicalServices,
  Groups,
  Analytics
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';
import DashboardWidget from '../../DashboardWidget';

const DoctorPerformanceWidget = ({ size = 'md', variant = 'default' }) => {
  const [loading, setLoading] = useState(false);
  const [performanceData, setPerformanceData] = useState(null);
  const { organization } = useSelector(state => state.auth);
  const hasAdvancedAnalytics = useFeatureFlag('ADVANCED_ANALYTICS');
  const hasPerformanceMetrics = useFeatureFlag('PERFORMANCE_METRICS');

  useEffect(() => {
    generateMockPerformanceData();
  }, [organization]);

  const generateMockPerformanceData = () => {
    setLoading(true);

    setTimeout(() => {
      const doctorNames = [
        'Dr. Rajesh Kumar', 'Dr. Priya Sharma', 'Dr. Amit Patel', 'Dr. Sunita Singh',
        'Dr. Vikram Gupta', 'Dr. Meera Joshi', 'Dr. Arjun Reddy', 'Dr. Kavya Nair'
      ];

      const specializations = [
        'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics',
        'Gynecology', 'General Medicine', 'Surgery', 'Dermatology'
      ];

      const doctors = doctorNames.slice(0, Math.floor(Math.random() * 6) + 3).map((name, index) => ({
        id: `doctor_${index}`,
        name,
        specialization: specializations[index % specializations.length],
        patientsToday: Math.floor(Math.random() * 25) + 5,
        avgConsultationTime: Math.floor(Math.random() * 10) + 15, // 15-25 minutes
        patientSatisfaction: +(Math.random() * 1.5 + 3.5).toFixed(1), // 3.5-5.0
        completionRate: Math.floor(Math.random() * 20) + 80, // 80-100%
        revenue: Math.floor(Math.random() * 15000) + 5000,
        efficiency: Math.floor(Math.random() * 30) + 70, // 70-100%
        experience: Math.floor(Math.random() * 15) + 5, // 5-20 years
        onTimePerformance: Math.floor(Math.random() * 25) + 75 // 75-100%
      }));

      // Sort by performance score (combination of metrics)
      doctors.forEach(doctor => {
        doctor.performanceScore = Math.round(
          (doctor.patientSatisfaction * 20) +
          (doctor.completionRate * 0.3) +
          (doctor.efficiency * 0.4) +
          (doctor.onTimePerformance * 0.3)
        );
      });

      doctors.sort((a, b) => b.performanceScore - a.performanceScore);

      const summary = {
        totalDoctors: doctors.length,
        activeDoctors: doctors.filter(d => d.patientsToday > 0).length,
        avgSatisfaction: +(doctors.reduce((sum, d) => sum + d.patientSatisfaction, 0) / doctors.length).toFixed(1),
        totalPatientsToday: doctors.reduce((sum, d) => sum + d.patientsToday, 0),
        totalRevenue: doctors.reduce((sum, d) => sum + d.revenue, 0),
        avgCompletionRate: Math.round(doctors.reduce((sum, d) => sum + d.completionRate, 0) / doctors.length),
        topPerformer: doctors[0],
        departmentPerformance: specializations.slice(0, 4).map(spec => ({
          department: spec,
          doctors: doctors.filter(d => d.specialization === spec).length,
          avgRating: +(doctors.filter(d => d.specialization === spec)
            .reduce((sum, d) => sum + d.patientSatisfaction, 0) /
            Math.max(doctors.filter(d => d.specialization === spec).length, 1)).toFixed(1),
          patients: doctors.filter(d => d.specialization === spec)
            .reduce((sum, d) => sum + d.patientsToday, 0)
        }))
      };

      setPerformanceData({ doctors, summary });
      setLoading(false);
    }, 1200);
  };

  const handleRefresh = () => {
    generateMockPerformanceData();
  };

  if (!performanceData) {
    return (
      <DashboardWidget
        title="Doctor Performance"
        loading={true}
        size={size}
      />
    );
  }

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'info';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const renderBasicStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color="primary">
            {performanceData.summary.activeDoctors}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Active Today
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Rating
              value={performanceData.summary.avgSatisfaction}
              precision={0.1}
              size="small"
              readOnly
            />
            <Typography variant="body2" sx={{ ml: 1 }}>
              {performanceData.summary.avgSatisfaction}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Avg Satisfaction
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Box sx={{ mt: 1 }}>
          <Typography variant="body2" gutterBottom>
            Completion Rate: {performanceData.summary.avgCompletionRate}%
          </Typography>
          <LinearProgress
            variant="determinate"
            value={performanceData.summary.avgCompletionRate}
            color={getPerformanceColor(performanceData.summary.avgCompletionRate)}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>
      </Grid>
    </Grid>
  );

  const renderAdvancedStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">
            {performanceData.summary.activeDoctors}/{performanceData.summary.totalDoctors}
          </Typography>
          <Chip
            icon={<Star />}
            label={`${performanceData.summary.avgSatisfaction} avg rating`}
            color="success"
            size="small"
          />
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Groups color="primary" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{performanceData.summary.totalPatientsToday}</Typography>
          <Typography variant="caption">Patients</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <TrendingUp color="success" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">₹{Math.round(performanceData.summary.totalRevenue / 1000)}K</Typography>
          <Typography variant="caption">Revenue</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Schedule color="info" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{performanceData.summary.avgCompletionRate}%</Typography>
          <Typography variant="caption">Completion</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Star color="warning" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{performanceData.summary.avgSatisfaction}</Typography>
          <Typography variant="caption">Rating</Typography>
        </Box>
      </Grid>

      {hasAdvancedAnalytics && (
        <>
          <Grid item xs={12}>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', borderRadius: 1, color: 'success.contrastText' }}>
              <Typography variant="subtitle2" gutterBottom>
                Top Performer Today
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 1, width: 32, height: 32 }}>
                  <Person sx={{ fontSize: 16 }} />
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight="bold">
                    {performanceData.summary.topPerformer.name}
                  </Typography>
                  <Typography variant="caption">
                    {performanceData.summary.topPerformer.specialization} •
                    {performanceData.summary.topPerformer.patientsToday} patients •
                    {performanceData.summary.topPerformer.patientSatisfaction}★
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
              Top Performers
            </Typography>
            <List dense sx={{ maxHeight: 180, overflow: 'auto' }}>
              {performanceData.doctors.slice(0, 4).map((doctor, index) => (
                <ListItem key={doctor.id} sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar sx={{
                      bgcolor: getPerformanceColor(doctor.performanceScore) + '.light',
                      width: 32,
                      height: 32
                    }}>
                      <Typography variant="caption" fontWeight="bold">
                        {index + 1}
                      </Typography>
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {doctor.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {doctor.specialization} • {doctor.patientsToday} patients • {doctor.patientSatisfaction}★
                      </Typography>
                    }
                  />
                  <Box textAlign="right">
                    <Chip
                      label={`${doctor.completionRate}%`}
                      color={getPerformanceColor(doctor.completionRate)}
                      size="small"
                      sx={{ fontSize: '0.75rem', height: 24 }}
                    />
                  </Box>
                </ListItem>
              ))}
            </List>
          </Grid>
        </>
      )}
    </Grid>
  );

  return (
    <DashboardWidget
      title="Doctor Performance"
      subtitle={`${organization?.org_name || 'Medical Center'} - Today's Metrics`}
      icon={MedicalServices}
      loading={loading}
      color="primary"
      size={size}
      actions={
        <Tooltip title="Refresh performance data">
          <IconButton size="small" onClick={handleRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>
      }
      testId="doctor-performance-widget"
    >
      {hasAdvancedAnalytics ? renderAdvancedStats() : renderBasicStats()}
    </DashboardWidget>
  );
};

export default DoctorPerformanceWidget;