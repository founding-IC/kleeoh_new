/**
 * VOICE INPUT COMPONENT
 * Enterprise-grade voice-to-text component for medical documentation
 *
 * Features:
 * - Real-time speech recognition
 * - Medical terminology optimization
 * - Visual feedback and status indicators
 * - Voice commands support
 * - Multi-language support
 * - Accessibility compliant
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  IconButton,
  Tooltip,
  Box,
  Typography,
  Paper,
  Chip,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  FormControlLabel,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  VolumeUp as VolumeUpIcon,
  Settings as SettingsIcon,
  Stop as StopIcon,
  Pause as PauseIcon,
  PlayArrow as PlayIcon,
  Language as LanguageIcon,
  Psychology as AIIcon,
  Clear as ClearIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import voiceToTextService from '../../services/voiceToTextService';

const VoiceInput = ({
  onTextChange,
  onVoiceCommand,
  disabled = false,
  placeholder = "Click to start voice input...",
  language = 'en-US',
  continuous = false,
  showTranscript = true,
  size = 'medium',
  variant = 'outlined',
  color = 'primary'
}) => {
  // State management
  const [isListening, setIsListening] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [medicalTermsDetected, setMedicalTermsDetected] = useState([]);
  const [voiceCommands, setVoiceCommands] = useState([]);
  const [showTranscriptDialog, setShowTranscriptDialog] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    autoSave: true,
    medicalOptimization: true,
    voiceCommands: true,
    continuousMode: continuous,
    confidenceThreshold: 0.8,
    noiseReduction: true
  });

  // Refs
  const transcriptRef = useRef('');
  const timeoutRef = useRef(null);

  // Initialize service on mount
  useEffect(() => {
    const initializeVoice = async () => {
      try {
        setIsSupported(voiceToTextService.isVoiceSupported());
        voiceToTextService.setLanguage(selectedLanguage);
      } catch (error) {
        console.error('Voice service initialization failed:', error);
        setError('Voice input not available in this browser');
      }
    };

    initializeVoice();

    return () => {
      if (isListening) {
        handleStopListening();
      }
    };
  }, []);

  // Update language when changed
  useEffect(() => {
    voiceToTextService.setLanguage(selectedLanguage);
  }, [selectedLanguage]);

  /**
   * Start voice recognition
   */
  const handleStartListening = async () => {
    if (!isSupported || disabled) return;

    try {
      setError(null);
      setIsListening(true);
      setTranscript('');
      setInterimTranscript('');
      transcriptRef.current = '';

      if (settings.continuousMode) {
        await startContinuousListening();
      } else {
        await startSingleSession();
      }
    } catch (error) {
      console.error('Failed to start voice input:', error);
      setError(error.message);
      setIsListening(false);
    }
  };

  /**
   * Start continuous listening mode
   */
  const startContinuousListening = async () => {
    try {
      await voiceToTextService.startContinuousDictation((results) => {
        if (results.final) {
          const finalText = transcriptRef.current + results.final;
          transcriptRef.current = finalText;
          setTranscript(finalText);
          setConfidence(results.confidence || 0);

          // Detect medical terms
          if (results.medicalTerms?.length > 0) {
            setMedicalTermsDetected(prev => [...new Set([...prev, ...results.medicalTerms])]);
          }

          // Handle voice commands
          if (results.voiceCommand && settings.voiceCommands) {
            handleVoiceCommand(results.voiceCommand);
          }

          // Auto-save if enabled
          if (settings.autoSave && onTextChange) {
            onTextChange(finalText);
          }
        }

        if (results.interim) {
          setInterimTranscript(results.interim);
        }
      }, {
        language: selectedLanguage,
        continuous: true
      });
    } catch (error) {
      throw new Error(`Continuous listening failed: ${error.message}`);
    }
  };

  /**
   * Start single session listening
   */
  const startSingleSession = async () => {
    try {
      const results = await voiceToTextService.startListening({
        language: selectedLanguage,
        timeout: 10000
      });

      const finalText = transcriptRef.current + results.final;
      transcriptRef.current = finalText;
      setTranscript(finalText);
      setConfidence(results.confidence);

      if (results.medicalTermsDetected?.length > 0) {
        setMedicalTermsDetected(prev => [...new Set([...prev, ...results.medicalTermsDetected])]);
      }

      if (results.voiceCommand && settings.voiceCommands) {
        handleVoiceCommand(results.voiceCommand);
      }

      if (onTextChange) {
        onTextChange(finalText);
      }

      setIsListening(false);
    } catch (error) {
      throw new Error(`Voice recognition failed: ${error.message}`);
    }
  };

  /**
   * Stop voice recognition
   */
  const handleStopListening = () => {
    voiceToTextService.stopListening();
    setIsListening(false);
    setIsPaused(false);
    setInterimTranscript('');

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  /**
   * Pause voice recognition
   */
  const handlePauseListening = () => {
    if (isPaused) {
      setIsPaused(false);
      handleStartListening();
    } else {
      setIsPaused(true);
      voiceToTextService.stopListening();
    }
  };

  /**
   * Handle voice commands
   */
  const handleVoiceCommand = (command) => {
    setVoiceCommands(prev => [...prev, {
      command: command.action,
      target: command.target,
      timestamp: new Date()
    }]);

    if (onVoiceCommand) {
      onVoiceCommand(command);
    }

    // Handle built-in commands
    switch (command.action) {
      case 'clear':
        handleClearTranscript();
        break;
      case 'save':
        handleSaveTranscript();
        break;
      case 'stop':
        handleStopListening();
        break;
      default:
        // Pass through to parent component
        break;
    }
  };

  /**
   * Clear transcript
   */
  const handleClearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    transcriptRef.current = '';
    setMedicalTermsDetected([]);
    if (onTextChange) {
      onTextChange('');
    }
  };

  /**
   * Save transcript
   */
  const handleSaveTranscript = () => {
    if (onTextChange && transcript) {
      onTextChange(transcript);
    }
  };

  /**
   * Get icon based on current state
   */
  const getVoiceIcon = () => {
    if (isListening && !isPaused) return <StopIcon />;
    if (isPaused) return <PlayIcon />;
    return <MicIcon />;
  };

  /**
   * Get button color based on state
   */
  const getButtonColor = () => {
    if (isListening && !isPaused) return 'error';
    if (isPaused) return 'warning';
    return color;
  };

  /**
   * Get tooltip text
   */
  const getTooltipText = () => {
    if (!isSupported) return 'Voice input not supported';
    if (disabled) return 'Voice input disabled';
    if (isListening && !isPaused) return 'Stop voice input';
    if (isPaused) return 'Resume voice input';
    return 'Start voice input';
  };

  if (!isSupported) {
    return (
      <Tooltip title="Voice input not supported in this browser">
        <span>
          <IconButton disabled size={size}>
            <MicOffIcon />
          </IconButton>
        </span>
      </Tooltip>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {/* Main voice input button */}
      <Tooltip title={getTooltipText()}>
        <span>
          <IconButton
            onClick={isListening ? handleStopListening : handleStartListening}
            disabled={disabled}
            color={getButtonColor()}
            size={size}
            sx={{
              transition: 'all 0.3s ease',
              ...(isListening && !isPaused && {
                animation: 'pulse 1s ease-in-out infinite alternate'
              })
            }}
          >
            {getVoiceIcon()}
          </IconButton>
        </span>
      </Tooltip>

      {/* Pause/Resume button (only in continuous mode) */}
      {settings.continuousMode && isListening && (
        <Tooltip title={isPaused ? 'Resume' : 'Pause'}>
          <IconButton
            onClick={handlePauseListening}
            size="small"
            color="warning"
          >
            {isPaused ? <PlayIcon /> : <PauseIcon />}
          </IconButton>
        </Tooltip>
      )}

      {/* Settings button */}
      <Tooltip title="Voice settings">
        <IconButton
          onClick={() => setShowSettings(true)}
          size="small"
          color="default"
        >
          <SettingsIcon />
        </IconButton>
      </Tooltip>

      {/* Listening indicator */}
      <AnimatePresence>
        {isListening && !isPaused && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} color="error" />
              <Typography variant="caption" color="error">
                Listening...
              </Typography>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confidence indicator */}
      {confidence > 0 && (
        <Box sx={{ minWidth: 80 }}>
          <LinearProgress
            variant="determinate"
            value={confidence * 100}
            color={confidence > 0.8 ? 'success' : confidence > 0.6 ? 'warning' : 'error'}
            sx={{ height: 4, borderRadius: 2 }}
          />
          <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
            {Math.round(confidence * 100)}% confident
          </Typography>
        </Box>
      )}

      {/* Error display */}
      {error && (
        <Alert
          severity="error"
          variant="outlined"
          sx={{ mt: 1 }}
          action={
            <IconButton
              size="small"
              onClick={() => setError(null)}
            >
              <ClearIcon fontSize="inherit" />
            </IconButton>
          }
        >
          {error}
        </Alert>
      )}

      {/* Live transcript display */}
      {showTranscript && (transcript || interimTranscript) && (
        <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1, minHeight: 60 }}>
          <Typography variant="body2" component="div">
            {transcript}
            {interimTranscript && (
              <span style={{ color: 'grey', fontStyle: 'italic' }}>
                {interimTranscript}
              </span>
            )}
          </Typography>

          {/* Medical terms detected */}
          {medicalTermsDetected.length > 0 && (
            <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {medicalTermsDetected.map((term, index) => (
                <Chip
                  key={index}
                  label={term}
                  size="small"
                  color="secondary"
                  variant="outlined"
                  icon={<AIIcon />}
                />
              ))}
            </Box>
          )}

          {/* Action buttons */}
          <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
            <Button
              size="small"
              startIcon={<SaveIcon />}
              onClick={handleSaveTranscript}
              disabled={!transcript}
            >
              Apply
            </Button>
            <Button
              size="small"
              startIcon={<ClearIcon />}
              onClick={handleClearTranscript}
              disabled={!transcript}
            >
              Clear
            </Button>
            <Button
              size="small"
              onClick={() => setShowTranscriptDialog(true)}
              disabled={!transcript}
            >
              View Full
            </Button>
          </Box>
        </Box>
      )}

      {/* Settings Dialog */}
      <Dialog
        open={showSettings}
        onClose={() => setShowSettings(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Voice Input Settings</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Language Selection */}
            <FormControl fullWidth>
              <InputLabel>Language</InputLabel>
              <Select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                label="Language"
                startAdornment={<LanguageIcon sx={{ mr: 1 }} />}
              >
                {voiceToTextService.getSupportedLanguages().map((lang) => (
                  <MenuItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Divider />

            {/* Settings Toggles */}
            <FormControlLabel
              control={
                <Switch
                  checked={settings.continuousMode}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    continuousMode: e.target.checked
                  }))}
                />
              }
              label="Continuous Mode"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={settings.medicalOptimization}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    medicalOptimization: e.target.checked
                  }))}
                />
              }
              label="Medical Terminology Optimization"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={settings.voiceCommands}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    voiceCommands: e.target.checked
                  }))}
                />
              }
              label="Voice Commands"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={settings.autoSave}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    autoSave: e.target.checked
                  }))}
                />
              }
              label="Auto-save Transcript"
            />

            {/* Voice Commands List */}
            {settings.voiceCommands && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Available Voice Commands:
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Go to [section]"
                      secondary="Navigate to different form sections"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Save notes"
                      secondary="Save current transcript"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Clear text"
                      secondary="Clear current transcript"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Stop listening"
                      secondary="Stop voice recognition"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="New paragraph"
                      secondary="Insert paragraph break"
                    />
                  </ListItem>
                </List>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSettings(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Full Transcript Dialog */}
      <Dialog
        open={showTranscriptDialog}
        onClose={() => setShowTranscriptDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Voice Transcript</DialogTitle>
        <DialogContent>
          <Paper
            sx={{
              p: 2,
              minHeight: 200,
              maxHeight: 400,
              overflow: 'auto',
              bgcolor: 'grey.50'
            }}
          >
            <Typography variant="body1" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
              {transcript || 'No transcript available'}
            </Typography>
          </Paper>

          {/* Voice Commands History */}
          {voiceCommands.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Voice Commands Used:
              </Typography>
              <List dense>
                {voiceCommands.slice(-5).map((cmd, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <VolumeUpIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={`${cmd.command} → ${cmd.target}`}
                      secondary={cmd.timestamp.toLocaleTimeString()}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClearTranscript} color="error">
            Clear
          </Button>
          <Button onClick={handleSaveTranscript} color="primary">
            Apply to Field
          </Button>
          <Button onClick={() => setShowTranscriptDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* CSS for pulse animation */}
      <style jsx>{`
        @keyframes pulse {
          from { transform: scale(1); }
          to { transform: scale(1.1); }
        }
      `}</style>
    </Box>
  );
};

export default VoiceInput;