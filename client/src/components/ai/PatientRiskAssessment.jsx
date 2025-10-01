import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Paper,
  Avatar,
  LinearProgress,
  CircularProgress,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Slider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  Analytics,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Person,
  Favorite,
  LocalHospital,
  MonitorHeart,
  Bloodtype,
  Psychology,
  Restaurant,
  FitnessCenter,
  SmokingRooms,
  LocationOn,
  Family,
  Schedule,
  Assessment,
  ExpandMore,
  Print,
  Download,
  Share
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadialBarChart,
  RadialBar,
  ResponsiveContainer
} from 'recharts';

const PatientRiskAssessment = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [patientData, setPatientData] = useState({
    demographics: {
      age: 35,
      gender: 'male',
      weight: 70,
      height: 175,
      bloodGroup: 'O+',
      location: 'Mumbai'
    },
    vitals: {
      bloodPressure: { systolic: 120, diastolic: 80 },
      heartRate: 72,
      cholesterol: { total: 180, hdl: 50, ldl: 100 },
      bloodSugar: { fasting: 90, postMeal: 120 },
      bmi: 22.9
    },
    lifestyle: {
      smoking: false,
      alcohol: 'occasional',
      exercise: 'moderate',
      diet: 'balanced',
      sleepHours: 7,
      stressLevel: 'moderate'
    },
    medicalHistory: {
      diabetes: false,
      hypertension: false,
      heartDisease: false,
      asthma: false,
      allergies: []
    },
    familyHistory: {
      diabetes: true,
      heartDisease: false,
      cancer: false,
      hypertension: true
    },
    environmentalFactors: {
      airQuality: 'poor',
      waterQuality: 'good',
      workEnvironment: 'office',
      travelHistory: []
    }
  });

  const [riskAssessment, setRiskAssessment] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const steps = [
    'Demographics',
    'Medical History',
    'Lifestyle Factors',
    'Environmental Factors',
    'Risk Analysis'
  ];

  const indiaSpecificRisks = {
    'Mumbai': ['Air Pollution', 'Dengue', 'Malaria', 'Monsoon Diseases'],
    'Delhi': ['Air Pollution', 'Respiratory Issues', 'Heat Stroke'],
    'Bangalore': ['Chikungunya', 'Dengue', 'Traffic Pollution'],
    'Chennai': ['Dengue', 'Typhoid', 'Heat Stroke', 'Waterborne Diseases'],
    'Kolkata': ['Dengue', 'Malaria', 'Waterborne Diseases'],
    'Hyderabad': ['Dengue', 'Chikungunya', 'Heat Stroke']
  };

  useEffect(() => {
    calculateBMI();
  }, [patientData.demographics.weight, patientData.demographics.height]);

  const calculateBMI = () => {
    const { weight, height } = patientData.demographics;
    if (weight && height) {
      const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
      setPatientData(prev => ({
        ...prev,
        vitals: { ...prev.vitals, bmi: parseFloat(bmi) }
      }));
    }
  };

  const analyzeRisk = () => {
    setIsAnalyzing(true);

    setTimeout(() => {
      const assessment = generateRiskAssessment();
      setRiskAssessment(assessment);
      setIsAnalyzing(false);
      setActiveStep(4);
    }, 3000);
  };

  const generateRiskAssessment = () => {
    const { demographics, vitals, lifestyle, medicalHistory, familyHistory, environmentalFactors } = patientData;

    // Calculate individual risk scores
    const cardiovascularRisk = calculateCardiovascularRisk();
    const diabetesRisk = calculateDiabetesRisk();
    const respiratoryRisk = calculateRespiratoryRisk();
    const infectiousRisk = calculateInfectiousRisk();
    const cancerRisk = calculateCancerRisk();

    // Overall risk calculation
    const overallRisk = Math.round((cardiovascularRisk + diabetesRisk + respiratoryRisk + infectiousRisk + cancerRisk) / 5);

    return {
      overallRisk,
      riskLevel: getRiskLevel(overallRisk),
      specificRisks: {
        cardiovascular: { score: cardiovascularRisk, level: getRiskLevel(cardiovascularRisk) },
        diabetes: { score: diabetesRisk, level: getRiskLevel(diabetesRisk) },
        respiratory: { score: respiratoryRisk, level: getRiskLevel(respiratoryRisk) },
        infectious: { score: infectiousRisk, level: getRiskLevel(infectiousRisk) },
        cancer: { score: cancerRisk, level: getRiskLevel(cancerRisk) }
      },
      recommendations: generateRecommendations(),
      regionalRisks: indiaSpecificRisks[demographics.location] || [],
      followUpPeriod: getFollowUpPeriod(overallRisk),
      createdAt: new Date().toISOString()
    };
  };

  const calculateCardiovascularRisk = () => {
    let score = 0;
    const { demographics, vitals, lifestyle, familyHistory } = patientData;

    // Age factor
    if (demographics.age > 45) score += 20;
    else if (demographics.age > 35) score += 10;

    // Gender factor
    if (demographics.gender === 'male') score += 15;

    // BMI factor
    if (vitals.bmi > 30) score += 25;
    else if (vitals.bmi > 25) score += 15;

    // Blood pressure
    if (vitals.bloodPressure.systolic > 140) score += 30;
    else if (vitals.bloodPressure.systolic > 120) score += 15;

    // Cholesterol
    if (vitals.cholesterol.total > 240) score += 25;
    else if (vitals.cholesterol.total > 200) score += 15;

    // Lifestyle factors
    if (lifestyle.smoking) score += 30;
    if (lifestyle.exercise === 'sedentary') score += 20;
    if (lifestyle.alcohol === 'heavy') score += 15;

    // Family history
    if (familyHistory.heartDisease) score += 20;

    return Math.min(score, 100);
  };

  const calculateDiabetesRisk = () => {
    let score = 0;
    const { demographics, vitals, lifestyle, familyHistory } = patientData;

    // Age factor
    if (demographics.age > 45) score += 25;
    else if (demographics.age > 35) score += 15;

    // BMI factor
    if (vitals.bmi > 30) score += 30;
    else if (vitals.bmi > 25) score += 20;

    // Blood sugar
    if (vitals.bloodSugar.fasting > 126) score += 40;
    else if (vitals.bloodSugar.fasting > 100) score += 25;

    // Family history
    if (familyHistory.diabetes) score += 25;

    // Lifestyle
    if (lifestyle.exercise === 'sedentary') score += 15;
    if (lifestyle.diet === 'unhealthy') score += 15;

    return Math.min(score, 100);
  };

  const calculateRespiratoryRisk = () => {
    let score = 0;
    const { demographics, lifestyle, environmentalFactors } = patientData;

    // Smoking
    if (lifestyle.smoking) score += 40;

    // Air quality
    if (environmentalFactors.airQuality === 'poor') score += 30;
    else if (environmentalFactors.airQuality === 'moderate') score += 15;

    // Location-based risks
    if (['Delhi', 'Mumbai'].includes(demographics.location)) score += 20;

    // Age factor
    if (demographics.age > 60) score += 15;

    return Math.min(score, 100);
  };

  const calculateInfectiousRisk = () => {
    let score = 0;
    const { demographics, environmentalFactors } = patientData;

    // Location-based risks
    const locationRisks = indiaSpecificRisks[demographics.location] || [];
    score += locationRisks.length * 10;

    // Water quality
    if (environmentalFactors.waterQuality === 'poor') score += 25;

    // Monsoon season risks (assume current season)
    const currentMonth = new Date().getMonth();
    if (currentMonth >= 5 && currentMonth <= 9) score += 20; // Monsoon months

    return Math.min(score, 100);
  };

  const calculateCancerRisk = () => {
    let score = 0;
    const { demographics, lifestyle, familyHistory, environmentalFactors } = patientData;

    // Age factor
    if (demographics.age > 50) score += 20;
    else if (demographics.age > 40) score += 10;

    // Lifestyle factors
    if (lifestyle.smoking) score += 35;
    if (lifestyle.alcohol === 'heavy') score += 20;

    // Family history
    if (familyHistory.cancer) score += 30;

    // Environmental factors
    if (environmentalFactors.airQuality === 'poor') score += 15;

    return Math.min(score, 100);
  };

  const getRiskLevel = (score) => {
    if (score >= 70) return 'High';
    if (score >= 40) return 'Moderate';
    if (score >= 20) return 'Low';
    return 'Very Low';
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'High': return '#f44336';
      case 'Moderate': return '#ff9800';
      case 'Low': return '#2196f3';
      case 'Very Low': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const getFollowUpPeriod = (risk) => {
    if (risk >= 70) return '1 month';
    if (risk >= 40) return '3 months';
    if (risk >= 20) return '6 months';
    return '1 year';
  };

  const generateRecommendations = () => {
    const recommendations = [];
    const { vitals, lifestyle, environmentalFactors } = patientData;

    if (vitals.bmi > 25) {
      recommendations.push({
        category: 'Weight Management',
        priority: 'High',
        text: 'Consider a structured weight loss program with diet and exercise',
        icon: <FitnessCenter />
      });
    }

    if (lifestyle.smoking) {
      recommendations.push({
        category: 'Smoking Cessation',
        priority: 'Critical',
        text: 'Immediate smoking cessation recommended. Consider nicotine replacement therapy',
        icon: <SmokingRooms />
      });
    }

    if (lifestyle.exercise === 'sedentary') {
      recommendations.push({
        category: 'Physical Activity',
        priority: 'High',
        text: 'Increase physical activity to at least 150 minutes per week',
        icon: <FitnessCenter />
      });
    }

    if (environmentalFactors.airQuality === 'poor') {
      recommendations.push({
        category: 'Environmental',
        priority: 'Moderate',
        text: 'Use air purifiers, wear masks outdoors, and limit outdoor activities during peak pollution',
        icon: <LocationOn />
      });
    }

    recommendations.push({
      category: 'Preventive Care',
      priority: 'Moderate',
      text: 'Regular health checkups and vaccinations as per Indian guidelines',
      icon: <LocalHospital />
    });

    return recommendations;
  };

  const renderDemographicsForm = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <TextField
          label="Age"
          type="number"
          fullWidth
          value={patientData.demographics.age}
          onChange={(e) => setPatientData(prev => ({
            ...prev,
            demographics: { ...prev.demographics, age: parseInt(e.target.value) }
          }))}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Gender</InputLabel>
          <Select
            value={patientData.demographics.gender}
            onChange={(e) => setPatientData(prev => ({
              ...prev,
              demographics: { ...prev.demographics, gender: e.target.value }
            }))}
          >
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Weight (kg)"
          type="number"
          fullWidth
          value={patientData.demographics.weight}
          onChange={(e) => setPatientData(prev => ({
            ...prev,
            demographics: { ...prev.demographics, weight: parseInt(e.target.value) }
          }))}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Height (cm)"
          type="number"
          fullWidth
          value={patientData.demographics.height}
          onChange={(e) => setPatientData(prev => ({
            ...prev,
            demographics: { ...prev.demographics, height: parseInt(e.target.value) }
          }))}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel>Location</InputLabel>
          <Select
            value={patientData.demographics.location}
            onChange={(e) => setPatientData(prev => ({
              ...prev,
              demographics: { ...prev.demographics, location: e.target.value }
            }))}
          >
            {Object.keys(indiaSpecificRisks).map(city => (
              <MenuItem key={city} value={city}>{city}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} md={6}>
        <Typography variant="body1">
          BMI: <strong>{patientData.vitals.bmi}</strong>
          <Chip
            label={
              patientData.vitals.bmi < 18.5 ? 'Underweight' :
              patientData.vitals.bmi < 25 ? 'Normal' :
              patientData.vitals.bmi < 30 ? 'Overweight' : 'Obese'
            }
            color={
              patientData.vitals.bmi < 18.5 ? 'warning' :
              patientData.vitals.bmi < 25 ? 'success' :
              patientData.vitals.bmi < 30 ? 'warning' : 'error'
            }
            size="small"
            sx={{ ml: 1 }}
          />
        </Typography>
      </Grid>
    </Grid>
  );

  const renderRiskAnalysis = () => {
    if (!riskAssessment) return null;

    const riskData = [
      { name: 'Cardiovascular', value: riskAssessment.specificRisks.cardiovascular.score, fill: '#f44336' },
      { name: 'Diabetes', value: riskAssessment.specificRisks.diabetes.score, fill: '#ff9800' },
      { name: 'Respiratory', value: riskAssessment.specificRisks.respiratory.score, fill: '#2196f3' },
      { name: 'Infectious', value: riskAssessment.specificRisks.infectious.score, fill: '#4caf50' },
      { name: 'Cancer', value: riskAssessment.specificRisks.cancer.score, fill: '#9c27b0' }
    ];

    const overallRiskData = [
      { name: 'Risk', value: riskAssessment.overallRisk, fill: getRiskColor(riskAssessment.riskLevel) },
      { name: 'Healthy', value: 100 - riskAssessment.overallRisk, fill: '#e0e0e0' }
    ];

    return (
      <Box>
        <Grid container spacing={3}>
          {/* Overall Risk Score */}
          <Grid item xs={12} md={6}>
            <Card sx={{ textAlign: 'center', p: 3 }}>
              <Typography variant="h5" gutterBottom>
                Overall Risk Score
              </Typography>
              <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                <CircularProgress
                  variant="determinate"
                  value={riskAssessment.overallRisk}
                  size={120}
                  thickness={8}
                  sx={{ color: getRiskColor(riskAssessment.riskLevel) }}
                />
                <Box sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column'
                }}>
                  <Typography variant="h4" component="div" color="text.secondary">
                    {riskAssessment.overallRisk}
                  </Typography>
                  <Typography variant="caption">
                    {riskAssessment.riskLevel}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h6" color={getRiskColor(riskAssessment.riskLevel)}>
                {riskAssessment.riskLevel} Risk
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Follow-up in: {riskAssessment.followUpPeriod}
              </Typography>
            </Card>
          </Grid>

          {/* Risk Breakdown */}
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Risk Category Breakdown
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={riskData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          {/* Specific Risk Cards */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              {Object.entries(riskAssessment.specificRisks).map(([key, risk]) => (
                <Grid item xs={12} sm={6} md={2.4} key={key}>
                  <Card sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="subtitle2" textTransform="capitalize" gutterBottom>
                      {key}
                    </Typography>
                    <Typography variant="h4" sx={{ color: getRiskColor(risk.level) }}>
                      {risk.score}
                    </Typography>
                    <Chip
                      label={risk.level}
                      size="small"
                      sx={{
                        bgcolor: getRiskColor(risk.level),
                        color: 'white',
                        fontSize: '0.7rem'
                      }}
                    />
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>

          {/* Regional Risks */}
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                🇮🇳 Regional Health Risks
              </Typography>
              <List dense>
                {riskAssessment.regionalRisks.map((risk, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText primary={risk} />
                  </ListItem>
                ))}
              </List>
            </Card>
          </Grid>

          {/* Recommendations */}
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                💡 Recommendations
              </Typography>
              <List dense>
                {riskAssessment.recommendations.map((rec, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {rec.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={rec.category}
                      secondary={rec.text}
                    />
                    <Chip
                      label={rec.priority}
                      size="small"
                      color={rec.priority === 'Critical' ? 'error' : rec.priority === 'High' ? 'warning' : 'info'}
                    />
                  </ListItem>
                ))}
              </List>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
              <Analytics />
            </Avatar>
            <Box>
              <Typography variant="h4" component="h1" fontWeight="bold">
                🧠 AI Patient Risk Assessment
              </Typography>
              <Typography variant="h6">
                Comprehensive Health Risk Analysis for Indian Healthcare
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Stepper */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card>
        <CardContent>
          {activeStep === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                <Person sx={{ mr: 1, verticalAlign: 'middle' }} />
                Patient Demographics
              </Typography>
              {renderDemographicsForm()}
            </Box>
          )}

          {activeStep === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                <LocalHospital sx={{ mr: 1, verticalAlign: 'middle' }} />
                Medical History & Vitals
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>Blood Pressure</Typography>
                  <Box display="flex" gap={1}>
                    <TextField
                      label="Systolic"
                      type="number"
                      value={patientData.vitals.bloodPressure.systolic}
                      onChange={(e) => setPatientData(prev => ({
                        ...prev,
                        vitals: {
                          ...prev.vitals,
                          bloodPressure: { ...prev.vitals.bloodPressure, systolic: parseInt(e.target.value) }
                        }
                      }))}
                      size="small"
                    />
                    <TextField
                      label="Diastolic"
                      type="number"
                      value={patientData.vitals.bloodPressure.diastolic}
                      onChange={(e) => setPatientData(prev => ({
                        ...prev,
                        vitals: {
                          ...prev.vitals,
                          bloodPressure: { ...prev.vitals.bloodPressure, diastolic: parseInt(e.target.value) }
                        }
                      }))}
                      size="small"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Heart Rate (bpm)"
                    type="number"
                    fullWidth
                    value={patientData.vitals.heartRate}
                    onChange={(e) => setPatientData(prev => ({
                      ...prev,
                      vitals: { ...prev.vitals, heartRate: parseInt(e.target.value) }
                    }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>Family History</Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {Object.entries(patientData.familyHistory).map(([condition, value]) => (
                      <FormControlLabel
                        key={condition}
                        control={
                          <Checkbox
                            checked={value}
                            onChange={(e) => setPatientData(prev => ({
                              ...prev,
                              familyHistory: { ...prev.familyHistory, [condition]: e.target.checked }
                            }))}
                          />
                        }
                        label={condition.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      />
                    ))}
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}

          {activeStep === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                <FitnessCenter sx={{ mr: 1, verticalAlign: 'middle' }} />
                Lifestyle Factors
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={patientData.lifestyle.smoking}
                        onChange={(e) => setPatientData(prev => ({
                          ...prev,
                          lifestyle: { ...prev.lifestyle, smoking: e.target.checked }
                        }))}
                      />
                    }
                    label="Smoking"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Exercise Level</InputLabel>
                    <Select
                      value={patientData.lifestyle.exercise}
                      onChange={(e) => setPatientData(prev => ({
                        ...prev,
                        lifestyle: { ...prev.lifestyle, exercise: e.target.value }
                      }))}
                    >
                      <MenuItem value="sedentary">Sedentary</MenuItem>
                      <MenuItem value="light">Light Activity</MenuItem>
                      <MenuItem value="moderate">Moderate Activity</MenuItem>
                      <MenuItem value="active">Very Active</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Typography gutterBottom>Sleep Hours: {patientData.lifestyle.sleepHours} hours</Typography>
                  <Slider
                    value={patientData.lifestyle.sleepHours}
                    onChange={(e, value) => setPatientData(prev => ({
                      ...prev,
                      lifestyle: { ...prev.lifestyle, sleepHours: value }
                    }))}
                    min={4}
                    max={12}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {activeStep === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                <LocationOn sx={{ mr: 1, verticalAlign: 'middle' }} />
                Environmental Factors
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Air Quality</InputLabel>
                    <Select
                      value={patientData.environmentalFactors.airQuality}
                      onChange={(e) => setPatientData(prev => ({
                        ...prev,
                        environmentalFactors: { ...prev.environmentalFactors, airQuality: e.target.value }
                      }))}
                    >
                      <MenuItem value="good">Good</MenuItem>
                      <MenuItem value="moderate">Moderate</MenuItem>
                      <MenuItem value="poor">Poor</MenuItem>
                      <MenuItem value="hazardous">Hazardous</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Water Quality</InputLabel>
                    <Select
                      value={patientData.environmentalFactors.waterQuality}
                      onChange={(e) => setPatientData(prev => ({
                        ...prev,
                        environmentalFactors: { ...prev.environmentalFactors, waterQuality: e.target.value }
                      }))}
                    >
                      <MenuItem value="excellent">Excellent</MenuItem>
                      <MenuItem value="good">Good</MenuItem>
                      <MenuItem value="fair">Fair</MenuItem>
                      <MenuItem value="poor">Poor</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Alert severity="info">
                    Regional risks for {patientData.demographics.location}: {indiaSpecificRisks[patientData.demographics.location]?.join(', ')}
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          )}

          {activeStep === 4 && (
            <Box>
              {isAnalyzing ? (
                <Box textAlign="center" py={4}>
                  <CircularProgress size={60} sx={{ mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Analyzing Patient Risk Profile...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Processing demographics, medical history, lifestyle factors, and regional health data
                  </Typography>
                  <LinearProgress sx={{ mt: 2, maxWidth: 400, mx: 'auto' }} />
                </Box>
              ) : (
                renderRiskAnalysis()
              )}
            </Box>
          )}

          {/* Navigation Buttons */}
          <Box display="flex" justifyContent="space-between" mt={4}>
            <Button
              disabled={activeStep === 0}
              onClick={() => setActiveStep(prev => prev - 1)}
            >
              Back
            </Button>

            {activeStep === steps.length - 2 ? (
              <Button
                variant="contained"
                onClick={analyzeRisk}
                size="large"
                sx={{
                  background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                  px: 4
                }}
              >
                Analyze Risk Profile
              </Button>
            ) : activeStep < steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={() => setActiveStep(prev => prev + 1)}
              >
                Next
              </Button>
            ) : (
              <Box display="flex" gap={1}>
                <Button startIcon={<Print />} variant="outlined">
                  Print Report
                </Button>
                <Button startIcon={<Download />} variant="outlined">
                  Download
                </Button>
                <Button startIcon={<Share />} variant="contained">
                  Share with Doctor
                </Button>
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PatientRiskAssessment;