import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormGroup,
  Divider,
  Tab,
  Tabs,
  Avatar,
  Badge
} from '@mui/material';
import {
  Assignment as DiagnosisIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  LocalHospital as MedicalIcon,
  Psychology as MentalHealthIcon,
  Healing as TreatmentIcon,
  Science as LabIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GetApp as ExportIcon,
  Upload as ImportIcon,
  Star as FavoriteIcon,
  StarBorder as NotFavoriteIcon,
  ExpandMore as ExpandMoreIcon,
  DragIndicator as DragIcon,
  ContentCopy as CopyIcon,
  Share as ShareIcon,
  History as HistoryIcon,
  Category as CategoryIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';

const DiagnosisSheetPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [diagnoses, setDiagnoses] = useState([
    {
      id: 1,
      code: 'I10',
      name: 'Essential Hypertension',
      category: 'Cardiovascular',
      description: 'High blood pressure without identifiable cause',
      commonSymptoms: ['Headache', 'Dizziness', 'Chest pain', 'Fatigue'],
      relatedTests: ['Blood pressure monitoring', 'ECG', 'Echocardiogram'],
      medications: ['ACE inhibitors', 'Beta blockers', 'Diuretics'],
      isFavorite: true,
      usageCount: 45,
      lastUsed: '2025-09-28',
      severity: 'Moderate',
      status: 'Active'
    },
    {
      id: 2,
      code: 'E11.9',
      name: 'Type 2 Diabetes Mellitus',
      category: 'Endocrine',
      description: 'Diabetes mellitus without complications',
      commonSymptoms: ['Polyuria', 'Polydipsia', 'Weight loss', 'Fatigue'],
      relatedTests: ['HbA1c', 'Fasting glucose', 'Random glucose'],
      medications: ['Metformin', 'Insulin', 'Sulfonylureas'],
      isFavorite: true,
      usageCount: 38,
      lastUsed: '2025-09-29',
      severity: 'Moderate',
      status: 'Active'
    },
    {
      id: 3,
      code: 'J44.1',
      name: 'COPD with Acute Exacerbation',
      category: 'Respiratory',
      description: 'Chronic obstructive pulmonary disease with acute worsening',
      commonSymptoms: ['Dyspnea', 'Cough', 'Sputum production', 'Wheezing'],
      relatedTests: ['Chest X-ray', 'Spirometry', 'ABG analysis'],
      medications: ['Bronchodilators', 'Corticosteroids', 'Antibiotics'],
      isFavorite: false,
      usageCount: 12,
      lastUsed: '2025-09-25',
      severity: 'Severe',
      status: 'Active'
    },
    {
      id: 4,
      code: 'F32.9',
      name: 'Major Depressive Episode',
      category: 'Mental Health',
      description: 'Depression without specified severity',
      commonSymptoms: ['Depressed mood', 'Anhedonia', 'Sleep disturbance', 'Fatigue'],
      relatedTests: ['PHQ-9', 'GAD-7', 'Mental status exam'],
      medications: ['SSRIs', 'SNRIs', 'Tricyclic antidepressants'],
      isFavorite: false,
      usageCount: 8,
      lastUsed: '2025-09-27',
      severity: 'Moderate',
      status: 'Active'
    },
    {
      id: 5,
      code: 'M79.3',
      name: 'Panniculitis',
      category: 'Musculoskeletal',
      description: 'Inflammation of subcutaneous fat',
      commonSymptoms: ['Painful nodules', 'Skin induration', 'Fever'],
      relatedTests: ['Skin biopsy', 'CBC', 'ESR'],
      medications: ['NSAIDs', 'Corticosteroids', 'Immunosuppressants'],
      isFavorite: false,
      usageCount: 2,
      lastUsed: '2025-09-20',
      severity: 'Mild',
      status: 'Active'
    }
  ]);

  const [customTemplates, setCustomTemplates] = useState([
    {
      id: 1,
      name: 'Diabetes Follow-up Template',
      category: 'Endocrine',
      fields: ['Blood glucose levels', 'HbA1c', 'Medication compliance', 'Foot examination'],
      usageCount: 15,
      lastModified: '2025-09-28',
      isPublic: false
    },
    {
      id: 2,
      name: 'Hypertension Assessment',
      category: 'Cardiovascular',
      fields: ['Blood pressure readings', 'Target organ damage', 'Risk factors', 'Medication review'],
      usageCount: 22,
      lastModified: '2025-09-26',
      isPublic: true
    }
  ]);

  const [settings, setSettings] = useState({
    autoSuggestDiagnosis: true,
    showIcdCodes: true,
    enableFavorites: true,
    defaultView: 'grid',
    sortBy: 'usage',
    showSeverityColors: true,
    enableQuickAdd: true,
    requireConfirmation: false,
    enableDiagnosisHistory: true,
    maxRecentDiagnoses: 10
  });

  const categories = [
    'All',
    'Cardiovascular',
    'Respiratory',
    'Endocrine',
    'Mental Health',
    'Musculoskeletal',
    'Neurological',
    'Gastrointestinal',
    'Genitourinary',
    'Dermatological',
    'Infectious Disease'
  ];

  const severityColors = {
    'Mild': '#4caf50',
    'Moderate': '#ff9800',
    'Severe': '#f44336'
  };

  const [selectedDiagnosis, setSelectedDiagnosis] = useState(null);
  const [diagnosisDialogOpen, setDiagnosisDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [newDiagnosis, setNewDiagnosis] = useState({
    code: '',
    name: '',
    category: 'Cardiovascular',
    description: '',
    commonSymptoms: [],
    relatedTests: [],
    medications: [],
    severity: 'Moderate'
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleCreateDiagnosis = () => {
    setSelectedDiagnosis(null);
    setNewDiagnosis({
      code: '',
      name: '',
      category: 'Cardiovascular',
      description: '',
      commonSymptoms: [],
      relatedTests: [],
      medications: [],
      severity: 'Moderate'
    });
    setDiagnosisDialogOpen(true);
  };

  const handleEditDiagnosis = (diagnosis) => {
    setSelectedDiagnosis(diagnosis);
    setNewDiagnosis({
      code: diagnosis.code,
      name: diagnosis.name,
      category: diagnosis.category,
      description: diagnosis.description,
      commonSymptoms: diagnosis.commonSymptoms,
      relatedTests: diagnosis.relatedTests,
      medications: diagnosis.medications,
      severity: diagnosis.severity
    });
    setDiagnosisDialogOpen(true);
  };

  const handleSaveDiagnosis = () => {
    if (selectedDiagnosis) {
      setDiagnoses(prev => prev.map(diag =>
        diag.id === selectedDiagnosis.id
          ? { ...diag, ...newDiagnosis }
          : diag
      ));
    } else {
      setDiagnoses(prev => [...prev, {
        id: prev.length + 1,
        ...newDiagnosis,
        isFavorite: false,
        usageCount: 0,
        lastUsed: new Date().toISOString().split('T')[0],
        status: 'Active'
      }]);
    }
    setDiagnosisDialogOpen(false);
  };

  const toggleFavorite = (diagnosisId) => {
    setDiagnoses(prev => prev.map(diag =>
      diag.id === diagnosisId
        ? { ...diag, isFavorite: !diag.isFavorite }
        : diag
    ));
  };

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const filteredDiagnoses = diagnoses.filter(diagnosis => {
    const matchesSearch = diagnosis.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         diagnosis.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || diagnosis.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderDiagnosisLibrary = () => (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search diagnoses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 300 }}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
          }}
        />
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={selectedCategory}
            label="Category"
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <MenuItem key={category} value={category.toLowerCase()}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateDiagnosis}
        >
          Add Diagnosis
        </Button>
        <Button
          variant="outlined"
          startIcon={<ImportIcon />}
        >
          Import ICD Codes
        </Button>
      </Box>

      <Grid container spacing={3}>
        {filteredDiagnoses.map((diagnosis) => (
          <Grid item xs={12} md={6} lg={4} key={diagnosis.id}>
            <Card
              sx={{
                position: 'relative',
                border: settings.showSeverityColors ? `2px solid ${severityColors[diagnosis.severity]}` : '1px solid',
                borderColor: settings.showSeverityColors ? severityColors[diagnosis.severity] : 'divider'
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {diagnosis.name}
                      <IconButton
                        size="small"
                        onClick={() => toggleFavorite(diagnosis.id)}
                        sx={{ ml: 1 }}
                      >
                        {diagnosis.isFavorite ?
                          <FavoriteIcon color="primary" /> :
                          <NotFavoriteIcon />
                        }
                      </IconButton>
                    </Typography>
                    {settings.showIcdCodes && (
                      <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold' }}>
                        ICD: {diagnosis.code}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={diagnosis.category}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {diagnosis.description}
                </Typography>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">Details</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>Common Symptoms:</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {diagnosis.commonSymptoms.slice(0, 3).map((symptom, index) => (
                          <Chip key={index} label={symptom} size="small" variant="outlined" />
                        ))}
                        {diagnosis.commonSymptoms.length > 3 && (
                          <Chip label={`+${diagnosis.commonSymptoms.length - 3} more`} size="small" />
                        )}
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>Related Tests:</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {diagnosis.relatedTests.join(', ')}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>Common Medications:</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {diagnosis.medications.join(', ')}
                      </Typography>
                    </Box>
                  </AccordionDetails>
                </Accordion>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Used {diagnosis.usageCount} times
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Last: {diagnosis.lastUsed}
                    </Typography>
                  </Box>
                  <Box>
                    <Chip
                      label={diagnosis.severity}
                      size="small"
                      sx={{
                        bgcolor: severityColors[diagnosis.severity],
                        color: 'white',
                        mr: 1
                      }}
                    />
                    <IconButton size="small" onClick={() => handleEditDiagnosis(diagnosis)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderCustomTemplates = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Custom Diagnosis Templates
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setTemplateDialogOpen(true)}
        >
          Create Template
        </Button>
      </Box>

      <Grid container spacing={3}>
        {customTemplates.map((template) => (
          <Grid item xs={12} md={6} key={template.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {template.name}
                  </Typography>
                  <Chip
                    label={template.isPublic ? 'Public' : 'Private'}
                    size="small"
                    color={template.isPublic ? 'success' : 'default'}
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Category: {template.category}
                </Typography>

                <Typography variant="subtitle2" sx={{ mb: 1 }}>Template Fields:</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {template.fields.map((field, index) => (
                    <Chip key={index} label={field} size="small" variant="outlined" />
                  ))}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    Used {template.usageCount} times • Modified {template.lastModified}
                  </Typography>
                  <Box>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small">
                      <CopyIcon />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Display Settings
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Show ICD Codes"
                  secondary="Display ICD-10 codes with diagnosis names"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.showIcdCodes}
                    onChange={(e) => handleSettingChange('showIcdCodes', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Show Severity Colors"
                  secondary="Color-code diagnoses by severity level"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.showSeverityColors}
                    onChange={(e) => handleSettingChange('showSeverityColors', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Enable Favorites"
                  secondary="Allow marking diagnoses as favorites"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.enableFavorites}
                    onChange={(e) => handleSettingChange('enableFavorites', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Functionality Settings
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Auto-suggest Diagnosis"
                  secondary="Suggest diagnoses based on symptoms"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.autoSuggestDiagnosis}
                    onChange={(e) => handleSettingChange('autoSuggestDiagnosis', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Enable Quick Add"
                  secondary="Quick add button for frequent diagnoses"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.enableQuickAdd}
                    onChange={(e) => handleSettingChange('enableQuickAdd', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Diagnosis History"
                  secondary="Track diagnosis usage history"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.enableDiagnosisHistory}
                    onChange={(e) => handleSettingChange('enableDiagnosisHistory', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <DiagnosisIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              DIAGNOSIS SHEET MANAGEMENT
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={() => console.log('Saving diagnosis settings...')}
          >
            Save Settings
          </Button>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Diagnosis Library" />
            <Tab label="Custom Templates" />
            <Tab label="Settings" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <Box sx={{ mt: 3 }}>
          {activeTab === 0 && renderDiagnosisLibrary()}
          {activeTab === 1 && renderCustomTemplates()}
          {activeTab === 2 && renderSettings()}
        </Box>

        {/* Diagnosis Creation/Edit Dialog */}
        <Dialog
          open={diagnosisDialogOpen}
          onClose={() => setDiagnosisDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedDiagnosis ? 'Edit Diagnosis' : 'Add New Diagnosis'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ICD Code"
                  value={newDiagnosis.code}
                  onChange={(e) => setNewDiagnosis(prev => ({ ...prev, code: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={newDiagnosis.category}
                    label="Category"
                    onChange={(e) => setNewDiagnosis(prev => ({ ...prev, category: e.target.value }))}
                  >
                    {categories.slice(1).map((category) => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Diagnosis Name"
                  value={newDiagnosis.name}
                  onChange={(e) => setNewDiagnosis(prev => ({ ...prev, name: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Description"
                  value={newDiagnosis.description}
                  onChange={(e) => setNewDiagnosis(prev => ({ ...prev, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Severity</InputLabel>
                  <Select
                    value={newDiagnosis.severity}
                    label="Severity"
                    onChange={(e) => setNewDiagnosis(prev => ({ ...prev, severity: e.target.value }))}
                  >
                    <MenuItem value="Mild">Mild</MenuItem>
                    <MenuItem value="Moderate">Moderate</MenuItem>
                    <MenuItem value="Severe">Severe</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDiagnosisDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveDiagnosis}>
              {selectedDiagnosis ? 'Update' : 'Add'} Diagnosis
            </Button>
          </DialogActions>
        </Dialog>

        {/* Template Creation Dialog */}
        <Dialog
          open={templateDialogOpen}
          onClose={() => setTemplateDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Create Custom Template</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Create custom diagnosis templates for specific workflows
            </Typography>
            <TextField
              fullWidth
              label="Template Name"
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Category</InputLabel>
              <Select defaultValue="Cardiovascular">
                {categories.slice(1).map((category) => (
                  <MenuItem key={category} value={category}>{category}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControlLabel
              control={<Checkbox />}
              label="Make this template public"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTemplateDialogOpen(false)}>Cancel</Button>
            <Button variant="contained">Create Template</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default DiagnosisSheetPage;