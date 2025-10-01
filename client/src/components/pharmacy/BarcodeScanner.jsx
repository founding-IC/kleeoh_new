/**
 * BARCODE SCANNER COMPONENT
 * Enterprise-grade barcode scanning for pharmacy operations
 *
 * Features:
 * - Real-time barcode detection
 * - Multiple barcode format support
 * - Drug verification and lookup
 * - Batch and expiry validation
 * - Inventory integration
 * - Audio/visual feedback
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Grid
} from '@mui/material';
import {
  CameraAlt as CameraIcon,
  Stop as StopIcon,
  FlashOn as FlashOnIcon,
  FlashOff as FlashOffIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  QrCodeScanner as ScannerIcon,
  Inventory as InventoryIcon,
  Schedule as ExpiryIcon,
  LocalPharmacy as DrugIcon
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

const BarcodeScanner = ({
  onScanResult,
  onError,
  isOpen,
  onClose,
  scanType = 'medication', // 'medication', 'inventory', 'patient'
  autoClose = true
}) => {
  // State management
  const [isScanning, setIsScanning] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [error, setError] = useState(null);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [cameraPermission, setCameraPermission] = useState('prompt');
  const [supportedFormats, setSupportedFormats] = useState([]);
  const [scannerActive, setScannerActive] = useState(false);

  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scannerRef = useRef(null);

  // Initialize scanner when dialog opens
  useEffect(() => {
    if (isOpen && !scannerActive) {
      initializeScanner();
    } else if (!isOpen && scannerActive) {
      stopScanner();
    }

    return () => {
      if (scannerActive) {
        stopScanner();
      }
    };
  }, [isOpen]);

  /**
   * Initialize barcode scanner
   */
  const initializeScanner = async () => {
    try {
      // Check for camera support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this device');
      }

      // Request camera permission
      const permission = await requestCameraPermission();
      if (permission !== 'granted') {
        throw new Error('Camera permission denied');
      }

      // Initialize camera stream
      await startCamera();

      // Initialize barcode detection
      if ('BarcodeDetector' in window) {
        await initializeBarcodeDetector();
      } else {
        // Fallback to manual detection
        console.warn('Native BarcodeDetector not supported, using fallback');
        await initializeFallbackScanner();
      }

      setScannerActive(true);
      setError(null);
    } catch (error) {
      console.error('Scanner initialization failed:', error);
      setError(error.message);
    }
  };

  /**
   * Request camera permission
   */
  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera
      });

      // Stop stream immediately, we just needed permission
      stream.getTracks().forEach(track => track.stop());

      setCameraPermission('granted');
      return 'granted';
    } catch (error) {
      setCameraPermission('denied');
      throw new Error('Camera access denied');
    }
  };

  /**
   * Start camera stream
   */
  const startCamera = async () => {
    try {
      const constraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
          focusMode: 'continuous'
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', true);
        videoRef.current.play();
      }

      setIsScanning(true);
    } catch (error) {
      throw new Error(`Failed to start camera: ${error.message}`);
    }
  };

  /**
   * Initialize native barcode detector
   */
  const initializeBarcodeDetector = async () => {
    try {
      // Get supported formats
      const formats = await BarcodeDetector.getSupportedFormats();
      setSupportedFormats(formats);

      // Initialize detector with pharmacy-relevant formats
      const barcodeDetector = new BarcodeDetector({
        formats: [
          'code_128',   // Most common for medications
          'code_39',    // Legacy pharmacy codes
          'ean_13',     // International product codes
          'ean_8',      // Short product codes
          'upc_a',      // US product codes
          'upc_e',      // Short US codes
          'data_matrix', // 2D codes on small packages
          'qr_code'     // QR codes for patient info
        ].filter(format => formats.includes(format))
      });

      scannerRef.current = barcodeDetector;
      startDetection();
    } catch (error) {
      throw new Error(`Barcode detector failed: ${error.message}`);
    }
  };

  /**
   * Initialize fallback scanner (using library like ZXing)
   */
  const initializeFallbackScanner = async () => {
    // This would use a library like @zxing/library
    console.log('Using fallback barcode scanner');
    // Implementation would go here
  };

  /**
   * Start barcode detection loop
   */
  const startDetection = () => {
    const detect = async () => {
      if (!videoRef.current || !scannerRef.current || !isScanning) {
        return;
      }

      try {
        const barcodes = await scannerRef.current.detect(videoRef.current);

        if (barcodes.length > 0) {
          const barcode = barcodes[0];
          await handleBarcodeDetected(barcode);
        }
      } catch (error) {
        console.error('Detection error:', error);
      }

      // Continue detection if still scanning
      if (isScanning) {
        requestAnimationFrame(detect);
      }
    };

    // Start detection loop
    requestAnimationFrame(detect);
  };

  /**
   * Handle barcode detection
   */
  const handleBarcodeDetected = async (barcode) => {
    try {
      // Prevent duplicate scans
      if (lastScan && lastScan.rawValue === barcode.rawValue) {
        return;
      }

      // Play scan sound
      playBeepSound();

      // Visual feedback
      highlightDetectedBarcode(barcode);

      // Process barcode based on type
      const result = await processBarcodeData(barcode);

      // Update state
      setLastScan(result);
      setScanHistory(prev => [result, ...prev.slice(0, 9)]); // Keep last 10 scans

      // Call parent callback
      if (onScanResult) {
        onScanResult(result);
      }

      // Auto-close if enabled
      if (autoClose && !continuousMode) {
        setTimeout(() => {
          handleClose();
        }, 1500);
      }
    } catch (error) {
      console.error('Barcode processing error:', error);
      setError(error.message);
      if (onError) {
        onError(error);
      }
    }
  };

  /**
   * Process barcode data based on scan type
   */
  const processBarcodeData = async (barcode) => {
    const result = {
      rawValue: barcode.rawValue,
      format: barcode.format,
      timestamp: new Date(),
      scanType,
      data: null,
      status: 'processing'
    };

    try {
      switch (scanType) {
        case 'medication':
          result.data = await lookupMedicationData(barcode.rawValue);
          break;
        case 'inventory':
          result.data = await lookupInventoryData(barcode.rawValue);
          break;
        case 'patient':
          result.data = await lookupPatientData(barcode.rawValue);
          break;
        default:
          result.data = { description: 'Unknown scan type' };
      }

      result.status = 'success';
    } catch (error) {
      result.status = 'error';
      result.error = error.message;
    }

    return result;
  };

  /**
   * Lookup medication data from barcode
   */
  const lookupMedicationData = async (barcode) => {
    // Mock implementation - would call actual API
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay

    // Mock medication data
    const medicationDatabase = {
      '123456789012': {
        name: 'Paracetamol 500mg',
        strength: '500mg',
        manufacturer: 'Generic Pharma',
        batchNumber: 'B2024001',
        expiryDate: '2025-12-31',
        ndc: '12345-678-90',
        price: 5.99,
        stockQuantity: 150,
        warnings: ['Do not exceed 4g per day'],
        interactions: ['Warfarin - Monitor INR'],
        category: 'Analgesic'
      },
      '987654321098': {
        name: 'Amoxicillin 250mg',
        strength: '250mg',
        manufacturer: 'Antibiotic Corp',
        batchNumber: 'A2024002',
        expiryDate: '2024-06-30',
        ndc: '98765-432-10',
        price: 12.50,
        stockQuantity: 75,
        warnings: ['Complete full course', 'Allergic reactions possible'],
        interactions: ['Methotrexate - Increased toxicity'],
        category: 'Antibiotic',
        alerts: ['EXPIRES SOON']
      }
    };

    const medication = medicationDatabase[barcode];
    if (!medication) {
      throw new Error('Medication not found in database');
    }

    // Check expiry
    const expiryDate = new Date(medication.expiryDate);
    const now = new Date();
    const daysToExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

    if (daysToExpiry < 0) {
      medication.alerts = [...(medication.alerts || []), 'EXPIRED'];
    } else if (daysToExpiry < 30) {
      medication.alerts = [...(medication.alerts || []), 'EXPIRES SOON'];
    }

    return medication;
  };

  /**
   * Lookup inventory data
   */
  const lookupInventoryData = async (barcode) => {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
      sku: barcode,
      location: 'A-12-B',
      currentStock: 45,
      minStock: 20,
      maxStock: 100,
      lastUpdated: new Date().toISOString()
    };
  };

  /**
   * Lookup patient data
   */
  const lookupPatientData = async (barcode) => {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 400));

    return {
      patientId: barcode,
      name: 'John Doe',
      dob: '1980-01-01',
      allergies: ['Penicillin'],
      currentMedications: ['Metformin 500mg'],
      lastVisit: '2024-01-15'
    };
  };

  /**
   * Play beep sound for successful scan
   */
  const playBeepSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 1000; // 1kHz beep
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.warn('Could not play beep sound:', error);
    }
  };

  /**
   * Highlight detected barcode visually
   */
  const highlightDetectedBarcode = (barcode) => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Clear previous highlights
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw highlight box around barcode
    if (barcode.boundingBox) {
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 3;
      ctx.strokeRect(
        barcode.boundingBox.x,
        barcode.boundingBox.y,
        barcode.boundingBox.width,
        barcode.boundingBox.height
      );
    }

    // Clear highlight after 1 second
    setTimeout(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 1000);
  };

  /**
   * Toggle flashlight
   */
  const toggleFlash = async () => {
    try {
      if (streamRef.current) {
        const track = streamRef.current.getVideoTracks()[0];
        const capabilities = track.getCapabilities();

        if (capabilities.torch) {
          await track.applyConstraints({
            advanced: [{ torch: !flashEnabled }]
          });
          setFlashEnabled(!flashEnabled);
        }
      }
    } catch (error) {
      console.error('Flash toggle failed:', error);
    }
  };

  /**
   * Stop scanner and cleanup
   */
  const stopScanner = () => {
    setIsScanning(false);
    setScannerActive(false);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  /**
   * Handle dialog close
   */
  const handleClose = () => {
    stopScanner();
    onClose();
  };

  /**
   * Get status icon based on scan result
   */
  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckIcon color="success" />;
      case 'error': return <ErrorIcon color="error" />;
      case 'processing': return <CircularProgress size={20} />;
      default: return <ScannerIcon />;
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      fullScreen={false}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ScannerIcon />
          <Typography variant="h6">
            Barcode Scanner - {scanType}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 2 }}>
          {/* Camera View */}
          <Box sx={{
            position: 'relative',
            width: '100%',
            height: 300,
            bgcolor: 'black',
            borderRadius: 1,
            overflow: 'hidden'
          }}>
            <video
              ref={videoRef}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              autoPlay
              playsInline
              muted
            />
            <canvas
              ref={canvasRef}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none'
              }}
            />

            {/* Scanner Controls Overlay */}
            <Box sx={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              right: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <IconButton
                onClick={toggleFlash}
                sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: 'white' }}
              >
                {flashEnabled ? <FlashOffIcon /> : <FlashOnIcon />}
              </IconButton>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={continuousMode}
                      onChange={(e) => setContinuousMode(e.target.checked)}
                    />
                  }
                  label="Continuous"
                  sx={{ color: 'white' }}
                />
              </Box>
            </Box>

            {/* Scanning indicator */}
            {isScanning && (
              <Box sx={{
                position: 'absolute',
                top: 10,
                left: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                bgcolor: 'rgba(0,0,0,0.7)',
                color: 'white',
                px: 1,
                py: 0.5,
                borderRadius: 1
              }}>
                <CircularProgress size={16} color="inherit" />
                <Typography variant="caption">
                  Scanning...
                </Typography>
              </Box>
            )}
          </Box>

          {/* Error Display */}
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          {/* Last Scan Result */}
          {lastScan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    {getStatusIcon(lastScan.status)}
                    <Typography variant="h6">
                      Last Scan Result
                    </Typography>
                    <Chip label={lastScan.format} size="small" />
                  </Box>

                  {lastScan.status === 'success' && lastScan.data && scanType === 'medication' && (
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" color="primary" gutterBottom>
                          {lastScan.data.name}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Strength: {lastScan.data.strength}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Manufacturer: {lastScan.data.manufacturer}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Batch: {lastScan.data.batchNumber}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" gutterBottom>
                          Expiry: {lastScan.data.expiryDate}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Stock: {lastScan.data.stockQuantity}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          Price: ${lastScan.data.price}
                        </Typography>

                        {lastScan.data.alerts && lastScan.data.alerts.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            {lastScan.data.alerts.map((alert, index) => (
                              <Chip
                                key={index}
                                label={alert}
                                size="small"
                                color="warning"
                                sx={{ mr: 0.5, mb: 0.5 }}
                              />
                            ))}
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  )}

                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Scanned: {lastScan.timestamp.toLocaleTimeString()}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Scan History */}
          {scanHistory.length > 1 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Recent Scans
              </Typography>
              <List dense>
                {scanHistory.slice(1, 6).map((scan, index) => (
                  <ListItem key={index} divider>
                    <ListItemIcon>
                      {getStatusIcon(scan.status)}
                    </ListItemIcon>
                    <ListItemText
                      primary={scan.data?.name || scan.rawValue}
                      secondary={scan.timestamp.toLocaleTimeString()}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          Close
        </Button>
        {!scannerActive && (
          <Button onClick={initializeScanner} variant="contained">
            Start Scanner
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default BarcodeScanner;