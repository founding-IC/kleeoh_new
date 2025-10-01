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
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import {
  Hotel,
  PersonAdd,
  PersonRemove,
  Refresh,
  Warning,
  CheckCircle,
  Schedule,
  LocalHospital
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';
import DashboardWidget from '../../DashboardWidget';

const BedOccupancyWidget = ({ size = 'md', variant = 'default' }) => {
  const [loading, setLoading] = useState(false);
  const [bedData, setBedData] = useState(null);
  const { organization } = useSelector(state => state.auth);
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');
  const hasIPDModule = useFeatureFlag('HMS_IPD_PAGE');

  useEffect(() => {
    generateMockBedData();
  }, [organization]);

  const generateMockBedData = () => {
    setLoading(true);

    setTimeout(() => {
      // Determine bed capacity based on organization type
      let totalBeds = 20;
      if (organization?.org_type === 'hospital') {
        totalBeds = Math.floor(Math.random() * 100) + 80; // 80-180 beds
      } else if (organization?.org_type === 'clinic') {
        totalBeds = Math.floor(Math.random() * 10) + 5; // 5-15 beds
      }

      const occupiedBeds = Math.floor(Math.random() * (totalBeds * 0.8)) + Math.floor(totalBeds * 0.4);
      const availableBeds = totalBeds - occupiedBeds;
      const maintenanceBeds = Math.floor(Math.random() * 3);
      const reservedBeds = Math.floor(Math.random() * 5) + 2;

      const bedStats = {
        total: totalBeds,
        occupied: occupiedBeds,
        available: availableBeds - maintenanceBeds - reservedBeds,
        maintenance: maintenanceBeds,
        reserved: reservedBeds,
        occupancyRate: Math.round((occupiedBeds / totalBeds) * 100),
        avgLengthOfStay: Math.floor(Math.random() * 5) + 3, // 3-8 days
        admissionsToday: Math.floor(Math.random() * 8) + 2,
        dischargesPlanned: Math.floor(Math.random() * 6) + 1,
        criticalPatients: Math.floor(Math.random() * 5) + 1,
        departments: [
          {
            name: 'General Ward',
            total: Math.floor(totalBeds * 0.4),
            occupied: Math.floor(totalBeds * 0.35),
            type: 'general'
          },
          {
            name: 'ICU',
            total: Math.floor(totalBeds * 0.15),
            occupied: Math.floor(totalBeds * 0.12),
            type: 'critical'
          },
          {
            name: 'Private Rooms',
            total: Math.floor(totalBeds * 0.25),
            occupied: Math.floor(totalBeds * 0.18),
            type: 'private'
          },
          {
            name: 'Emergency',
            total: Math.floor(totalBeds * 0.2),
            occupied: Math.floor(totalBeds * 0.15),
            type: 'emergency'
          }
        ]
      };

      setBedData(bedStats);
      setLoading(false);
    }, 1200);
  };

  const handleRefresh = () => {
    generateMockBedData();
  };

  if (!hasIPDModule) {
    return (
      <DashboardWidget
        title="Bed Occupancy"
        subtitle="IPD Module Required"
        icon={Hotel}
        size={size}
      >
        <Box textAlign="center" py={3}>
          <Typography variant="body2" color="text.secondary">
            Upgrade to Professional or Enterprise to access bed management features
          </Typography>
        </Box>
      </DashboardWidget>
    );
  }

  if (!bedData) {
    return (
      <DashboardWidget
        title="Bed Occupancy"
        loading={true}
        size={size}
      />
    );
  }

  const getOccupancyColor = (rate) => {
    if (rate >= 90) return 'error';
    if (rate >= 75) return 'warning';
    if (rate >= 50) return 'success';
    return 'info';
  };

  const occupancyColor = getOccupancyColor(bedData.occupancyRate);

  const renderBasicStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color="primary">
            {bedData.occupied}/{bedData.total}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Beds Occupied
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color={`${occupancyColor}.main`}>
            {bedData.occupancyRate}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Occupancy Rate
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
          <Typography variant="body2" sx={{ minWidth: 80 }}>
            Capacity
          </Typography>
          <LinearProgress
            variant="determinate"
            value={bedData.occupancyRate}
            color={occupancyColor}
            sx={{ flexGrow: 1, mx: 1, height: 8, borderRadius: 4 }}
          />
          <Typography variant="body2" color="text.secondary">
            {bedData.available} available
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );

  const renderAdvancedStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">
            {bedData.occupied}/{bedData.total}
          </Typography>
          <Chip
            icon={bedData.occupancyRate >= 90 ? <Warning /> : <CheckCircle />}
            label={`${bedData.occupancyRate}% occupied`}
            color={occupancyColor}
            size="small"
          />
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <CheckCircle color="success" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{bedData.available}</Typography>
          <Typography variant="caption">Available</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Hotel color="primary" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{bedData.occupied}</Typography>
          <Typography variant="caption">Occupied</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Schedule color="warning" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{bedData.reserved}</Typography>
          <Typography variant="caption">Reserved</Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box textAlign="center">
          <Warning color="error" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{bedData.maintenance}</Typography>
          <Typography variant="caption">Maintenance</Typography>
        </Box>
      </Grid>

      {hasAdvancedStats && (
        <>
          <Grid item xs={12}>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Today's Activity
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Admissions
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="info.main">
                    {bedData.admissionsToday}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Planned Discharges
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    {bedData.dischargesPlanned}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Avg Stay
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {bedData.avgLengthOfStay} days
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
              Department Breakdown
            </Typography>
            {bedData.departments.map((dept, index) => (
              <Box key={index} sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption">{dept.name}</Typography>
                  <Typography variant="caption">
                    {dept.occupied}/{dept.total}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(dept.occupied / dept.total) * 100}
                  color={dept.type === 'critical' ? 'error' : dept.type === 'emergency' ? 'warning' : 'info'}
                  sx={{ height: 4, borderRadius: 2 }}
                />
              </Box>
            ))}
          </Grid>
        </>
      )}
    </Grid>
  );

  return (
    <DashboardWidget
      title="Bed Occupancy"
      subtitle={`${organization?.org_name || 'Hospital'} - Real-time Status`}
      icon={Hotel}
      loading={loading}
      color={occupancyColor}
      size={size}
      actions={
        <Tooltip title="Refresh data">
          <IconButton size="small" onClick={handleRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>
      }
      testId="bed-occupancy-widget"
    >
      {hasAdvancedStats ? renderAdvancedStats() : renderBasicStats()}
    </DashboardWidget>
  );
};

export default BedOccupancyWidget;