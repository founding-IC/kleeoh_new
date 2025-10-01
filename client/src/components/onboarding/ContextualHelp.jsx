import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  Fab,
  Popover,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Avatar,
  Grid,
  TextField,
  InputAdornment,
  Collapse,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Tooltip,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs
  // TabPanel - not available in @mui/material, using custom renderTabPanel instead
} from '@mui/material';
import {
  Help as HelpIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  PlayArrow as PlayIcon,
  VideoLibrary as VideoIcon,
  Article as ArticleIcon,
  Quiz as QuizIcon,
  Support as SupportIcon,
  Lightbulb as TipIcon,
  Keyboard as ShortcutIcon,
  Speed as QuickActionIcon,
  Chat as ChatIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Launch as ExternalIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  CheckCircle as CompletedIcon,
  StarBorder as FavoriteIcon,
  Star as FavoriteFilledIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Share as ShareIcon,
  Bookmark as BookmarkIcon,
  History as RecentIcon,
  TrendingUp as PopularIcon,
  Filter as FilterIcon,
  Category as CategoryIcon,
  AccessTime as DurationIcon,
  Person as AuthorIcon
} from '@mui/icons-material';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const ContextualHelp = ({
  position = { bottom: 24, right: 24 },
  autoShow = false,
  showNotifications = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [helpContent, setHelpContent] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [expandedSections, setExpandedSections] = useState(new Set());
  const [feedbackDialog, setFeedbackDialog] = useState({ open: false, itemId: null });
  const [notifications, setNotifications] = useState([]);

  const location = useLocation();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const fabRef = useRef(null);

  useEffect(() => {
    loadContextualHelp();
    loadUserPreferences();
    checkForNotifications();
  }, [location.pathname, user, featureFlags]);

  useEffect(() => {
    if (autoShow && helpContent.quickTips?.length > 0) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [autoShow, helpContent.quickTips]);

  const loadContextualHelp = () => {
    const currentPage = location.pathname;
    const content = generateContextualContent(currentPage);
    setHelpContent(content);
  };

  const loadUserPreferences = () => {
    const savedFavorites = localStorage.getItem(`kleeoh_help_favorites_${user?.id}`);
    const savedRecent = localStorage.getItem(`kleeoh_help_recent_${user?.id}`);

    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
    if (savedRecent) {
      setRecentlyViewed(JSON.parse(savedRecent));
    }
  };

  const checkForNotifications = () => {
    const newFeatureNotifications = [];

    // Check for new features based on subscription tier
    if (featureFlags?.AI_INSIGHTS_PAGE && !hasViewedContent('ai_insights_intro')) {
      newFeatureNotifications.push({
        id: 'ai_insights_intro',
        type: 'new_feature',
        title: 'New: AI Insights Available!',
        description: 'Discover AI-powered practice insights and recommendations.',
        priority: 'high',
        actionUrl: '/ai/insights'
      });
    }

    if (featureFlags?.QR_HEALTH_RECORDS_GENERATION && !hasViewedContent('qr_health_intro')) {
      newFeatureNotifications.push({
        id: 'qr_health_intro',
        type: 'new_feature',
        title: 'QR Health Records Now Available!',
        description: 'Generate QR codes for instant patient health record access.',
        priority: 'medium',
        actionUrl: '/patients'
      });
    }

    setNotifications(newFeatureNotifications);
  };

  const hasViewedContent = (contentId) => {
    const viewed = localStorage.getItem(`kleeoh_help_viewed_${user?.id}`);
    if (viewed) {
      const viewedList = JSON.parse(viewed);
      return viewedList.includes(contentId);
    }
    return false;
  };

  const markAsViewed = (contentId) => {
    const viewed = localStorage.getItem(`kleeoh_help_viewed_${user?.id}`) || '[]';
    const viewedList = JSON.parse(viewed);
    if (!viewedList.includes(contentId)) {
      viewedList.push(contentId);
      localStorage.setItem(`kleeoh_help_viewed_${user?.id}`, JSON.stringify(viewedList));
    }
  };

  const generateContextualContent = (currentPage) => {
    const basePath = currentPage.split('/')[1] || 'dashboard';

    const contentMap = {
      dashboard: {
        title: '📊 Dashboard Help',
        description: 'Master your practice dashboard and get quick insights.',
        quickTips: [
          {
            id: 'dashboard_overview',
            title: 'Dashboard Overview',
            description: 'Your dashboard shows key metrics and quick actions for today.',
            type: 'tip',
            duration: '1 min read'
          },
          {
            id: 'revenue_widget',
            title: 'Understanding Revenue Metrics',
            description: 'Track daily, monthly, and yearly revenue performance.',
            type: 'tip',
            duration: '2 min read'
          }
        ],
        tutorials: [
          {
            id: 'dashboard_customize',
            title: 'Customizing Your Dashboard',
            description: 'Learn how to customize widgets and layout',
            type: 'video',
            duration: '3:45',
            difficulty: 'beginner'
          }
        ],
        shortcuts: [
          { key: 'Ctrl + D', action: 'Go to Dashboard' },
          { key: 'Ctrl + R', action: 'Refresh Data' },
          { key: 'Ctrl + P', action: 'Print Dashboard' }
        ],
        quickActions: [
          { title: 'Add New Patient', action: '/patients/register' },
          { title: 'Schedule Appointment', action: '/appointments/schedule' },
          { title: 'Generate Report', action: '/reports' }
        ]
      },

      patients: {
        title: '👥 Patient Management Help',
        description: 'Everything you need to know about managing patients effectively.',
        quickTips: [
          {
            id: 'patient_registration',
            title: 'Quick Patient Registration',
            description: 'Register new patients in under 2 minutes using our streamlined form.',
            type: 'tip',
            duration: '1 min read'
          },
          {
            id: 'patient_search',
            title: 'Smart Patient Search',
            description: 'Search by name, phone, UHID, or even partial information.',
            type: 'tip',
            duration: '1 min read'
          },
          featureFlags?.PATIENT_PHOTO_UPLOAD && {
            id: 'patient_photos',
            title: 'Adding Patient Photos',
            description: 'Upload and manage patient photos for better identification.',
            type: 'feature',
            duration: '2 min read'
          },
          featureFlags?.QR_HEALTH_RECORDS_GENERATION && {
            id: 'qr_health_records',
            title: 'QR Health Records',
            description: 'Generate QR codes for instant mobile health record access.',
            type: 'feature',
            duration: '3 min read'
          }
        ].filter(Boolean),
        tutorials: [
          {
            id: 'patient_workflow',
            title: 'Complete Patient Workflow',
            description: 'From registration to discharge - complete workflow',
            type: 'video',
            duration: '8:30',
            difficulty: 'intermediate'
          },
          {
            id: 'bulk_patient_import',
            title: 'Bulk Patient Import',
            description: 'Import multiple patients using CSV',
            type: 'article',
            duration: '5 min read',
            difficulty: 'advanced'
          }
        ],
        shortcuts: [
          { key: 'Ctrl + N', action: 'New Patient' },
          { key: 'Ctrl + F', action: 'Search Patients' },
          { key: 'Ctrl + E', action: 'Edit Selected Patient' }
        ],
        quickActions: [
          { title: 'Register New Patient', action: '/patients/register' },
          { title: 'Import Patients', action: '/patients/import' },
          { title: 'Patient Reports', action: '/reports/patients' }
        ],
        workflows: [
          {
            title: 'New Patient Registration',
            steps: [
              'Click "Add New Patient" button',
              'Fill basic information (Name, DOB, Contact)',
              'Add address and emergency contacts',
              'Upload patient photo (if available)',
              'Generate UHID and save'
            ]
          }
        ]
      },

      appointments: {
        title: '📅 Appointment Management Help',
        description: 'Master appointment scheduling and management.',
        quickTips: [
          {
            id: 'appointment_scheduling',
            title: 'Smart Scheduling',
            description: 'Use drag-and-drop interface for quick appointment scheduling.',
            type: 'tip',
            duration: '2 min read'
          },
          {
            id: 'appointment_reminders',
            title: 'Automated Reminders',
            description: 'Set up SMS and email reminders to reduce no-shows.',
            type: 'tip',
            duration: '1 min read'
          }
        ],
        tutorials: [
          {
            id: 'appointment_mastery',
            title: 'Appointment Management Mastery',
            description: 'Advanced scheduling techniques and best practices',
            type: 'video',
            duration: '12:15',
            difficulty: 'intermediate'
          }
        ],
        shortcuts: [
          { key: 'Ctrl + A', action: 'New Appointment' },
          { key: 'Ctrl + T', action: 'Today\'s Appointments' },
          { key: 'Ctrl + W', action: 'Weekly View' }
        ]
      },

      billing: {
        title: '💰 Billing Help',
        description: 'Streamline your billing process and increase efficiency.',
        quickTips: [
          {
            id: 'billing_workflow',
            title: 'Billing Workflow',
            description: 'Complete billing process from consultation to payment.',
            type: 'tip',
            duration: '3 min read'
          },
          {
            id: 'discount_management',
            title: 'Managing Discounts',
            description: 'Apply various types of discounts efficiently.',
            type: 'tip',
            duration: '2 min read'
          }
        ],
        tutorials: [
          {
            id: 'billing_setup',
            title: 'Billing Setup & Configuration',
            description: 'Complete billing system setup guide',
            type: 'video',
            duration: '15:30',
            difficulty: 'intermediate'
          }
        ]
      },

      ai: featureFlags?.AI_INSIGHTS_PAGE && {
        title: '🤖 AI Insights Help',
        description: 'Leverage AI to improve your practice operations.',
        quickTips: [
          {
            id: 'ai_insights_overview',
            title: 'Understanding AI Insights',
            description: 'Learn how AI analyzes your practice data to provide recommendations.',
            type: 'feature',
            duration: '4 min read'
          },
          {
            id: 'ai_recommendations',
            title: 'Acting on AI Recommendations',
            description: 'How to implement AI-suggested improvements effectively.',
            type: 'feature',
            duration: '5 min read'
          }
        ],
        tutorials: [
          {
            id: 'ai_features_tour',
            title: 'Complete AI Features Tour',
            description: 'Comprehensive guide to all AI capabilities',
            type: 'video',
            duration: '18:45',
            difficulty: 'advanced'
          }
        ]
      },

      settings: {
        title: '⚙️ Settings & Configuration',
        description: 'Configure your system for optimal performance.',
        quickTips: [
          {
            id: 'basic_settings',
            title: 'Essential Settings',
            description: 'Configure basic organization and user settings.',
            type: 'tip',
            duration: '3 min read'
          },
          {
            id: 'security_settings',
            title: 'Security Configuration',
            description: 'Set up security policies and access controls.',
            type: 'tip',
            duration: '4 min read'
          }
        ]
      }
    };

    return contentMap[basePath] || contentMap.dashboard;
  };

  const toggleFavorite = (itemId) => {
    const newFavorites = favorites.includes(itemId)
      ? favorites.filter(id => id !== itemId)
      : [...favorites, itemId];

    setFavorites(newFavorites);
    localStorage.setItem(`kleeoh_help_favorites_${user?.id}`, JSON.stringify(newFavorites));
  };

  const addToRecent = (item) => {
    const updated = [item, ...recentlyViewed.filter(r => r.id !== item.id)].slice(0, 10);
    setRecentlyViewed(updated);
    localStorage.setItem(`kleeoh_help_recent_${user?.id}`, JSON.stringify(updated));
    markAsViewed(item.id);
  };

  const handleItemClick = (item, action = null) => {
    addToRecent(item);
    if (action) {
      window.open(action, '_blank');
    }
  };

  const filteredContent = () => {
    if (!searchTerm) return helpContent;

    const filtered = {
      ...helpContent,
      quickTips: helpContent.quickTips?.filter(tip =>
        tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tip.description.toLowerCase().includes(searchTerm.toLowerCase())
      ) || [],
      tutorials: helpContent.tutorials?.filter(tutorial =>
        tutorial.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tutorial.description.toLowerCase().includes(searchTerm.toLowerCase())
      ) || []
    };

    return filtered;
  };

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setAnchorEl(null);
  };

  const renderTabPanel = (value, index, children) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );

  const renderQuickTips = () => {
    const tips = filteredContent().quickTips || [];

    return (
      <List>
        {tips.map((tip) => (
          <ListItem
            key={tip.id}
            sx={{ px: 0, py: 1 }}
            onClick={() => handleItemClick(tip)}
          >
            <ListItemIcon>
              {tip.type === 'feature' ? <StarBorder color="primary" /> : <TipIcon color="action" />}
            </ListItemIcon>
            <ListItemText
              primary={tip.title}
              secondary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Chip size="small" label={tip.duration} />
                  <Typography variant="caption" color="textSecondary">
                    {tip.description}
                  </Typography>
                </Box>
              }
            />
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(tip.id);
              }}
            >
              {favorites.includes(tip.id) ? <FavoriteFilledIcon /> : <FavoriteIcon />}
            </IconButton>
          </ListItem>
        ))}
      </List>
    );
  };

  const renderTutorials = () => {
    const tutorials = filteredContent().tutorials || [];

    return (
      <List>
        {tutorials.map((tutorial) => (
          <ListItem
            key={tutorial.id}
            sx={{ px: 0, py: 1 }}
            onClick={() => handleItemClick(tutorial, tutorial.videoUrl)}
          >
            <ListItemIcon>
              {tutorial.type === 'video' ? <VideoIcon color="primary" /> : <ArticleIcon color="action" />}
            </ListItemIcon>
            <ListItemText
              primary={tutorial.title}
              secondary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Chip size="small" label={tutorial.duration} />
                  <Chip
                    size="small"
                    label={tutorial.difficulty}
                    color={
                      tutorial.difficulty === 'beginner' ? 'success' :
                      tutorial.difficulty === 'intermediate' ? 'warning' : 'error'
                    }
                  />
                  <Typography variant="caption" color="textSecondary">
                    {tutorial.description}
                  </Typography>
                </Box>
              }
            />
            <IconButton size="small">
              <ExternalIcon />
            </IconButton>
          </ListItem>
        ))}
      </List>
    );
  };

  const renderShortcuts = () => {
    const shortcuts = helpContent.shortcuts || [];

    return (
      <List>
        {shortcuts.map((shortcut, index) => (
          <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon>
              <ShortcutIcon color="action" />
            </ListItemIcon>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">{shortcut.action}</Typography>
                  <Chip size="small" label={shortcut.key} variant="outlined" />
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>
    );
  };

  const renderSupport = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Get Support
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<ChatIcon />}
            onClick={() => window.open('/support/chat', '_blank')}
          >
            Live Chat Support
          </Button>
        </Grid>
        <Grid item xs={12}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<PhoneIcon />}
            onClick={() => window.open('tel:+1234567890')}
          >
            Call Support: +91 98765 43210
          </Button>
        </Grid>
        <Grid item xs={12}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<EmailIcon />}
            onClick={() => window.open('mailto:support@kleeoh.com')}
          >
            Email Support
          </Button>
        </Grid>
      </Grid>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle2" gutterBottom>
        Quick Actions
      </Typography>

      <List dense>
        {helpContent.quickActions?.map((action, index) => (
          <ListItem
            key={index}
            button
            sx={{ px: 0 }}
            onClick={() => window.location.href = action.action}
          >
            <ListItemIcon>
              <QuickActionIcon />
            </ListItemIcon>
            <ListItemText primary={action.title} />
            <ExternalIcon />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  if (!user) return null;

  const notificationCount = notifications.length;

  return (
    <>
      <Tooltip title="Need help? Click for contextual assistance">
        <Fab
          ref={fabRef}
          color="primary"
          onClick={handleOpen}
          sx={{
            position: 'fixed',
            bottom: position.bottom,
            right: position.right,
            zIndex: 1400
          }}
        >
          <Badge badgeContent={notificationCount} color="error">
            <HelpIcon />
          </Badge>
        </Fab>
      </Tooltip>

      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { width: 450, maxHeight: 600 }
        }}
      >
        <Card elevation={0}>
          <CardContent sx={{ p: 0 }}>
            {/* Header */}
            <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{helpContent.title}</Typography>
                <IconButton size="small" sx={{ color: 'white' }} onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                {helpContent.description}
              </Typography>
            </Box>

            {/* Search */}
            <Box sx={{ p: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search help topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Notifications */}
            {notifications.length > 0 && (
              <Box sx={{ px: 2, pb: 2 }}>
                {notifications.map((notification) => (
                  <Alert
                    key={notification.id}
                    severity={notification.priority === 'high' ? 'info' : 'success'}
                    action={
                      <Button
                        size="small"
                        onClick={() => {
                          markAsViewed(notification.id);
                          window.location.href = notification.actionUrl;
                        }}
                      >
                        Explore
                      </Button>
                    }
                    sx={{ mb: 1 }}
                  >
                    <Typography variant="subtitle2">{notification.title}</Typography>
                    <Typography variant="body2">{notification.description}</Typography>
                  </Alert>
                ))}
              </Box>
            )}

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={selectedTab}
                onChange={(e, newValue) => setSelectedTab(newValue)}
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="Quick Tips" />
                <Tab label="Tutorials" />
                <Tab label="Shortcuts" />
                <Tab label="Support" />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box sx={{ maxHeight: 350, overflow: 'auto', p: 2 }}>
              {renderTabPanel(selectedTab, 0, renderQuickTips())}
              {renderTabPanel(selectedTab, 1, renderTutorials())}
              {renderTabPanel(selectedTab, 2, renderShortcuts())}
              {renderTabPanel(selectedTab, 3, renderSupport())}
            </Box>
          </CardContent>
        </Card>
      </Popover>
    </>
  );
};

export default ContextualHelp;