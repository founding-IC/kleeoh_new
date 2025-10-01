/**
 * SMART GUIDANCE SYSTEM
 * Non-intrusive help system that learns user behavior and provides contextual assistance
 * Only shows guidance when truly needed, respects user workflow
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Snackbar,
  Alert,
  IconButton,
  Chip,
  Box,
  Typography,
  Button,
  Collapse,
  Card,
  CardContent,
  Fab,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Close as CloseIcon,
  Help as HelpIcon,
  Lightbulb as TipIcon,
  CheckCircle as GotItIcon,
  Settings as SettingsIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const SmartGuidanceSystem = () => {
  const [currentTip, setCurrentTip] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [userPreferences, setUserPreferences] = useState({
    enabled: true,
    frequency: 'smart', // 'never', 'minimal', 'smart', 'helpful'
    showOnlyNewFeatures: true,
    respectWorkHours: true,
    pauseDuringConsultations: true
  });
  const [userBehavior, setUserBehavior] = useState({
    sessionsCompleted: 0,
    featuresUsed: [],
    lastTipShown: null,
    tipsDismissed: 0,
    workflowInterruptions: 0
  });

  // Smart timing strategy
  const shouldShowGuidance = useCallback(() => {
    if (!userPreferences.enabled) return false;

    const now = new Date();
    const currentHour = now.getHours();

    // Respect work hours (avoid showing during peak consultation hours)
    if (userPreferences.respectWorkHours && (currentHour >= 9 && currentHour <= 17)) {
      // Only show during less busy times or breaks
      const isBreakTime = currentHour === 13 || currentHour === 16; // Lunch/tea time
      if (!isBreakTime && Math.random() > 0.1) return false; // 10% chance during work hours
    }

    // Don't show if user recently dismissed multiple tips
    if (userBehavior.tipsDismissed > 3 && Date.now() - userBehavior.lastTipShown < 3600000) {
      return false; // Wait 1 hour after 3 dismissals
    }

    // Progressive frequency based on user engagement
    const engagementScore = Math.max(0, userBehavior.featuresUsed.length - userBehavior.tipsDismissed);
    const showProbability = Math.min(0.3, engagementScore * 0.05); // Max 30% chance

    return Math.random() < showProbability;
  }, [userPreferences, userBehavior]);

  // Context-aware tips based on user journey
  const getContextualTips = () => {
    const currentPath = window.location.pathname;
    const userRole = 'doctor'; // Get from Redux in real app

    const tips = {
      '/opd/registration': [
        {
          id: 'opd_streamlined',
          title: '⚡ Faster Registration',
          message: 'Registration is now streamlined to just 2 steps. Use the search button to find existing patients quickly.',
          type: 'feature',
          action: () => console.log('Show OPD demo'),
          actionText: 'Show me'
        }
      ],
      '/patients': [
        {
          id: 'intelligent_search',
          title: '🔍 Smart Patient Search',
          message: 'Try fuzzy search - type "jhn smth" to find "John Smith". Works with partial names, phone numbers, or UHID.',
          type: 'tip',
          showOnce: true
        }
      ],
      '/consultations': [
        {
          id: 'voice_notes',
          title: '🎤 Voice Documentation',
          message: 'Speed up documentation with voice-to-text. Click the mic icon to start recording consultation notes.',
          type: 'feature',
          condition: () => userRole === 'doctor'
        }
      ],
      '/pharmacy': [
        {
          id: 'drug_interactions',
          title: '⚠️ Drug Safety Check',
          message: 'The system automatically checks for drug interactions when prescribing. Look for warning badges.',
          type: 'safety',
          priority: 'high'
        }
      ]
    };

    return tips[currentPath] || [];
  };

  // Smart tip selection algorithm
  const selectBestTip = useCallback(() => {
    const availableTips = getContextualTips();
    if (availableTips.length === 0) return null;

    // Filter tips based on user behavior and preferences
    const relevantTips = availableTips.filter(tip => {
      // Don't show tips user has already seen (if showOnce is true)
      if (tip.showOnce && userBehavior.featuresUsed.includes(tip.id)) return false;

      // Check conditions
      if (tip.condition && !tip.condition()) return false;

      // Prioritize safety tips
      if (tip.type === 'safety') return true;

      // Show new features only if preference is set
      if (userPreferences.showOnlyNewFeatures && tip.type !== 'feature') return false;

      return true;
    });

    if (relevantTips.length === 0) return null;

    // Prioritize by importance
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    relevantTips.sort((a, b) => {
      const aPriority = priorityOrder[a.priority] || 1;
      const bPriority = priorityOrder[b.priority] || 1;
      return bPriority - aPriority;
    });

    return relevantTips[0];
  }, [userBehavior, userPreferences]);

  // Initialize guidance system
  useEffect(() => {
    // Load user preferences from localStorage
    const savedPreferences = localStorage.getItem('guidance_preferences');
    if (savedPreferences) {
      setUserPreferences(JSON.parse(savedPreferences));
    }

    const savedBehavior = localStorage.getItem('user_behavior');
    if (savedBehavior) {
      setUserBehavior(JSON.parse(savedBehavior));
    }
  }, []);

  // Intelligent tip showing logic
  useEffect(() => {
    if (!shouldShowGuidance()) return;

    const timer = setTimeout(() => {
      const tip = selectBestTip();
      if (tip) {
        setCurrentTip(tip);
      }
    }, 2000); // Wait 2 seconds after page load

    return () => clearTimeout(timer);
  }, [shouldShowGuidance, selectBestTip]);

  // Handle tip dismissal
  const handleDismiss = (tipId, action = 'dismiss') => {
    setCurrentTip(null);

    const updatedBehavior = {
      ...userBehavior,
      lastTipShown: Date.now(),
      tipsDismissed: action === 'dismiss' ? userBehavior.tipsDismissed + 1 : userBehavior.tipsDismissed,
      featuresUsed: action === 'action' ? [...userBehavior.featuresUsed, tipId] : userBehavior.featuresUsed
    };

    setUserBehavior(updatedBehavior);
    localStorage.setItem('user_behavior', JSON.stringify(updatedBehavior));
  };

  // Handle action button click
  const handleAction = (tip) => {
    if (tip.action) {
      tip.action();
    }
    handleDismiss(tip.id, 'action');
  };

  // Save preferences
  const savePreferences = (newPreferences) => {
    setUserPreferences(newPreferences);
    localStorage.setItem('guidance_preferences', JSON.stringify(newPreferences));
    setShowSettings(false);
  };

  // Get tip color based on type
  const getTipColor = (type) => {
    const colors = {
      feature: 'info',
      tip: 'success',
      safety: 'warning',
      error: 'error'
    };
    return colors[type] || 'info';
  };

  return (
    <>
      {/* Smart Guidance Snackbar */}
      <AnimatePresence>
        {currentTip && (
          <Snackbar
            open={true}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{
              mt: 8,
              '& .MuiSnackbar-root': { position: 'relative' },
              zIndex: 1400
            }}
          >
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3 }}
            >
              <Alert
                severity={getTipColor(currentTip.type)}
                sx={{
                  minWidth: 350,
                  maxWidth: 400,
                  '& .MuiAlert-message': { width: '100%' }
                }}
                action={
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    {currentTip.actionText && (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleAction(currentTip)}
                        sx={{ minWidth: 'auto', px: 2 }}
                      >
                        {currentTip.actionText}
                      </Button>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleDismiss(currentTip.id)}
                      sx={{ color: 'inherit' }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                }
              >
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  {currentTip.title}
                </Typography>
                <Typography variant="body2">
                  {currentTip.message}
                </Typography>
              </Alert>
            </motion.div>
          </Snackbar>
        )}
      </AnimatePresence>

      {/* Help Fab - Always available but unobtrusive */}
      <Fab
        size="small"
        color="primary"
        onClick={() => setShowSettings(true)}
        sx={{
          position: 'fixed',
          bottom: 90,
          right: 24,
          zIndex: 1000,
          opacity: 0.7,
          '&:hover': { opacity: 1 },
          transition: 'opacity 0.2s'
        }}
      >
        <Tooltip title="Guidance Settings" placement="left">
          <HelpIcon fontSize="small" />
        </Tooltip>
      </Fab>

      {/* Settings Dialog */}
      <Dialog
        open={showSettings}
        onClose={() => setShowSettings(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SettingsIcon />
            Smart Guidance Settings
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom>
              Guidance Preferences
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Frequency
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[
                  { value: 'never', label: 'Never', desc: 'No guidance' },
                  { value: 'minimal', label: 'Minimal', desc: 'Only critical tips' },
                  { value: 'smart', label: 'Smart', desc: 'Context-aware (Recommended)' },
                  { value: 'helpful', label: 'Helpful', desc: 'More frequent tips' }
                ].map(option => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    variant={userPreferences.frequency === option.value ? 'filled' : 'outlined'}
                    color={userPreferences.frequency === option.value ? 'primary' : 'default'}
                    onClick={() => setUserPreferences(prev => ({ ...prev, frequency: option.value }))}
                    sx={{ cursor: 'pointer' }}
                  />
                ))}
              </Box>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Timing Options
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip
                  label="🕘 Respect work hours (avoid peak consultation times)"
                  variant={userPreferences.respectWorkHours ? 'filled' : 'outlined'}
                  color={userPreferences.respectWorkHours ? 'success' : 'default'}
                  onClick={() => setUserPreferences(prev => ({ ...prev, respectWorkHours: !prev.respectWorkHours }))}
                  sx={{ cursor: 'pointer', justifyContent: 'flex-start' }}
                />
                <Chip
                  label="📋 Show only new features"
                  variant={userPreferences.showOnlyNewFeatures ? 'filled' : 'outlined'}
                  color={userPreferences.showOnlyNewFeatures ? 'success' : 'default'}
                  onClick={() => setUserPreferences(prev => ({ ...prev, showOnlyNewFeatures: !prev.showOnlyNewFeatures }))}
                  sx={{ cursor: 'pointer', justifyContent: 'flex-start' }}
                />
              </Box>
            </Box>

            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary">
                📊 Your Engagement: {userBehavior.featuresUsed.length} features explored,
                {userBehavior.tipsDismissed} tips dismissed
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSettings(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => savePreferences(userPreferences)}
          >
            Save Preferences
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SmartGuidanceSystem;