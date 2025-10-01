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
  Badge,
  Alert
} from '@mui/material';
import {
  Warning,
  Medication,
  Schedule,
  Refresh,
  Error,
  Info,
  LocalPharmacy,
  Inventory
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useFeatureFlag } from '../../../../hooks/useFeatureFlag';
import DashboardWidget from '../../DashboardWidget';

const ExpiryAlertsWidget = ({ size = 'md', variant = 'default' }) => {
  const [loading, setLoading] = useState(false);
  const [expiryData, setExpiryData] = useState(null);
  const { organization } = useSelector(state => state.auth);
  const hasPharmacyModule = useFeatureFlag('PHARMACY_MODULE');
  const hasAdvancedInventory = useFeatureFlag('PHARMACY_ADVANCED_INVENTORY');

  useEffect(() => {
    if (hasPharmacyModule) {
      generateMockExpiryData();
    }
  }, [organization, hasPharmacyModule]);

  const generateMockExpiryData = () => {
    setLoading(true);

    setTimeout(() => {
      // Mock medicine data with different expiry statuses
      const medicines = [
        'Paracetamol 500mg', 'Amoxicillin 250mg', 'Aspirin 75mg', 'Metformin 500mg',
        'Omeprazole 20mg', 'Lisinopril 10mg', 'Simvastatin 20mg', 'Amlodipine 5mg',
        'Doxycycline 100mg', 'Insulin Glargine', 'Salbutamol Inhaler', 'Diclofenac Gel',
        'Cough Syrup', 'Vitamin D3', 'Iron Tablets', 'Calcium Carbonate'
      ];

      const generateExpiryItems = (daysRange, count) => {
        return Array.from({ length: count }, (_, i) => {
          const daysToExpiry = Math.floor(Math.random() * daysRange) + 1;
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + daysToExpiry);

          return {
            id: `item_${Date.now()}_${i}`,
            name: medicines[Math.floor(Math.random() * medicines.length)],
            batch: `B${Math.floor(Math.random() * 9000) + 1000}`,
            quantity: Math.floor(Math.random() * 500) + 50,
            daysToExpiry,
            expiryDate: expiryDate.toISOString().split('T')[0],
            value: Math.floor(Math.random() * 5000) + 500,
            supplier: ['MedPharma Ltd', 'HealthSupply Co', 'PharmaCorp', 'MediSource'][Math.floor(Math.random() * 4)]
          };
        });
      };

      const expiryAlerts = {
        critical: generateExpiryItems(7, Math.floor(Math.random() * 5) + 2), // 0-7 days
        warning: generateExpiryItems(30, Math.floor(Math.random() * 8) + 3), // 8-30 days
        upcoming: generateExpiryItems(90, Math.floor(Math.random() * 12) + 5), // 31-90 days
        totalValue: 0,
        affectedProducts: 0
      };

      // Calculate totals
      const allItems = [...expiryAlerts.critical, ...expiryAlerts.warning, ...expiryAlerts.upcoming];
      expiryAlerts.totalValue = allItems.reduce((sum, item) => sum + item.value, 0);
      expiryAlerts.affectedProducts = allItems.length;

      // Summary statistics
      expiryAlerts.summary = {
        totalAlerts: allItems.length,
        criticalCount: expiryAlerts.critical.length,
        warningCount: expiryAlerts.warning.length,
        upcomingCount: expiryAlerts.upcoming.length,
        estimatedLoss: Math.floor(expiryAlerts.totalValue * 0.1), // 10% potential loss
        averageDaysToExpiry: Math.floor(allItems.reduce((sum, item) => sum + item.daysToExpiry, 0) / allItems.length)
      };

      setExpiryData(expiryAlerts);
      setLoading(false);
    }, 1000);
  };

  const handleRefresh = () => {
    generateMockExpiryData();
  };

  if (!hasPharmacyModule) {
    return (
      <DashboardWidget
        title="Expiry Alerts"
        subtitle="Pharmacy Module Required"
        icon={Warning}
        size={size}
      >
        <Box textAlign="center" py={3}>
          <Typography variant="body2" color="text.secondary">
            Enable Pharmacy Module to access inventory expiry tracking
          </Typography>
        </Box>
      </DashboardWidget>
    );
  }

  if (!expiryData) {
    return (
      <DashboardWidget
        title="Expiry Alerts"
        loading={true}
        size={size}
      />
    );
  }

  const getSeverityColor = (daysToExpiry) => {
    if (daysToExpiry <= 7) return 'error';
    if (daysToExpiry <= 30) return 'warning';
    return 'info';
  };

  const getSeverityIcon = (daysToExpiry) => {
    if (daysToExpiry <= 7) return <Error color="error" />;
    if (daysToExpiry <= 30) return <Warning color="warning" />;
    return <Info color="info" />;
  };

  const renderBasicStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Badge badgeContent={expiryData.critical.length} color="error">
            <Typography variant="h4" color="error">
              {expiryData.summary.totalAlerts}
            </Typography>
          </Badge>
          <Typography variant="caption" color="text.secondary">
            Total Alerts
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={6}>
        <Box textAlign="center">
          <Typography variant="h4" color="warning.main">
            {expiryData.critical.length}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Critical (≤7 days)
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12}>
        {expiryData.critical.length > 0 && (
          <Alert severity="error" sx={{ mt: 1 }}>
            <Typography variant="caption">
              {expiryData.critical.length} items expiring within 7 days
            </Typography>
          </Alert>
        )}
      </Grid>
    </Grid>
  );

  const renderAdvancedStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">
            {expiryData.summary.totalAlerts} Alerts
          </Typography>
          <Chip
            icon={<Warning />}
            label={`₹${(expiryData.estimatedLoss || 0).toLocaleString('en-IN')} at risk`}
            color="warning"
            size="small"
          />
        </Box>
      </Grid>

      <Grid item xs={4}>
        <Box textAlign="center">
          <Error color="error" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{expiryData.critical.length}</Typography>
          <Typography variant="caption">Critical</Typography>
        </Box>
      </Grid>

      <Grid item xs={4}>
        <Box textAlign="center">
          <Warning color="warning" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{expiryData.warning.length}</Typography>
          <Typography variant="caption">Warning</Typography>
        </Box>
      </Grid>

      <Grid item xs={4}>
        <Box textAlign="center">
          <Info color="info" sx={{ fontSize: 20, mb: 0.5 }} />
          <Typography variant="h6">{expiryData.upcoming.length}</Typography>
          <Typography variant="caption">Upcoming</Typography>
        </Box>
      </Grid>

      {hasAdvancedInventory && (
        <>
          <Grid item xs={12}>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Impact Analysis
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Total Value at Risk
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="error.main">
                    ₹{expiryData.totalValue.toLocaleString('en-IN')}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Estimated Loss
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="warning.main">
                    ₹{(expiryData.summary.estimatedLoss || 0).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
              Critical Items (≤7 days)
            </Typography>
            <List dense sx={{ maxHeight: 200, overflow: 'auto' }}>
              {expiryData.critical.slice(0, 5).map((item, index) => (
                <ListItem key={index} sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'error.light', width: 32, height: 32 }}>
                      <Medication sx={{ fontSize: 16 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {item.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        Batch: {item.batch} • Qty: {item.quantity} • {item.daysToExpiry} days
                      </Typography>
                    }
                  />
                  <Chip
                    label={`${item.daysToExpiry}d`}
                    color="error"
                    size="small"
                    sx={{ fontSize: '0.75rem', height: 24 }}
                  />
                </ListItem>
              ))}
              {expiryData.critical.length > 5 && (
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={
                      <Typography variant="caption" color="text.secondary" textAlign="center">
                        +{expiryData.critical.length - 5} more critical items
                      </Typography>
                    }
                  />
                </ListItem>
              )}
            </List>
          </Grid>
        </>
      )}
    </Grid>
  );

  return (
    <DashboardWidget
      title="Expiry Alerts"
      subtitle={`${organization?.org_name || 'Pharmacy'} - Inventory Monitoring`}
      icon={LocalPharmacy}
      loading={loading}
      color={expiryData.critical.length > 0 ? 'error' : expiryData.warning.length > 0 ? 'warning' : 'success'}
      size={size}
      actions={
        <Tooltip title="Refresh alerts">
          <IconButton size="small" onClick={handleRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>
      }
      testId="expiry-alerts-widget"
    >
      {hasAdvancedInventory ? renderAdvancedStats() : renderBasicStats()}
    </DashboardWidget>
  );
};

export default ExpiryAlertsWidget;