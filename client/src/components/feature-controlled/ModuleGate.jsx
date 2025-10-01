/**
 * ModuleGate Component for Kleeoh Enterprise Medical Platform
 * Controls access to module-specific features
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Box, Paper, Typography, Button, Card, CardContent, Grid } from '@mui/material';
import {
  LocalHospital as HMSIcon,
  Healing as DentalIcon,
  LocalPharmacy as PharmacyIcon,
  Psychology as AIIcon,
  VideoCall as TelemedicineIcon,
  Assignment as OCRIcon
} from '@mui/icons-material';
import { useFeatureFlag } from '../../hooks/useFeatureFlag';

/**
 * ModuleGate component that controls access to module-specific features
 */
export const ModuleGate = ({
  requiredModule,
  children,
  showModuleCard = true,
  customModuleComponent = null,
  featureName = 'This feature'
}) => {
  // Check if the required module is enabled
  const hasModuleAccess = useFeatureFlag(`${requiredModule.toUpperCase()}_MODULE`);

  // If user has access, render children
  if (hasModuleAccess) {
    return children;
  }

  // If custom module component is provided, use it
  if (customModuleComponent) {
    return customModuleComponent;
  }

  // If not showing module card, return null
  if (!showModuleCard) {
    return null;
  }

  // Module information
  const moduleInfo = {
    hms: {
      name: 'Hospital Management System',
      price: '$30',
      icon: <HMSIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      description: 'Complete hospital operations management',
      features: [
        'OPD & IPD Management',
        'Appointment Scheduling',
        'Bed Management',
        'Doctor Performance Analytics',
        'Advanced Billing System'
      ]
    },
    dental: {
      name: 'Dental Practice Management',
      price: '$25',
      icon: <DentalIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
      description: 'Comprehensive dental practice solution',
      features: [
        'Dental Procedures Tracking',
        'Treatment Plans',
        'Orthodontic Management',
        'Dental Chart Management',
        'Recall System'
      ]
    },
    pharmacy: {
      name: 'Pharmacy Management',
      price: '$35',
      icon: <PharmacyIcon sx={{ fontSize: 40 }} />,
      color: '#7b1fa2',
      description: 'Advanced pharmacy operations',
      features: [
        'Inventory Management',
        'Supplier Management',
        'Prescription Dispensing',
        'Drug Interaction Checking',
        'Compliance Reporting'
      ]
    },
    ai_assistant: {
      name: 'AI Assistant',
      price: '$50',
      icon: <AIIcon sx={{ fontSize: 40 }} />,
      color: '#f57c00',
      description: 'AI-powered healthcare insights',
      features: [
        'Diagnostic Suggestions',
        'Clinical Decision Support',
        'Predictive Analytics',
        'Voice-to-Text Transcription',
        'Risk Assessment'
      ]
    },
    telemedicine: {
      name: 'Telemedicine',
      price: '$40',
      icon: <TelemedicineIcon sx={{ fontSize: 40 }} />,
      color: '#c2185b',
      description: 'Remote healthcare delivery',
      features: [
        'Video Consultations',
        'Remote Monitoring',
        'Digital Prescriptions',
        'Screen Sharing',
        'Session Recording'
      ]
    },
    ocr_pro: {
      name: 'OCR Pro',
      price: '$25',
      icon: <OCRIcon sx={{ fontSize: 40 }} />,
      color: '#5d4037',
      description: 'Advanced document processing',
      features: [
        'Insurance Card Scanning',
        'Prescription OCR',
        'Auto Data Population',
        'Bulk Document Processing',
        'Template Management'
      ]
    }
  };

  const module = moduleInfo[requiredModule.toLowerCase()];

  if (!module) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error">
          Unknown module: {requiredModule}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Box sx={{ mb: 3 }}>
          <Box
            sx={{
              display: 'inline-flex',
              p: 2,
              borderRadius: '50%',
              bgcolor: `${module.color}20`,
              color: module.color,
              mb: 2
            }}
          >
            {module.icon}
          </Box>

          <Typography variant="h5" component="h2" gutterBottom>
            {featureName} Requires {module.name}
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {module.description}
          </Typography>

          <Typography variant="h4" sx={{ color: module.color, mb: 2 }}>
            {module.price}
            <Typography component="span" variant="body2" color="text.secondary">
              /month
            </Typography>
          </Typography>
        </Box>

        <Card variant="outlined" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Module Features
            </Typography>
            <Grid container spacing={1}>
              {module.features.map((feature, index) => (
                <Grid item xs={12} key={index}>
                  <Typography variant="body2" sx={{ textAlign: 'left' }}>
                    ✓ {feature}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            sx={{ bgcolor: module.color, '&:hover': { bgcolor: `${module.color}dd` } }}
            onClick={() => {
              console.log('Add module:', requiredModule);
              // In real app: navigate to module purchase page
            }}
          >
            Add {module.name}
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => {
              console.log('Learn more about:', requiredModule);
              // In real app: show module details modal
            }}
          >
            Learn More
          </Button>
        </Box>

        <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Add this module to your subscription to unlock {featureName.toLowerCase()}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

ModuleGate.propTypes = {
  requiredModule: PropTypes.oneOf(['hms', 'dental', 'pharmacy', 'ai_assistant', 'telemedicine', 'ocr_pro']).isRequired,
  children: PropTypes.node.isRequired,
  showModuleCard: PropTypes.bool,
  customModuleComponent: PropTypes.node,
  featureName: PropTypes.string
};

export default ModuleGate;