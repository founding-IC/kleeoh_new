import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Dialog,
  DialogContent,
  Paper,
  Typography,
  Button,
  IconButton,
  Avatar,
  Chip,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Card,
  CardContent,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  Fade,
  Slide,
  Backdrop,
  Tooltip,
  Badge,
  LinearProgress
} from '@mui/material';
import {
  Close as CloseIcon,
  ArrowForward as NextIcon,
  ArrowBack as BackIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Replay as ReplayIcon,
  CheckCircle as CompleteIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  Receipt as BillingIcon,
  Psychology as AIIcon,
  QrCode as QrCodeIcon,
  Star as StarIcon,
  Lightbulb as TipIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  PhoneAndroid as MobileIcon,
  Analytics as AnalyticsIcon,
  AutoAwesome as MagicIcon,
  Visibility as ViewIcon,
  TouchApp as ClickIcon,
  Mouse as CursorIcon,
  KeyboardArrowUp as ArrowUpIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowLeft as ArrowLeftIcon,
  KeyboardArrowRight as ArrowRightIcon
} from '@mui/icons-material';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const FeatureDiscoveryTour = ({
  open = false,
  onClose,
  onComplete,
  tourType = 'comprehensive', // 'comprehensive', 'feature-specific', 'quick'
  targetFeatures = [],
  autoStart = false
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoStart);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [tourData, setTourData] = useState([]);
  const [highlightElement, setHighlightElement] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [isVisible, setIsVisible] = useState(false);

  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  useEffect(() => {
    if (open) {
      initializeTour();
      setIsVisible(true);
    }
  }, [open, tourType, targetFeatures]);

  useEffect(() => {
    if (isPlaying && tourData.length > 0) {
      const timer = setTimeout(() => {
        if (currentStep < tourData.length - 1) {
          handleNext();
        } else {
          setIsPlaying(false);
        }
      }, tourData[currentStep]?.duration || 5000);

      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentStep, tourData]);

  const initializeTour = () => {
    let steps = [];

    switch (tourType) {
      case 'comprehensive':
        steps = generateComprehensiveTour();
        break;
      case 'feature-specific':
        steps = generateFeatureSpecificTour(targetFeatures);
        break;
      case 'quick':
        steps = generateQuickTour();
        break;
      default:
        steps = generateComprehensiveTour();
    }

    setTourData(steps);
    setCurrentStep(0);
    setCompletedSteps(new Set());
  };

  const generateComprehensiveTour = () => {
    const subscriptionTier = organization?.subscription_tier || 'starter';
    const userName = user?.first_name || 'there';

    return [
      {
        id: 'welcome',
        title: '🎉 Welcome to Kleeoh!',
        description: `Hi ${userName}! Let's explore your new medical practice management system. This tour will show you the key features available in your ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)} plan.`,
        content: {
          type: 'intro',
          highlights: [
            '✨ Streamlined patient management',
            '📅 Smart appointment scheduling',
            '💰 Comprehensive billing system',
            featureFlags?.AI_INSIGHTS_PAGE && '🤖 AI-powered insights',
            featureFlags?.QR_HEALTH_RECORDS_GENERATION && '📱 Mobile QR health records'
          ].filter(Boolean),
          estimatedTime: '5 minutes'
        },
        duration: 4000,
        selector: null,
        position: 'center'
      },
      {
        id: 'dashboard',
        title: '📊 Your Command Center',
        description: 'This is your dashboard - your practice overview at a glance. Here you can see today\'s appointments, revenue, and key metrics.',
        content: {
          type: 'feature',
          features: [
            'Real-time patient count',
            'Today\'s revenue tracking',
            'Appointment status overview',
            'Quick action buttons',
            'System alerts and notifications'
          ],
          tips: [
            'Click any widget to drill down into details',
            'Customize your dashboard layout',
            'Set up automated daily reports'
          ]
        },
        duration: 6000,
        selector: '[data-testid="main-dashboard"]',
        position: 'bottom'
      },
      {
        id: 'sidebar',
        title: '🗂️ Navigation Menu',
        description: 'Your main navigation is here. Access all features and modules based on your subscription plan.',
        content: {
          type: 'navigation',
          sections: [
            { name: 'Patients', description: 'Manage patient records and registrations' },
            { name: 'Appointments', description: 'Schedule and manage appointments' },
            { name: 'Billing', description: 'Handle payments and financial tracking' },
            featureFlags?.AI_INSIGHTS_PAGE && { name: 'AI Insights', description: 'Get AI-powered recommendations' },
            featureFlags?.ANALYTICS_ADVANCED_PAGE && { name: 'Analytics', description: 'Advanced reporting and insights' }
          ].filter(Boolean)
        },
        duration: 5000,
        selector: '[data-testid="sidebar-navigation"]',
        position: 'right'
      },
      {
        id: 'patient-management',
        title: '👥 Patient Management',
        description: 'Effortlessly manage your patient records with our comprehensive system.',
        content: {
          type: 'feature',
          features: [
            'Quick patient registration (under 2 minutes)',
            'Smart search by name, phone, or UHID',
            'Complete medical history tracking',
            'Photo capture for identification',
            featureFlags?.QR_HEALTH_RECORDS_GENERATION && 'QR health records generation'
          ].filter(Boolean),
          benefits: [
            '60% faster patient registration',
            'Zero duplicate records',
            'Instant patient lookup',
            'Comprehensive history at your fingertips'
          ]
        },
        duration: 7000,
        selector: '[data-testid="patient-management"]',
        position: 'bottom'
      },
      {
        id: 'appointments',
        title: '📅 Smart Scheduling',
        description: 'Our intelligent appointment system optimizes your schedule and reduces no-shows.',
        content: {
          type: 'feature',
          features: [
            'Drag-and-drop scheduling',
            'Automated SMS/email reminders',
            'Conflict detection and prevention',
            'Waitlist management',
            'Multi-doctor calendar sync'
          ],
          metrics: [
            '40% reduction in no-shows',
            '25% increase in scheduling efficiency',
            '90% patient satisfaction with reminders'
          ]
        },
        duration: 6000,
        selector: '[data-testid="appointment-calendar"]',
        position: 'top'
      },
      {
        id: 'billing',
        title: '💰 Smart Billing',
        description: 'Streamline your billing process with automated calculations and multiple payment options.',
        content: {
          type: 'feature',
          features: [
            'Automatic bill generation',
            'Multiple payment methods',
            'Insurance and TPA integration',
            'Automated payment reminders',
            'Real-time revenue tracking'
          ],
          advantages: [
            '50% faster billing process',
            '95% accuracy in calculations',
            'Instant receipt generation',
            'Comprehensive financial reports'
          ]
        },
        duration: 6000,
        selector: '[data-testid="billing-section"]',
        position: 'left'
      }
    ];

    // Add subscription-specific features
    if (featureFlags?.AI_INSIGHTS_PAGE) {
      steps.push({
        id: 'ai-features',
        title: '🤖 AI-Powered Insights',
        description: 'Leverage artificial intelligence to enhance patient care and optimize your practice.',
        content: {
          type: 'premium-feature',
          features: [
            'AI diagnostic suggestions',
            'Risk assessment algorithms',
            'Treatment optimization',
            'Practice efficiency recommendations',
            'Predictive analytics'
          ],
          benefits: [
            '25% improvement in diagnostic accuracy',
            '30% reduction in medical errors',
            '20% increase in practice efficiency',
            'Evidence-based treatment suggestions'
          ],
          subscription: 'Enterprise feature'
        },
        duration: 8000,
        selector: '[data-testid="ai-insights"]',
        position: 'center'
      });
    }

    if (featureFlags?.QR_HEALTH_RECORDS_GENERATION) {
      steps.push({
        id: 'qr-health',
        title: '📱 QR Health Records',
        description: 'Revolutionary mobile health access through QR codes - a Kleeoh innovation.',
        content: {
          type: 'innovation',
          features: [
            'Instant health record access',
            'Emergency medical information',
            'Cross-platform compatibility',
            'Secure encrypted data',
            'Offline access capability'
          ],
          scenarios: [
            'Emergency situations',
            'Travel and medical tourism',
            'Specialist consultations',
            'Insurance claims',
            'Family medical history sharing'
          ]
        },
        duration: 7000,
        selector: '[data-testid="qr-health-records"]',
        position: 'bottom'
      });
    }

    steps.push({
      id: 'completion',
      title: '🎊 Tour Complete!',
      description: 'Congratulations! You\'ve explored the key features of Kleeoh. You\'re now ready to transform your practice operations.',
      content: {
        type: 'completion',
        nextSteps: [
          'Start with patient registration',
          'Set up your first appointments',
          'Configure billing preferences',
          'Explore advanced features',
          'Contact support if you need help'
        ],
        resources: [
          { title: 'Video Tutorials', description: 'Step-by-step video guides' },
          { title: 'Knowledge Base', description: 'Comprehensive documentation' },
          { title: 'Live Chat Support', description: '24/7 assistance available' },
          { title: 'Training Sessions', description: 'Personalized onboarding' }
        ]
      },
      duration: 0,
      selector: null,
      position: 'center'
    });

    return steps;
  };

  const generateFeatureSpecificTour = (features) => {
    // Generate tour steps for specific features
    return features.map((feature, index) => ({
      id: `feature-${index}`,
      title: `Feature: ${feature.name}`,
      description: feature.description,
      content: feature.content,
      duration: 5000,
      selector: feature.selector,
      position: feature.position || 'bottom'
    }));
  };

  const generateQuickTour = () => {
    return [
      {
        id: 'quick-welcome',
        title: '⚡ Quick Tour',
        description: 'Let\'s quickly show you the essentials - this will take just 2 minutes!',
        content: {
          type: 'quick-intro',
          highlights: ['Dashboard overview', 'Patient management', 'Appointment scheduling']
        },
        duration: 3000,
        selector: null,
        position: 'center'
      },
      {
        id: 'quick-dashboard',
        title: '📊 Dashboard',
        description: 'Your practice overview - key metrics at a glance.',
        content: {
          type: 'quick-feature',
          keyPoints: ['Today\'s appointments', 'Revenue tracking', 'Quick actions']
        },
        duration: 4000,
        selector: '[data-testid="main-dashboard"]',
        position: 'bottom'
      },
      {
        id: 'quick-patients',
        title: '👥 Patients',
        description: 'Register and manage patients efficiently.',
        content: {
          type: 'quick-feature',
          keyPoints: ['Quick registration', 'Smart search', 'Complete records']
        },
        duration: 4000,
        selector: '[data-testid="patient-section"]',
        position: 'right'
      },
      {
        id: 'quick-done',
        title: '✅ Ready to Go!',
        description: 'You\'re all set! Start using Kleeoh to transform your practice.',
        content: {
          type: 'quick-completion',
          nextAction: 'Begin with patient registration'
        },
        duration: 3000,
        selector: null,
        position: 'center'
      }
    ];
  };

  const handleNext = () => {
    if (currentStep < tourData.length - 1) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(currentStep + 1);
      highlightCurrentElement();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      highlightCurrentElement();
    }
  };

  const handleStepClick = (stepIndex) => {
    setCurrentStep(stepIndex);
    highlightCurrentElement();
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setCompletedSteps(new Set());
    setIsPlaying(false);
    highlightCurrentElement();
  };

  const handleComplete = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    localStorage.setItem('kleeoh_tour_completed', JSON.stringify({
      type: tourType,
      completedAt: new Date().toISOString(),
      stepsCompleted: tourData.length
    }));

    if (onComplete) {
      onComplete({
        tourType,
        completedSteps: tourData.length,
        timeSpent: Date.now() - startTime
      });
    }

    if (onClose) {
      onClose();
    }
  };

  const highlightCurrentElement = () => {
    const step = tourData[currentStep];
    if (step?.selector) {
      const element = document.querySelector(step.selector);
      if (element) {
        setHighlightElement(element);
        const rect = element.getBoundingClientRect();
        setTooltipPosition({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        });
      }
    } else {
      setHighlightElement(null);
    }
  };

  const renderStepContent = (step) => {
    switch (step.content?.type) {
      case 'intro':
        return (
          <Box>
            <List>
              {step.content.highlights.map((highlight, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <CompleteIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary={highlight} />
                </ListItem>
              ))}
            </List>
            {step.content.estimatedTime && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <strong>Estimated time:</strong> {step.content.estimatedTime}
              </Alert>
            )}
          </Box>
        );

      case 'feature':
        return (
          <Box>
            <Typography variant="h6" gutterBottom>Features:</Typography>
            <List dense>
              {step.content.features.map((feature, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <StarIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={feature} />
                </ListItem>
              ))}
            </List>

            {step.content.benefits && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Benefits:</Typography>
                <Grid container spacing={1}>
                  {step.content.benefits.map((benefit, index) => (
                    <Grid item xs={12} key={index}>
                      <Chip
                        icon={<TrendingUpIcon />}
                        label={benefit}
                        color="success"
                        variant="outlined"
                        size="small"
                      />
                    </Grid>
                  ))}
                </Grid>
              </>
            )}

            {step.content.tips && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Pro Tips:</Typography>
                <List dense>
                  {step.content.tips.map((tip, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <TipIcon color="warning" />
                      </ListItemIcon>
                      <ListItemText
                        primary={tip}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )}
          </Box>
        );

      case 'premium-feature':
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              <strong>{step.content.subscription}</strong> - Available in your current plan!
            </Alert>

            <Typography variant="h6" gutterBottom>AI Capabilities:</Typography>
            <List dense>
              {step.content.features.map((feature, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <AIIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={feature} />
                </ListItem>
              ))}
            </List>

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Proven Benefits:</Typography>
            <Grid container spacing={1}>
              {step.content.benefits.map((benefit, index) => (
                <Grid item xs={12} key={index}>
                  <Chip
                    icon={<SpeedIcon />}
                    label={benefit}
                    color="primary"
                    variant="filled"
                    size="small"
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        );

      case 'completion':
        return (
          <Box>
            <Typography variant="h6" gutterBottom>Next Steps:</Typography>
            <List>
              {step.content.nextSteps.map((nextStep, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Typography variant="h6" color="primary">
                      {index + 1}
                    </Typography>
                  </ListItemIcon>
                  <ListItemText primary={nextStep} />
                </ListItem>
              ))}
            </List>

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Resources:</Typography>
            <Grid container spacing={2}>
              {step.content.resources.map((resource, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        {resource.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {resource.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        );

      default:
        return (
          <Typography variant="body1">
            {step.description}
          </Typography>
        );
    }
  };

  const renderProgressStepper = () => (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="body2" color="textSecondary">
          Tour Progress
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {currentStep + 1} of {tourData.length}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={((currentStep + 1) / tourData.length) * 100}
        sx={{ height: 6, borderRadius: 3 }}
      />
    </Box>
  );

  const renderTourControls = () => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <IconButton
          onClick={handlePlayPause}
          color="primary"
          disabled={currentStep === tourData.length - 1}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </IconButton>
        <IconButton onClick={handleRestart} color="secondary">
          <ReplayIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          onClick={handlePrevious}
          disabled={currentStep === 0}
          startIcon={<BackIcon />}
          variant="outlined"
        >
          Previous
        </Button>

        {currentStep === tourData.length - 1 ? (
          <Button
            onClick={handleComplete}
            variant="contained"
            color="success"
            startIcon={<CompleteIcon />}
          >
            Complete Tour
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            variant="contained"
            endIcon={<NextIcon />}
          >
            Next
          </Button>
        )}
      </Box>
    </Box>
  );

  if (!open || !tourData.length) return null;

  const currentStepData = tourData[currentStep];

  return (
    <>
      {/* Backdrop for highlighting */}
      {highlightElement && (
        <Backdrop
          open={true}
          sx={{
            zIndex: 9998,
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            pointerEvents: 'none'
          }}
        />
      )}

      {/* Highlight overlay */}
      {highlightElement && (
        <Box
          sx={{
            position: 'absolute',
            top: tooltipPosition.top - 8,
            left: tooltipPosition.left - 8,
            width: tooltipPosition.width + 16,
            height: tooltipPosition.height + 16,
            border: '3px solid #2196f3',
            borderRadius: 2,
            zIndex: 9999,
            pointerEvents: 'none',
            animation: 'pulse 2s infinite',
            boxShadow: '0 0 20px rgba(33, 150, 243, 0.5)'
          }}
        />
      )}

      {/* Main tour dialog */}
      <Dialog
        open={isVisible}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        sx={{
          zIndex: 10000,
          '& .MuiDialog-paper': {
            position: 'fixed',
            bottom: 20,
            right: 20,
            margin: 0,
            width: 450,
            maxWidth: 450,
            maxHeight: 600
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          {/* Header */}
          <Box
            sx={{
              p: 3,
              bgcolor: 'primary.main',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'secondary.main' }}>
                <MagicIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">Feature Discovery Tour</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {currentStepData?.title}
                </Typography>
              </Box>
            </Box>

            <IconButton onClick={onClose} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Content */}
          <Box sx={{ p: 3 }}>
            {renderProgressStepper()}

            <Typography variant="h5" gutterBottom>
              {currentStepData?.title}
            </Typography>

            <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
              {currentStepData?.description}
            </Typography>

            <Divider sx={{ my: 2 }} />

            {renderStepContent(currentStepData)}

            {renderTourControls()}
          </Box>
        </DialogContent>
      </Dialog>

      {/* CSS for animations */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.8; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </>
  );
};

export default FeatureDiscoveryTour;