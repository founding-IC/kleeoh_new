import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Badge,
  Typography,
  Divider,
  Tooltip,
  IconButton,
  Chip
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Favorite as FavoriteIcon,
  LocalPharmacy as MedsIcon,
  Vaccines as VaccinesIcon,
  MonitorHeart as VitalsIcon,
  Science as ResultsIcon,
  Visibility as VisitsIcon,
  History as HistoryIcon,
  Verified as QualityIcon,
  HealthAndSafety as CareIcon,
  Apps as AppsIcon,
  ExpandLess,
  ExpandMore,
  Add as AddIcon,
  Settings as SettingsIcon,
  NotificationImportant as AlertIcon,
  Assignment as ProcedureIcon,
  Dashboard as OverviewIcon,
  Folder as DocumentsIcon,
  Psychology as DiagnosisIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';

const PatientSidebar = ({
  activeSection = 'overview',
  onSectionChange,
  patient = {},
  compact = false
}) => {
  const [openSections, setOpenSections] = useState({
    problems: true,
    care: false,
    quality: false
  });

  const handleSectionToggle = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSectionClick = (sectionId) => {
    onSectionChange?.(sectionId);
  };

  // Navigation items with counts/badges
  const navigationItems = [
    {
      id: 'search',
      label: 'Find',
      icon: <SearchIcon />,
      action: true,
      tooltip: 'Search patient records'
    },
    {
      id: 'overview',
      label: 'Overview',
      icon: <OverviewIcon />,
      tooltip: 'Patient overview and summary'
    },
    {
      id: 'allergies',
      label: 'Allergies',
      icon: <AlertIcon />,
      badge: 2,
      color: 'error',
      tooltip: 'Known allergies and reactions'
    },
    {
      id: 'problems',
      label: 'Problems',
      icon: <DiagnosisIcon />,
      expandable: true,
      children: [
        { id: 'active-problems', label: 'Active Problems', badge: 3 },
        { id: 'diagnosis-gaps', label: 'Diagnosis Gaps', badge: 1 },
        { id: 'historical-problems', label: 'Historical', badge: 12 }
      ]
    },
    {
      id: 'medications',
      label: 'Meds',
      icon: <MedsIcon />,
      badge: 5,
      color: 'primary',
      tooltip: 'Current medications and prescriptions'
    },
    {
      id: 'vaccines',
      label: 'Vaccines',
      icon: <VaccinesIcon />,
      badge: 'due',
      color: 'warning',
      tooltip: 'Vaccination history and due vaccines'
    },
    {
      id: 'vitals',
      label: 'Vitals',
      icon: <VitalsIcon />,
      tooltip: 'Vital signs and measurements'
    },
    {
      id: 'results',
      label: 'Results',
      icon: <ResultsIcon />,
      badge: 3,
      color: 'info',
      tooltip: 'Lab and test results'
    },
    {
      id: 'visits',
      label: 'Visits',
      icon: <VisitsIcon />,
      tooltip: 'Visit history and encounters'
    },
    {
      id: 'history',
      label: 'History',
      icon: <HistoryIcon />,
      tooltip: 'Medical and social history'
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: <TimelineIcon />,
      tooltip: 'Patient health timeline'
    },
    {
      id: 'quality',
      label: 'Quality',
      icon: <QualityIcon />,
      badge: 15,
      color: 'secondary',
      expandable: true,
      children: [
        { id: 'quality-measures', label: 'Quality Measures', badge: 15 },
        { id: 'health-maintenance', label: 'Health Maintenance', badge: 3 },
        { id: 'screening', label: 'Screening', badge: 5 }
      ]
    },
    {
      id: 'care',
      label: 'Care',
      icon: <CareIcon />,
      expandable: true,
      children: [
        { id: 'care-episodes', label: 'Care Episodes' },
        { id: 'care-plans', label: 'Care Plans' },
        { id: 'referrals', label: 'Referrals' }
      ]
    },
    {
      id: 'procedures',
      label: 'Procedures',
      icon: <ProcedureIcon />,
      tooltip: 'Procedures and treatments'
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: <DocumentsIcon />,
      badge: 24,
      color: 'primary',
      tooltip: 'Patient documents and files'
    },
    {
      id: 'apps',
      label: 'Apps',
      icon: <AppsIcon />,
      tooltip: 'Connected apps and integrations'
    }
  ];

  const renderNavigationItem = (item, depth = 0) => {
    const isActive = activeSection === item.id;
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openSections[item.id];

    return (
      <React.Fragment key={item.id}>
        <ListItem disablePadding sx={{ display: 'block' }}>
          <Tooltip
            title={compact ? item.tooltip || item.label : ''}
            placement="right"
            arrow
          >
            <ListItemButton
              onClick={() => {
                if (hasChildren) {
                  handleSectionToggle(item.id);
                } else if (!item.action) {
                  handleSectionClick(item.id);
                }
              }}
              sx={{
                minHeight: 48,
                pl: depth * 2 + (compact ? 1 : 2),
                pr: 1,
                backgroundColor: isActive ? 'primary.main' : 'transparent',
                color: isActive ? 'primary.contrastText' : 'text.primary',
                '&:hover': {
                  backgroundColor: isActive ? 'primary.dark' : 'action.hover'
                },
                borderRadius: 1,
                mx: 0.5
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: compact ? 0 : 40,
                  mr: compact ? 0 : 1,
                  color: isActive ? 'inherit' : 'text.secondary'
                }}
              >
                {item.action ? (
                  <IconButton size="small" sx={{ color: 'inherit' }}>
                    {item.icon}
                  </IconButton>
                ) : item.badge ? (
                  <Badge
                    badgeContent={item.badge}
                    color={item.color || 'default'}
                    max={99}
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.6rem',
                        height: 16,
                        minWidth: 16
                      }
                    }}
                  >
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>

              {!compact && (
                <>
                  <ListItemText
                    primary={item.label}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: depth > 0 ? '0.875rem' : '0.9rem',
                        fontWeight: isActive ? 600 : 400
                      }
                    }}
                  />
                  {hasChildren && (
                    <IconButton size="small" sx={{ color: 'inherit' }}>
                      {isOpen ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  )}
                </>
              )}
            </ListItemButton>
          </Tooltip>
        </ListItem>

        {hasChildren && !compact && (
          <Collapse in={isOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map(child => renderNavigationItem({
                ...child,
                id: child.id
              }, depth + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Box
      sx={{
        width: compact ? 64 : 280,
        height: '100%',
        backgroundColor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        transition: 'width 0.3s',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      {!compact && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight="bold" color="primary">
            Patient Records
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {patient.uhid || 'Select patient'}
          </Typography>
        </Box>
      )}

      {/* Navigation List */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <List sx={{ p: 1 }}>
          {navigationItems.map(item => renderNavigationItem(item))}
        </List>

        {!compact && (
          <>
            <Divider sx={{ my: 1 }} />

            {/* Section Note */}
            <Box sx={{ p: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  p: 1.5,
                  backgroundColor: 'grey.50',
                  borderRadius: 1,
                  border: 1,
                  borderColor: 'grey.200'
                }}
              >
                <DocumentsIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="caption" color="text.secondary">
                  SECTION NOTE
                </Typography>
              </Box>
            </Box>

            {/* Additional Actions */}
            <Box sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip
                  label="Add New Problem"
                  icon={<AddIcon />}
                  size="small"
                  clickable
                  variant="outlined"
                  color="primary"
                />
                <Chip
                  label="Schedule Follow-up"
                  icon={<AddIcon />}
                  size="small"
                  clickable
                  variant="outlined"
                  color="secondary"
                />
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default PatientSidebar;