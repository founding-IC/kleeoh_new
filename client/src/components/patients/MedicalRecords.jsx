import React, { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  Description as DocumentIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  DocumentScanner as ScanIcon,
  QrCode as QrScanIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { selectFeatureFlags } from '../../store/slices/authSlice';

const MedicalRecords = ({ patient, onBack }) => {
  const featureFlags = useSelector(selectFeatureFlags);
  const fileInputRef = useRef(null);
  const [documents, setDocuments] = useState([
    {
      id: 1,
      fileName: 'Blood_Test_Report.pdf',
      fileType: 'pdf',
      fileSize: '245 KB',
      uploadDate: '2024-09-20',
      uploadedBy: 'Dr. Nirav Dhameliya',
      category: 'Lab Report',
      description: 'Complete blood count and lipid profile',
      isProcessed: true,
      ocrData: {
        extractedText: 'Hemoglobin: 14.2 g/dL, Total Cholesterol: 180 mg/dL',
        confidence: 95
      }
    },
    {
      id: 2,
      fileName: 'Chest_Xray.jpg',
      fileType: 'image',
      fileSize: '1.2 MB',
      uploadDate: '2024-09-15',
      uploadedBy: 'Radiology Dept',
      category: 'X-Ray',
      description: 'Chest X-ray - PA view',
      isProcessed: true,
      ocrData: null
    },
    {
      id: 3,
      fileName: 'Insurance_Card.jpg',
      fileType: 'image',
      fileSize: '892 KB',
      uploadDate: '2024-09-10',
      uploadedBy: 'Reception',
      category: 'Insurance',
      description: 'Health insurance card scan',
      isProcessed: true,
      ocrData: {
        extractedText: 'Policy No: ABC123456, Valid until: 2025-12-31',
        confidence: 88,
        insuranceData: {
          policyNumber: 'ABC123456',
          providerName: 'Health Plus Insurance',
          validUntil: '2025-12-31',
          memberName: patient?.patientName
        }
      }
    }
  ]);

  const [uploading, setUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Feature flags
  const hasOCRProcessing = featureFlags['OCR_INSURANCE_CARD_SCAN'] || featureFlags['OCR_PRESCRIPTION_SCAN'];
  const hasDocumentManagement = featureFlags['DOCUMENT_MANAGEMENT'] !== false;

  const documentCategories = [
    'Lab Report',
    'X-Ray',
    'CT Scan',
    'MRI',
    'Ultrasound',
    'ECG',
    'Prescription',
    'Insurance',
    'Discharge Summary',
    'Consent Form',
    'Other'
  ];

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        setUploadProgress(progress);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Create document entry
      const newDocument = {
        id: Date.now() + i,
        fileName: file.name,
        fileType: file.type.startsWith('image/') ? 'image' :
                 file.type === 'application/pdf' ? 'pdf' : 'document',
        fileSize: formatFileSize(file.size),
        uploadDate: new Date().toISOString().split('T')[0],
        uploadedBy: 'Current User',
        category: 'Other',
        description: '',
        isProcessed: false,
        ocrData: null
      };

      // Simulate OCR processing for images
      if (hasOCRProcessing && file.type.startsWith('image/')) {
        await processOCR(newDocument);
      }

      setDocuments(prev => [newDocument, ...prev]);
    }

    setUploading(false);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const processOCR = async (document) => {
    // Simulate OCR processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock OCR results based on filename
    let ocrData = null;
    if (document.fileName.toLowerCase().includes('insurance')) {
      ocrData = {
        extractedText: 'Mock insurance card data extracted',
        confidence: 92,
        insuranceData: {
          policyNumber: 'MOCK123456',
          providerName: 'Sample Insurance Co.',
          validUntil: '2025-12-31',
          memberName: patient?.patientName || 'Unknown'
        }
      };
    } else if (document.fileName.toLowerCase().includes('prescription')) {
      ocrData = {
        extractedText: 'Mock prescription data: Medication names and dosages',
        confidence: 89
      };
    } else {
      ocrData = {
        extractedText: 'Text extracted from document',
        confidence: 85
      };
    }

    setDocuments(prev =>
      prev.map(doc =>
        doc.id === document.id
          ? { ...doc, isProcessed: true, ocrData }
          : doc
      )
    );
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'pdf':
        return <PdfIcon color="error" />;
      case 'image':
        return <ImageIcon color="primary" />;
      default:
        return <DocumentIcon />;
    }
  };

  const handleViewDocument = (document) => {
    setSelectedDocument(document);
    setViewerOpen(true);
  };

  const handleDeleteDocument = (documentId) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Medical Records - {patient?.patientName}
        </Typography>
        <Button variant="outlined" onClick={onBack}>
          Back to Profile
        </Button>
      </Box>

      {/* Upload Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Upload Documents
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<UploadIcon />}
              component="label"
              disabled={uploading}
            >
              Upload Files
              <input
                ref={fileInputRef}
                type="file"
                hidden
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileUpload}
              />
            </Button>

            {hasOCRProcessing && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<ScanIcon />}
                  disabled={uploading}
                >
                  Scan Document
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<QrScanIcon />}
                  disabled={uploading}
                >
                  Scan QR Code
                </Button>
              </>
            )}
          </Box>

          {uploading && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Uploading... {uploadProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
          )}

          <Alert severity="info">
            Supported formats: Images (JPG, PNG), PDF, Word documents
            {hasOCRProcessing && ' • OCR processing available for images'}
          </Alert>
        </CardContent>
      </Card>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  label="Category"
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {documentCategories.map(category => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <Typography variant="body2" color="text.secondary">
                {filteredDocuments.length} document(s)
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Document Library
          </Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>File</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Upload Date</TableCell>
                  <TableCell>Uploaded By</TableCell>
                  <TableCell>Size</TableCell>
                  {hasOCRProcessing && <TableCell>OCR Status</TableCell>}
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDocuments.map((document) => (
                  <TableRow key={document.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getFileIcon(document.fileType)}
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {document.fileName}
                          </Typography>
                          {document.description && (
                            <Typography variant="caption" color="text.secondary">
                              {document.description}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip label={document.category} size="small" />
                    </TableCell>

                    <TableCell>
                      {new Date(document.uploadDate).toLocaleDateString()}
                    </TableCell>

                    <TableCell>{document.uploadedBy}</TableCell>
                    <TableCell>{document.fileSize}</TableCell>

                    {hasOCRProcessing && (
                      <TableCell>
                        {document.isProcessed ? (
                          document.ocrData ? (
                            <Chip
                              label={`${document.ocrData.confidence}% confidence`}
                              color="success"
                              size="small"
                            />
                          ) : (
                            <Chip label="No text" color="default" size="small" />
                          )
                        ) : (
                          <Chip label="Processing..." color="warning" size="small" />
                        )}
                      </TableCell>
                    )}

                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleViewDocument(document)}
                        >
                          <ViewIcon />
                        </IconButton>

                        <IconButton size="small">
                          <DownloadIcon />
                        </IconButton>

                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteDocument(document.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {filteredDocuments.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                No documents found
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Document Viewer Dialog */}
      <Dialog
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedDocument?.fileName}
        </DialogTitle>
        <DialogContent>
          {selectedDocument && (
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {selectedDocument.description}
              </Typography>

              {selectedDocument.fileType === 'image' && (
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                  <img
                    src={`/api/documents/${selectedDocument.id}/preview`}
                    alt={selectedDocument.fileName}
                    style={{ maxWidth: '100%', height: 'auto' }}
                  />
                </Box>
              )}

              {hasOCRProcessing && selectedDocument.ocrData && (
                <Card sx={{ mt: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Extracted Information
                    </Typography>

                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {selectedDocument.ocrData.extractedText}
                    </Typography>

                    {selectedDocument.ocrData.insuranceData && (
                      <Box>
                        <Typography variant="subtitle2" gutterBottom>
                          Insurance Details:
                        </Typography>
                        <List dense>
                          <ListItem>
                            <ListItemText
                              primary="Policy Number"
                              secondary={selectedDocument.ocrData.insuranceData.policyNumber}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Provider"
                              secondary={selectedDocument.ocrData.insuranceData.providerName}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Valid Until"
                              secondary={selectedDocument.ocrData.insuranceData.validUntil}
                            />
                          </ListItem>
                        </List>
                      </Box>
                    )}

                    <Typography variant="caption" color="text.secondary">
                      Confidence: {selectedDocument.ocrData.confidence}%
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewerOpen(false)}>
            Close
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />}>
            Download
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MedicalRecords;