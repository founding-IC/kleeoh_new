/**
 * AI DIAGNOSTIC SUGGESTIONS COMPONENT
 * Intelligent diagnostic assistance for doctors
 *
 * Features:
 * - Real-time diagnostic suggestions
 * - Confidence scoring and visualization
 * - Interactive feedback system
 * - Evidence-based recommendations
 * - Drug interaction warnings
 * - Risk assessment integration
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  Alert,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Badge,
  Tooltip,
  Divider,
  FormControlLabel,
  Switch,
  Skeleton,
  Paper,
  Stack,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Grid,
  useTheme
} from '@mui/material';
import {
  Psychology as AIIcon,
  ExpandMore as ExpandMoreIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Science as TestIcon,
  Medication as MedicationIcon,
  TrendingUp as RiskIcon,
  Lightbulb as SuggestionIcon,
  AutoFixHigh as MagicIcon,
  Speed as ConfidenceIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Favorite as HeartIcon,
  Analytics as AnalyticsIcon,
  School as EvidenceIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import aiDiagnosticService from '../../services/aiDiagnosticService';

const AIDiagnosticSuggestions = ({
  patientData,
  consultationData,
  onDiagnosisSelect,
  onTreatmentSelect,
  isEnabled = true,
  autoRefresh = true,
  showDetailedView = false
}) => {
  const theme = useTheme();
  const [aiSuggestions, setAISuggestions] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [realTimeSuggestions, setRealTimeSuggestions] = useState([]);
  const [drugInteractions, setDrugInteractions] = useState([]);
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [enableRealTime, setEnableRealTime] = useState(true);

  /**
   * Fetch AI diagnostic suggestions
   */
  const fetchAISuggestions = useCallback(async () => {
    if (!isEnabled || !patientData || !consultationData.chiefComplaint) return;

    try {
      setIsLoading(true);
      setError(null);

      const suggestions = await aiDiagnosticService.generateDiagnosticSuggestions(
        patientData,
        consultationData
      );

      setAISuggestions(suggestions);

      // Also fetch treatment recommendations for top suggestion
      if (suggestions.suggested_diagnoses?.length > 0) {
        const topDiagnosis = suggestions.suggested_diagnoses[0];
        try {
          const treatments = await aiDiagnosticService.getTreatmentRecommendations(
            topDiagnosis,
            patientData
          );
          setAISuggestions(prev => ({ ...prev, treatment_recommendations: treatments }));
        } catch (treatmentError) {
          console.warn('Failed to fetch treatment recommendations:', treatmentError);
        }
      }

      // Fetch risk assessment
      if (consultationData.vitalSigns || consultationData.symptoms?.length > 0) {
        try {
          const risk = await aiDiagnosticService.getPatientRiskAssessment(
            patientData,
            consultationData
          );
          setRiskAssessment(risk);
        } catch (riskError) {
          console.warn('Failed to fetch risk assessment:', riskError);
        }
      }

    } catch (err) {
      setError(err.message);
      console.error('AI Suggestions Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [patientData, consultationData, isEnabled]);

  /**
   * Real-time suggestions as user types
   */
  const fetchRealTimeSuggestions = useCallback(async () => {
    if (!enableRealTime || !consultationData.chiefComplaint) return;

    try {
      const realTime = await aiDiagnosticService.getRealtimeSuggestions({
        chiefComplaint: consultationData.chiefComplaint,
        symptoms: consultationData.symptoms
      });

      setRealTimeSuggestions(realTime.suggestions || []);
    } catch (err) {
      console.warn('Real-time suggestions failed:', err);
    }
  }, [consultationData.chiefComplaint, consultationData.symptoms, enableRealTime]);

  /**
   * Check drug interactions when medications change
   */
  const checkDrugInteractions = useCallback(async () => {
    if (!consultationData.medications?.length) {
      setDrugInteractions([]);
      return;
    }

    try {
      const interactions = await aiDiagnosticService.checkDrugInteractions(
        consultationData.medications,
        patientData
      );

      setDrugInteractions(interactions.detailed_interactions || []);
    } catch (err) {
      console.warn('Drug interaction check failed:', err);
    }
  }, [consultationData.medications, patientData]);

  /**
   * Handle feedback submission
   */
  const handleFeedback = async () => {
    if (!selectedSuggestion) return;

    try {
      const feedbackData = {
        rating: feedbackRating,
        comments: feedbackComments,
        suggestion_id: selectedSuggestion.id,
        helpful: feedbackRating >= 3
      };

      await aiDiagnosticService.provideFeedback(selectedSuggestion.id, feedbackData);

      setFeedbackDialog(false);
      setFeedbackRating(0);
      setFeedbackComments('');
      setSelectedSuggestion(null);
    } catch (err) {
      console.error('Feedback submission failed:', err);
    }
  };

  /**
   * Format confidence score with color coding
   */
  const formatConfidence = (score) => {
    return aiDiagnosticService.formatConfidenceScore(score);
  };

  /**
   * Categorize risk level
   */
  const categorizeRisk = (score) => {
    return aiDiagnosticService.categorizeRisk(score);
  };

  // Effects
  useEffect(() => {
    fetchAISuggestions();
  }, [fetchAISuggestions]);

  useEffect(() => {
    if (enableRealTime) {
      fetchRealTimeSuggestions();
    }
  }, [fetchRealTimeSuggestions]);

  useEffect(() => {
    checkDrugInteractions();
  }, [checkDrugInteractions]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(fetchAISuggestions, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh, fetchAISuggestions]);

  // Memoized components
  const ConfidenceIndicator = useMemo(() => ({ confidence }) => {
    const confidenceData = formatConfidence(confidence);
    return (
      <Box display="flex" alignItems="center" gap={1}>
        <ConfidenceIcon fontSize="small" color={confidenceData.color} />
        <Typography variant="caption" color={`${confidenceData.color}.main`}>
          {confidenceData.level} ({confidence}%)
        </Typography>
        <LinearProgress
          variant="determinate"
          value={confidence}
          color={confidenceData.color}
          sx={{ width: 60, height: 4, borderRadius: 2 }}
        />
      </Box>
    );
  }, []);

  const RiskIndicator = useMemo(() => ({ risk }) => {
    if (!risk) return null;
    const riskData = categorizeRisk(risk.overall_risk_score);
    return (
      <Tooltip title={`Overall Risk Score: ${risk.overall_risk_score}/100`}>
        <Chip
          icon={<RiskIcon />}
          label={`${riskData.level} Risk`}
          color={riskData.color}
          size="small"
          variant="outlined"
        />
      </Tooltip>
    );
  }, []);

  if (!isEnabled) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        <Typography variant="body2">
          AI diagnostic suggestions are not enabled for your subscription plan.
          <Button size="small" sx={{ ml: 1 }}>Upgrade</Button>
        </Typography>
      </Alert>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        <Card sx={{ mt: 2, border: '1px solid', borderColor: 'primary.light' }}>
          <CardContent>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box display="flex" alignItems="center" gap={1}>
                <AIIcon color="primary" />
                <Typography variant="h6" color="primary">
                  AI Diagnostic Assistant
                </Typography>
                {aiSuggestions && (
                  <Chip
                    label={`${aiSuggestions.suggested_diagnoses?.length || 0} suggestions`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                )}
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={enableRealTime}
                      onChange={(e) => setEnableRealTime(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Real-time"
                />
                <IconButton
                  onClick={fetchAISuggestions}
                  disabled={isLoading}
                  size="small"
                >
                  <RefreshIcon />
                </IconButton>
              </Box>
            </Box>

            {/* Loading State */}
            {isLoading && (
              <Box display="flex" alignItems="center" gap={2} py={2}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Analyzing patient data and generating suggestions...
                </Typography>
              </Box>
            )}

            {/* Error State */}
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="body2">{error}</Typography>
                <Button
                  size="small"
                  onClick={fetchAISuggestions}
                  startIcon={<RefreshIcon />}
                  sx={{ mt: 1 }}
                >
                  Retry
                </Button>
              </Alert>
            )}

            {/* Real-time Suggestions */}
            {enableRealTime && realTimeSuggestions.length > 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    <MagicIcon fontSize="small" sx={{ mr: 1 }} />
                    Quick Suggestions
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {realTimeSuggestions.slice(0, 3).map((suggestion, index) => (
                      <Chip
                        key={index}
                        label={suggestion.diagnosis}
                        size="small"
                        onClick={() => onDiagnosisSelect?.(suggestion)}
                        clickable
                      />
                    ))}
                  </Stack>
                </Box>
              </Alert>
            )}

            {/* Main AI Suggestions */}
            {aiSuggestions && (
              <Box>
                {/* Risk Assessment */}
                {riskAssessment && (
                  <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" color="text.primary">
                        Risk Assessment
                      </Typography>
                      <RiskIndicator risk={riskAssessment} />
                    </Box>
                    {riskAssessment.specific_risks && (
                      <Grid container spacing={1}>
                        {riskAssessment.specific_risks.slice(0, 3).map((risk, index) => (
                          <Grid item xs={12} sm={4} key={index}>
                            <Chip
                              label={`${risk.risk_factor} (${risk.score}%)`}
                              size="small"
                              variant="outlined"
                              color="warning"
                            />
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </Paper>
                )}

                {/* Diagnostic Suggestions */}
                <Accordion defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <SuggestionIcon color="primary" />
                      <Typography variant="subtitle1">
                        Diagnostic Suggestions
                      </Typography>
                      <Badge
                        badgeContent={aiSuggestions.suggested_diagnoses?.length || 0}
                        color="primary"
                      />
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {aiSuggestions.suggested_diagnoses?.map((diagnosis, index) => (
                        <ListItem
                          key={index}
                          secondaryAction={
                            <Box display="flex" alignItems="center" gap={1}>
                              <ConfidenceIndicator confidence={diagnosis.confidence} />
                              <IconButton
                                edge="end"
                                onClick={() => {
                                  setSelectedSuggestion(diagnosis);
                                  setFeedbackDialog(true);
                                }}
                                size="small"
                              >
                                <ThumbUpIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          }
                          divider
                        >
                          <ListItemIcon>
                            <CheckIcon color="success" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box>
                                <Typography variant="subtitle2">
                                  {diagnosis.diagnosis}
                                </Typography>
                                {diagnosis.icd_code && (
                                  <Chip
                                    label={diagnosis.icd_code}
                                    size="small"
                                    variant="outlined"
                                    sx={{ mt: 0.5 }}
                                  />
                                )}
                              </Box>
                            }
                            secondary={
                              <Box mt={1}>
                                <Typography variant="caption" color="text.secondary">
                                  Supporting Evidence: {diagnosis.supporting_evidence?.join(', ') || 'Clinical presentation'}
                                </Typography>
                                {diagnosis.severity && (
                                  <Chip
                                    label={diagnosis.severity}
                                    size="small"
                                    color={diagnosis.severity === 'Critical' ? 'error' : 'info'}
                                    sx={{ ml: 1 }}
                                  />
                                )}
                              </Box>
                            }
                          />
                          <Button
                            size="small"
                            onClick={() => onDiagnosisSelect?.(diagnosis)}
                            sx={{ ml: 1 }}
                          >
                            Use
                          </Button>
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>

                {/* Drug Interactions */}
                {drugInteractions.length > 0 && (
                  <Accordion sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <WarningIcon color="warning" />
                        <Typography variant="subtitle1">
                          Drug Interactions
                        </Typography>
                        <Badge badgeContent={drugInteractions.length} color="warning" />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List dense>
                        {drugInteractions.map((interaction, index) => (
                          <ListItem key={index} divider>
                            <ListItemIcon>
                              <MedicationIcon color="warning" />
                            </ListItemIcon>
                            <ListItemText
                              primary={`${interaction.medications?.join(' + ')}`}
                              secondary={
                                <Box>
                                  <Typography variant="caption" color="error">
                                    {interaction.severity} severity: {interaction.clinical_effect}
                                  </Typography>
                                  <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                    Management: {interaction.management}
                                  </Typography>
                                </Box>
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                )}

                {/* Treatment Recommendations */}
                {aiSuggestions.treatment_recommendations && (
                  <Accordion sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <MedicationIcon color="info" />
                        <Typography variant="subtitle1">
                          Treatment Recommendations
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box>
                        {aiSuggestions.treatment_recommendations.primary_treatment && (
                          <Paper sx={{ p: 2, mb: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
                            <Typography variant="subtitle2" gutterBottom>
                              Recommended Treatment
                            </Typography>
                            <Typography variant="body2">
                              {aiSuggestions.treatment_recommendations.primary_treatment.description}
                            </Typography>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              sx={{ mt: 1 }}
                              onClick={() => onTreatmentSelect?.(aiSuggestions.treatment_recommendations.primary_treatment)}
                            >
                              Apply Treatment
                            </Button>
                          </Paper>
                        )}

                        {aiSuggestions.treatment_recommendations.medications && (
                          <List dense>
                            {aiSuggestions.treatment_recommendations.medications.map((med, index) => (
                              <ListItem key={index}>
                                <ListItemIcon>
                                  <MedicationIcon />
                                </ListItemIcon>
                                <ListItemText
                                  primary={med.name}
                                  secondary={`${med.dosage} - ${med.frequency} for ${med.duration}`}
                                />
                              </ListItem>
                            ))}
                          </List>
                        )}
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                )}

                {/* Evidence-Based Recommendations */}
                {aiSuggestions.clinical_pearls && (
                  <Accordion sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <EvidenceIcon color="secondary" />
                        <Typography variant="subtitle1">
                          Clinical Pearls & Evidence
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List dense>
                        {aiSuggestions.clinical_pearls.map((pearl, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <SuggestionIcon color="secondary" />
                            </ListItemIcon>
                            <ListItemText primary={pearl} />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                )}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Feedback Dialog */}
        <Dialog
          open={feedbackDialog}
          onClose={() => setFeedbackDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Provide Feedback on AI Suggestion
          </DialogTitle>
          <DialogContent>
            <Box py={2}>
              <Typography variant="subtitle2" gutterBottom>
                How helpful was this suggestion?
              </Typography>
              <Rating
                value={feedbackRating}
                onChange={(_, value) => setFeedbackRating(value)}
                size="large"
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Additional Comments (Optional)"
                value={feedbackComments}
                onChange={(e) => setFeedbackComments(e.target.value)}
                sx={{ mt: 2 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFeedbackDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleFeedback}
              variant="contained"
              disabled={feedbackRating === 0}
            >
              Submit Feedback
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </AnimatePresence>
  );
};

export default AIDiagnosticSuggestions;