import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Badge,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  LinearProgress,
  Tooltip,
  Fab
} from '@mui/material';
import {
  VideoCall,
  VoiceChat,
  Message,
  Assignment,
  MonitorHeart,
  Medication,
  AttachFile,
  ScreenShare,
  CallEnd,
  Mic,
  MicOff,
  Videocam,
  VideocamOff,
  Settings,
  Schedule,
  History,
  Emergency,
  Security,
  PersonAdd,
  Assessment,
  LocalPharmacy,
  Note,
  Download,
  Upload,
  Refresh,
  Notification,
  Chat,
  Phone,
  Computer,
  Tablet,
  Mobile,
  Wifi,
  SignalWifi4Bar,
  NetworkCheck
} from '@mui/icons-material';

const VirtualCareSystem = ({
  patientId = 'PAT001',
  doctorId = null,
  sessionType = 'consultation',
  enableRecording = true,
  enableScreenShare = true,
  enableRemoteMonitoring = true,
  compactView = false
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [currentSession, setCurrentSession] = useState(null);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [remoteVitals, setRemoteVitals] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [digitalPrescription, setDigitalPrescription] = useState({});
  const [deviceStatus, setDeviceStatus] = useState({});
  const [sessionNotes, setSessionNotes] = useState('');
  const [emergencyMode, setEmergencyMode] = useState(false);

  const videoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  useEffect(() => {
    fetchTelehealthData();
    initializeDeviceStatus();
    setupConnectionMonitoring();
  }, [patientId, doctorId]);

  const fetchTelehealthData = async () => {
    try {
      const endpoints = [
        `/api/telehealth/sessions/${patientId}`,
        `/api/patients/${patientId}/telehealth`,
        '/api/telehealth/sample-data'
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint);
          if (response.ok) {
            const data = await response.json();
            setUpcomingSessions(data.upcomingSessions || generateSampleSessions());
            setSessionHistory(data.sessionHistory || generateSampleHistory());
            setRemoteVitals(data.remoteVitals || generateSampleVitals());
            setDigitalPrescription(data.activePrescriptions || generateSamplePrescriptions());
            return;
          }
        } catch (error) {
          console.warn(`Endpoint ${endpoint} failed:`, error);
        }
      }

      setUpcomingSessions(generateSampleSessions());
      setSessionHistory(generateSampleHistory());
      setRemoteVitals(generateSampleVitals());
      setDigitalPrescription(generateSamplePrescriptions());
    } catch (error) {
      console.error('Error fetching telehealth data:', error);
    }
  };

  const generateSampleSessions = () => [
    {
      id: 'TEL001',
      type: 'consultation',
      doctor: 'Dr. Sarah Wilson',
      specialty: 'Family Medicine',
      scheduledTime: '2024-01-15T14:00:00Z',
      duration: 30,
      status: 'scheduled',
      meetingLink: 'https://meet.kleeoh.com/session/TEL001',
      notes: 'Follow-up consultation for hypertension management'
    },
    {
      id: 'TEL002',
      type: 'monitoring',
      doctor: 'Dr. Michael Chen',
      specialty: 'Cardiology',
      scheduledTime: '2024-01-18T10:30:00Z',
      duration: 15,
      status: 'confirmed',
      meetingLink: 'https://meet.kleeoh.com/session/TEL002',
      notes: 'Remote cardiac monitoring review'
    }
  ];

  const generateSampleHistory = () => [
    {
      id: 'TEL_HIST001',
      date: '2024-01-10T15:00:00Z',
      doctor: 'Dr. Sarah Wilson',
      type: 'consultation',
      duration: 25,
      diagnosis: 'Hypertension - Stage 1',
      prescription: 'Lisinopril 10mg daily',
      followUp: '2 weeks',
      recording: 'available',
      satisfaction: 5
    },
    {
      id: 'TEL_HIST002',
      date: '2024-01-05T11:00:00Z',
      doctor: 'Dr. Jennifer Adams',
      type: 'specialist',
      duration: 45,
      diagnosis: 'Diabetes Type 2 consultation',
      prescription: 'Metformin 500mg twice daily',
      followUp: '1 month',
      recording: 'available',
      satisfaction: 4
    }
  ];

  const generateSampleVitals = () => ({
    heartRate: { value: 72, timestamp: new Date(), status: 'normal', trend: 'stable' },
    bloodPressure: { systolic: 128, diastolic: 82, timestamp: new Date(), status: 'elevated', trend: 'improving' },
    oxygenSaturation: { value: 98, timestamp: new Date(), status: 'normal', trend: 'stable' },
    temperature: { value: 98.6, timestamp: new Date(), status: 'normal', trend: 'stable' },
    weight: { value: 165, timestamp: new Date(), status: 'normal', trend: 'decreasing' },
    bloodSugar: { value: 95, timestamp: new Date(), status: 'normal', trend: 'stable' }
  });

  const generateSamplePrescriptions = () => ({
    active: [
      {
        id: 'EPRES001',
        medication: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        duration: '30 days',
        prescribedBy: 'Dr. Sarah Wilson',
        prescribedDate: '2024-01-10',
        status: 'active',
        refillsRemaining: 2
      }
    ],
    pending: []
  });

  const initializeDeviceStatus = () => {
    setDeviceStatus({
      camera: { status: 'ready', quality: 'HD', fps: 30 },
      microphone: { status: 'ready', quality: 'good', noiseReduction: true },
      speaker: { status: 'ready', volume: 75 },
      network: { status: 'excellent', speed: '50 Mbps', latency: '20ms' },
      browser: { compatible: true, webRTC: true, version: 'Chrome 120' }
    });
  };

  const setupConnectionMonitoring = () => {
    setInterval(() => {
      const qualities = ['excellent', 'good', 'fair', 'poor'];
      const randomQuality = qualities[Math.floor(Math.random() * qualities.length)];
      setConnectionStatus(randomQuality);
    }, 10000);
  };

  const startVideoCall = (sessionId) => {
    setCurrentSession(sessionId);
    setConnectionStatus('connecting');

    setTimeout(() => {
      setConnectionStatus('connected');
      if (enableRecording) {
        setIsRecording(true);
      }
    }, 2000);
  };

  const endVideoCall = () => {
    setCurrentSession(null);
    setConnectionStatus('disconnected');
    setIsRecording(false);
    setScreenSharing(false);
  };

  const toggleScreenShare = () => {
    setScreenSharing(!screenSharing);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      setChatMessages([...chatMessages, {
        id: Date.now(),
        sender: 'patient',
        message: newMessage,
        timestamp: new Date()
      }]);
      setNewMessage('');
    }
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const renderActiveSession = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Paper sx={{ p: 2, height: 400, position: 'relative', bgcolor: '#000' }}>
          <Box sx={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
            <Chip
              label={`${connectionStatus.toUpperCase()} • ${isRecording ? 'RECORDING' : 'LIVE'}`}
              color={connectionStatus === 'connected' ? 'success' : 'warning'}
              size="small"
            />
          </Box>

          <Box sx={{ position: 'absolute', top: 10, right: 10, zIndex: 2 }}>
            <Typography variant="caption" sx={{ color: 'white', mr: 1 }}>
              00:15:30
            </Typography>
          </Box>

          <video
            ref={remoteVideoRef}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            autoPlay
            playsInline
          />

          <Box sx={{ position: 'absolute', bottom: 10, right: 10, width: 150, height: 100 }}>
            <video
              ref={videoRef}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
              autoPlay
              muted
              playsInline
            />
          </Box>

          <Box sx={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 1 }}>
            <IconButton
              onClick={() => setAudioEnabled(!audioEnabled)}
              sx={{ bgcolor: audioEnabled ? 'rgba(255,255,255,0.2)' : 'red', color: 'white' }}
            >
              {audioEnabled ? <Mic /> : <MicOff />}
            </IconButton>

            <IconButton
              onClick={() => setVideoEnabled(!videoEnabled)}
              sx={{ bgcolor: videoEnabled ? 'rgba(255,255,255,0.2)' : 'red', color: 'white' }}
            >
              {videoEnabled ? <Videocam /> : <VideocamOff />}
            </IconButton>

            {enableScreenShare && (
              <IconButton
                onClick={toggleScreenShare}
                sx={{ bgcolor: screenSharing ? 'primary.main' : 'rgba(255,255,255,0.2)', color: 'white' }}
              >
                <ScreenShare />
              </IconButton>
            )}

            <IconButton
              onClick={endVideoCall}
              sx={{ bgcolor: 'red', color: 'white' }}
            >
              <CallEnd />
            </IconButton>
          </Box>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2, height: 400 }}>
          <Typography variant="h6" gutterBottom>Session Chat</Typography>
          <Box sx={{ height: 250, overflowY: 'auto', mb: 2 }}>
            {chatMessages.map((msg) => (
              <Box key={msg.id} sx={{ mb: 1, textAlign: msg.sender === 'patient' ? 'right' : 'left' }}>
                <Paper sx={{ p: 1, display: 'inline-block', maxWidth: '80%', bgcolor: msg.sender === 'patient' ? 'primary.light' : 'grey.100' }}>
                  <Typography variant="body2">{msg.message}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    {msg.timestamp.toLocaleTimeString()}
                  </Typography>
                </Paper>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              size="small"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <IconButton onClick={sendMessage} color="primary">
              <Message />
            </IconButton>
          </Box>
        </Paper>
      </Grid>

      {enableRemoteMonitoring && (
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Real-time Vitals Monitoring</Typography>
            <Grid container spacing={2}>
              {Object.entries(remoteVitals).map(([vital, data]) => (
                <Grid item xs={6} md={2} key={vital}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', p: 1 }}>
                      <Typography variant="caption" color="textSecondary">
                        {vital.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Typography>
                      <Typography variant="h6">
                        {typeof data.value === 'object' ? `${data.systolic}/${data.diastolic}` : data.value}
                        {vital === 'temperature' && '°F'}
                        {vital === 'heartRate' && ' bpm'}
                        {vital === 'oxygenSaturation' && '%'}
                        {vital === 'weight' && ' lbs'}
                        {vital === 'bloodSugar' && ' mg/dL'}
                      </Typography>
                      <Chip
                        label={data.status}
                        size="small"
                        color={data.status === 'normal' ? 'success' : data.status === 'elevated' ? 'warning' : 'error'}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      )}
    </Grid>
  );

  const renderUpcomingSessions = () => (
    <Grid container spacing={2}>
      {upcomingSessions.map((session) => (
        <Grid item xs={12} md={6} key={session.id}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h6">{session.doctor}</Typography>
                  <Typography variant="body2" color="textSecondary">{session.specialty}</Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {new Date(session.scheduledTime).toLocaleString()}
                  </Typography>
                </Box>
                <Chip
                  label={session.status}
                  color={session.status === 'confirmed' ? 'success' : 'default'}
                  size="small"
                />
              </Box>

              <Typography variant="body2" sx={{ mb: 2, fontStyle: 'italic' }}>
                {session.notes}
              </Typography>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  startIcon={<VideoCall />}
                  onClick={() => startVideoCall(session.id)}
                  disabled={new Date(session.scheduledTime) > new Date()}
                >
                  Join Call
                </Button>
                <Button variant="outlined" startIcon={<Schedule />}>
                  Reschedule
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderSessionHistory = () => (
    <Grid container spacing={2}>
      {sessionHistory.map((session) => (
        <Grid item xs={12} key={session.id}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6">{session.doctor}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {new Date(session.date).toLocaleDateString()} • {session.duration} minutes
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1, fontWeight: 'medium' }}>
                    Diagnosis: {session.diagnosis}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Prescription: {session.prescription}
                  </Typography>
                  <Typography variant="body2">
                    Follow-up: {session.followUp}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {[...Array(5)].map((_, i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          bgcolor: i < session.satisfaction ? 'gold' : 'grey.300'
                        }}
                      />
                    ))}
                  </Box>

                  <Button variant="outlined" size="small" startIcon={<Download />}>
                    Download Recording
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderRemoteMonitoring = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Connected Devices</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <MonitorHeart sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6">Blood Pressure Monitor</Typography>
                  </Box>
                  <Typography variant="body2" color="textSecondary">
                    Last Reading: {new Date().toLocaleString()}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {remoteVitals.bloodPressure?.systolic}/{remoteVitals.bloodPressure?.diastolic}
                  </Typography>
                  <Typography variant="body2">mmHg</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Chip label="Connected" size="small" color="success" />
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      Battery: 85%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <MonitorHeart sx={{ mr: 1, color: 'secondary.main' }} />
                    <Typography variant="h6">Pulse Oximeter</Typography>
                  </Box>
                  <Typography variant="body2" color="textSecondary">
                    Last Reading: {new Date().toLocaleString()}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1 }}>
                    {remoteVitals.oxygenSaturation?.value}%
                  </Typography>
                  <Typography variant="body2">SpO2</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Chip label="Connected" size="small" color="success" />
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      Battery: 92%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Device Status</Typography>
          <List>
            {Object.entries(deviceStatus).map(([device, status]) => (
              <ListItem key={device}>
                <ListItemIcon>
                  {device === 'camera' && <Videocam />}
                  {device === 'microphone' && <Mic />}
                  {device === 'speaker' && <VoiceChat />}
                  {device === 'network' && <Wifi />}
                  {device === 'browser' && <Computer />}
                </ListItemIcon>
                <ListItemText
                  primary={device.charAt(0).toUpperCase() + device.slice(1)}
                  secondary={status.status || 'Ready'}
                />
                <Chip
                  label={status.status || 'Ready'}
                  size="small"
                  color={status.status === 'ready' || status.status === 'excellent' ? 'success' : 'warning'}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderDigitalPrescriptions = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Active E-Prescriptions</Typography>
          {digitalPrescription.active?.map((prescription) => (
            <Card key={prescription.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h6">{prescription.medication}</Typography>
                    <Typography variant="body1" sx={{ mt: 1 }}>
                      {prescription.dosage} - {prescription.frequency}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Prescribed by {prescription.prescribedBy} on {prescription.prescribedDate}
                    </Typography>
                    <Typography variant="body2">
                      Duration: {prescription.duration} • Refills: {prescription.refillsRemaining}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button variant="contained" size="small" startIcon={<LocalPharmacy />}>
                      Send to Pharmacy
                    </Button>
                    <Button variant="outlined" size="small" startIcon={<Download />}>
                      Download PDF
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Prescription History</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Digital prescriptions from telehealth sessions
          </Typography>

          <Button variant="outlined" fullWidth startIcon={<History />} sx={{ mb: 2 }}>
            View All Prescriptions
          </Button>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" gutterBottom>Quick Actions</Typography>
          <Button variant="text" fullWidth startIcon={<Refresh />} sx={{ mb: 1 }}>
            Request Refill
          </Button>
          <Button variant="text" fullWidth startIcon={<Phone />}>
            Contact Pharmacy
          </Button>
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ p: compactView ? 1 : 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Virtual Care & Telehealth</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Emergency Call">
            <Fab
              color="error"
              size="small"
              onClick={() => setEmergencyMode(true)}
            >
              <Emergency />
            </Fab>
          </Tooltip>
          <Tooltip title="Quick Settings">
            <IconButton>
              <Settings />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {currentSession ? (
        renderActiveSession()
      ) : (
        <>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="Upcoming Sessions" icon={<Schedule />} />
            <Tab label="Session History" icon={<History />} />
            <Tab label="Remote Monitoring" icon={<MonitorHeart />} />
            <Tab label="Digital Prescriptions" icon={<Medication />} />
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            {renderUpcomingSessions()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {renderSessionHistory()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {renderRemoteMonitoring()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            {renderDigitalPrescriptions()}
          </TabPanel>
        </>
      )}

      <Dialog open={emergencyMode} onClose={() => setEmergencyMode(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: 'error.main', color: 'white' }}>
          Emergency Telehealth Call
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            You are about to initiate an emergency telehealth call. This will connect you immediately with available emergency medical staff.
          </Alert>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
            <Button
              variant="contained"
              color="error"
              size="large"
              startIcon={<Emergency />}
              onClick={() => {
                setEmergencyMode(false);
                startVideoCall('EMERGENCY_001');
              }}
            >
              Start Emergency Call
            </Button>
            <Button variant="outlined" onClick={() => setEmergencyMode(false)}>
              Cancel
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default VirtualCareSystem;