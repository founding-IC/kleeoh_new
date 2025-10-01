/**
 * OCR DOCUMENT UPLOAD COMPONENT
 * Upload and process documents with OCR technology
 * Features: Insurance cards, prescriptions, reports, ID documents
 */

import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  LinearProgress,
  Chip,
  Alert,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Scanner as ScanIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  CreditCard as InsuranceIcon,
  Description as PrescriptionIcon,
  Assignment as ReportIcon,
  Badge as IDIcon
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

const OCRDocumentUpload = ({
  documentType = 'insurance_card',
  onProcessingComplete,
  maxFiles = 5,
  autoProcess = true
}) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [processedData, setProcessedData] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState(null);

  const documentTypes = {
    insurance_card: { icon: <InsuranceIcon />, label: 'Insurance Card', color: 'primary' },
    prescription: { icon: <PrescriptionIcon />, label: 'Prescription', color: 'secondary' },
    report: { icon: <ReportIcon />, label: 'Medical Report', color: 'success' },
    id_proof: { icon: <IDIcon />, label: 'ID Document', color: 'info' }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    setError(null);
    const newFiles = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending'
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    if (autoProcess) {
      await processFiles(newFiles);
    }
  }, [autoProcess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png'],
      'application/pdf': ['.pdf']
    },
    maxFiles,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const processFiles = async (files) => {
    setProcessing(true);
    setError(null);

    try {
      for (const fileObj of files) {
        const formData = new FormData();
        formData.append('file', fileObj.file);
        formData.append('documentType', documentType);

        const response = await fetch('http://localhost:4001/api/ocr/process', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          throw new Error('OCR processing failed');
        }

        const data = await response.json();

        fileObj.status = 'completed';
        fileObj.extractedData = data.extracted;
        fileObj.confidence = data.confidence;

        setProcessedData(data);
      }

      setUploadedFiles([...files]);
      setShowResults(true);

      if (onProcessingComplete) {
        onProcessingComplete(files.map(f => f.extractedData));
      }
    } catch (err) {
      setError(err.message || 'Failed to process documents');
      files.forEach(f => f.status = 'error');
      setUploadedFiles([...files]);
    } finally {
      setProcessing(false);
    }
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file) => {
    if (file.type.includes('pdf')) return <PdfIcon color="error" />;
    return <ImageIcon color="primary" />;
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', color: 'default' },
      processing: { label: 'Processing', color: 'info' },
      completed: { label: 'Completed', color: 'success' },
      error: { label: 'Error', color: 'error' }
    };
    const config = statusConfig[status];
    return <Chip label={config.label} color={config.color} size="small" />;
  };

  return (
    <Box>
      {/* Document Type Header */}
      <Paper elevation={2} sx={{ p: 2, mb: 2, bgcolor: 'primary.50' }}>
        <Box display="flex" alignItems="center" gap={1}>
          {documentTypes[documentType].icon}
          <Typography variant="h6" color="primary">
            Upload {documentTypes[documentType].label}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          Supported formats: JPEG, PNG, PDF (Max size: 10MB per file)
        </Typography>
      </Paper>

      {/* Upload Zone */}
      <Paper
        {...getRootProps()}
        elevation={isDragActive ? 8 : 2}
        sx={{
          p: 4,
          mb: 3,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          bgcolor: isDragActive ? 'primary.50' : 'background.paper',
          cursor: 'pointer',
          transition: 'all 0.3s',
          textAlign: 'center',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'primary.50'
          }
        }}
      >
        <input {...getInputProps()} />
        <UploadIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop files here' : 'Drag & Drop files here'}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          or click to browse your device
        </Typography>
        <Button variant="contained" sx={{ mt: 2 }} startIcon={<ScanIcon />}>
          Select Files
        </Button>
      </Paper>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Processing Indicator */}
      {processing && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" gutterBottom>
            Processing documents with OCR...
          </Typography>
          <LinearProgress />
        </Box>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
          <Typography variant="subtitle1" gutterBottom fontWeight="bold">
            Uploaded Files ({uploadedFiles.length})
          </Typography>
          <List>
            {uploadedFiles.map((fileObj, index) => (
              <React.Fragment key={index}>
                <ListItem
                  secondaryAction={
                    <Box display="flex" gap={1}>
                      {getStatusChip(fileObj.status)}
                      <IconButton
                        edge="end"
                        onClick={() => removeFile(index)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  }
                >
                  <ListItemIcon>
                    {getFileIcon(fileObj.file)}
                  </ListItemIcon>
                  <ListItemText
                    primary={fileObj.name}
                    secondary={`${(fileObj.size / 1024).toFixed(2)} KB`}
                  />
                </ListItem>
                {index < uploadedFiles.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}

      {/* Process Button (if not auto-processing) */}
      {!autoProcess && uploadedFiles.length > 0 && !processing && (
        <Button
          variant="contained"
          fullWidth
          startIcon={<ScanIcon />}
          onClick={() => processFiles(uploadedFiles)}
          disabled={processing}
        >
          Process with OCR
        </Button>
      )}

      {/* Results Dialog */}
      <Dialog
        open={showResults}
        onClose={() => setShowResults(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <CheckIcon color="success" />
            OCR Processing Complete
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {processedData && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Extracted Data:
                </Typography>
                <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', mt: 1 }}>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(processedData.extracted, null, 2)}
                  </pre>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Confidence Score: {processedData.confidence}%
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={processedData.confidence}
                  sx={{ mt: 1 }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowResults(false)}>Close</Button>
          <Button variant="contained" startIcon={<CheckIcon />}>
            Use This Data
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OCRDocumentUpload;
