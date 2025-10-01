import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  Grid,
  Container,
  Typography,
  Box,
  Alert,
  Paper,
  Chip
} from '@mui/material';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

// Dashboard Types
import SuperAdminDashboard from './dashboards/SuperAdminDashboard';
import HospitalDashboard from './dashboards/HospitalDashboard';
import DentalDashboard from './dashboards/DentalDashboard';
import PharmacyDashboard from './dashboards/PharmacyDashboard';
import ClinicDashboard from './dashboards/ClinicDashboard';
import DoctorDashboard from './dashboards/DoctorDashboard';
import NurseDashboard from './dashboards/NurseDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

// Hooks
import { useFeatureFlag } from '../../hooks/useFeatureFlag';

const DashboardLayout = () => {
  const { user, organization } = useSelector(state => state.auth);

  // Feature flags
  const hasAdvancedDashboard = useFeatureFlag('DASHBOARD_ADVANCED_ANALYTICS');
  const hasCustomDashboard = useFeatureFlag('DASHBOARD_CUSTOMIZATION');

  // Determine which dashboard to show based on user role and organization type
  const dashboardConfig = useMemo(() => {
    if (!user || !organization) {
      return { component: null, title: 'Loading...', subtitle: '' };
    }

    const { role } = user;
    const { org_type, subscription_tier } = organization;

    // Super Admin gets access to all dashboards for testing
    if (role === 'super_admin') {
      return {
        component: SuperAdminDashboard,
        title: 'Super Admin Dashboard',
        subtitle: 'Complete system overview and testing interface',
        testingMode: true
      };
    }

    // Organization-specific admin dashboards
    if (role === 'admin') {
      switch (org_type) {
        case 'hospital':
          return {
            component: HospitalDashboard,
            title: 'Hospital Administration',
            subtitle: 'Hospital management and analytics'
          };
        case 'dental_practice':
          return {
            component: DentalDashboard,
            title: 'Dental Practice Management',
            subtitle: 'Dental clinic administration'
          };
        case 'pharmacy':
          return {
            component: PharmacyDashboard,
            title: 'Pharmacy Management',
            subtitle: 'Pharmacy operations and inventory'
          };
        case 'clinic':
          return {
            component: ClinicDashboard,
            title: 'Clinic Management',
            subtitle: 'Clinic administration and patient care'
          };
        case 'multi_specialty':
          return {
            component: HospitalDashboard, // Multi-specialty uses hospital dashboard
            title: 'Multi-Specialty Hospital',
            subtitle: 'Comprehensive medical facility management'
          };
        default:
          return {
            component: AdminDashboard,
            title: 'Administration Dashboard',
            subtitle: 'General administrative interface'
          };
      }
    }

    // Role-specific dashboards
    switch (role) {
      case 'doctor':
      case 'dentist':
        return {
          component: DoctorDashboard,
          title: `${role === 'dentist' ? 'Dental' : 'Medical'} Practice`,
          subtitle: 'Patient care and clinical management'
        };

      case 'nurse':
        return {
          component: NurseDashboard,
          title: 'Nursing Dashboard',
          subtitle: 'Patient care and clinical support'
        };

      case 'pharmacist':
        return {
          component: PharmacyDashboard,
          title: 'Pharmacy Operations',
          subtitle: 'Medication management and dispensing'
        };

      // Fallback for other roles based on organization type
      default:
        switch (org_type) {
          case 'hospital':
          case 'multi_specialty':
            return {
              component: HospitalDashboard,
              title: 'Hospital Dashboard',
              subtitle: 'Medical facility overview'
            };
          case 'dental_practice':
            return {
              component: DentalDashboard,
              title: 'Dental Dashboard',
              subtitle: 'Dental practice overview'
            };
          case 'pharmacy':
            return {
              component: PharmacyDashboard,
              title: 'Pharmacy Dashboard',
              subtitle: 'Pharmacy overview'
            };
          default:
            return {
              component: ClinicDashboard,
              title: 'Medical Dashboard',
              subtitle: 'Healthcare practice overview'
            };
        }
    }
  }, [user, organization]);

  const DashboardComponent = dashboardConfig.component;

  if (!user || !organization) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">
          Loading dashboard configuration...
        </Alert>
      </Container>
    );
  }

  if (!DashboardComponent) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          Dashboard configuration error. Please contact support.
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>{dashboardConfig.title} - Kleeoh</title>
        <meta name="description" content={dashboardConfig.subtitle} />
      </Helmet>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Dashboard Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                  {dashboardConfig.title}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  {dashboardConfig.subtitle}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {/* Organization Info */}
                <Chip
                  label={organization.org_name}
                  color="primary"
                  variant="outlined"
                  size="small"
                />

                {/* Subscription Tier */}
                <Chip
                  label={organization.subscription_tier?.toUpperCase()}
                  color={
                    organization.subscription_tier === 'enterprise' ? 'success' :
                    organization.subscription_tier === 'professional' ? 'info' :
                    organization.subscription_tier === 'multi_location' ? 'secondary' :
                    'default'
                  }
                  size="small"
                />

                {/* Testing Mode Indicator */}
                {dashboardConfig.testingMode && (
                  <Chip
                    label="TESTING MODE"
                    color="warning"
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                  />
                )}
              </Box>
            </Box>

            {/* User Welcome */}
            <Paper
              sx={{
                p: 2,
                bgcolor: 'primary.50',
                border: '1px solid',
                borderColor: 'primary.200'
              }}
            >
              <Typography variant="body1" color="primary.main">
                Welcome back, <strong>{user.full_name || user.username}</strong>!
                {' '}({user.role?.replace('_', ' ')})
              </Typography>
              {hasAdvancedDashboard && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Your dashboard is customized based on your role and organization settings.
                </Typography>
              )}
            </Paper>
          </Box>
        </motion.div>

        {/* Dashboard Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <DashboardComponent />
        </motion.div>

        {/* Feature Flags Debug Info (Super Admin Only) */}
        {dashboardConfig.testingMode && import.meta.env.DEV && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Box sx={{ mt: 4 }}>
              <Paper sx={{ p: 2, bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.200' }}>
                <Typography variant="subtitle2" color="warning.dark" gutterBottom>
                  Debug Information (Development Mode)
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  User Role: {user.role} | Organization Type: {organization.org_type} | Subscription: {organization.subscription_tier}
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div">
                  Advanced Dashboard: {hasAdvancedDashboard ? 'Enabled' : 'Disabled'} |
                  Custom Dashboard: {hasCustomDashboard ? 'Enabled' : 'Disabled'}
                </Typography>
              </Paper>
            </Box>
          </motion.div>
        )}
      </Container>
    </>
  );
};

export default DashboardLayout;