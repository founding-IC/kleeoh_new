/**
 * DRUG INTERACTION CHECKER
 * Comprehensive drug interaction detection and management system
 *
 * Features:
 * - Real-time interaction checking
 * - Severity level assessment
 * - Clinical recommendations
 * - Patient-specific considerations
 * - Drug-drug, drug-food, drug-allergy interactions
 * - Alternative medication suggestions
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  Badge,
  CircularProgress,
  Divider,
  TextField,
  Autocomplete
} from '@mui/material';
import {
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as SafeIcon,
  ExpandMore as ExpandMoreIcon,
  Medication as DrugIcon,
  LocalDining as FoodIcon,
  Healing as AllergyIcon,
  Science as LabIcon,
  Person as PatientIcon,
  SwapHoriz as InteractionIcon,
  Lightbulb as SuggestionIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const DrugInteractionChecker = ({
  medications = [],
  patientData = {},
  onInteractionDetected,
  onAlternativeSuggested,
  realTimeChecking = true
}) => {
  // State management
  const [interactions, setInteractions] = useState([]);
  const [foodInteractions, setFoodInteractions] = useState([]);
  const [allergyAlerts, setAllergyAlerts] = useState([]);
  const [labInterferences, setLabInterferences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedInteraction, setSelectedInteraction] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [alternatives, setAlternatives] = useState([]);
  const [riskScore, setRiskScore] = useState(0);
  const [newMedication, setNewMedication] = useState('');
  const [medicationOptions, setMedicationOptions] = useState([]);

  // Check interactions when medications change
  useEffect(() => {
    if (medications.length > 0) {
      checkAllInteractions();
    }
  }, [medications, patientData]);

  // Mock medication database for autocomplete
  useEffect(() => {
    setMedicationOptions([
      'Aspirin 81mg',
      'Atorvastatin 20mg',
      'Metformin 500mg',
      'Lisinopril 10mg',
      'Amlodipine 5mg',
      'Omeprazole 20mg',
      'Warfarin 5mg',
      'Digoxin 0.25mg',
      'Furosemide 40mg',
      'Prednisone 10mg',
      'Amoxicillin 500mg',
      'Ibuprofen 600mg',
      'Simvastatin 40mg',
      'Clopidogrel 75mg',
      'Levothyroxine 50mcg'
    ]);
  }, []);

  /**
   * Check all types of interactions
   */
  const checkAllInteractions = async () => {
    setLoading(true);

    try {
      // Simulate API calls
      await Promise.all([
        checkDrugDrugInteractions(),
        checkDrugFoodInteractions(),
        checkAllergyInteractions(),
        checkLabInterferences()
      ]);

      calculateRiskScore();
    } catch (error) {
      console.error('Interaction checking failed:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Check drug-drug interactions
   */
  const checkDrugDrugInteractions = async () => {
    // Mock implementation - would call real drug interaction API
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockInteractions = [];

    // Check specific known interactions
    const drugNames = medications.map(med => med.name || med);

    // Warfarin interactions
    if (drugNames.includes('Warfarin 5mg')) {
      if (drugNames.includes('Aspirin 81mg')) {
        mockInteractions.push({
          id: 1,
          drug1: 'Warfarin 5mg',
          drug2: 'Aspirin 81mg',
          severity: 'major',
          mechanism: 'Additive anticoagulant effect',
          clinicalEffect: 'Increased risk of bleeding',
          recommendation: 'Monitor INR closely. Consider alternative to aspirin.',
          onset: 'rapid',
          evidence: 'established',
          frequency: 'common'
        });
      }

      if (drugNames.includes('Omeprazole 20mg')) {
        mockInteractions.push({
          id: 2,
          drug1: 'Warfarin 5mg',
          drug2: 'Omeprazole 20mg',
          severity: 'moderate',
          mechanism: 'CYP2C19 inhibition',
          clinicalEffect: 'Increased warfarin levels',
          recommendation: 'Monitor INR more frequently for 2-3 weeks',
          onset: 'delayed',
          evidence: 'probable',
          frequency: 'uncommon'
        });
      }
    }

    // Statin interactions
    if (drugNames.includes('Simvastatin 40mg') && drugNames.includes('Amlodipine 5mg')) {
      mockInteractions.push({
        id: 3,
        drug1: 'Simvastatin 40mg',
        drug2: 'Amlodipine 5mg',
        severity: 'moderate',
        mechanism: 'CYP3A4 inhibition',
        clinicalEffect: 'Increased risk of myopathy',
        recommendation: 'Limit simvastatin dose to 20mg daily',
        onset: 'delayed',
        evidence: 'established',
        frequency: 'rare'
      });
    }

    // ACE inhibitor + NSAID
    if (drugNames.includes('Lisinopril 10mg') && drugNames.includes('Ibuprofen 600mg')) {
      mockInteractions.push({
        id: 4,
        drug1: 'Lisinopril 10mg',
        drug2: 'Ibuprofen 600mg',
        severity: 'moderate',
        mechanism: 'Reduced prostaglandin synthesis',
        clinicalEffect: 'Reduced antihypertensive effect, nephrotoxicity',
        recommendation: 'Monitor blood pressure and renal function',
        onset: 'rapid',
        evidence: 'established',
        frequency: 'common'
      });
    }

    setInteractions(mockInteractions);

    // Notify parent component
    if (onInteractionDetected && mockInteractions.length > 0) {
      onInteractionDetected(mockInteractions);
    }
  };

  /**
   * Check drug-food interactions
   */
  const checkDrugFoodInteractions = async () => {
    await new Promise(resolve => setTimeout(resolve, 500));

    const foodInteractions = [];
    const drugNames = medications.map(med => med.name || med);

    if (drugNames.includes('Warfarin 5mg')) {
      foodInteractions.push({
        drug: 'Warfarin 5mg',
        food: 'Vitamin K rich foods',
        effect: 'Decreased anticoagulant effect',
        foods: ['Spinach', 'Kale', 'Broccoli', 'Brussels sprouts'],
        recommendation: 'Maintain consistent vitamin K intake'
      });
    }

    if (drugNames.includes('Levothyroxine 50mcg')) {
      foodInteractions.push({
        drug: 'Levothyroxine 50mcg',
        food: 'Coffee, Soy products',
        effect: 'Decreased absorption',
        foods: ['Coffee', 'Soy milk', 'Walnuts', 'Fiber'],
        recommendation: 'Take on empty stomach, 1 hour before eating'
      });
    }

    setFoodInteractions(foodInteractions);
  };

  /**
   * Check allergy interactions
   */
  const checkAllergyInteractions = async () => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const allergies = patientData.allergies || [];
    const alerts = [];

    medications.forEach(med => {
      const drugName = med.name || med;

      // Check for penicillin allergy
      if (allergies.includes('Penicillin') && drugName.includes('Amoxicillin')) {
        alerts.push({
          drug: drugName,
          allergen: 'Penicillin',
          severity: 'major',
          reaction: 'Anaphylaxis, skin reactions',
          crossReactivity: ['Ampicillin', 'Piperacillin'],
          recommendation: 'Contraindicated - use alternative antibiotic'
        });
      }

      // Check for sulfa allergy
      if (allergies.includes('Sulfa') && drugName.includes('Furosemide')) {
        alerts.push({
          drug: drugName,
          allergen: 'Sulfa',
          severity: 'moderate',
          reaction: 'Skin rash, photosensitivity',
          crossReactivity: ['Sulfamethoxazole', 'Hydrochlorothiazide'],
          recommendation: 'Use with caution, monitor for reactions'
        });
      }
    });

    setAllergyAlerts(alerts);
  };

  /**
   * Check lab test interferences
   */
  const checkLabInterferences = async () => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const interferences = [];
    const drugNames = medications.map(med => med.name || med);

    if (drugNames.includes('Omeprazole 20mg')) {
      interferences.push({
        drug: 'Omeprazole 20mg',
        test: 'Chromogranin A',
        effect: 'False elevation',
        mechanism: 'Gastric acid suppression',
        recommendation: 'Discontinue 14 days before testing'
      });
    }

    if (drugNames.includes('Prednisone 10mg')) {
      interferences.push({
        drug: 'Prednisone 10mg',
        test: 'Glucose, WBC count',
        effect: 'Elevation of both',
        mechanism: 'Corticosteroid effects',
        recommendation: 'Consider timing of test with medication'
      });
    }

    setLabInterferences(interferences);
  };

  /**
   * Calculate overall risk score
   */
  const calculateRiskScore = () => {
    let score = 0;

    interactions.forEach(interaction => {
      switch (interaction.severity) {
        case 'major': score += 10; break;
        case 'moderate': score += 5; break;
        case 'minor': score += 1; break;
        default: break;
      }
    });

    allergyAlerts.forEach(alert => {
      switch (alert.severity) {
        case 'major': score += 15; break;
        case 'moderate': score += 8; break;
        case 'minor': score += 2; break;
        default: break;
      }
    });

    setRiskScore(Math.min(score, 100)); // Cap at 100
  };

  /**
   * Get severity color
   */
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'major': return 'error';
      case 'moderate': return 'warning';
      case 'minor': return 'info';
      default: return 'default';
    }
  };

  /**
   * Get severity icon
   */
  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'major': return <ErrorIcon />;
      case 'moderate': return <WarningIcon />;
      case 'minor': return <InfoIcon />;
      default: return <SafeIcon />;
    }
  };

  /**
   * Get risk level description
   */
  const getRiskLevel = (score) => {
    if (score >= 20) return { level: 'High', color: 'error' };
    if (score >= 10) return { level: 'Moderate', color: 'warning' };
    if (score >= 5) return { level: 'Low', color: 'info' };
    return { level: 'Minimal', color: 'success' };
  };

  /**
   * Handle adding new medication
   */
  const handleAddMedication = (medication) => {
    if (medication && !medications.find(med => (med.name || med) === medication)) {
      // This would typically call a parent function to add the medication
      console.log('Adding medication:', medication);
    }
    setNewMedication('');
  };

  /**
   * Generate alternatives for interacting drugs
   */
  const generateAlternatives = (interaction) => {
    // Mock alternative suggestions
    const alternatives = [];

    if (interaction.drug1.includes('Aspirin') || interaction.drug2.includes('Aspirin')) {
      alternatives.push({
        original: 'Aspirin',
        alternative: 'Clopidogrel 75mg',
        reason: 'Different mechanism of action',
        considerations: 'Monitor for bleeding, GI effects'
      });
    }

    if (interaction.drug1.includes('Ibuprofen') || interaction.drug2.includes('Ibuprofen')) {
      alternatives.push({
        original: 'Ibuprofen',
        alternative: 'Acetaminophen 650mg',
        reason: 'No ACE inhibitor interaction',
        considerations: 'Different analgesic mechanism'
      });
    }

    setAlternatives(alternatives);
    if (onAlternativeSuggested) {
      onAlternativeSuggested(alternatives);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Checking interactions...</Typography>
      </Box>
    );
  }

  const riskLevel = getRiskLevel(riskScore);

  return (
    <Box>
      {/* Risk Score Summary */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Drug Interaction Analysis
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip
                  label={`${riskLevel.level} Risk`}
                  color={riskLevel.color}
                  size="large"
                />
                <Typography variant="h4" color={`${riskLevel.color}.main`}>
                  {riskScore}/100
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Drug-Drug
                  </Typography>
                  <Typography variant="h6">
                    {interactions.length}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Allergies
                  </Typography>
                  <Typography variant="h6">
                    {allergyAlerts.length}
                  </Typography>
                </Grid>
              </Grid>
              <Button
                startIcon={<RefreshIcon />}
                onClick={checkAllInteractions}
                size="small"
                sx={{ mt: 1 }}
              >
                Recheck
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Add New Medication */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Add Medication to Check
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Autocomplete
              options={medicationOptions}
              value={newMedication}
              onChange={(event, value) => setNewMedication(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search medications"
                  placeholder="Type medication name..."
                />
              )}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant="contained"
              onClick={() => handleAddMedication(newMedication)}
              disabled={!newMedication}
            >
              Add & Check
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Drug-Drug Interactions */}
      {interactions.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <InteractionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Drug-Drug Interactions ({interactions.length})
            </Typography>

            {interactions.map((interaction) => (
              <Accordion key={interaction.id} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    {getSeverityIcon(interaction.severity)}
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle2">
                        {interaction.drug1} + {interaction.drug2}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {interaction.clinicalEffect}
                      </Typography>
                    </Box>
                    <Chip
                      label={interaction.severity}
                      color={getSeverityColor(interaction.severity)}
                      size="small"
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        Mechanism
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        {interaction.mechanism}
                      </Typography>

                      <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                        Recommendation
                      </Typography>
                      <Alert severity={getSeverityColor(interaction.severity)} sx={{ mb: 2 }}>
                        {interaction.recommendation}
                      </Alert>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        Details
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText
                            primary="Onset"
                            secondary={interaction.onset}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Evidence"
                            secondary={interaction.evidence}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary="Frequency"
                            secondary={interaction.frequency}
                          />
                        </ListItem>
                      </List>

                      <Button
                        startIcon={<SuggestionIcon />}
                        onClick={() => generateAlternatives(interaction)}
                        size="small"
                        sx={{ mt: 1 }}
                      >
                        Suggest Alternatives
                      </Button>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Allergy Alerts */}
      {allergyAlerts.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="error">
              <AllergyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Allergy Alerts ({allergyAlerts.length})
            </Typography>

            {allergyAlerts.map((alert, index) => (
              <Alert key={index} severity="error" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  {alert.drug} - {alert.allergen} Allergy
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Potential reaction: {alert.reaction}
                </Typography>
                <Typography variant="body2" fontWeight="bold">
                  {alert.recommendation}
                </Typography>
                {alert.crossReactivity && (
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    Cross-reactive drugs: {alert.crossReactivity.join(', ')}
                  </Typography>
                )}
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Food Interactions */}
      {foodInteractions.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <FoodIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Food Interactions ({foodInteractions.length})
            </Typography>

            {foodInteractions.map((interaction, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  {interaction.drug} + {interaction.food}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Effect: {interaction.effect}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Foods to consider: {interaction.foods.join(', ')}
                </Typography>
                <Typography variant="body2" fontWeight="bold" color="primary">
                  Recommendation: {interaction.recommendation}
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Lab Interferences */}
      {labInterferences.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <LabIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Lab Test Interferences ({labInterferences.length})
            </Typography>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Drug</TableCell>
                    <TableCell>Test Affected</TableCell>
                    <TableCell>Effect</TableCell>
                    <TableCell>Recommendation</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {labInterferences.map((interference, index) => (
                    <TableRow key={index}>
                      <TableCell>{interference.drug}</TableCell>
                      <TableCell>{interference.test}</TableCell>
                      <TableCell>{interference.effect}</TableCell>
                      <TableCell>{interference.recommendation}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Alternative Suggestions */}
      {alternatives.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <SuggestionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Alternative Medications
            </Typography>

            {alternatives.map((alt, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'success.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Instead of {alt.original} → Consider {alt.alternative}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  Reason: {alt.reason}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Considerations: {alt.considerations}
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      )}

      {/* No Interactions */}
      {interactions.length === 0 && allergyAlerts.length === 0 && medications.length > 0 && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <SafeIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Major Interactions Detected
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Current medication combination appears safe based on available data.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default DrugInteractionChecker;