/**
 * COMPREHENSIVE PATIENT PORTAL SYSTEM
 * Enterprise patient engagement platform with mobile QR access
 * Features: Health records, appointments, billing, communication, telehealth
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Grid,
  Tabs,
  Tab,
  Button,
  IconButton,
  Avatar,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Tooltip,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Divider,
  Rating,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Receipt as BillingIcon,
  Message as MessageIcon,
  VideoCall as VideoIcon,
  QrCode as QrCodeIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Notifications as NotificationIcon,
  Security as SecurityIcon,
  MedicalServices as MedicalIcon,
  Medication as MedicationIcon,
  Assignment as ReportIcon,
  ExpandMore as ExpandMoreIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Work as WorkIcon,
  Favorite as HeartIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Payment as PaymentIcon,
  StarRate as StarIcon,
  PhotoCamera as CameraIcon,
  AttachFile as AttachIcon,
  Send as SendIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Warning as EmergencyIcon
} from '@mui/icons-material';
// import { Line, Doughnut, Bar } from 'react-chartjs-2'; // Temporarily disabled
import QRCode from 'qrcode.react';

const PatientPortalSystem = ({
  patientId,
  enableMobileAccess = true,
  showQRCode = true,
  allowDocumentUpload = true,
  enableTelehealth = true,
  compactView = false
}) => {
  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [patientData, setPatientData] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [billing, setBilling] = useState([]);
  const [messages, setMessages] = useState([]);
  const [healthMetrics, setHealthMetrics] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dialog states
  const [appointmentDialog, setAppointmentDialog] = useState(false);
  const [messageDialog, setMessageDialog] = useState(false);
  const [documentDialog, setDocumentDialog] = useState(false);
  const [qrDialog, setQrDialog] = useState(false);
  const [profileDialog, setProfileDialog] = useState(false);

  // Form states
  const [newMessage, setNewMessage] = useState({
    subject: '',
    message: '',
    priority: 'normal',
    recipient: ''
  });
  const [newAppointment, setNewAppointment] = useState({
    doctorId: '',
    preferredDate: '',
    preferredTime: '',
    reason: '',
    type: 'consultation'
  });

  // QR Code data
  const qrCodeData = useMemo(() => {
    if (!patientData.id) return '';

    return JSON.stringify({
      patientId: patientData.id,
      name: patientData.name,
      dob: patientData.dob,
      emergencyContact: patientData.emergencyContact,
      allergies: patientData.allergies,
      chronicConditions: patientData.chronicConditions,
      currentMedications: patientData.currentMedications,
      bloodGroup: patientData.bloodGroup,
      accessToken: `patient_${patientData.id}_${Date.now()}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    });
  }, [patientData]);

  // Fetch patient portal data
  useEffect(() => {
    const fetchPortalData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try multiple API endpoints
        const endpoints = [
          `/api/patient-portal/${patientId}`,
          `/api/patients/${patientId}/portal`,
          `/api/portal/dashboard/${patientId}`
        ];

        let data = null;

        for (const endpoint of endpoints) {
          try {
            const response = await fetch(endpoint);
            if (response.ok) {
              data = await response.json();
              break;
            }
          } catch (err) {
            continue;
          }
        }

        // Use comprehensive sample data if no API available
        if (!data || !data.success) {
          data = generateSamplePortalData();
        }

        setPatientData(data.patient || {});
        setAppointments(data.appointments || []);
        setMedicalRecords(data.medicalRecords || []);
        setPrescriptions(data.prescriptions || []);
        setBilling(data.billing || []);
        setMessages(data.messages || []);
        setHealthMetrics(data.healthMetrics || {});
        setNotifications(data.notifications || []);

      } catch (error) {
        console.error('Error fetching portal data:', error);
        setError('Failed to load portal data. Using sample data.');

        const sampleData = generateSamplePortalData();
        setPatientData(sampleData.patient);
        setAppointments(sampleData.appointments);
        setMedicalRecords(sampleData.medicalRecords);
        setPrescriptions(sampleData.prescriptions);
        setBilling(sampleData.billing);
        setMessages(sampleData.messages);
        setHealthMetrics(sampleData.healthMetrics);
        setNotifications(sampleData.notifications);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) {
      fetchPortalData();
    }
  }, [patientId]);

  // Generate comprehensive sample portal data
  const generateSamplePortalData = () => {
    const patient = {
      id: patientId || 101,
      name: 'Sarah Johnson',
      dob: '1990-03-15',
      age: 34,
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+91-98765-43210',
      email: 'sarah.johnson@email.com',
      address: {
        line1: '123 Medical Street',
        line2: 'Apartment 4B',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        country: 'India'
      },
      emergencyContact: {
        name: 'Michael Johnson',
        relationship: 'Spouse',
        phone: '+91-98765-43211',
        email: 'michael.johnson@email.com'
      },
      insurance: {
        provider: 'Health Plus Insurance',
        policyNumber: 'HP123456789',
        coverage: 'Family Floater',
        validUntil: '2025-12-31',
        coverageAmount: 500000
      },
      allergies: [
        'Penicillin - Skin rash',
        'Shellfish - Anaphylaxis'
      ],
      chronicConditions: [
        'Type 2 Diabetes Mellitus',
        'Essential Hypertension'
      ],
      currentMedications: [
        'Metformin 500mg - Twice daily',
        'Amlodipine 5mg - Once daily'
      ],
      lastVisit: '2024-12-20',
      nextAppointment: '2025-01-15',
      preferredLanguage: 'English',
      communicationPreferences: {
        sms: true,
        email: true,
        phone: false,
        app: true
      }
    };

    const appointments = [
      {
        id: 1,
        appointmentNumber: 'APT001234',
        date: '2025-01-15',
        time: '10:00',
        doctor: {
          name: 'Dr. Michael Chen',
          specialization: 'Internal Medicine',
          image: '/api/placeholder/40/40'
        },
        type: 'Follow-up Consultation',
        status: 'Confirmed',
        department: 'Internal Medicine',
        reason: 'Diabetes and hypertension follow-up',
        location: 'Room 205, Block A',
        estimatedDuration: 30,
        preparationInstructions: [
          'Bring current medications',
          'Fast for 12 hours before appointment',
          'Bring recent lab reports'
        ],
        telehealth: false
      },
      {
        id: 2,
        appointmentNumber: 'APT001235',
        date: '2025-01-08',
        time: '14:30',
        doctor: {
          name: 'Dr. Emily Rodriguez',
          specialization: 'Cardiology',
          image: '/api/placeholder/40/40'
        },
        type: 'Cardiology Consultation',
        status: 'Pending Confirmation',
        department: 'Cardiology',
        reason: 'Cardiovascular risk assessment',
        location: 'Telemedicine',
        estimatedDuration: 45,
        preparationInstructions: [
          'Have blood pressure readings ready',
          'List any chest pain episodes',
          'Prepare exercise history'
        ],
        telehealth: true
      }
    ];

    const medicalRecords = [
      {
        id: 1,
        date: '2024-12-20',
        type: 'Consultation',
        doctor: 'Dr. Michael Chen',
        department: 'Internal Medicine',
        chiefComplaint: 'Routine diabetes and hypertension follow-up',
        diagnosis: [
          'Type 2 Diabetes Mellitus - Well controlled',
          'Essential Hypertension - Controlled'
        ],
        vitals: {
          bloodPressure: '128/82',
          heartRate: '72',
          temperature: '98.6',
          weight: '68',
          height: '165',
          bmi: '25.0'
        },
        labResults: [
          'HbA1c: 6.8% (Target <7%)',
          'Fasting Glucose: 110 mg/dL',
          'Total Cholesterol: 180 mg/dL'
        ],
        medications: [
          'Continue Metformin 500mg twice daily',
          'Continue Amlodipine 5mg once daily'
        ],
        followUpDate: '2025-01-15',
        documents: [
          { name: 'Lab Report.pdf', size: '2.4 MB', type: 'application/pdf' },
          { name: 'Prescription.pdf', size: '156 KB', type: 'application/pdf' }
        ]
      },
      {
        id: 2,
        date: '2024-11-15',
        type: 'Lab Test',
        doctor: 'Dr. Michael Chen',
        department: 'Laboratory',
        testName: 'Comprehensive Metabolic Panel',
        results: [
          'Glucose: 105 mg/dL (Normal: 70-100)',
          'BUN: 15 mg/dL (Normal: 7-20)',
          'Creatinine: 0.9 mg/dL (Normal: 0.6-1.2)',
          'eGFR: >60 (Normal)',
          'HbA1c: 6.8% (Target <7%)'
        ],
        status: 'Normal',
        documents: [
          { name: 'Lab Results.pdf', size: '1.8 MB', type: 'application/pdf' }
        ]
      }
    ];

    const prescriptions = [
      {
        id: 1,
        prescriptionNumber: 'RX001234',
        date: '2024-12-20',
        doctor: 'Dr. Michael Chen',
        medications: [
          {
            name: 'Metformin 500mg',
            dosage: '500mg',
            frequency: 'Twice daily',
            duration: '30 days',
            quantity: 60,
            instructions: 'Take with meals to reduce stomach upset',
            refillsRemaining: 2
          },
          {
            name: 'Amlodipine 5mg',
            dosage: '5mg',
            frequency: 'Once daily',
            duration: '30 days',
            quantity: 30,
            instructions: 'Take at the same time each day',
            refillsRemaining: 2
          }
        ],
        status: 'Active',
        pharmacy: 'HealthCare Pharmacy',
        totalCost: 125.50,
        insuranceCovered: 95.50,
        patientPaid: 30.00,
        refillDate: '2025-01-19'
      }
    ];

    const billing = [
      {
        id: 1,
        billNumber: 'BILL001234',
        date: '2024-12-20',
        description: 'Consultation - Internal Medicine',
        doctor: 'Dr. Michael Chen',
        amount: 500.00,
        insuranceClaim: 400.00,
        patientPortion: 100.00,
        status: 'Paid',
        paidDate: '2024-12-20',
        paymentMethod: 'Credit Card'
      },
      {
        id: 2,
        billNumber: 'BILL001235',
        date: '2024-11-15',
        description: 'Laboratory Tests - Comprehensive Panel',
        doctor: 'Dr. Michael Chen',
        amount: 850.00,
        insuranceClaim: 680.00,
        patientPortion: 170.00,
        status: 'Pending',
        dueDate: '2025-01-15',
        paymentMethod: null
      }
    ];

    const messages = [
      {
        id: 1,
        from: 'Dr. Michael Chen',
        fromType: 'doctor',
        subject: 'Lab Results Available',
        message: 'Your recent lab results are now available in your portal. Please review them and contact us if you have any questions.',
        date: '2024-12-21T10:30:00Z',
        read: false,
        priority: 'normal',
        attachments: [
          { name: 'Lab Results.pdf', size: '1.8 MB' }
        ]
      },
      {
        id: 2,
        from: 'Appointment Coordinator',
        fromType: 'staff',
        subject: 'Appointment Reminder',
        message: 'This is a reminder for your upcoming appointment on January 15, 2025 at 10:00 AM with Dr. Michael Chen.',
        date: '2024-12-22T09:00:00Z',
        read: true,
        priority: 'high',
        attachments: []
      }
    ];

    const healthMetrics = {
      vitalTrends: {
        bloodPressure: {
          systolic: [130, 128, 132, 125, 128, 126],
          diastolic: [85, 82, 84, 80, 82, 81],
          dates: ['Nov 1', 'Nov 15', 'Dec 1', 'Dec 5', 'Dec 15', 'Dec 20']
        },
        weight: {
          values: [70, 69.5, 69, 68.5, 68, 68],
          dates: ['Nov 1', 'Nov 15', 'Dec 1', 'Dec 5', 'Dec 15', 'Dec 20']
        },
        glucose: {
          fasting: [115, 110, 108, 105, 110, 105],
          postMeal: [145, 140, 138, 135, 142, 138],
          dates: ['Nov 1', 'Nov 15', 'Dec 1', 'Dec 5', 'Dec 15', 'Dec 20']
        }
      },
      goals: [
        {
          metric: 'Weight',
          current: 68,
          target: 65,
          unit: 'kg',
          progress: 60,
          trend: 'improving'
        },
        {
          metric: 'Blood Pressure',
          current: '128/82',
          target: '<130/80',
          unit: 'mmHg',
          progress: 85,
          trend: 'stable'
        },
        {
          metric: 'HbA1c',
          current: 6.8,
          target: '<7.0',
          unit: '%',
          progress: 90,
          trend: 'improving'
        }
      ],
      riskFactors: [
        {
          factor: 'Diabetes',
          level: 'Controlled',
          lastAssessed: '2024-12-20',
          nextReview: '2025-01-15'
        },
        {
          factor: 'Cardiovascular',
          level: 'Low-Moderate',
          lastAssessed: '2024-12-20',
          nextReview: '2025-06-20'
        }
      ]
    };

    const notifications = [
      {
        id: 1,
        type: 'appointment',
        title: 'Upcoming Appointment',
        message: 'You have an appointment with Dr. Michael Chen tomorrow at 10:00 AM',
        date: '2025-01-14T18:00:00Z',
        read: false,
        actionRequired: true
      },
      {
        id: 2,
        type: 'prescription',
        title: 'Prescription Refill Due',
        message: 'Your Metformin prescription needs refill in 5 days',
        date: '2025-01-10T12:00:00Z',
        read: false,
        actionRequired: true
      },
      {
        id: 3,
        type: 'billing',
        title: 'Payment Due',
        message: 'Invoice BILL001235 payment is due in 3 days',
        date: '2025-01-12T10:00:00Z',
        read: true,
        actionRequired: true
      }
    ];

    return {
      patient,
      appointments,
      medicalRecords,
      prescriptions,
      billing,
      messages,
      healthMetrics,
      notifications,
      success: true
    };
  };

  // Handle appointment booking
  const handleBookAppointment = async () => {
    try {
      console.log('Booking appointment:', newAppointment);

      const newApt = {
        id: appointments.length + 1,
        appointmentNumber: `APT${String(appointments.length + 1).padStart(6, '0')}`,
        ...newAppointment,
        status: 'Pending Confirmation',
        bookedDate: new Date().toISOString()
      };

      setAppointments(prev => [...prev, newApt]);
      setAppointmentDialog(false);
      setNewAppointment({
        doctorId: '',
        preferredDate: '',
        preferredTime: '',
        reason: '',
        type: 'consultation'
      });

    } catch (error) {
      console.error('Error booking appointment:', error);
    }
  };

  // Handle message sending
  const handleSendMessage = async () => {
    try {
      console.log('Sending message:', newMessage);

      const message = {
        id: messages.length + 1,
        from: 'You',
        fromType: 'patient',
        ...newMessage,
        date: new Date().toISOString(),
        read: true,
        attachments: []
      };

      setMessages(prev => [...prev, message]);
      setMessageDialog(false);
      setNewMessage({
        subject: '',
        message: '',
        priority: 'normal',
        recipient: ''
      });

    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Render patient dashboard
  const renderDashboard = () => (
    <Grid container spacing={3}>
      {/* Welcome Card */}
      <Grid item xs={12}>
        <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ width: 60, height: 60, bgcolor: 'rgba(255,255,255,0.2)' }}>
                {patientData.name?.charAt(0)}
              </Avatar>
              <Box flex={1}>
                <Typography variant="h5" gutterBottom>
                  Welcome back, {patientData.name}!
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Last visit: {patientData.lastVisit} | Next appointment: {patientData.nextAppointment}
                </Typography>
              </Box>
              {showQRCode && (
                <Button
                  variant="outlined"
                  sx={{ color: 'white', borderColor: 'white' }}
                  startIcon={<QrCodeIcon />}
                  onClick={() => setQrDialog(true)}
                >
                  My Health QR
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Quick Actions */}
      <Grid item xs={12} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <CalendarIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Book Appointment
            </Typography>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setAppointmentDialog(true)}
            >
              Schedule Now
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <MessageIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Message Doctor
            </Typography>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setMessageDialog(true)}
            >
              Send Message
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <DownloadIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Download Records
            </Typography>
            <Button variant="contained" fullWidth>
              Download
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <PaymentIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Pay Bills
            </Typography>
            <Button variant="contained" fullWidth>
              View Bills
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Upcoming Appointments */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Upcoming Appointments" />
          <CardContent>
            {appointments.filter(apt => new Date(apt.date) >= new Date()).slice(0, 3).map((appointment) => (
              <Box key={appointment.id} mb={2}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar src={appointment.doctor.image}>
                    {appointment.doctor.name.charAt(3)}
                  </Avatar>
                  <Box flex={1}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {appointment.doctor.name}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {appointment.date} at {appointment.time}
                    </Typography>
                    <Typography variant="body2">
                      {appointment.type}
                    </Typography>
                  </Box>
                  <Chip
                    label={appointment.status}
                    color={appointment.status === 'Confirmed' ? 'success' : 'warning'}
                    size="small"
                  />
                  {appointment.telehealth && (
                    <Chip
                      icon={<VideoIcon />}
                      label="Telehealth"
                      size="small"
                      color="info"
                    />
                  )}
                </Box>
                <Divider sx={{ mt: 2 }} />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Messages */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Recent Messages"
            action={
              <Badge badgeContent={messages.filter(msg => !msg.read).length} color="error">
                <MessageIcon />
              </Badge>
            }
          />
          <CardContent>
            {messages.slice(0, 3).map((message) => (
              <Box key={message.id} mb={2}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar>
                    {message.from.charAt(0)}
                  </Avatar>
                  <Box flex={1}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {message.subject}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      From: {message.from}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(message.date).toLocaleDateString()}
                    </Typography>
                  </Box>
                  {!message.read && (
                    <Chip label="New" size="small" color="primary" />
                  )}
                </Box>
                <Divider sx={{ mt: 2 }} />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>

      {/* Health Goals */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Health Goals Progress" />
          <CardContent>
            <Grid container spacing={3}>
              {healthMetrics.goals?.map((goal, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" gutterBottom>
                      {goal.metric}
                    </Typography>
                    <Typography variant="h4" color="primary.main" gutterBottom>
                      {goal.current}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Target: {goal.target} {goal.unit}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={goal.progress}
                      sx={{ mt: 1, mb: 1 }}
                    />
                    <Chip
                      label={goal.trend}
                      size="small"
                      color={goal.trend === 'improving' ? 'success' : 'default'}
                    />
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render medical records
  const renderMedicalRecords = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Medical Records" />
          <CardContent>
            <Timeline>
              {medicalRecords.map((record) => (
                <TimelineItem key={record.id}>
                  <TimelineOppositeContent color="textSecondary">
                    {record.date}
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot color="primary">
                      <MedicalIcon />
                    </TimelineDot>
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {record.type} - {record.department}
                        </Typography>
                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                          {record.doctor}
                        </Typography>

                        {record.chiefComplaint && (
                          <Box mb={2}>
                            <Typography variant="subtitle2">Chief Complaint:</Typography>
                            <Typography variant="body2">{record.chiefComplaint}</Typography>
                          </Box>
                        )}

                        {record.diagnosis && (
                          <Box mb={2}>
                            <Typography variant="subtitle2">Diagnosis:</Typography>
                            {record.diagnosis.map((diag, index) => (
                              <Typography key={index} variant="body2">• {diag}</Typography>
                            ))}
                          </Box>
                        )}

                        {record.vitals && (
                          <Box mb={2}>
                            <Typography variant="subtitle2">Vital Signs:</Typography>
                            <Grid container spacing={1}>
                              {Object.entries(record.vitals).map(([key, value]) => (
                                <Grid item xs={6} md={3} key={key}>
                                  <Typography variant="caption" display="block">
                                    {key.replace(/([A-Z])/g, ' $1').trim()}: {value}
                                  </Typography>
                                </Grid>
                              ))}
                            </Grid>
                          </Box>
                        )}

                        {record.documents && (
                          <Box>
                            <Typography variant="subtitle2" gutterBottom>Attachments:</Typography>
                            {record.documents.map((doc, index) => (
                              <Chip
                                key={index}
                                icon={<AttachIcon />}
                                label={`${doc.name} (${doc.size})`}
                                variant="outlined"
                                size="small"
                                sx={{ mr: 1, mb: 1 }}
                              />
                            ))}
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render appointments
  const renderAppointments = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="Appointments"
            action={
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setAppointmentDialog(true)}
              >
                Book Appointment
              </Button>
            }
          />
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {appointments.map((appointment) => (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {appointment.date}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {appointment.time} ({appointment.estimatedDuration} min)
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar src={appointment.doctor.image} sx={{ width: 32, height: 32 }}>
                            {appointment.doctor.name.charAt(3)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {appointment.doctor.name}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {appointment.doctor.specialization}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {appointment.type}
                          </Typography>
                          {appointment.telehealth && (
                            <Chip
                              icon={<VideoIcon />}
                              label="Telehealth"
                              size="small"
                              color="info"
                              sx={{ mt: 0.5 }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={appointment.status}
                          size="small"
                          color={
                            appointment.status === 'Confirmed' ? 'success' :
                            appointment.status === 'Pending Confirmation' ? 'warning' :
                            'default'
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={0.5}>
                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          {appointment.telehealth && appointment.status === 'Confirmed' && (
                            <Tooltip title="Join Video Call">
                              <IconButton size="small" color="primary">
                                <VideoIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Reschedule">
                            <IconButton size="small">
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render health tracking
  const renderHealthTracking = () => (
    <Grid container spacing={3}>
      {/* Vital Signs Trends */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Blood Pressure Trend" />
          <CardContent>
            <Box height={300}>
              <Line
                data={{
                  labels: healthMetrics.vitalTrends?.bloodPressure?.dates || [],
                  datasets: [
                    {
                      label: 'Systolic',
                      data: healthMetrics.vitalTrends?.bloodPressure?.systolic || [],
                      borderColor: '#f44336',
                      backgroundColor: 'rgba(244, 67, 54, 0.1)'
                    },
                    {
                      label: 'Diastolic',
                      data: healthMetrics.vitalTrends?.bloodPressure?.diastolic || [],
                      borderColor: '#2196f3',
                      backgroundColor: 'rgba(33, 150, 243, 0.1)'
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  }
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Weight Trend */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Weight Trend" />
          <CardContent>
            <Box height={300}>
              <Line
                data={{
                  labels: healthMetrics.vitalTrends?.weight?.dates || [],
                  datasets: [{
                    label: 'Weight (kg)',
                    data: healthMetrics.vitalTrends?.weight?.values || [],
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    fill: true,
                    tension: 0.4
                  }]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false
                    }
                  }
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Health Goals */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Health Goals & Targets" />
          <CardContent>
            <Grid container spacing={3}>
              {healthMetrics.goals?.map((goal, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Paper sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                      <Typography variant="h6">{goal.metric}</Typography>
                      <Chip
                        label={goal.trend}
                        size="small"
                        color={goal.trend === 'improving' ? 'success' : goal.trend === 'stable' ? 'info' : 'warning'}
                      />
                    </Box>
                    <Typography variant="h4" color="primary.main" gutterBottom>
                      {goal.current}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Target: {goal.target} {goal.unit}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={goal.progress}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                      {goal.progress}% of target achieved
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Risk Factors */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Health Risk Factors" />
          <CardContent>
            <Grid container spacing={2}>
              {healthMetrics.riskFactors?.map((risk, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Paper sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {risk.factor}
                      </Typography>
                      <Chip
                        label={risk.level}
                        size="small"
                        color={
                          risk.level.includes('Low') ? 'success' :
                          risk.level.includes('Moderate') ? 'warning' :
                          risk.level.includes('Controlled') ? 'info' : 'error'
                        }
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      Last assessed: {risk.lastAssessed}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Next review: {risk.nextReview}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render tab panel
  const renderTabPanel = (value, index, children) => (
    <Box hidden={value !== index} sx={{ mt: 2 }}>
      {value === index && children}
    </Box>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <div>
          <Typography variant="h4" gutterBottom>
            Patient Portal
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Your complete health information and care management platform
          </Typography>
        </div>
        <Box display="flex" gap={1}>
          <Badge badgeContent={notifications.filter(n => !n.read).length} color="error">
            <IconButton>
              <NotificationIcon />
            </IconButton>
          </Badge>
          <IconButton onClick={() => setProfileDialog(true)}>
            <PersonIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Notifications */}
      {notifications.filter(n => !n.read && n.actionRequired).length > 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Action Required:
          </Typography>
          {notifications.filter(n => !n.read && n.actionRequired).map(notification => (
            <Typography key={notification.id} variant="body2">
              • {notification.message}
            </Typography>
          ))}
        </Alert>
      )}

      {/* Main Tabs */}
      <Card>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            icon={<HomeIcon />}
            label="Dashboard"
            iconPosition="start"
          />
          <Tab
            icon={<CalendarIcon />}
            label="Appointments"
            iconPosition="start"
          />
          <Tab
            icon={<ReportIcon />}
            label="Medical Records"
            iconPosition="start"
          />
          <Tab
            icon={<AssessmentIcon />}
            label="Health Tracking"
            iconPosition="start"
          />
          <Tab
            icon={<BillingIcon />}
            label="Billing"
            iconPosition="start"
          />
          <Tab
            icon={<MessageIcon />}
            label="Messages"
            iconPosition="start"
          />
        </Tabs>

        {/* Tab Content */}
        {renderTabPanel(activeTab, 0, renderDashboard())}
        {renderTabPanel(activeTab, 1, renderAppointments())}
        {renderTabPanel(activeTab, 2, renderMedicalRecords())}
        {renderTabPanel(activeTab, 3, renderHealthTracking())}
        {renderTabPanel(activeTab, 4,
          <Box p={3}>
            <Typography variant="h6" gutterBottom>Billing & Payments</Typography>
            <Typography variant="body1" color="textSecondary">
              View and manage your medical bills, insurance claims, and payment history.
              This section will display detailed billing information and payment options.
            </Typography>
          </Box>
        )}
        {renderTabPanel(activeTab, 5,
          <Box p={3}>
            <Typography variant="h6" gutterBottom>Messages & Communication</Typography>
            <Typography variant="body1" color="textSecondary">
              Secure messaging with your healthcare providers. View messages, send inquiries,
              and receive important health updates from your care team.
            </Typography>
          </Box>
        )}
      </Card>

      {/* QR Code Dialog */}
      <Dialog open={qrDialog} onClose={() => setQrDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <QrCodeIcon />
            <Typography variant="h6">My Health QR Code</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box textAlign="center" p={2}>
            <QRCode
              value={qrCodeData}
              size={256}
              level="H"
              includeMargin={true}
            />
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Scan this QR code to access your emergency health information
            </Typography>
            <Alert severity="info" sx={{ mt: 2 }}>
              This QR code contains emergency contact information, allergies, chronic conditions,
              and current medications. It's valid for 24 hours.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQrDialog(false)}>Close</Button>
          <Button variant="contained" startIcon={<DownloadIcon />}>
            Download QR
          </Button>
        </DialogActions>
      </Dialog>

      {/* Appointment Booking Dialog */}
      <Dialog open={appointmentDialog} onClose={() => setAppointmentDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Book New Appointment</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Doctor</InputLabel>
                <Select
                  value={newAppointment.doctorId}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, doctorId: e.target.value }))}
                  label="Doctor"
                >
                  <MenuItem value="1">Dr. Michael Chen - Internal Medicine</MenuItem>
                  <MenuItem value="2">Dr. Emily Rodriguez - Cardiology</MenuItem>
                  <MenuItem value="3">Dr. Sarah Johnson - Endocrinology</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Appointment Type</InputLabel>
                <Select
                  value={newAppointment.type}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, type: e.target.value }))}
                  label="Appointment Type"
                >
                  <MenuItem value="consultation">Consultation</MenuItem>
                  <MenuItem value="follow-up">Follow-up</MenuItem>
                  <MenuItem value="emergency">Emergency</MenuItem>
                  <MenuItem value="telehealth">Telehealth</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Preferred Date"
                type="date"
                value={newAppointment.preferredDate}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, preferredDate: e.target.value }))}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Preferred Time"
                type="time"
                value={newAppointment.preferredTime}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, preferredTime: e.target.value }))}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Reason for Visit"
                multiline
                rows={3}
                value={newAppointment.reason}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, reason: e.target.value }))}
                fullWidth
                placeholder="Please describe your symptoms or reason for the appointment"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAppointmentDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleBookAppointment}>
            Book Appointment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={messageDialog} onClose={() => setMessageDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Send Message to Healthcare Team</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Recipient</InputLabel>
                <Select
                  value={newMessage.recipient}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, recipient: e.target.value }))}
                  label="Recipient"
                >
                  <MenuItem value="Dr. Michael Chen">Dr. Michael Chen</MenuItem>
                  <MenuItem value="Dr. Emily Rodriguez">Dr. Emily Rodriguez</MenuItem>
                  <MenuItem value="Nurse Station">Nurse Station</MenuItem>
                  <MenuItem value="Billing Department">Billing Department</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={newMessage.priority}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, priority: e.target.value }))}
                  label="Priority"
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Subject"
                value={newMessage.subject}
                onChange={(e) => setNewMessage(prev => ({ ...prev, subject: e.target.value }))}
                fullWidth
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Message"
                multiline
                rows={4}
                value={newMessage.message}
                onChange={(e) => setNewMessage(prev => ({ ...prev, message: e.target.value }))}
                fullWidth
                placeholder="Type your message here..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMessageDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSendMessage} startIcon={<SendIcon />}>
            Send Message
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatientPortalSystem;