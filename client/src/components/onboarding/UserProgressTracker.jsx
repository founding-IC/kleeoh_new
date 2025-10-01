import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  StepButton,
  Avatar,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  IconButton,
  Collapse,
  Alert,
  Divider,
  Tooltip,
  Badge,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Paper,
  // Timeline components removed - not available in @mui/material
  // Timeline,
  // TimelineItem,
  // TimelineContent,
  // TimelineOppositeContent,
  // TimelineSeparator,
  // TimelineDot,
  // TimelineConnector
} from '@mui/material';
import {
  CheckCircle as CompletedIcon,
  RadioButtonUnchecked as PendingIcon,
  Schedule as InProgressIcon,
  Star as MilestoneIcon,
  TrendingUp as ProgressIcon,
  School as LearningIcon,
  EmojiEvents as AchievementIcon,
  Speed as ProductivityIcon,
  Insights as InsightsIcon,
  Whatshot as StreakIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  PlayArrow as StartIcon,
  Refresh as RetryIcon,
  Launch as GoToIcon,
  Help as HelpIcon,
  Lightbulb as TipIcon,
  Assessment as AnalyticsIcon,
  PersonAdd as UserIcon,
  EventNote as AppointmentIcon,
  Receipt as BillingIcon,
  Psychology as AIIcon,
  QrCode as QRIcon,
  CameraAlt as PhotoIcon,
  VoiceChat as VoiceIcon,
  Timeline as TimelineIcon,
  DataUsage as UsageIcon,
  KeyboardArrowDown,
  KeyboardArrowUp
} from '@mui/icons-material';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const UserProgressTracker = ({
  visible = true,
  position = 'bottom-right', // 'bottom-right', 'bottom-left', 'side-panel'
  minimizable = true,
  showDetailedView = false,
  onActionClick,
  onMilestoneComplete
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [userMinimized, setUserMinimized] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showDetailedDialog, setShowDetailedDialog] = useState(false);
  const [progressData, setProgressData] = useState({});
  const [achievements, setAchievements] = useState([]);
  const [userStats, setUserStats] = useState({});

  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  useEffect(() => {
    loadProgressData();
    loadAchievements();
    loadUserStats();
  }, [user, organization, featureFlags]);

  const loadProgressData = () => {
    // Load from localStorage or API
    const saved = localStorage.getItem(`kleeoh_progress_${user?.id}`);
    const defaultProgress = generateProgressCategories();

    if (saved) {
      const parsed = JSON.parse(saved);
      setProgressData({ ...defaultProgress, ...parsed });
    } else {
      setProgressData(defaultProgress);
    }
  };

  const loadAchievements = () => {
    const savedAchievements = localStorage.getItem(`kleeoh_achievements_${user?.id}`);
    if (savedAchievements) {
      setAchievements(JSON.parse(savedAchievements));
    }
  };

  const loadUserStats = () => {
    const stats = {
      daysActive: calculateDaysActive(),
      currentStreak: calculateCurrentStreak(),
      completionRate: calculateCompletionRate(),
      productivityScore: calculateProductivityScore(),
      totalActions: getTotalActions(),
      weeklyGoal: getWeeklyGoal()
    };
    setUserStats(stats);
  };

  const generateProgressCategories = () => {
    const subscriptionTier = organization?.subscription_tier || 'starter';

    return {
      onboarding: {
        title: '🚀 Getting Started',
        description: 'Essential setup tasks to get you productive quickly',
        progress: 0,
        totalSteps: 0,
        completedSteps: 0,
        steps: [
          {
            id: 'org_setup',
            title: 'Organization Setup',
            description: 'Complete your organization profile',
            status: 'completed',
            icon: <UserIcon />,
            estimatedTime: '5 min',
            priority: 'high',
            required: true
          },
          {
            id: 'first_patient',
            title: 'Register First Patient',
            description: 'Add your first patient to the system',
            status: 'pending',
            icon: <UserIcon />,
            estimatedTime: '3 min',
            priority: 'high',
            required: true,
            actionUrl: '/patients/register'
          },
          {
            id: 'first_appointment',
            title: 'Schedule First Appointment',
            description: 'Create your first appointment',
            status: 'pending',
            icon: <AppointmentIcon />,
            estimatedTime: '2 min',
            priority: 'medium',
            required: true,
            actionUrl: '/appointments/schedule'
          },
          {
            id: 'billing_setup',
            title: 'Configure Billing',
            description: 'Set up your billing preferences',
            status: 'pending',
            icon: <BillingIcon />,
            estimatedTime: '10 min',
            priority: 'medium',
            required: false,
            actionUrl: '/settings/billing'
          },
          featureFlags?.PATIENT_PHOTO_UPLOAD && {
            id: 'patient_photo',
            title: 'Upload Patient Photos',
            description: 'Add photos to patient profiles',
            status: 'pending',
            icon: <PhotoIcon />,
            estimatedTime: '2 min',
            priority: 'low',
            required: false,
            actionUrl: '/patients'
          },
          featureFlags?.QR_HEALTH_RECORDS_GENERATION && {
            id: 'qr_generation',
            title: 'Generate QR Health Records',
            description: 'Create QR codes for patient health records',
            status: 'pending',
            icon: <QRIcon />,
            estimatedTime: '1 min',
            priority: 'low',
            required: false,
            actionUrl: '/patients'
          }
        ].filter(Boolean)
      },

      core_features: {
        title: '⚡ Core Features',
        description: 'Master the essential features of your subscription',
        progress: 0,
        totalSteps: 0,
        completedSteps: 0,
        steps: [
          {
            id: 'patient_search',
            title: 'Use Smart Patient Search',
            description: 'Search patients by name, phone, or UHID',
            status: 'pending',
            icon: <UserIcon />,
            estimatedTime: '1 min',
            priority: 'high',
            tips: ['Use partial names for faster search', 'Search by phone for quick lookup']
          },
          {
            id: 'appointment_scheduling',
            title: 'Master Appointment Scheduling',
            description: 'Use drag-and-drop scheduling features',
            status: 'pending',
            icon: <AppointmentIcon />,
            estimatedTime: '5 min',
            priority: 'high'
          },
          {
            id: 'billing_workflow',
            title: 'Complete Billing Workflow',
            description: 'Generate and process a complete bill',
            status: 'pending',
            icon: <BillingIcon />,
            estimatedTime: '8 min',
            priority: 'high'
          },
          subscriptionTier !== 'starter' && {
            id: 'reports_generation',
            title: 'Generate Reports',
            description: 'Create your first analytics report',
            status: 'pending',
            icon: <AnalyticsIcon />,
            estimatedTime: '3 min',
            priority: 'medium',
            actionUrl: '/reports'
          }
        ].filter(Boolean)
      },

      advanced_features: featureFlags?.AI_INSIGHTS_PAGE && {
        title: '🤖 AI & Advanced Features',
        description: 'Explore AI-powered capabilities',
        progress: 0,
        totalSteps: 0,
        completedSteps: 0,
        steps: [
          {
            id: 'ai_insights',
            title: 'Explore AI Insights',
            description: 'View AI-generated practice insights',
            status: 'pending',
            icon: <AIIcon />,
            estimatedTime: '5 min',
            priority: 'medium',
            actionUrl: '/ai/insights'
          },
          featureFlags?.VOICE_TO_TEXT_TRANSCRIPTION && {
            id: 'voice_notes',
            title: 'Use Voice-to-Text',
            description: 'Record voice notes in consultations',
            status: 'pending',
            icon: <VoiceIcon />,
            estimatedTime: '3 min',
            priority: 'low'
          },
          featureFlags?.PREDICTIVE_ANALYTICS && {
            id: 'predictive_analytics',
            title: 'Review Predictive Analytics',
            description: 'Understand patient risk predictions',
            status: 'pending',
            icon: <InsightsIcon />,
            estimatedTime: '10 min',
            priority: 'low',
            actionUrl: '/analytics/predictive'
          }
        ].filter(Boolean)
      },

      productivity: {
        title: '⚡ Productivity Boosters',
        description: 'Tips and tricks to maximize efficiency',
        progress: 0,
        totalSteps: 0,
        completedSteps: 0,
        steps: [
          {
            id: 'keyboard_shortcuts',
            title: 'Learn Keyboard Shortcuts',
            description: 'Master time-saving keyboard shortcuts',
            status: 'pending',
            icon: <ProductivityIcon />,
            estimatedTime: '5 min',
            priority: 'low',
            tips: ['Ctrl+S to save', 'Ctrl+F to search', 'Ctrl+N for new patient']
          },
          {
            id: 'quick_actions',
            title: 'Use Quick Actions',
            description: 'Access common tasks via quick action menu',
            status: 'pending',
            icon: <StartIcon />,
            estimatedTime: '2 min',
            priority: 'low'
          },
          {
            id: 'bulk_operations',
            title: 'Perform Bulk Operations',
            description: 'Use bulk actions for efficiency',
            status: 'pending',
            icon: <UsageIcon />,
            estimatedTime: '8 min',
            priority: 'low'
          }
        ]
      }
    };
  };

  const calculateProgress = (category) => {
    if (!category) return { completed: 0, total: 0, percentage: 0 };
    const steps = category.steps || [];
    const completed = steps.filter(step => step.status === 'completed').length;
    const total = steps.length;

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  };

  const calculateOverallProgress = () => {
    const categories = Object.values(progressData).filter(cat => cat && cat.steps && Array.isArray(cat.steps));
    const totalSteps = categories.reduce((sum, cat) => sum + (cat.steps?.length || 0), 0);
    const completedSteps = categories.reduce((sum, cat) =>
      sum + (cat.steps?.filter(step => step && step.status === 'completed')?.length || 0), 0
    );

    return {
      completed: completedSteps,
      total: totalSteps,
      percentage: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0
    };
  };

  const calculateDaysActive = () => {
    const joinDate = new Date(user?.created_at || Date.now());
    const today = new Date();
    const diffTime = Math.abs(today - joinDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateCurrentStreak = () => {
    // Calculate based on activity log
    return 5; // Placeholder
  };

  const calculateCompletionRate = () => {
    const overall = calculateOverallProgress();
    return overall.percentage;
  };

  const calculateProductivityScore = () => {
    // Calculate based on actions performed vs time
    return 85; // Placeholder
  };

  const getTotalActions = () => {
    return 247; // Placeholder
  };

  const getWeeklyGoal = () => {
    return 10; // Placeholder
  };

  const handleStepAction = (step) => {
    if (step.actionUrl) {
      if (onActionClick) {
        onActionClick(step.actionUrl);
      } else {
        window.location.href = step.actionUrl;
      }
    }
  };

  const markStepCompleted = (categoryKey, stepId) => {
    const updated = { ...progressData };
    const step = updated[categoryKey].steps.find(s => s.id === stepId);
    if (step) {
      step.status = 'completed';
      step.completedAt = new Date().toISOString();

      setProgressData(updated);
      localStorage.setItem(`kleeoh_progress_${user?.id}`, JSON.stringify(updated));

      // Check for milestone completion
      const categoryProgress = calculateProgress(updated[categoryKey]);
      if (categoryProgress.percentage === 100 && onMilestoneComplete) {
        onMilestoneComplete(categoryKey, updated[categoryKey]);
      }
    }
  };

  const renderMiniView = () => {
    const overall = calculateOverallProgress();

    return (
      <Card
        sx={{
          position: 'fixed',
          bottom: 20,
          right: position === 'bottom-right' ? 20 : 'auto',
          left: position === 'bottom-left' ? 20 : 'auto',
          width: 280,
          zIndex: 1500,
          cursor: userMinimized ? 'pointer' : 'default'
        }}
        onClick={() => {
          if (userMinimized) {
            setIsMinimized(false);
            setUserMinimized(false);
          }
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <ProgressIcon />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Your Progress
              </Typography>
              <LinearProgress
                variant="determinate"
                value={overall.percentage}
                sx={{ height: 6, borderRadius: 3 }}
              />
              <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5 }}>
                {overall.completed} of {overall.total} completed ({overall.percentage}%)
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderDetailedView = () => {
    const overall = calculateOverallProgress();

    return (
      <Card
        sx={{
          position: 'fixed',
          bottom: 20,
          right: position === 'bottom-right' ? 20 : 'auto',
          left: position === 'bottom-left' ? 20 : 'auto',
          width: 400,
          maxHeight: 600,
          zIndex: 1500,
          overflow: 'hidden'
        }}
      >
        <CardContent sx={{ p: 0 }}>
          {/* Header */}
          <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Your Progress</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  size="small"
                  sx={{ color: 'white' }}
                  onClick={() => setShowDetailedDialog(true)}
                >
                  <ExpandIcon />
                </IconButton>
                {minimizable && (
                  <IconButton
                    size="small"
                    sx={{ color: 'white' }}
                    onClick={() => {
                      setIsMinimized(true);
                      setUserMinimized(true);
                    }}
                  >
                    <KeyboardArrowDown />
                  </IconButton>
                )}
              </Box>
            </Box>

            {/* Overall Progress */}
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Overall Progress</Typography>
                <Typography variant="body2">{overall.percentage}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={overall.percentage}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.3)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: 'secondary.main'
                  }
                }}
              />
            </Box>

            {/* Quick Stats */}
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{userStats.currentStreak}</Typography>
                  <Typography variant="caption">Day Streak</Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{userStats.totalActions}</Typography>
                  <Typography variant="caption">Actions</Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{userStats.productivityScore}</Typography>
                  <Typography variant="caption">Score</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Progress Categories */}
          <Box sx={{ maxHeight: 400, overflow: 'auto', p: 2 }}>
            {Object.entries(progressData).map(([key, category]) => {
              if (!category || !category.steps) return null;

              const progress = calculateProgress(category);
              const isExpanded = selectedCategory === key || selectedCategory === 'all';

              return (
                <Box key={key} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      p: 1,
                      borderRadius: 1,
                      '&:hover': { bgcolor: 'grey.100' }
                    }}
                    onClick={() => setSelectedCategory(
                      selectedCategory === key ? 'all' : key
                    )}
                  >
                    <Typography variant="subtitle2">{category.title}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="small"
                        label={`${progress.completed}/${progress.total}`}
                        color={progress.percentage === 100 ? 'success' : 'default'}
                      />
                      {isExpanded ? <ExpandIcon /> : <CollapseIcon />}
                    </Box>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={progress.percentage}
                    sx={{ mb: 1, height: 4, borderRadius: 2 }}
                  />

                  <Collapse in={isExpanded}>
                    <List dense>
                      {(category.steps || []).slice(0, 3).map((step) => (
                        <ListItem
                          key={step.id}
                          sx={{
                            px: 0,
                            opacity: step.status === 'completed' ? 0.7 : 1
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            {step.status === 'completed' ? (
                              <CompletedIcon color="success" />
                            ) : step.status === 'in_progress' ? (
                              <InProgressIcon color="warning" />
                            ) : (
                              <PendingIcon color="action" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={step.title}
                            secondary={step.estimatedTime}
                            primaryTypographyProps={{ variant: 'body2' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                          {step.actionUrl && step.status !== 'completed' && (
                            <IconButton
                              size="small"
                              onClick={() => handleStepAction(step)}
                            >
                              <GoToIcon />
                            </IconButton>
                          )}
                        </ListItem>
                      ))}
                    </List>
                  </Collapse>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderDetailedDialog = () => (
    <Dialog
      open={showDetailedDialog}
      onClose={() => setShowDetailedDialog(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        Progress & Achievements Dashboard
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          {/* Detailed progress view content */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Progress Details
            </Typography>
            {/* Add more detailed progress visualization here */}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowDetailedDialog(false)}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );

  if (!visible || !user) return null;

  return (
    <>
      {isMinimized && userMinimized ? renderMiniView() : renderDetailedView()}
      {renderDetailedDialog()}
    </>
  );
};

export default UserProgressTracker;