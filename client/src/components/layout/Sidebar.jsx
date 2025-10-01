/**
 * Enhanced Sidebar Component for Kleeoh Enterprise Medical Platform
 * Feature flag-driven navigation with role-based access control
 * Optimized with React.memo and scroll persistence for enterprise performance
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Chip,
  Avatar,
  Paper,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandLess,
  ExpandMore,
  Dashboard as DashboardIcon,
  PersonAdd as PersonAddIcon,
  People as PeopleIcon,
  FolderOpen as FolderOpenIcon,
  LocalHospital as HospitalIcon,
  Hotel as BedIcon,
  Receipt as ReceiptIcon,
  Assignment as AssignmentIcon,
  Description as DescriptionIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon,
  LocalPharmacy as PharmacyIcon,
  AccountCircle as ProfileIcon,
  Logout as LogoutIcon,
  Security as SecurityIcon,
  QrCode2 as QrCodeIcon,
  Psychology as AIIcon,
  VideoCall as VideoIcon,
  PhotoCamera as PhotoIcon,
  Upload as UploadIcon,
  Print as PrintIcon,
  Business as BusinessIcon,
  Science as ScienceIcon,
  Healing as DentalIcon,
  Inventory as InventoryIcon,
  Analytics as AnalyticsIcon,
  Computer as ComputerIcon,
  CalendarToday as CalendarTodayIcon,
  Phone as PhoneIcon,
  ContactPhone as ContactPhoneIcon,
  Warning as EmergencyIcon
} from '@mui/icons-material';

import { FeatureFlag, SubscriptionGate, ModuleGate } from '../feature-controlled';
import { selectFeatureFlags, selectUser, selectOrganization } from '../../store/slices/authSlice';

const Sidebar = React.memo(({ open, onClose, anchor = 'right', embedded = false }) => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const location = useLocation();

  // Ref for scroll container to persist scroll position
  const scrollContainerRef = useRef(null);
  const SCROLL_STORAGE_KEY = 'kleeoh-sidebar-scroll-position';

  const [expandedSections, setExpandedSections] = useState({
    dashboard: true,
    uhid: true, // Keep UHID expanded by default
    opd: true, // Keep OPD expanded by default
    ipd: true, // Keep IPD expanded by default
    doctor: true, // Keep Doctor expanded by default
    reports: false,
    masters: false,
    settings: false,
    pharmacy: false,
    dental: false,
    ai: false,
    modules: false
  });

  const [activeItem, setActiveItem] = useState('dashboard');

  // Restore scroll position on mount and when embedded status changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      const savedScrollPosition = sessionStorage.getItem(SCROLL_STORAGE_KEY);
      if (savedScrollPosition) {
        // Small delay to ensure DOM is ready
        requestAnimationFrame(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = parseInt(savedScrollPosition, 10);
          }
        });
      }
    }
  }, [embedded]);

  // Save scroll position on every scroll event (debounced via requestAnimationFrame)
  const saveScrollPosition = useCallback(() => {
    if (scrollContainerRef.current) {
      const scrollPosition = scrollContainerRef.current.scrollTop;
      sessionStorage.setItem(SCROLL_STORAGE_KEY, scrollPosition.toString());
    }
  }, []);

  // Debounced scroll handler using RAF for performance
  const handleScroll = useCallback(() => {
    requestAnimationFrame(saveScrollPosition);
  }, [saveScrollPosition]);

  const toggleSection = useCallback((section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleNavigation = useCallback((item, path) => {
    setActiveItem(item);
    navigate(path);
    // Never auto-close sidebar on navigation - always keep it sticky
    // Don't call onClose() - let the sidebar remain open
    // Scroll position is automatically preserved via sessionStorage
  }, [navigate]);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    navigate('/login');
    // Clear scroll position on logout
    sessionStorage.removeItem(SCROLL_STORAGE_KEY);
  }, [dispatch, navigate]);

  // Define the comprehensive navigation structure with feature flags
  const navigationSections = [
    // Dashboard Section
    {
      key: 'dashboard',
      title: 'Dashboard',
      icon: <DashboardIcon />,
      flagRequired: 'CORE_DASHBOARD_PAGE',
      items: [
        {
          label: 'OPD Dashboard',
          key: 'opd-dashboard',
          path: '/dashboard',
          icon: <HospitalIcon />,
          flagRequired: 'CORE_DASHBOARD_PAGE'
        },
        {
          label: 'Analytics Dashboard',
          key: 'analytics-dashboard',
          path: '/analytics',
          icon: <AnalyticsIcon />,
          flagRequired: 'DASHBOARD_ANALYTICS_WIDGET'
        },
        {
          label: 'AI Insights',
          key: 'ai-dashboard',
          path: '/ai-insights',
          icon: <AIIcon />,
          flagRequired: 'AI_INSIGHTS_PAGE'
        }
      ]
    },

    // UHID Management Section
    {
      key: 'uhid',
      title: 'UHID Management',
      icon: <PersonAddIcon />,
      flagRequired: 'CORE_PATIENTS_PAGE',
      items: [
        {
          label: 'New Patient',
          key: 'new-patient',
          path: '/patients/new',
          icon: <PersonAddIcon />,
          flagRequired: 'CORE_PATIENT_REGISTRATION'
        },
        {
          label: 'Patient List',
          key: 'patient-list',
          path: '/patients',
          icon: <PeopleIcon />,
          flagRequired: 'CORE_PATIENTS_PAGE'
        },
        {
          label: 'MRD Data',
          key: 'mrd-data',
          path: '/patients/mrd',
          icon: <FolderOpenIcon />,
          flagRequired: 'ADVANCED_PATIENT_SEARCH'
        }
      ]
    },

    // OPD Management Section
    {
      key: 'opd',
      title: 'OPD Management',
      icon: <HospitalIcon />,
      flagRequired: 'HMS_OPD_PAGE',
      moduleRequired: 'hms',
      items: [
        {
          label: 'New/Follow Up',
          key: 'opd-registration',
          path: '/opd/registration',
          icon: <PersonAddIcon />,
          flagRequired: 'HMS_OPD_PAGE'
        },
        {
          label: 'OPD Billing',
          key: 'opd-billing',
          path: '/opd/billing',
          icon: <ReceiptIcon />,
          flagRequired: 'HMS_BILLING_PAGE'
        },
        {
          label: 'Health Checkup Bill',
          key: 'health-checkup-bill',
          path: '/opd/health-checkup',
          icon: <AssignmentIcon />,
          flagRequired: 'HMS_HEALTH_CHECKUP'
        },
        {
          label: 'OPD Receipt',
          key: 'opd-receipt',
          path: '/opd/receipt',
          icon: <PrintIcon />,
          flagRequired: 'HMS_BILLING_PAGE'
        },
        {
          label: 'OPD Return',
          key: 'opd-return',
          path: '/opd/return',
          icon: <UploadIcon />,
          flagRequired: 'HMS_BILLING_PAGE'
        },
        {
          label: 'Appointment Management',
          key: 'appointment-management',
          path: '/opd/appointments',
          icon: <AssignmentIcon />,
          flagRequired: 'HMS_APPOINTMENT_SCHEDULING'
        },
        {
          label: 'Appointment Calendar',
          key: 'appointment-calendar',
          path: '/appointments/calendar',
          icon: <CalendarTodayIcon />,
          flagRequired: 'APPOINTMENT_CALENDAR'
        }
      ]
    },

    // IPD Management Section
    {
      key: 'ipd',
      title: 'IPD Management',
      icon: <BedIcon />,
      flagRequired: 'HMS_IPD_PAGE',
      moduleRequired: 'hms',
      items: [
        {
          label: 'Admission',
          key: 'ipd-admission',
          path: '/ipd/admission',
          icon: <BedIcon />,
          flagRequired: 'HMS_IPD_PAGE'
        },
        {
          label: 'IPD Billing',
          key: 'ipd-billing',
          path: '/ipd/billing',
          icon: <ReceiptIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'IPD Receipt',
          key: 'ipd-receipt',
          path: '/ipd/receipt',
          icon: <PrintIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'IPD Return',
          key: 'ipd-return',
          path: '/ipd/return',
          icon: <UploadIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'Discharge',
          key: 'discharge',
          path: '/ipd/discharge',
          icon: <AssignmentIcon />,
          flagRequired: 'HMS_DISCHARGE_MANAGEMENT'
        },
        {
          label: 'Room Transfer',
          key: 'room-transfer',
          path: '/ipd/room-transfer',
          icon: <BusinessIcon />,
          flagRequired: 'HMS_BED_MANAGEMENT'
        },
        {
          label: 'Discount',
          key: 'discount',
          path: '/ipd/discount',
          icon: <ReceiptIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'TPA Management',
          key: 'tpa',
          path: '/ipd/tpa',
          icon: <SecurityIcon />,
          flagRequired: 'INSURANCE_CARD_MANAGEMENT'
        },
        {
          label: 'Interim Bill',
          key: 'interim-bill',
          path: '/ipd/interim-bill',
          icon: <ReceiptIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'Bill Finalization',
          key: 'bill-finalization',
          path: '/ipd/bill-finalization',
          icon: <AssignmentIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'Final Bill',
          key: 'final-bill',
          path: '/ipd/final-bill',
          icon: <ReceiptIcon />,
          flagRequired: 'HMS_IPD_BILLING'
        },
        {
          label: 'O.T. Sheet',
          key: 'ot-sheet',
          path: '/ipd/ot-sheet',
          icon: <AssignmentIcon />,
          flagRequired: 'HMS_OT_MANAGEMENT'
        }
      ]
    },

    // Doctor Management Section
    {
      key: 'doctor',
      title: 'Doctor Panel',
      icon: <AssignmentIcon />,
      flagRequired: 'DOCTOR_PANEL_ACCESS',
      items: [
        {
          label: 'Diagnosis Sheet',
          key: 'diagnosis-sheet',
          path: '/doctor/diagnosis',
          icon: <DescriptionIcon />,
          flagRequired: 'DOCTOR_DIAGNOSIS_SHEET'
        },
        {
          label: 'Discharge Summary',
          key: 'discharge-summary',
          path: '/doctor/discharge-summary',
          icon: <AssignmentIcon />,
          flagRequired: 'DOCTOR_DISCHARGE_SUMMARY'
        },
        {
          label: 'OT Notes',
          key: 'ot-notes',
          path: '/doctor/ot-notes',
          icon: <DescriptionIcon />,
          flagRequired: 'DOCTOR_OT_NOTES'
        },
        {
          label: 'Treatment Order Sheet',
          key: 'treatment-order',
          path: '/doctor/treatment-order',
          icon: <AssignmentIcon />,
          flagRequired: 'DOCTOR_TREATMENT_ORDER'
        },
        {
          label: 'Vital Chart',
          key: 'vital-chart',
          path: '/doctor/vital-chart',
          icon: <AnalyticsIcon />,
          flagRequired: 'DOCTOR_VITAL_CHART'
        },
        {
          label: 'Issue Certificates',
          key: 'certificates',
          path: '/doctor/certificates',
          icon: <AssignmentIcon />,
          flagRequired: 'DOCTOR_CERTIFICATES'
        },
        {
          label: 'Pharmacy Requisition',
          key: 'pharmacy-requisition',
          path: '/doctor/pharmacy-requisition',
          icon: <PharmacyIcon />,
          flagRequired: 'DOCTOR_PHARMACY_REQ'
        },
        {
          label: 'Pathology Requisition',
          key: 'pathology-req',
          path: '/doctor/pathology-req',
          icon: <ScienceIcon />,
          flagRequired: 'DOCTOR_PATHOLOGY_REQ'
        },
        {
          label: 'Pathology Result',
          key: 'pathology-result',
          path: '/doctor/pathology-result',
          icon: <ScienceIcon />,
          flagRequired: 'DOCTOR_PATHOLOGY_RESULT'
        },
        {
          label: 'Radiology Requisition',
          key: 'radiology-req',
          path: '/doctor/radiology-req',
          icon: <ScienceIcon />,
          flagRequired: 'DOCTOR_RADIOLOGY_REQ'
        }
      ]
    },

    // Dental Management Section
    {
      key: 'dental',
      title: 'Dental Management',
      icon: <DentalIcon />,
      flagRequired: 'DENTAL_MODULE',
      moduleRequired: 'dental',
      items: [
        {
          label: 'Dental Procedures',
          key: 'dental-procedures',
          path: '/dental/procedures',
          icon: <DentalIcon />,
          flagRequired: 'DENTAL_PROCEDURES_PAGE'
        },
        {
          label: 'Treatment Plans',
          key: 'dental-treatment',
          path: '/dental/treatment-plans',
          icon: <AssignmentIcon />,
          flagRequired: 'DENTAL_TREATMENT_PLANS'
        },
        {
          label: 'Orthodontics',
          key: 'orthodontics',
          path: '/dental/orthodontics',
          icon: <DentalIcon />,
          flagRequired: 'DENTAL_ORTHODONTICS'
        },
        {
          label: 'Dental Chart',
          key: 'dental-chart',
          path: '/dental/chart',
          icon: <AnalyticsIcon />,
          flagRequired: 'DENTAL_CHART_MANAGEMENT'
        },
        {
          label: 'Recall System',
          key: 'dental-recall',
          path: '/dental/recall',
          icon: <AssignmentIcon />,
          flagRequired: 'DENTAL_RECALL_SYSTEM'
        }
      ]
    },

    // Pharmacy Purchases Section
    {
      key: 'pharmapurchases',
      title: 'Pharmacy Purchases',
      icon: <PharmacyIcon />,
      flagRequired: 'PHARMACY_MODULE',
      moduleRequired: 'pharmacy',
      items: [
        {
          label: 'Add Medicine',
          key: 'pharma-add',
          path: '/pharmacy/add',
          icon: <PharmacyIcon />,
          flagRequired: 'PHARMACY_INVENTORY_PAGE'
        },
        {
          label: 'Add Stock',
          key: 'pharma-add-stock',
          path: '/pharmacy/add-stock',
          icon: <InventoryIcon />,
          flagRequired: 'PHARMACY_INVENTORY_PAGE'
        },
        {
          label: 'Edit Medicine',
          key: 'pharma-edit',
          path: '/pharmacy/edit',
          icon: <SettingsIcon />,
          flagRequired: 'PHARMACY_INVENTORY_PAGE'
        },
        {
          label: 'Medicine List',
          key: 'pharma-list',
          path: '/pharmacy/list',
          icon: <PharmacyIcon />,
          flagRequired: 'PHARMACY_INVENTORY_PAGE'
        },
        {
          label: 'Pharma Return Add',
          key: 'pharma-return-add',
          path: '/pharmacy/return-add',
          icon: <UploadIcon />,
          flagRequired: 'PHARMACY_RETURNS'
        },
        {
          label: 'Purchase Return Edit',
          key: 'purchase-return-edit',
          path: '/pharmacy/return-edit',
          icon: <SettingsIcon />,
          flagRequired: 'PHARMACY_RETURNS'
        },
        {
          label: 'Purchase Return List',
          key: 'purchase-return-list',
          path: '/pharmacy/return-list',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_RETURNS'
        }
      ]
    },

    // Pharmacy Reports Section
    {
      key: 'pharmareports',
      title: 'Pharmacy Reports',
      icon: <ReportsIcon />,
      flagRequired: 'PHARMACY_MODULE',
      moduleRequired: 'pharmacy',
      items: [
        {
          label: 'All Patient Ledger Summary',
          key: 'all-patient-ledger-summary',
          path: '/pharmacy/reports/patient-ledger-summary',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Datewise Collection',
          key: 'datewise-collection',
          path: '/pharmacy/reports/datewise-collection',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'HSN Wise Sale GST',
          key: 'hsn-wise-sale-gst',
          path: '/pharmacy/reports/hsn-gst',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Manufacturer Wise Report',
          key: 'manufacturer-wise-report',
          path: '/pharmacy/reports/manufacturer',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Medicine Consumption',
          key: 'medicine-consumption',
          path: '/pharmacy/reports/consumption',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Non Moving Item Stock',
          key: 'non-moving-item-stock',
          path: '/pharmacy/reports/non-moving',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Patient Ledger Register',
          key: 'patient-ledger-register',
          path: '/pharmacy/reports/patient-ledger',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Patient Medicine Consumption',
          key: 'patient-medicine-consumption',
          path: '/pharmacy/reports/patient-consumption',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Patient Medicine Details',
          key: 'patient-medicine-details',
          path: '/pharmacy/reports/patient-details',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma Patient Ledger',
          key: 'pharma-patient-ledger',
          path: '/pharmacy/reports/pharma-ledger',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma Profit/Loss',
          key: 'pharma-profit-loss',
          path: '/pharmacy/reports/profit-loss',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma Schedule H Drug',
          key: 'pharma-schedule-h-drug',
          path: '/pharmacy/reports/schedule-h',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma Supplier Ledger',
          key: 'pharma-supplier-ledger',
          path: '/pharmacy/reports/supplier-ledger',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma VAT',
          key: 'pharma-vat',
          path: '/pharmacy/reports/vat',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharmacy Expiry',
          key: 'pharmacy-expiry',
          path: '/pharmacy/reports/expiry',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharmacy Product Ledger',
          key: 'pharmacy-product-ledger',
          path: '/pharmacy/reports/product-ledger',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharmacy Sales',
          key: 'pharmacy-sales',
          path: '/pharmacy/reports/sales',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharmacy Stock Ledger',
          key: 'pharmacy-stock-ledger',
          path: '/pharmacy/reports/stock-ledger',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Pharma Purchase',
          key: 'phrama-purchase',
          path: '/pharmacy/reports/purchase',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Purchase GST',
          key: 'purchase-gst',
          path: '/pharmacy/reports/purchase-gst',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Purchase Order',
          key: 'purchase-order',
          path: '/pharmacy/reports/purchase-order',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        },
        {
          label: 'Receipt/Payment Register',
          key: 'receipt-payment-register',
          path: '/pharmacy/reports/receipt-payment',
          icon: <ReportsIcon />,
          flagRequired: 'PHARMACY_REPORTS'
        }
      ]
    },

    // AI & Advanced Features Section
    {
      key: 'ai',
      title: 'AI & Advanced',
      icon: <AIIcon />,
      flagRequired: 'AI_ASSISTANT',
      moduleRequired: 'ai_assistant',
      items: [
        {
          label: 'AI Diagnostic Suggestions',
          key: 'ai-diagnostics',
          path: '/ai/diagnostics',
          icon: <AIIcon />,
          flagRequired: 'AI_DIAGNOSTIC_SUGGESTIONS'
        },
        {
          label: 'Voice to Text',
          key: 'voice-to-text',
          path: '/ai/voice-to-text',
          icon: <ComputerIcon />,
          flagRequired: 'VOICE_TO_TEXT_TRANSCRIPTION'
        },
        {
          label: 'OCR Document Scan',
          key: 'ocr-scan',
          path: '/ai/ocr',
          icon: <PhotoIcon />,
          flagRequired: 'OCR_INSURANCE_CARD_SCAN'
        },
        {
          label: 'Telemedicine',
          key: 'telemedicine',
          path: '/ai/telemedicine',
          icon: <VideoIcon />,
          flagRequired: 'TELEMEDICINE_VIDEO_CALLS'
        },
        {
          label: 'QR Health Records',
          key: 'qr-health',
          path: '/ai/qr-health',
          icon: <QrCodeIcon />,
          flagRequired: 'QR_HEALTH_RECORDS_GENERATION'
        }
      ]
    },

    // Reports Section
    {
      key: 'reports',
      title: 'Reports & Analytics',
      icon: <ReportsIcon />,
      flagRequired: 'ADVANCED_REPORTING',
      items: [
        {
          label: 'Final Bill Report',
          key: 'final-bill-report',
          path: '/reports/final-bill',
          icon: <ReportsIcon />,
          flagRequired: 'REPORTS_FINAL_BILL'
        },
        {
          label: 'Doctor Income Report',
          key: 'doctor-income',
          path: '/reports/doctor-income',
          icon: <ReportsIcon />,
          flagRequired: 'REPORTS_DOCTOR_INCOME'
        },
        {
          label: 'Service Income Report',
          key: 'service-income',
          path: '/reports/service-income',
          icon: <ReportsIcon />,
          flagRequired: 'REPORTS_SERVICE_INCOME'
        },
        {
          label: 'Patient Balance Report',
          key: 'patient-balance',
          path: '/reports/patient-balance',
          icon: <ReportsIcon />,
          flagRequired: 'REPORTS_PATIENT_BALANCE'
        },
        {
          label: 'Custom Reports',
          key: 'custom-reports',
          path: '/reports/custom',
          icon: <ReportsIcon />,
          flagRequired: 'CUSTOM_REPORT_BUILDER'
        }
      ]
    },

    // Masters Section
    {
      key: 'masters',
      title: 'Masters & Configuration',
      icon: <BusinessIcon />,
      flagRequired: 'MASTER_DATA_MANAGEMENT',
      items: [
        {
          label: 'User Management',
          key: 'users',
          path: '/masters/users',
          icon: <PeopleIcon />,
          flagRequired: 'USER_MANAGEMENT'
        },
        {
          label: 'Doctor Management',
          key: 'doctors',
          path: '/masters/doctors',
          icon: <AssignmentIcon />,
          flagRequired: 'DOCTOR_MANAGEMENT'
        },
        {
          label: 'OPD Services',
          key: 'opd-services',
          path: '/masters/opd-services',
          icon: <BusinessIcon />,
          flagRequired: 'SERVICE_MANAGEMENT'
        },
        {
          label: 'IPD Services',
          key: 'ipd-services',
          path: '/masters/ipd-services',
          icon: <BusinessIcon />,
          flagRequired: 'SERVICE_MANAGEMENT'
        },
        {
          label: 'Wards & Rooms',
          key: 'wards-rooms',
          path: '/masters/wards',
          icon: <BedIcon />,
          flagRequired: 'HMS_BED_MANAGEMENT'
        },
        {
          label: 'TPA Companies',
          key: 'tpa-companies',
          path: '/masters/tpa',
          icon: <SecurityIcon />,
          flagRequired: 'INSURANCE_CARD_MANAGEMENT'
        },
        {
          label: 'Symptoms',
          key: 'symptoms',
          path: '/masters/symptoms',
          icon: <AssignmentIcon />,
          flagRequired: 'SYMPTOM_MANAGEMENT'
        },
        {
          label: 'Medicines',
          key: 'medicines',
          path: '/masters/medicines',
          icon: <PharmacyIcon />,
          flagRequired: 'MEDICINE_MANAGEMENT'
        },
        {
          label: 'ICD Diagnosis',
          key: 'icd-diagnosis',
          path: '/masters/icd',
          icon: <AssignmentIcon />,
          flagRequired: 'ICD_MANAGEMENT'
        },
        {
          label: 'Medicine Packages',
          key: 'medicine-packages',
          path: '/masters/medicine-packages',
          icon: <PharmacyIcon />,
          flagRequired: 'MEDICINE_PACKAGE_MANAGEMENT'
        },
        {
          label: 'Certificates',
          key: 'certificates',
          path: '/masters/certificates',
          icon: <AssignmentIcon />,
          flagRequired: 'CERTIFICATE_MANAGEMENT'
        },
        {
          label: 'Options',
          key: 'options',
          path: '/masters/options',
          icon: <SettingsIcon />,
          flagRequired: 'SYSTEM_OPTIONS'
        },
        {
          label: 'Health Checkup Plan',
          key: 'health-checkup-plan',
          path: '/masters/health-checkup',
          icon: <AssignmentIcon />,
          flagRequired: 'HEALTH_CHECKUP_PLAN'
        },
        {
          label: 'Department',
          key: 'department',
          path: '/masters/department',
          icon: <BusinessIcon />,
          flagRequired: 'DEPARTMENT_MANAGEMENT'
        },
        {
          label: 'Clinical Exam Master',
          key: 'clinical-exam-master',
          path: '/masters/clinical-exam-master',
          icon: <ScienceIcon />,
          flagRequired: 'CLINICAL_EXAM_MANAGEMENT'
        },
        {
          label: 'Clinical Exam Detail',
          key: 'clinical-exam-detail',
          path: '/masters/clinical-exam-detail',
          icon: <ScienceIcon />,
          flagRequired: 'CLINICAL_EXAM_MANAGEMENT'
        }
      ]
    },

    // Phone Book Section
    {
      key: 'phonebook',
      title: 'Phone Book',
      icon: <PhoneIcon />,
      // No flagRequired - available by default for all users
      items: [
        {
          label: 'Contact Directory',
          key: 'contact-directory',
          path: '/phonebook/directory',
          icon: <ContactPhoneIcon />,
          // No flagRequired - available by default
        },
        {
          label: 'Emergency Contacts',
          key: 'emergency-contacts',
          path: '/phonebook/emergency',
          icon: <EmergencyIcon />,
          // No flagRequired - available by default
        }
      ]
    },

    // Settings Section
    {
      key: 'settings',
      title: 'Settings & Configuration',
      icon: <SettingsIcon />,
      flagRequired: 'CORE_SETTINGS_PAGE',
      items: [
        {
          label: 'General Settings',
          key: 'general-settings',
          path: '/settings/general',
          icon: <SettingsIcon />,
          flagRequired: 'CORE_SETTINGS_PAGE'
        },
        {
          label: 'Role Management',
          key: 'role-management',
          path: '/settings/roles',
          icon: <SecurityIcon />,
          flagRequired: 'ROLE_MANAGEMENT'
        },
        {
          label: 'Report Settings',
          key: 'report-settings',
          path: '/settings/reports',
          icon: <ReportsIcon />,
          flagRequired: 'REPORT_SETTINGS'
        },
        {
          label: 'Diagnosis Sheet',
          key: 'diagnosis-sheet-setting',
          path: '/settings/diagnosis-sheet',
          icon: <AssignmentIcon />,
          flagRequired: 'DIAGNOSIS_SHEET_SETTING'
        },
        {
          label: 'Feature Flags',
          key: 'feature-flags',
          path: '/settings/feature-flags',
          icon: <SettingsIcon />,
          flagRequired: 'ADMIN_FEATURE_FLAG_MANAGEMENT'
        },
        {
          label: 'White Label Settings',
          key: 'white-label',
          path: '/settings/white-label',
          icon: <BusinessIcon />,
          flagRequired: 'WHITE_LABEL_BRANDING'
        }
      ]
    }
  ];

  const renderMenuItem = (item, isSubItem = false) => {
    // Super admin gets access to everything without restrictions
    const isSuperAdmin = user?.role === 'super_admin';
    const hasAccess = isSuperAdmin || !item.flagRequired || featureFlags[item.flagRequired];

    // For super admin, always render the item with full access
    if (isSuperAdmin) {
      return (
        <ListItem key={item.key} disablePadding>
          <ListItemButton
            selected={activeItem === item.key}
            sx={{
              pl: isSubItem ? 4 : 2,
              '&.Mui-selected': {
                backgroundColor: 'primary.light',
                '&:hover': {
                  backgroundColor: 'primary.light',
                },
              }
            }}
            onClick={() => handleNavigation(item.key, item.path)}
          >
            {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
            <ListItemText primary={item.label} />
          </ListItemButton>
        </ListItem>
      );
    }

    if (!hasAccess) {
      return (
        <SubscriptionGate
          key={item.key}
          requiredTier="professional"
          featureName={item.label}
          showUpgradeCard={false}
        >
          <ListItem key={item.key} disablePadding>
            <ListItemButton
              sx={{ pl: isSubItem ? 4 : 2 }}
              onClick={() => handleNavigation(item.key, item.path)}
            >
              {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        </SubscriptionGate>
      );
    }

    return (
      <ListItem key={item.key} disablePadding>
        <ListItemButton
          selected={activeItem === item.key}
          sx={{
            pl: isSubItem ? 4 : 2,
            '&.Mui-selected': {
              backgroundColor: 'primary.light',
              '&:hover': {
                backgroundColor: 'primary.light',
              },
            }
          }}
          onClick={() => handleNavigation(item.key, item.path)}
        >
          {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
          <ListItemText primary={item.label} />
          {item.flagRequired && !featureFlags[item.flagRequired] && (
            <Chip label="Pro" size="small" color="primary" />
          )}
        </ListItemButton>
      </ListItem>
    );
  };

  const renderSection = (section) => {
    // Super admin gets access to everything without restrictions
    const isSuperAdmin = user?.role === 'super_admin';

    // For super admin, always render the section with full access
    if (isSuperAdmin) {
      return (
        <Box key={section.key}>
          <ListItemButton onClick={() => toggleSection(section.key)}>
            <ListItemIcon>{section.icon}</ListItemIcon>
            <ListItemText primary={section.title} />
            <Badge
              badgeContent={section.items?.length || 0}
              color="primary"
              sx={{ mr: 1 }}
            />
            {expandedSections[section.key] ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={expandedSections[section.key]} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {section.items?.map(item => renderMenuItem(item, true))}
            </List>
          </Collapse>
          <Divider />
        </Box>
      );
    }

    // Check section-level access for non-super admin users
    if (section.flagRequired && !featureFlags[section.flagRequired]) {
      return (
        <SubscriptionGate
          key={section.key}
          requiredTier="professional"
          featureName={section.title}
          showUpgradeCard={false}
        >
          <Box key={section.key} sx={{ opacity: 0.6 }}>
            <ListItemButton onClick={() => toggleSection(section.key)}>
              <ListItemIcon>{section.icon}</ListItemIcon>
              <ListItemText primary={section.title} />
              <Chip label="Upgrade" size="small" color="warning" />
            </ListItemButton>
          </Box>
        </SubscriptionGate>
      );
    }

    // Check module-level access for non-super admin users
    if (section.moduleRequired && !featureFlags[`${section.moduleRequired.toUpperCase()}_MODULE`]) {
      return (
        <ModuleGate
          key={section.key}
          requiredModule={section.moduleRequired}
          featureName={section.title}
          showModuleCard={false}
        >
          <Box sx={{ opacity: 0.6 }}>
            <ListItemButton>
              <ListItemIcon>{section.icon}</ListItemIcon>
              <ListItemText primary={section.title} />
              <Chip label="Module" size="small" color="secondary" />
            </ListItemButton>
          </Box>
        </ModuleGate>
      );
    }

    return (
      <Box key={section.key}>
        <ListItemButton onClick={() => toggleSection(section.key)}>
          <ListItemIcon>{section.icon}</ListItemIcon>
          <ListItemText primary={section.title} />
          <Badge
            badgeContent={section.items?.length || 0}
            color="primary"
            sx={{ mr: 1 }}
          />
          {expandedSections[section.key] ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={expandedSections[section.key]} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {section.items?.map(item => renderMenuItem(item, true))}
          </List>
        </Collapse>
        <Divider />
      </Box>
    );
  };

  const sidebarContent = (
    <Box sx={{ width: embedded ? '100%' : 420, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* No header when embedded */}

      {/* User Info */}
      <Paper elevation={embedded ? 0 : 1} sx={{ m: embedded ? 0 : 1, mt: 0, p: 2, backgroundColor: 'primary.main', color: 'white' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'white', color: 'primary.main' }}>
            {user?.full_name?.charAt(0) || 'U'}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
              {user?.full_name || 'User'}
            </Typography>
            <Typography variant="caption">
              {user?.role?.replace('_', ' ').toUpperCase() || 'USER'}
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              <Chip
                label={organization?.subscription_tier?.toUpperCase() || 'STARTER'}
                size="small"
                sx={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontSize: '0.7rem'
                }}
              />
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Navigation Sections - with scroll persistence */}
      <Box
        ref={scrollContainerRef}
        onScroll={handleScroll}
        sx={{ flex: 1, overflow: 'auto' }}
      >
        <List component="nav">
          {navigationSections.map(renderSection)}
        </List>
      </Box>

      {/* Footer Actions */}
      <Paper elevation={embedded ? 0 : 2} sx={{ p: 2 }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={() => handleNavigation('profile', '/profile')}>
              <ListItemIcon><ProfileIcon /></ListItemIcon>
              <ListItemText primary="My Profile" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton onClick={() => handleNavigation('feature-demo', '/feature-demo')}>
              <ListItemIcon><SettingsIcon /></ListItemIcon>
              <ListItemText primary="Feature Demo" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon sx={{ color: 'error.main' }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      </Paper>
    </Box>
  );

  if (embedded) {
    return sidebarContent;
  }

  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 420,
          boxSizing: 'border-box',
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  );
});

// Display name for React DevTools
Sidebar.displayName = 'Sidebar';

export default Sidebar;