/**
 * FLOATING ACTION BUTTON COMPONENT
 * Context-aware quick actions for different user roles and pages
 * Reduces clicks for common medical workflow tasks
 */

import React, { useState } from 'react';
import {
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Backdrop,
  Box,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Add as AddIcon,
  Person as PatientIcon,
  Event as AppointmentIcon,
  LocalHospital as ConsultationIcon,
  Medication as MedicineIcon,
  Assignment as ReportIcon,
  QrCode as QrCodeIcon,
  Phone as CallIcon,
  Print as PrintIcon,
  Send as SendIcon,
  Camera as CameraIcon,
  Mic as VoiceIcon,
  Close as CloseIcon,
  Warning as EmergencyIcon,
  Schedule as ScheduleIcon,
  AttachMoney as BillingIcon,
  Inventory as InventoryIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

const FloatingActionButton = ({
  position = 'bottom-right',
  variant = 'speed-dial', // 'speed-dial' or 'single'
  customActions = [],
  hideOnScroll = true,
  showBadge = false,
  badgeContent = 0
}) => {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);

  const { user } = useSelector(state => state.auth);
  const location = useLocation();
  const navigate = useNavigate();

  // Position styles
  const positionStyles = {
    'bottom-right': { position: 'fixed', bottom: 24, right: 24, zIndex: 1000 },
    'bottom-left': { position: 'fixed', bottom: 24, left: 24, zIndex: 1000 },
    'top-right': { position: 'fixed', top: 24, right: 24, zIndex: 1000 },
    'top-left': { position: 'fixed', top: 24, left: 24, zIndex: 1000 }
  };

  // Context-aware actions based on current page and user role
  const getContextualActions = () => {
    const basePath = location.pathname;
    const userRole = user?.role;

    // Common actions for all roles
    const commonActions = [
      {
        icon: <EmergencyIcon />,
        name: 'Emergency',
        action: () => navigate('/emergency'),
        color: 'error',
        condition: true
      }
    ];

    // Page-specific actions
    const pageActions = {
      '/opd': [
        {
          icon: <PatientIcon />,
          name: 'New Patient',
          action: () => navigate('/opd/registration'),
          color: 'primary'
        },
        {
          icon: <AppointmentIcon />,
          name: 'Book Appointment',
          action: () => navigate('/appointments/book'),
          color: 'secondary'
        },
        {
          icon: <QrCodeIcon />,
          name: 'Scan QR',
          action: () => console.log('QR Scanner'),
          color: 'info'
        }
      ],
      '/patients': [
        {
          icon: <AddIcon />,
          name: 'Add Patient',
          action: () => navigate('/patients/new'),
          color: 'primary'
        },
        {
          icon: <CameraIcon />,
          name: 'Upload Document',
          action: () => console.log('Document Upload'),
          color: 'secondary'
        }
      ],
      '/consultations': [
        {
          icon: <VoiceIcon />,
          name: 'Voice Note',
          action: () => console.log('Voice Recording'),
          color: 'primary'
        },
        {
          icon: <ReportIcon />,
          name: 'Generate Report',
          action: () => console.log('Generate Report'),
          color: 'secondary'
        }
      ],
      '/pharmacy': [
        {
          icon: <MedicineIcon />,
          name: 'Add Medicine',
          action: () => navigate('/pharmacy/medicines/new'),
          color: 'primary'
        },
        {
          icon: <InventoryIcon />,
          name: 'Stock Alert',
          action: () => navigate('/pharmacy/stock-alerts'),
          color: 'warning'
        }
      ],
      '/billing': [
        {
          icon: <BillingIcon />,
          name: 'New Bill',
          action: () => navigate('/billing/new'),
          color: 'primary'
        },
        {
          icon: <PrintIcon />,
          name: 'Print Receipt',
          action: () => console.log('Print Receipt'),
          color: 'secondary'
        }
      ]
    };

    // Role-specific actions
    const roleActions = {
      doctor: [
        {
          icon: <ConsultationIcon />,
          name: 'Start Consultation',
          action: () => navigate('/consultations/new'),
          color: 'primary'
        },
        {
          icon: <ReportIcon />,
          name: 'View Reports',
          action: () => navigate('/reports'),
          color: 'info'
        }
      ],
      nurse: [
        {
          icon: <ScheduleIcon />,
          name: 'Patient Rounds',
          action: () => navigate('/nursing/rounds'),
          color: 'primary'
        },
        {
          icon: <MedicineIcon />,
          name: 'Medication Schedule',
          action: () => navigate('/nursing/medications'),
          color: 'secondary'
        }
      ],
      receptionist: [
        {
          icon: <AppointmentIcon />,
          name: 'Appointment Calendar',
          action: () => navigate('/appointments'),
          color: 'primary'
        },
        {
          icon: <CallIcon />,
          name: 'Patient Calls',
          action: () => console.log('Patient Calls'),
          color: 'secondary'
        }
      ],
      pharmacist: [
        {
          icon: <MedicineIcon />,
          name: 'Dispense Medicine',
          action: () => navigate('/pharmacy/dispense'),
          color: 'primary'
        },
        {
          icon: <InventoryIcon />,
          name: 'Inventory Check',
          action: () => navigate('/pharmacy/inventory'),
          color: 'secondary'
        }
      ]
    };

    // Combine actions based on context
    let actions = [...commonActions];

    // Add page-specific actions
    Object.keys(pageActions).forEach(path => {
      if (basePath.startsWith(path)) {
        actions = [...actions, ...pageActions[path]];
      }
    });

    // Add role-specific actions
    if (roleActions[userRole]) {
      actions = [...actions, ...roleActions[userRole]];
    }

    // Add custom actions
    actions = [...actions, ...customActions];

    // Filter actions based on conditions
    return actions.filter(action => action.condition !== false);
  };

  const actions = getContextualActions();

  // Handle scroll visibility
  React.useEffect(() => {
    if (!hideOnScroll) return;

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setVisible(currentScrollY < lastScrollY || currentScrollY < 100);
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hideOnScroll]);

  if (variant === 'single' && actions.length > 0) {
    const primaryAction = actions[0];
    return (
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={positionStyles[position]}
          >
            <Badge
              badgeContent={showBadge ? badgeContent : 0}
              color="error"
              overlap="circular"
            >
              <Tooltip title={primaryAction.name} placement="left">
                <Fab
                  color={primaryAction.color || 'primary'}
                  onClick={primaryAction.action}
                  sx={{
                    boxShadow: 4,
                    '&:hover': {
                      transform: 'scale(1.1)',
                      boxShadow: 6
                    },
                    transition: 'all 0.2s'
                  }}
                >
                  {primaryAction.icon}
                </Fab>
              </Tooltip>
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={positionStyles[position]}
        >
          <Backdrop
            open={open}
            sx={{ zIndex: 999 }}
            onClick={() => setOpen(false)}
          />
          <SpeedDial
            ariaLabel="Quick Actions"
            sx={{
              '& .MuiFab-primary': {
                boxShadow: 4,
                '&:hover': {
                  transform: 'scale(1.05)',
                  boxShadow: 6
                }
              }
            }}
            icon={
              <Badge
                badgeContent={showBadge ? badgeContent : 0}
                color="error"
                overlap="circular"
              >
                <SpeedDialIcon
                  icon={<AddIcon />}
                  openIcon={<CloseIcon />}
                />
              </Badge>
            }
            onClose={() => setOpen(false)}
            onOpen={() => setOpen(true)}
            open={open}
            direction={position.includes('bottom') ? 'up' : 'down'}
          >
            {actions.map((action, index) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                tooltipTitle={action.name}
                tooltipOpen
                onClick={() => {
                  action.action();
                  setOpen(false);
                }}
                sx={{
                  '& .MuiFab-root': {
                    bgcolor: `${action.color || 'primary'}.main`,
                    color: 'white',
                    '&:hover': {
                      bgcolor: `${action.color || 'primary'}.dark`,
                      transform: 'scale(1.1)'
                    }
                  },
                  '& .MuiSpeedDialAction-staticTooltipLabel': {
                    bgcolor: `${action.color || 'primary'}.main`,
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '0.8rem'
                  }
                }}
                FabProps={{
                  size: 'small'
                }}
              />
            ))}
          </SpeedDial>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingActionButton;