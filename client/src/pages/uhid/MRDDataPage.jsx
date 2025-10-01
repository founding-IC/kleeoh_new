/**
 * MRD Data Page for Kleeoh Enterprise Medical Platform
 * Medical Record Department data management and analytics
 */

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { usePatientNavigation } from '../../hooks/usePatientNavigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  IconButton,
  Tooltip,
  Alert,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Search as SearchIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Assessment as AssessmentIcon,
  Folder as FolderIcon,
  Description as DescriptionIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Print as PrintIcon,
  Archive as ArchiveIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const MRDDataPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const { getClickableRowProps } = usePatientNavigation();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  // Mock MRD data
  const mrdData = [
    {
      id: 1,
      uhid: 'KLE18556',
      patientName: 'Amit Rao',
      recordType: 'IPD Discharge Summary',
      department: 'Cardiology',
      doctor: 'Dr. Arun Kumar',
      admissionDate: '2025-09-20',
      dischargeDate: '2025-09-25',
      status: 'Completed',
      completedBy: 'Dr. Priya Patel',
      completedDate: '2025-09-25',
      priority: 'High',
      documents: ['Discharge Summary', 'Lab Reports', 'X-Ray'],
      coding: {
        icd10: 'I25.9',
        drg: 'DRG-247',
        status: 'Completed'
      }
    },
    {
      id: 2,
      uhid: 'KLE18547',
      patientName: 'Sachinkumar Godha',
      recordType: 'OPD Consultation',
      department: 'Internal Medicine',
      doctor: 'Dr. Meera Singh',
      visitDate: '2025-09-22',
      status: 'Pending Review',
      priority: 'Medium',
      documents: ['Consultation Notes', 'Prescription'],
      coding: {
        icd10: 'Pending',
        drg: 'N/A',
        status: 'Pending'
      }
    },
    {
      id: 3,
      uhid: 'KLE18550',
      patientName: 'Rashmiben Patel',
      recordType: 'Surgery Report',
      department: 'General Surgery',
      doctor: 'Dr. Rajesh Patel',
      surgeryDate: '2025-09-18',
      status: 'Under Review',
      priority: 'High',
      documents: ['Surgery Notes', 'Anesthesia Record', 'Post-op Notes'],
      coding: {
        icd10: 'K80.2',
        drg: 'DRG-418',
        status: 'In Progress'
      }
    }
  ];

  const mrdStats = {
    totalRecords: 1247,
    pendingReview: 45,
    completedToday: 23,
    codingBacklog: 12,
    averageProcessingTime: '2.5 days',
    qualityScore: 94.5
  };

  const recentActivities = [
    {
      type: 'completion',
      message: 'Discharge summary completed for UHID KLE18556',
      time: '10 minutes ago',
      user: 'Dr. Priya Patel'
    },
    {
      type: 'review',
      message: 'Surgery report under review for UHID KLE18550',
      time: '25 minutes ago',
      user: 'MRD Team'
    },
    {
      type: 'coding',
      message: 'ICD-10 coding completed for 5 records',
      time: '1 hour ago',
      user: 'Coding Team'
    },
    {
      type: 'quality',
      message: 'Quality audit completed - 98% accuracy',
      time: '2 hours ago',
      user: 'Quality Team'
    }
  ];

  const filteredData = mrdData.filter(record => {
    const matchesSearch =
      record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.recordType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || record.status === statusFilter;
    const matchesType = typeFilter === 'All' || record.recordType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'Pending Review': return 'warning';
      case 'Under Review': return 'info';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'info';
      default: return 'default';
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'completion': return <CheckCircleIcon color="success" />;
      case 'review': return <AssessmentIcon color="info" />;
      case 'coding': return <DescriptionIcon color="primary" />;
      case 'quality': return <CheckCircleIcon color="success" />;
      default: return <InfoIcon />;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FolderIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              MRD DATA MANAGEMENT
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FeatureFlag flag="ADVANCED_REPORTING">
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => console.log('Export MRD data')}
              >
                EXPORT
              </Button>
            </FeatureFlag>
            <Button
              variant="contained"
              startIcon={<UploadIcon />}
              onClick={() => console.log('Upload documents')}
            >
              UPLOAD
            </Button>
          </Box>
        </Box>

        {/* MRD Statistics */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Records
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {mrdStats.totalRecords.toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Pending Review
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                  {mrdStats.pendingReview}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Completed Today
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  {mrdStats.completedToday}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Coding Backlog
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                  {mrdStats.codingBacklog}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Avg Processing
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                  {mrdStats.averageProcessingTime}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Quality Score
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  {mrdStats.qualityScore}%
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={mrdStats.qualityScore}
                  color="success"
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Main MRD Data Table */}
          <Grid item xs={12} md={8}>
            {/* Search and Filters */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Search Records"
                      placeholder="Search by patient, UHID, or record type"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={statusFilter}
                        label="Status"
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="Completed">Completed</MenuItem>
                        <MenuItem value="Pending Review">Pending Review</MenuItem>
                        <MenuItem value="Under Review">Under Review</MenuItem>
                        <MenuItem value="Rejected">Rejected</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Record Type</InputLabel>
                      <Select
                        value={typeFilter}
                        label="Record Type"
                        onChange={(e) => setTypeFilter(e.target.value)}
                      >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="IPD Discharge Summary">IPD Discharge</MenuItem>
                        <MenuItem value="OPD Consultation">OPD Consultation</MenuItem>
                        <MenuItem value="Surgery Report">Surgery Report</MenuItem>
                        <MenuItem value="Lab Report">Lab Report</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<AssessmentIcon />}
                      onClick={() => console.log('Generate report')}
                    >
                      REPORT
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* MRD Records Table */}
            <Card>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6">
                    Medical Records ({filteredData.length} records)
                  </Typography>
                </Box>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 'bold' }}>PATIENT</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>RECORD TYPE</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>DEPARTMENT</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>PRIORITY</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>CODING</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>ACTIONS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredData.map((record) => (
                        <Tooltip key={record.id} title={`Click to view ${record.patientName}'s profile`} arrow>
                          <TableRow
                            hover
                            {...getClickableRowProps(record)}
                          >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                                {record.patientName.charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                                  {record.patientName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {record.uhid}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {record.recordType}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {record.department}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {record.doctor}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {record.admissionDate || record.visitDate || record.surgeryDate}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={record.status}
                              color={getStatusColor(record.status)}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={record.priority}
                              color={getPriorityColor(record.priority)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {record.coding.icd10}
                            </Typography>
                            <Chip
                              label={record.coding.status}
                              color={record.coding.status === 'Completed' ? 'success' : 'warning'}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <Tooltip title="View Details">
                                <IconButton size="small">
                                  <DescriptionIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Print">
                                <IconButton size="small">
                                  <PrintIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <FeatureFlag flag="ADVANCED_MRD_FEATURES">
                                <Tooltip title="Archive">
                                  <IconButton size="small">
                                    <ArchiveIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </FeatureFlag>
                            </Box>
                          </TableCell>
                          </TableRow>
                        </Tooltip>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activities Sidebar */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activities
                </Typography>
                <List dense>
                  {recentActivities.map((activity, index) => (
                    <React.Fragment key={index}>
                      <ListItem>
                        <ListItemIcon>
                          {getActivityIcon(activity.type)}
                        </ListItemIcon>
                        <ListItemText
                          primary={activity.message}
                          secondary={`${activity.time} • ${activity.user}`}
                          primaryTypographyProps={{ fontSize: '0.9rem' }}
                          secondaryTypographyProps={{ fontSize: '0.8rem' }}
                        />
                      </ListItem>
                      {index < recentActivities.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Quality Metrics */}
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quality Metrics
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Documentation Completeness
                  </Typography>
                  <LinearProgress variant="determinate" value={96} color="success" sx={{ mt: 1 }} />
                  <Typography variant="caption">96%</Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Coding Accuracy
                  </Typography>
                  <LinearProgress variant="determinate" value={94} color="success" sx={{ mt: 1 }} />
                  <Typography variant="caption">94%</Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Turnaround Time
                  </Typography>
                  <LinearProgress variant="determinate" value={88} color="info" sx={{ mt: 1 }} />
                  <Typography variant="caption">88%</Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Alerts */}
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Alerts
                </Typography>
                <Alert severity="warning" sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    12 records pending coding review
                  </Typography>
                </Alert>
                <Alert severity="info" sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    Quality audit scheduled for tomorrow
                  </Typography>
                </Alert>
                <Alert severity="success">
                  <Typography variant="body2">
                    Monthly target achieved (98%)
                  </Typography>
                </Alert>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default MRDDataPage;