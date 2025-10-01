import React, { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Chip,
  Avatar,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  AppBar
} from '@mui/material';
import {
  RecordVoiceOver,
  PhotoCamera,
  Psychology,
  QrCode,
  Mic,
  Scanner,
  AutoAwesome,
  Emergency,
  TrendingUp,
  Speed,
  HealthAndSafety,
  Language,
  CheckCircle
} from '@mui/icons-material';

import AIVoiceToForms from '../../components/ai/AIVoiceToForms';
import SmartPhotoOCR from '../../components/ai/SmartPhotoOCR';
import AIClinicalAssistant from '../../components/ai/AIClinicalAssistant';
import EmergencyQRHealth from '../../components/ai/EmergencyQRHealth';

const AIShowcase = () => {
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  const aiFeatures = [
    {
      id: 'voice-forms',
      title: 'AI Voice-to-Medical-Forms',
      subtitle: 'Multi-language Voice Recognition',
      description: 'Revolutionary voice recognition system supporting 8+ Indian languages including Hindi, Gujarati, and English. Automatically fills medical forms through voice commands.',
      icon: <RecordVoiceOver sx={{ fontSize: 40, color: '#2E7D32' }} />,
      color: '#E8F5E8',
      benefits: [
        '8+ Indian language support',
        'Medical terminology recognition',
        'Real-time form filling',
        'Voice command processing',
        'Automatic data validation'
      ],
      component: AIVoiceToForms,
      stats: { accuracy: '95%', languages: '8+', speed: '3x faster' }
    },
    {
      id: 'photo-ocr',
      title: 'Smart Photo OCR Scanner',
      subtitle: 'AI-Powered Document Processing',
      description: 'Advanced OCR system that extracts data from insurance cards, lab reports, prescriptions, and ID proofs with 98% accuracy.',
      icon: <PhotoCamera sx={{ fontSize: 40, color: '#1565C0' }} />,
      color: '#E3F2FD',
      benefits: [
        'Insurance card scanning',
        'Lab report extraction',
        'Prescription recognition',
        'Multi-language OCR',
        'Instant data validation'
      ],
      component: SmartPhotoOCR,
      stats: { accuracy: '98%', documents: '15+ types', speed: '5 seconds' }
    },
    {
      id: 'clinical-assistant',
      title: 'AI Clinical Assistant',
      subtitle: 'Intelligent Diagnosis Support',
      description: 'Clinical decision support system providing diagnostic suggestions, drug interactions, and treatment recommendations for Indian healthcare.',
      icon: <Psychology sx={{ fontSize: 40, color: '#7B1FA2' }} />,
      color: '#F3E5F5',
      benefits: [
        'Diagnostic assistance',
        'Drug interaction alerts',
        'Treatment recommendations',
        'Indian disease patterns',
        'Evidence-based guidelines'
      ],
      component: AIClinicalAssistant,
      stats: { conditions: '500+', accuracy: '92%', speed: 'Real-time' }
    },
    {
      id: 'emergency-qr',
      title: 'Emergency QR Health Records',
      subtitle: 'Instant Medical Access',
      description: 'Emergency QR system providing instant access to critical medical information during emergencies with multi-level security.',
      icon: <QrCode sx={{ fontSize: 40, color: '#D84315' }} />,
      color: '#FBE9E7',
      benefits: [
        'Instant emergency access',
        '256-bit encryption',
        'Multi-level permissions',
        'Emergency notifications',
        'Offline accessibility'
      ],
      component: EmergencyQRHealth,
      stats: { security: '256-bit', access: 'Instant', availability: '99.9%' }
    }
  ];

  const impactMetrics = [
    { label: 'Time Saved', value: '75%', icon: <Speed /> },
    { label: 'Error Reduction', value: '90%', icon: <CheckCircle /> },
    { label: 'Patient Satisfaction', value: '95%', icon: <HealthAndSafety /> },
    { label: 'Efficiency Gain', value: '3x', icon: <TrendingUp /> }
  ];

  const handleDemoOpen = (feature) => {
    setSelectedDemo(feature);
  };

  const handleDemoClose = () => {
    setSelectedDemo(null);
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box textAlign="center" mb={6}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#1565C0' }}>
          🚀 AI-Powered Healthcare Revolution
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Transforming Indian Healthcare with Cutting-Edge AI Technology
        </Typography>
        <Typography variant="body1" sx={{ maxWidth: 800, mx: 'auto', mt: 2 }}>
          Experience the future of healthcare with our revolutionary AI suite designed specifically for Indian medical practices.
          Reduce manual entry by 90%, improve efficiency by 3x, and deliver exceptional patient care.
        </Typography>
      </Box>

      {/* Impact Metrics */}
      <Grid container spacing={3} mb={6}>
        {impactMetrics.map((metric, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ textAlign: 'center', height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Avatar sx={{ mx: 'auto', mb: 2, bgcolor: 'rgba(255,255,255,0.2)' }}>
                  {metric.icon}
                </Avatar>
                <Typography variant="h3" fontWeight="bold">
                  {metric.value}
                </Typography>
                <Typography variant="body1">
                  {metric.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* AI Features Grid */}
      <Grid container spacing={4} mb={6}>
        {aiFeatures.map((feature) => (
          <Grid item xs={12} md={6} lg={3} key={feature.id}>
            <Card
              sx={{
                height: '100%',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6,
                  '& .feature-icon': {
                    transform: 'scale(1.1)'
                  }
                },
                borderRadius: 3,
                overflow: 'hidden'
              }}
              onClick={() => handleDemoOpen(feature)}
            >
              <Box sx={{ bgcolor: feature.color, p: 3, textAlign: 'center' }}>
                <Box className="feature-icon" sx={{ transition: 'transform 0.3s ease' }}>
                  {feature.icon}
                </Box>
              </Box>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                  {feature.title}
                </Typography>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  {feature.subtitle}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {feature.description}
                </Typography>

                <Box mb={2}>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    {Object.entries(feature.stats).map(([key, value], index) => (
                      <Grid item xs={4} key={index}>
                        <Box textAlign="center">
                          <Typography variant="h6" color="primary" fontWeight="bold">
                            {value}
                          </Typography>
                          <Typography variant="caption" textTransform="capitalize">
                            {key}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  sx={{
                    mt: 'auto',
                    background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                    boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)'
                  }}
                >
                  Try Live Demo
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Real-world Impact Section */}
      <Paper sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%)' }}>
        <Typography variant="h4" gutterBottom textAlign="center" sx={{ color: '#E65100' }}>
          🇮🇳 Solving Real Indian Healthcare Challenges
        </Typography>
        <Grid container spacing={3} mt={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Language Barriers
            </Typography>
            <Typography variant="body2" paragraph>
              Our multi-language AI supports Hindi, Gujarati, Bengali, Tamil, Telugu, Marathi, and more,
              ensuring patients can communicate in their preferred language.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Manual Documentation
            </Typography>
            <Typography variant="body2" paragraph>
              Eliminate 90% of manual data entry through voice commands and OCR,
              allowing doctors to focus on patient care instead of paperwork.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Emergency Access
            </Typography>
            <Typography variant="body2" paragraph>
              QR-based health records provide instant access to critical medical information
              during emergencies, potentially saving lives.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Clinical Decision Support
            </Typography>
            <Typography variant="body2" paragraph>
              AI assistant helps identify region-specific conditions like Dengue, Malaria,
              and provides evidence-based treatment recommendations.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Demo Dialog */}
      <Dialog
        open={!!selectedDemo}
        onClose={handleDemoClose}
        maxWidth="lg"
        fullWidth
        sx={{ '& .MuiDialog-paper': { minHeight: '80vh' } }}
      >
        {selectedDemo && (
          <>
            <DialogTitle sx={{
              background: selectedDemo.color,
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}>
              {selectedDemo.icon}
              <Box>
                <Typography variant="h5" component="div">
                  {selectedDemo.title}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  {selectedDemo.subtitle}
                </Typography>
              </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 0 }}>
              <AppBar position="static" color="default" elevation={0}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                  <Tab label="Live Demo" />
                  <Tab label="Features" />
                  <Tab label="Benefits" />
                </Tabs>
              </AppBar>

              <TabPanel value={tabValue} index={0}>
                <selectedDemo.component />
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <List>
                  {selectedDemo.benefits.map((benefit, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <AutoAwesome color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={benefit} />
                    </ListItem>
                  ))}
                </List>
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                <Typography variant="body1" paragraph>
                  {selectedDemo.description}
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(selectedDemo.stats).map(([key, value], index) => (
                    <Grid item xs={4} key={index}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h4" color="primary" fontWeight="bold">
                          {value}
                        </Typography>
                        <Typography variant="body2" textTransform="capitalize">
                          {key}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </TabPanel>
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
              <Button onClick={() => setTabValue(0)} color="primary">
                Try Demo
              </Button>
              <Button onClick={handleDemoClose} variant="contained">
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default AIShowcase;