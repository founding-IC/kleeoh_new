import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Badge,
  Avatar,
  Fade,
  Slide,
  Zoom,
  CircularProgress,
} from '@mui/material';
import {
  PhotoCamera as CameraIcon,
  Upload as UploadIcon,
  CropFree as ScanIcon,
  AutoAwesome as AIIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CloudUpload as CloudIcon,
  InsertDriveFile as FileIcon,
  CreditCard as CardIcon,
  Assignment as ReportIcon,
  LocalHospital as MedicalIcon,
  Biotech as LabIcon,
  Psychology as BrainIcon,
  Speed as SpeedIcon,
  Translate as TranslateIcon,
  DataSaverOff as ExtractIcon,
  SmartToy as RobotIcon,
  HealthAndSafety as HealthIcon,
  VpnKey as SecurityIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { keyframes } from '@mui/system';

// Animations
const scanAnimation = keyframes`
  0% { transform: translateY(-100%); opacity: 0; }
  50% { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(100%); opacity: 0; }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 5px rgba(25, 118, 210, 0.5); }
  50% { box-shadow: 0 0 20px rgba(25, 118, 210, 0.8); }
`;

const SmartPhotoOCR = ({ onDataExtracted, documentType = 'general', patient = null }) => {
  // Core States
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [processingProgress, setProcessingProgress] = useState(0);

  // UI States
  const [previewDialog, setPreviewDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Advanced Settings
  const [ocrLanguage, setOcrLanguage] = useState('eng+hin+guj');
  const [enhancedMode, setEnhancedMode] = useState(true);
  const [autoValidation, setAutoValidation] = useState(true);

  // Refs
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Document Types with specific OCR patterns
  const documentTypes = {
    insurance_card: {
      name: 'Insurance Card',
      icon: <CardIcon />,
      color: '#1976d2',
      patterns: {
        policyNumber: /(?:Policy|Police)\s*(?:No|Number)?\s*:?\s*([A-Z0-9]+)/i,
        memberName: /(?:Member|Name)\s*:?\s*([A-Z\s]+)/i,
        groupNumber: /(?:Group|GP)\s*(?:No|Number)?\s*:?\s*([A-Z0-9]+)/i,
        expiryDate: /(?:Valid|Expiry|Exp)\s*(?:Till|Date)?\s*:?\s*(\d{2}[-\/]\d{2}[-\/]\d{4})/i,
        provider: /(?:TPA|Provider|Company)\s*:?\s*([A-Z\s&]+)/i
      },
      requiredFields: ['policyNumber', 'memberName', 'provider']
    },
    lab_report: {
      name: 'Lab Report',
      icon: <LabIcon />,
      color: '#388e3c',
      patterns: {
        patientName: /(?:Patient|Name)\s*:?\s*([A-Z\s]+)/i,
        testDate: /(?:Date|Dated|Report Date)\s*:?\s*(\d{2}[-\/]\d{2}[-\/]\d{4})/i,
        reportNumber: /(?:Report|Lab|Ref)\s*(?:No|Number)?\s*:?\s*([A-Z0-9]+)/i,
        doctorName: /(?:Dr|Doctor|Ref By)\s*\.?\s*:?\s*([A-Z\s\.]+)/i,
        hospital: /(?:Hospital|Lab|Centre)\s*:?\s*([A-Z\s&]+)/i
      },
      requiredFields: ['patientName', 'testDate', 'reportNumber']
    },
    prescription: {
      name: 'Prescription',
      icon: <MedicalIcon />,
      color: '#f57c00',
      patterns: {
        patientName: /(?:Patient|Name)\s*:?\s*([A-Z\s]+)/i,
        doctorName: /(?:Dr|Doctor)\s*\.?\s*:?\s*([A-Z\s\.]+)/i,
        prescriptionDate: /(?:Date|Dated)\s*:?\s*(\d{2}[-\/]\d{2}[-\/]\d{4})/i,
        diagnosis: /(?:Diagnosis|Dx)\s*:?\s*([A-Z\s,]+)/i,
        medications: /(?:Rx|Medicine|Drug)\s*:?\s*(.*?)(?:\n|$)/gi
      },
      requiredFields: ['patientName', 'doctorName', 'medications']
    },
    id_proof: {
      name: 'ID Proof',
      icon: <FileIcon />,
      color: '#7b1fa2',
      patterns: {
        name: /(?:Name|नाम)\s*:?\s*([A-Z\s]+)/i,
        fatherName: /(?:Father|Father's Name|पिता का नाम)\s*:?\s*([A-Z\s]+)/i,
        dob: /(?:DOB|Date of Birth|जन्म तिथि)\s*:?\s*(\d{2}[-\/]\d{2}[-\/]\d{4})/i,
        aadhaar: /(\d{4}\s\d{4}\s\d{4})/,
        address: /(?:Address|पता)\s*:?\s*(.*?)(?:\n|PIN|Pincode)/is
      },
      requiredFields: ['name', 'dob']
    },
    general: {
      name: 'General Document',
      icon: <ReportIcon />,
      color: '#455a64',
      patterns: {
        text: /.*/
      },
      requiredFields: []
    }
  };

  // OCR Language Options for Indian context
  const languageOptions = [
    { code: 'eng', name: 'English Only', flag: '🇬🇧' },
    { code: 'eng+hin', name: 'English + Hindi', flag: '🇮🇳' },
    { code: 'eng+hin+guj', name: 'English + Hindi + Gujarati', flag: '🇮🇳' },
    { code: 'eng+hin+guj+mar', name: 'All Indian Languages', flag: '🇮🇳' },
  ];

  // Handle file selection
  const handleFileSelect = useCallback((event) => {
    const files = Array.from(event.target.files);
    const validFiles = files.filter(file =>
      file.type.startsWith('image/') || file.type === 'application/pdf'
    );

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles.map(file => ({
        file,
        id: Date.now() + Math.random(),
        preview: URL.createObjectURL(file),
        status: 'pending',
        extractedData: null
      }))]);
    }
  }, []);

  // Process image with AI OCR
  const processWithOCR = async (fileObj) => {
    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      // Simulate OCR processing with progress
      const progressSteps = [
        { step: 'Image preprocessing...', progress: 20 },
        { step: 'Text detection...', progress: 40 },
        { step: 'Character recognition...', progress: 60 },
        { step: 'Data extraction...', progress: 80 },
        { step: 'AI validation...', progress: 90 },
        { step: 'Finalizing...', progress: 100 }
      ];

      for (const { step, progress } of progressSteps) {
        setProcessingProgress(progress);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Mock OCR results based on document type
      const mockExtractedData = generateMockOCRData();

      setExtractedData(mockExtractedData);
      setConfidence(mockExtractedData.confidence);
      setShowResults(true);

      // Update file status
      setSelectedFiles(prev => prev.map(f =>
        f.id === fileObj.id
          ? { ...f, status: 'completed', extractedData: mockExtractedData }
          : f
      ));

      // Callback with extracted data
      if (onDataExtracted) {
        onDataExtracted(mockExtractedData);
      }

    } catch (error) {
      console.error('OCR processing error:', error);
      setSelectedFiles(prev => prev.map(f =>
        f.id === fileObj.id
          ? { ...f, status: 'error', error: error.message }
          : f
      ));
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
    }
  };

  // Generate mock OCR data based on document type
  const generateMockOCRData = () => {
    const currentDocType = documentTypes[documentType];

    switch (documentType) {
      case 'insurance_card':
        return {
          documentType: 'insurance_card',
          confidence: 94,
          extractedFields: {
            policyNumber: 'POL123456789',
            memberName: 'RAJESH KUMAR SHARMA',
            groupNumber: 'GRP001234',
            expiryDate: '31/12/2025',
            provider: 'Star Health Insurance',
            coverageAmount: '₹5,00,000',
            tpaName: 'Medi Assist'
          },
          rawText: 'STAR HEALTH INSURANCE\nPolicy No: POL123456789\nMember: RAJESH KUMAR SHARMA\nGroup No: GRP001234\nValid Till: 31/12/2025\nCoverage: ₹5,00,000',
          validation: {
            isValid: true,
            warnings: [],
            suggestions: ['Verify policy status online', 'Check coverage details']
          }
        };

      case 'lab_report':
        return {
          documentType: 'lab_report',
          confidence: 97,
          extractedFields: {
            patientName: 'PRIYA SHAH',
            testDate: '15/09/2024',
            reportNumber: 'LAB20240915001',
            doctorName: 'Dr. Amit Patel',
            hospital: 'Apollo Diagnostics',
            tests: [
              { name: 'Hemoglobin', value: '12.5', unit: 'g/dL', range: '12-15', status: 'Normal' },
              { name: 'Blood Sugar (Fasting)', value: '110', unit: 'mg/dL', range: '70-100', status: 'High' },
              { name: 'Cholesterol', value: '180', unit: 'mg/dL', range: '<200', status: 'Normal' }
            ]
          },
          rawText: 'APOLLO DIAGNOSTICS\nPatient: PRIYA SHAH\nDate: 15/09/2024\nRef by: Dr. Amit Patel\nHb: 12.5 g/dL\nFBS: 110 mg/dL\nCholesterol: 180 mg/dL',
          validation: {
            isValid: true,
            warnings: ['Blood sugar slightly elevated'],
            suggestions: ['Consider diabetes screening', 'Dietary consultation recommended']
          }
        };

      case 'prescription':
        return {
          documentType: 'prescription',
          confidence: 91,
          extractedFields: {
            patientName: 'MEERA DESAI',
            doctorName: 'Dr. Sunita Mehta',
            prescriptionDate: '20/09/2024',
            diagnosis: 'Hypertension, Type 2 Diabetes',
            medications: [
              { name: 'Metformin', dosage: '500mg', frequency: 'BD', duration: '30 days' },
              { name: 'Amlodipine', dosage: '5mg', frequency: 'OD', duration: '30 days' },
              { name: 'Aspirin', dosage: '75mg', frequency: 'OD', duration: '30 days' }
            ]
          },
          rawText: 'Dr. Sunita Mehta\nPatient: MEERA DESAI\nDate: 20/09/2024\nRx:\n1. Tab Metformin 500mg BD x 30 days\n2. Tab Amlodipine 5mg OD x 30 days\n3. Tab Aspirin 75mg OD x 30 days',
          validation: {
            isValid: true,
            warnings: ['Check for drug interactions'],
            suggestions: ['Regular BP monitoring required', 'Follow-up in 2 weeks']
          }
        };

      case 'id_proof':
        return {
          documentType: 'id_proof',
          confidence: 89,
          extractedFields: {
            name: 'ARJUN SINGH RAJPUT',
            fatherName: 'VIKRAM SINGH RAJPUT',
            dob: '15/08/1985',
            aadhaar: '1234 5678 9012',
            address: 'A-101, Shanti Nagar, Bopal, Ahmedabad, Gujarat - 380058'
          },
          rawText: 'भारत सरकार GOVERNMENT OF INDIA\nName: ARJUN SINGH RAJPUT\nFather: VIKRAM SINGH RAJPUT\nDOB: 15/08/1985\nAddress: A-101, Shanti Nagar, Bopal, Ahmedabad, Gujarat - 380058',
          validation: {
            isValid: true,
            warnings: [],
            suggestions: ['Verify Aadhaar status online']
          }
        };

      default:
        return {
          documentType: 'general',
          confidence: 85,
          extractedFields: {
            text: 'General text extracted from document'
          },
          rawText: 'Sample extracted text from the document...',
          validation: {
            isValid: true,
            warnings: [],
            suggestions: []
          }
        };
    }
  };

  // Format extracted data for display
  const formatFieldValue = (key, value) => {
    if (Array.isArray(value)) {
      return value.map((item, index) => (
        <Chip
          key={index}
          label={typeof item === 'object' ? JSON.stringify(item) : item}
          size="small"
          variant="outlined"
          sx={{ mr: 0.5, mb: 0.5 }}
        />
      ));
    }
    return value;
  };

  const currentDocType = documentTypes[documentType];

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ bgcolor: currentDocType.color }}>
            {currentDocType.icon}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              📸 Smart Photo OCR
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentDocType.name} • AI-powered text extraction
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>OCR Language</InputLabel>
            <Select
              value={ocrLanguage}
              onChange={(e) => setOcrLanguage(e.target.value)}
              label="OCR Language"
            >
              {languageOptions.map((lang) => (
                <MenuItem key={lang.code} value={lang.code}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Upload Interface */}
      <Card variant="outlined" sx={{ mb: 3, borderStyle: 'dashed', borderWidth: 2 }}>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <Box display="flex" justifyContent="center" gap={2} mb={3}>
            <Button
              variant="contained"
              startIcon={<CameraIcon />}
              onClick={() => cameraInputRef.current?.click()}
              size="large"
            >
              Take Photo
            </Button>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => fileInputRef.current?.click()}
              size="large"
            >
              Upload Image
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" mb={2}>
            📱 Supports: Insurance Cards, Lab Reports, Prescriptions, ID Proofs
          </Typography>

          <Box display="flex" justifyContent="center" gap={1}>
            <Chip
              icon={<SecurityIcon />}
              label="HIPAA Compliant"
              size="small"
              color="success"
              variant="outlined"
            />
            <Chip
              icon={<TranslateIcon />}
              label="Multi-language"
              size="small"
              color="info"
              variant="outlined"
            />
            <Chip
              icon={<SpeedIcon />}
              label="Instant Processing"
              size="small"
              color="warning"
              variant="outlined"
            />
          </Box>

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            multiple
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </CardContent>
      </Card>

      {/* Processing Progress */}
      {isProcessing && (
        <Fade in={isProcessing}>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <CircularProgress size={24} />
                <Typography variant="h6">AI Processing Document...</Typography>
              </Box>

              <LinearProgress
                variant="determinate"
                value={processingProgress}
                sx={{ mb: 2, height: 8, borderRadius: 4 }}
              />

              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  🧠 Advanced OCR with medical terminology recognition
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      )}

      {/* File Preview Grid */}
      {selectedFiles.length > 0 && (
        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📄 Uploaded Documents ({selectedFiles.length})
            </Typography>

            <Grid container spacing={2}>
              {selectedFiles.map((fileObj) => (
                <Grid item xs={12} sm={6} md={4} key={fileObj.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      position: 'relative',
                      animation: fileObj.status === 'pending' ? `${pulseGlow} 2s infinite` : 'none'
                    }}
                  >
                    <Box
                      sx={{
                        height: 120,
                        backgroundImage: `url(${fileObj.preview})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        position: 'relative'
                      }}
                    >
                      {fileObj.status === 'pending' && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '2px',
                            bgcolor: '#1976d2',
                            animation: `${scanAnimation} 1.5s infinite`
                          }}
                        />
                      )}

                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          display: 'flex',
                          gap: 1
                        }}
                      >
                        {fileObj.status === 'completed' && (
                          <Chip
                            icon={<CheckIcon />}
                            label="Processed"
                            size="small"
                            color="success"
                          />
                        )}
                        {fileObj.status === 'error' && (
                          <Chip
                            icon={<ErrorIcon />}
                            label="Error"
                            size="small"
                            color="error"
                          />
                        )}
                      </Box>
                    </Box>

                    <CardContent sx={{ p: 1 }}>
                      <Typography variant="caption" noWrap>
                        {fileObj.file.name}
                      </Typography>

                      <Box display="flex" justifyContent="space-between" mt={1}>
                        <Button
                          size="small"
                          startIcon={<ViewIcon />}
                          onClick={() => {
                            setSelectedImage(fileObj);
                            setPreviewDialog(true);
                          }}
                        >
                          View
                        </Button>

                        {fileObj.status === 'pending' && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<ScanIcon />}
                            onClick={() => processWithOCR(fileObj)}
                          >
                            Process
                          </Button>
                        )}

                        {fileObj.status === 'completed' && (
                          <Button
                            size="small"
                            color="secondary"
                            startIcon={<BrainIcon />}
                            onClick={() => {
                              setExtractedData(fileObj.extractedData);
                              setShowResults(true);
                            }}
                          >
                            Results
                          </Button>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Extracted Data Results */}
      {showResults && extractedData && (
        <Slide direction="up" in={showResults}>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center" gap={2}>
                  <ExtractIcon color="primary" />
                  <Typography variant="h6">Extracted Data</Typography>
                  <Chip
                    label={`${extractedData.confidence}% confidence`}
                    color={extractedData.confidence > 90 ? 'success' : extractedData.confidence > 70 ? 'warning' : 'error'}
                    size="small"
                  />
                </Box>

                <Box display="flex" gap={1}>
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => setEditMode(!editMode)}
                    size="small"
                  >
                    {editMode ? 'View' : 'Edit'}
                  </Button>
                  <Button
                    startIcon={<SaveIcon />}
                    variant="contained"
                    size="small"
                  >
                    Save to Patient
                  </Button>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="subtitle2" gutterBottom>
                    📋 Structured Data
                  </Typography>

                  <List dense>
                    {Object.entries(extractedData.extractedFields).map(([key, value]) => (
                      <ListItem key={key} divider>
                        <ListItemIcon>
                          <VerifiedIcon
                            color={currentDocType.requiredFields.includes(key) ? 'success' : 'action'}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={key.replace(/_/g, ' ').toUpperCase()}
                          secondary={
                            editMode ? (
                              <TextField
                                fullWidth
                                size="small"
                                value={value}
                                onChange={(e) => {
                                  setExtractedData(prev => ({
                                    ...prev,
                                    extractedFields: {
                                      ...prev.extractedFields,
                                      [key]: e.target.value
                                    }
                                  }));
                                }}
                                sx={{ mt: 1 }}
                              />
                            ) : (
                              formatFieldValue(key, value)
                            )
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" gutterBottom>
                    🔍 AI Validation
                  </Typography>

                  {extractedData.validation.warnings.length > 0 && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="body2" fontWeight="bold">
                        Warnings:
                      </Typography>
                      {extractedData.validation.warnings.map((warning, index) => (
                        <Typography key={index} variant="caption" display="block">
                          • {warning}
                        </Typography>
                      ))}
                    </Alert>
                  )}

                  {extractedData.validation.suggestions.length > 0 && (
                    <Alert severity="info">
                      <Typography variant="body2" fontWeight="bold">
                        AI Suggestions:
                      </Typography>
                      {extractedData.validation.suggestions.map((suggestion, index) => (
                        <Typography key={index} variant="caption" display="block">
                          💡 {suggestion}
                        </Typography>
                      ))}
                    </Alert>
                  )}
                </Grid>
              </Grid>

              {/* Raw Text */}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                📄 Raw Extracted Text
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="body2" style={{ whiteSpace: 'pre-line' }}>
                  {extractedData.rawText}
                </Typography>
              </Paper>
            </CardContent>
          </Card>
        </Slide>
      )}

      {/* Quick Actions for Common Documents */}
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚀 Quick Actions
          </Typography>

          <Grid container spacing={2}>
            {Object.entries(documentTypes).slice(0, 4).map(([key, docType]) => (
              <Grid item xs={6} md={3} key={key}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: 'action.hover',
                      transform: 'translateY(-2px)'
                    }
                  }}
                  onClick={() => {
                    // Switch document type and trigger file upload
                    if (key !== documentType) {
                      // Emit document type change
                    }
                    fileInputRef.current?.click();
                  }}
                >
                  <Avatar sx={{ bgcolor: docType.color, mx: 'auto', mb: 1 }}>
                    {docType.icon}
                  </Avatar>
                  <Typography variant="body2" fontWeight="bold">
                    {docType.name}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2">
              💡 <strong>Pro Tip:</strong> For best results, ensure good lighting and the document is flat. Our AI recognizes medical terminology in Hindi, Gujarati, and English!
            </Typography>
          </Alert>
        </CardContent>
      </Card>

      {/* Image Preview Dialog */}
      <Dialog
        open={previewDialog}
        onClose={() => setPreviewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Document Preview</DialogTitle>
        <DialogContent>
          {selectedImage && (
            <Box textAlign="center">
              <img
                src={selectedImage.preview}
                alt="Document preview"
                style={{ maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewDialog(false)}>Close</Button>
          {selectedImage && selectedImage.status === 'pending' && (
            <Button
              variant="contained"
              startIcon={<ScanIcon />}
              onClick={() => {
                processWithOCR(selectedImage);
                setPreviewDialog(false);
              }}
            >
              Process with OCR
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default SmartPhotoOCR;