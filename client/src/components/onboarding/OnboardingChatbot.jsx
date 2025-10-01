import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Grid,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  Badge,
  Tooltip,
  Collapse
} from '@mui/material';
import {
  Chat as ChatIcon,
  Close as CloseIcon,
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as UserIcon,
  Psychology as AIIcon,
  Lightbulb as TipIcon,
  CheckCircle as CompleteIcon,
  Schedule as TimeIcon,
  Star as StarIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Minimize as MinimizeIcon,
  Maximize as MaximizeIcon,
  Settings as SettingsIcon,
  Help as HelpIcon,
  AutoAwesome as MagicIcon,
  Celebration as CelebrationIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as TaskIcon,
  School as TutorialIcon,
  Replay as ReplayIcon
} from '@mui/icons-material';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const OnboardingChatbot = ({
  isOpen: propIsOpen = false,
  onClose: propOnClose,
  currentPage = 'dashboard',
  showWelcome = true,
  enableProactiveHelp = true,
  compactMode = false
}) => {
  const [isOpen, setIsOpen] = useState(propIsOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentFlow, setCurrentFlow] = useState('welcome');
  const [userProgress, setUserProgress] = useState({});
  const [quickActions, setQuickActions] = useState([]);
  const [contextualTips, setContextualTips] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [userPreferences, setUserPreferences] = useState({
    helpLevel: 'intermediate',
    showProactiveTips: true,
    tutorialMode: false
  });

  const messagesEndRef = useRef(null);
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  useEffect(() => {
    if (showWelcome && messages.length === 0) {
      initializeWelcomeFlow();
    }
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (enableProactiveHelp) {
      generateContextualHelp();
    }
  }, [currentPage, featureFlags]);

  useEffect(() => {
    loadUserProgress();
    loadConversationHistory();
  }, [user?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeWelcomeFlow = () => {
    const welcomeMessage = generateWelcomeMessage();
    setMessages([welcomeMessage]);
    setQuickActions(generateInitialQuickActions());
  };

  const generateWelcomeMessage = () => {
    const userName = user?.first_name || 'there';
    const orgName = organization?.org_name || 'your practice';
    const subscriptionTier = organization?.subscription_tier || 'starter';
    const isFirstLogin = !userProgress?.hasCompletedOnboarding;

    let message = '';
    let actions = [];

    if (isFirstLogin) {
      message = `Hi ${userName}! 🎉 Welcome to Kleeoh! I'm your AI assistant, here to help you get ${orgName} set up and running smoothly.

I see you're on our ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)} plan - excellent choice! Let me help you discover all the amazing features available to you.

Should we start with a quick 5-minute setup tour, or would you prefer to explore specific features?`;

      actions = [
        { label: '🚀 Start Setup Tour', action: 'setup_tour' },
        { label: '🔍 Explore Features', action: 'feature_discovery' },
        { label: '❓ I have questions', action: 'ask_questions' }
      ];
    } else {
      const timeOfDay = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening';

      message = `Good ${timeOfDay}, ${userName}! 😊 I'm here to help you make the most of Kleeoh.

I noticed you're on the ${currentPage} page. ${getContextualWelcome(currentPage)}

How can I assist you today?`;

      actions = [
        { label: '💡 Show me tips for this page', action: 'contextual_help' },
        { label: '📈 What\'s new in my plan?', action: 'feature_updates' },
        { label: '🎯 Help me optimize my workflow', action: 'workflow_optimization' }
      ];
    }

    return {
      id: Date.now(),
      type: 'bot',
      message,
      timestamp: new Date(),
      actions,
      isWelcome: true
    };
  };

  const getContextualWelcome = (page) => {
    const pageHelp = {
      dashboard: "Your dashboard is looking great! I can help you customize it or show you advanced features.",
      patients: "Working with patient records? I can show you time-saving shortcuts and advanced search features.",
      appointments: "Managing appointments? Let me show you scheduling optimization and automated reminders.",
      billing: "On the billing page? I can help with bulk operations, payment tracking, and financial analytics.",
      pharmacy: "In the pharmacy section? I'll help you with inventory management and prescription tracking.",
      reports: "Generating reports? I can show you custom report builders and automated scheduling.",
      ai: "Exploring AI features? I'll guide you through diagnostic assistance and predictive analytics."
    };

    return pageHelp[page] || "I can help you navigate and optimize your workflow.";
  };

  const generateInitialQuickActions = () => {
    const baseActions = [
      { icon: <TutorialIcon />, label: 'Take a tour', action: 'start_tour' },
      { icon: <HelpIcon />, label: 'Get help', action: 'show_help' },
      { icon: <SettingsIcon />, label: 'Preferences', action: 'show_preferences' }
    ];

    // Add subscription-specific actions
    if (featureFlags?.AI_INSIGHTS_PAGE) {
      baseActions.unshift({ icon: <AIIcon />, label: 'AI Features', action: 'ai_features' });
    }

    if (featureFlags?.ADVANCED_ANALYTICS) {
      baseActions.unshift({ icon: <TrendingUpIcon />, label: 'Analytics', action: 'analytics_help' });
    }

    return baseActions;
  };

  const generateContextualHelp = () => {
    const tips = {
      dashboard: [
        { icon: <TipIcon />, text: "Click any widget to drill down into detailed views", priority: "high" },
        { icon: <StarIcon />, text: "Customize your dashboard by dragging widgets", priority: "medium" },
        { icon: <TimeIcon />, text: "Set up automated daily reports", priority: "low" }
      ],
      patients: [
        { icon: <TipIcon />, text: "Use Ctrl+F to quickly search patients by name or UHID", priority: "high" },
        { icon: <MagicIcon />, text: "Bulk import patients from Excel files", priority: "medium" },
        { icon: <StarIcon />, text: "Enable photo capture for better patient identification", priority: "low" }
      ],
      appointments: [
        { icon: <TipIcon />, text: "Double-click on calendar to create quick appointments", priority: "high" },
        { icon: <TimeIcon />, text: "Set up automated SMS reminders for patients", priority: "medium" },
        { icon: <TrendingUpIcon />, text: "Use analytics to optimize appointment scheduling", priority: "low" }
      ]
    };

    setContextualTips(tips[currentPage] || []);
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: currentMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const botResponse = generateBotResponse(currentMessage);
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const generateBotResponse = (userInput) => {
    const input = userInput.toLowerCase();
    let response = '';
    let actions = [];

    // Intent detection and response generation
    if (input.includes('help') || input.includes('how')) {
      response = generateHelpResponse(input);
      actions = [
        { label: '📚 Show tutorials', action: 'show_tutorials' },
        { label: '📞 Contact support', action: 'contact_support' }
      ];
    } else if (input.includes('patient') || input.includes('registration')) {
      response = generatePatientHelpResponse(input);
      actions = [
        { label: '👥 Add new patient', action: 'add_patient' },
        { label: '🔍 Search patients', action: 'search_patients' },
        { label: '📋 Patient tutorial', action: 'patient_tutorial' }
      ];
    } else if (input.includes('appointment') || input.includes('schedule')) {
      response = generateAppointmentHelpResponse(input);
      actions = [
        { label: '📅 Create appointment', action: 'create_appointment' },
        { label: '⏰ Set reminders', action: 'setup_reminders' },
        { label: '📊 View calendar', action: 'view_calendar' }
      ];
    } else if (input.includes('billing') || input.includes('payment')) {
      response = generateBillingHelpResponse(input);
      actions = [
        { label: '💰 Create bill', action: 'create_bill' },
        { label: '📋 Payment tracking', action: 'payment_tracking' },
        { label: '📊 Financial reports', action: 'financial_reports' }
      ];
    } else {
      response = generateGenericResponse(input);
      actions = [
        { label: '🎯 I need specific help', action: 'specific_help' },
        { label: '💡 Show me tips', action: 'show_tips' },
        { label: '📚 Training resources', action: 'training_resources' }
      ];
    }

    return {
      id: Date.now(),
      type: 'bot',
      message: response,
      timestamp: new Date(),
      actions,
      confidence: 0.85
    };
  };

  const generateHelpResponse = (input) => {
    if (input.includes('patient')) {
      return `I'd be happy to help with patient management! 👥

Kleeoh makes patient management super easy:

✅ **Quick Registration**: Add patients in under 2 minutes
✅ **Smart Search**: Find patients instantly by name, phone, or UHID
✅ **Complete Profiles**: Store medical history, photos, and documents
✅ **QR Health Records**: Generate QR codes for mobile health access

What specific aspect of patient management would you like help with?`;
    }

    return `I'm here to help you succeed with Kleeoh! 😊

Here are the most common things I can help with:

🏥 **Clinical Workflows**
- Patient registration and management
- Appointment scheduling and reminders
- Consultation documentation
- Prescription writing

💰 **Business Operations**
- Billing and payment tracking
- Insurance and TPA management
- Financial reports and analytics
- Inventory management

🚀 **Advanced Features**
- AI diagnostic assistance
- Mobile QR health records
- Automated workflows
- Custom integrations

What would you like to explore first?`;
  };

  const generatePatientHelpResponse = (input) => {
    return `Great question about patient management! 👥

Here's how to work efficiently with patients in Kleeoh:

🚀 **Quick Actions**:
- **Add Patient**: Click the "+" button or press Ctrl+N
- **Search**: Use the search bar - works with name, phone, or UHID
- **Bulk Import**: Upload Excel files with patient data

💡 **Pro Tips**:
- Enable patient photos for quick identification
- Use custom fields for practice-specific information
- Set up automated appointment reminders
- Generate QR codes for mobile health access

⚡ **Time Savers**:
- Duplicate patient detection prevents errors
- Auto-fill features speed up registration
- Smart templates for common conditions
- Voice-to-text for quick note taking

Would you like me to walk you through any of these features?`;
  };

  const generateAppointmentHelpResponse = (input) => {
    return `Let me help you master appointment scheduling! 📅

Kleeoh's appointment system is designed for efficiency:

⚡ **Quick Scheduling**:
- Double-click calendar slots to create appointments
- Drag and drop to reschedule
- Smart conflict detection and warnings
- Automated patient notifications

📱 **Smart Features**:
- SMS and email reminders (reduces no-shows by 40%)
- Patient self-scheduling portal
- Waitlist management for cancellations
- Multi-location calendar sync

📊 **Optimization Tools**:
- Analytics show peak appointment times
- Doctor availability optimization
- Resource utilization tracking
- Revenue per time slot analysis

🎯 **Best Practices**:
- Block time for procedures vs consultations
- Use different colors for appointment types
- Set up buffer time between complex cases
- Enable automated follow-up scheduling

Want me to show you how to set up any of these features?`;
  };

  const generateBillingHelpResponse = (input) => {
    return `I'll help you streamline your billing process! 💰

Kleeoh's billing system is comprehensive yet simple:

💸 **Smart Billing**:
- Automatic bill generation from consultations
- Customizable fee structures and packages
- Multiple payment method support
- Instant receipt generation

🔄 **Automation Features**:
- Recurring billing for regular patients
- Insurance claim integration
- Automated payment reminders
- Bulk billing operations

📊 **Financial Insights**:
- Real-time revenue tracking
- Payment analytics and trends
- Outstanding amount reports
- Profit margin analysis

🎯 **Advanced Features**:
${featureFlags?.BILLING_MULTI_CURRENCY ? '- Multi-currency support for international patients' : '- Multi-currency (upgrade to Enterprise)'}
${featureFlags?.BILLING_BULK_OPERATIONS ? '- Bulk billing operations' : '- Bulk operations (upgrade to Professional)'}
- TPA and insurance integration
- Custom financial reports

Which billing aspect would you like to explore first?`;
  };

  const generateGenericResponse = (input) => {
    const responses = [
      `I understand you're looking for help! 😊 Let me guide you through Kleeoh's features.

As your AI assistant, I can help you with:
- Setting up your practice workflows
- Learning new features and shortcuts
- Optimizing your daily operations
- Troubleshooting any issues

What specific task are you trying to accomplish today?`,

      `That's a great question! 🤔 Kleeoh is designed to make medical practice management effortless.

Based on your ${organization?.subscription_tier || 'current'} plan, you have access to powerful features that can save you hours every day.

Let me know what you'd like to achieve, and I'll show you the best way to do it in Kleeoh!`,

      `I'm here to make your Kleeoh experience amazing! ✨

Whether you're just getting started or looking to optimize your existing workflows, I can provide:
- Step-by-step guidance
- Best practice recommendations
- Feature tutorials and tips
- Personalized optimization suggestions

What would be most helpful for you right now?`
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleQuickAction = (action) => {
    const actionHandlers = {
      setup_tour: () => startSetupTour(),
      feature_discovery: () => startFeatureDiscovery(),
      ask_questions: () => showQuestionPrompts(),
      contextual_help: () => showContextualHelp(),
      feature_updates: () => showFeatureUpdates(),
      workflow_optimization: () => startWorkflowOptimization(),
      ai_features: () => showAIFeatures(),
      analytics_help: () => showAnalyticsHelp(),
      start_tour: () => startCompleteTour(),
      show_help: () => showHelpCenter(),
      show_preferences: () => showPreferences()
    };

    const handler = actionHandlers[action];
    if (handler) {
      handler();
    }
  };

  const startSetupTour = () => {
    const tourMessage = {
      id: Date.now(),
      type: 'bot',
      message: `Perfect! Let's get your practice set up in 5 easy steps 🚀

📋 **Setup Checklist**:
1. ✅ Organization profile (Complete)
2. 👥 Add team members
3. 🏥 Configure departments and services
4. 💰 Set up billing and fees
5. 📱 Enable notifications and integrations

This should take about 15 minutes total. Ready to start with step 2?`,
      timestamp: new Date(),
      actions: [
        { label: '▶️ Yes, let\'s start!', action: 'begin_setup' },
        { label: '📋 Show me the full checklist', action: 'show_checklist' },
        { label: '⏰ I\'ll do this later', action: 'schedule_later' }
      ],
      isSetupFlow: true
    };

    setMessages(prev => [...prev, tourMessage]);
    setCurrentFlow('setup_tour');
  };

  const showContextualHelp = () => {
    const helpMessage = {
      id: Date.now(),
      type: 'bot',
      message: `Here are some tips specifically for the ${currentPage} page! 💡

${contextualTips.map((tip, index) =>
  `${index + 1}. ${tip.text} ${tip.priority === 'high' ? '⭐' : tip.priority === 'medium' ? '🔸' : '🔹'}`
).join('\n')}

⭐ = High priority | 🔸 = Medium priority | 🔹 = Nice to have

Would you like me to show you how to do any of these?`,
      timestamp: new Date(),
      actions: [
        { label: '🎥 Show me a demo', action: 'show_demo' },
        { label: '📚 More tips', action: 'more_tips' },
        { label: '✅ I got it, thanks!', action: 'dismiss_help' }
      ]
    };

    setMessages(prev => [...prev, helpMessage]);
  };

  const loadUserProgress = () => {
    // In a real app, this would load from an API
    const mockProgress = {
      hasCompletedOnboarding: localStorage.getItem('kleeoh_onboarding_complete') === 'true',
      completedTours: JSON.parse(localStorage.getItem('kleeoh_completed_tours') || '[]'),
      featureUsage: JSON.parse(localStorage.getItem('kleeoh_feature_usage') || '{}'),
      lastActive: localStorage.getItem('kleeoh_last_active')
    };

    setUserProgress(mockProgress);
  };

  const loadConversationHistory = () => {
    // In a real app, this would load from an API
    const history = JSON.parse(localStorage.getItem('kleeoh_chat_history') || '[]');
    setConversationHistory(history);
  };

  const saveConversationHistory = () => {
    localStorage.setItem('kleeoh_chat_history', JSON.stringify(messages));
  };

  const handleClose = () => {
    saveConversationHistory();
    setIsOpen(false);
    if (propOnClose) propOnClose();
  };

  const renderMessage = (message) => (
    <Box
      key={message.id}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        mb: 2,
        flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
      }}
    >
      <Avatar
        sx={{
          bgcolor: message.type === 'user' ? 'primary.main' : 'secondary.main',
          mx: 1,
          width: 32,
          height: 32
        }}
      >
        {message.type === 'user' ? <UserIcon /> : <BotIcon />}
      </Avatar>

      <Box sx={{ maxWidth: '70%', minWidth: '200px' }}>
        <Card
          sx={{
            bgcolor: message.type === 'user' ? 'primary.light' : 'grey.50',
            color: message.type === 'user' ? 'primary.contrastText' : 'text.primary'
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
              {message.message}
            </Typography>

            {message.actions && message.actions.length > 0 && (
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {message.actions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outlined"
                    size="small"
                    onClick={() => handleQuickAction(action.action)}
                    sx={{
                      bgcolor: message.type === 'user' ? 'rgba(255,255,255,0.2)' : 'primary.main',
                      color: message.type === 'user' ? 'inherit' : 'white',
                      '&:hover': {
                        bgcolor: message.type === 'user' ? 'rgba(255,255,255,0.3)' : 'primary.dark'
                      }
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </Box>
            )}

            {message.confidence && (
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" color="textSecondary">
                  Confidence: {Math.round(message.confidence * 100)}%
                </Typography>
                <IconButton size="small">
                  <ThumbUpIcon fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <ThumbDownIcon fontSize="small" />
                </IconButton>
              </Box>
            )}
          </CardContent>
        </Card>

        <Typography variant="caption" color="textSecondary" sx={{ ml: 1, mt: 0.5 }}>
          {message.timestamp.toLocaleTimeString()}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <Tooltip title="Need help? Chat with AI Assistant">
          <Fab
            color="primary"
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000,
              animation: 'pulse 2s infinite'
            }}
            onClick={() => setIsOpen(true)}
          >
            <Badge badgeContent="AI" color="secondary" variant="dot">
              <ChatIcon />
            </Badge>
          </Fab>
        </Tooltip>
      )}

      {/* Chat Dialog */}
      <Dialog
        open={isOpen}
        onClose={handleClose}
        maxWidth={compactMode ? 'sm' : 'md'}
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            position: 'fixed',
            bottom: isMinimized ? 'auto' : 20,
            right: 20,
            top: isMinimized ? 'auto' : 20,
            margin: 0,
            height: isMinimized ? 'auto' : 'calc(100vh - 40px)',
            maxHeight: isMinimized ? 'auto' : 'calc(100vh - 40px)',
            width: compactMode ? 350 : 450,
            maxWidth: compactMode ? 350 : 450
          }
        }}
      >
        {/* Header */}
        <DialogTitle
          sx={{
            p: 2,
            bgcolor: 'primary.main',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
              <BotIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">Kleeoh Assistant</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                AI-powered help & guidance
              </Typography>
            </Box>
          </Box>

          <Box>
            <IconButton
              onClick={() => setIsMinimized(!isMinimized)}
              sx={{ color: 'white', mr: 1 }}
            >
              {isMinimized ? <MaximizeIcon /> : <MinimizeIcon />}
            </IconButton>
            <IconButton onClick={handleClose} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <Collapse in={!isMinimized}>
          <DialogContent sx={{ p: 0, height: 400, display: 'flex', flexDirection: 'column' }}>
            {/* Messages Area */}
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                p: 2,
                bgcolor: 'grey.50'
              }}
            >
              {messages.map(renderMessage)}

              {isTyping && (
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mx: 1, width: 32, height: 32 }}>
                    <BotIcon />
                  </Avatar>
                  <Card sx={{ bgcolor: 'grey.50', minWidth: 100 }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            animation: 'typing 1.4s infinite ease-in-out'
                          }}
                        />
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            animation: 'typing 1.4s infinite ease-in-out 0.2s'
                          }}
                        />
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            animation: 'typing 1.4s infinite ease-in-out 0.4s'
                          }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              )}

              <div ref={messagesEndRef} />
            </Box>

            {/* Quick Actions */}
            {quickActions.length > 0 && (
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="caption" color="textSecondary" gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  {quickActions.map((action, index) => (
                    <Chip
                      key={index}
                      icon={action.icon}
                      label={action.label}
                      onClick={() => handleQuickAction(action.action)}
                      variant="outlined"
                      size="small"
                      clickable
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Input Area */}
            <Box
              sx={{
                p: 2,
                borderTop: 1,
                borderColor: 'divider',
                bgcolor: 'white'
              }}
            >
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Type your message..."
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  multiline
                  maxRows={3}
                  size="small"
                />
                <IconButton
                  color="primary"
                  onClick={handleSendMessage}
                  disabled={!currentMessage.trim()}
                >
                  <SendIcon />
                </IconButton>
              </Box>
            </Box>
          </DialogContent>
        </Collapse>
      </Dialog>

      {/* CSS for animations */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }

          @keyframes typing {
            0%, 60%, 100% { transform: translateY(0); }
            30% { transform: translateY(-10px); }
          }
        `}
      </style>
    </>
  );
};

export default OnboardingChatbot;