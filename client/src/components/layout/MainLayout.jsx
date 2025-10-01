/**
 * Main Layout Component for Kleeoh Enterprise Medical Platform
 * Provides the main application layout with header, sidebar, and content area
 * Optimized with React.memo to prevent unnecessary re-renders
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/material';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Tooltip,
  Badge,
  Button,
  Drawer,
  TextField
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Notifications as NotificationsIcon,
  Help as HelpIcon,
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Psychology as AIIcon,
  Search as SearchIcon
} from '@mui/icons-material';

import { Sidebar } from './';
import { FeatureFlag } from '../feature-controlled';
import PatientSearchBar from '../search/PatientSearchBar';
import GlobalSearchDialog from '../search/GlobalSearchDialog';
import { selectUser, selectOrganization, selectFeatureFlags, logout } from '../../store/slices/authSlice';

const MainLayout = React.memo(({ children }) => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));

  // Sidebar is open by default on desktop/tablet, closed on mobile
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchValue, setGlobalSearchValue] = useState('');

  const handleSidebarToggle = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  const drawerWidth = 320;

  const handleUserMenuOpen = useCallback((event) => {
    setUserMenuAnchor(event.currentTarget);
  }, []);

  const handleUserMenuClose = useCallback(() => {
    setUserMenuAnchor(null);
  }, []);

  const handleLogout = useCallback(() => {
    handleUserMenuClose();
    dispatch(logout());
    navigate('/login');
  }, [dispatch, navigate]);

  const handleGlobalSearch = useCallback(() => {
    if (globalSearchValue.trim()) {
      // For now, we'll open the global search dialog with the value
      setGlobalSearchOpen(true);
      console.log('Searching for:', globalSearchValue);
      // TODO: Integrate with backend search API
    }
  }, [globalSearchValue]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Ctrl+K or Cmd+K to focus on global search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        // Focus on the search input
        const searchInput = document.querySelector('input[placeholder*="Search patients"]');
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getSubscriptionColor = useMemo(() => (tier) => {
    switch (tier) {
      case 'enterprise': return 'success';
      case 'professional': return 'primary';
      case 'multi_location': return 'secondary';
      default: return 'default';
    }
  }, []);

  // Memoize sidebar close handlers to prevent re-creation
  const handleSidebarClose = useCallback(() => {
    // Only close on mobile when clicking outside
    if (isMobile) {
      setSidebarOpen(false);
    }
    // On desktop, sidebar stays permanently open
  }, [isMobile]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Top Navigation Bar */}
      <AppBar position="static" elevation={1}>
        <Toolbar>
          {/* Logo/Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', mr: 2 }}>
              Kleeoh
            </Typography>

            {/* Organization Info */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <BusinessIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" sx={{ mr: 1 }}>
                {organization?.org_name || 'Organization'}
              </Typography>
              <Chip
                label={organization?.subscription_tier?.toUpperCase() || 'STARTER'}
                size="small"
                color={getSubscriptionColor(organization?.subscription_tier)}
                variant="outlined"
                sx={{
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.3)',
                  fontSize: '0.7rem',
                  height: 20
                }}
              />
            </Box>
          </Box>

          {/* Center - Patient Search */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flex: 1,
            justifyContent: 'center',
            maxWidth: 500,
            mx: 2
          }}>
            <FeatureFlag flag="PATIENT_SEARCH">
              <PatientSearchBar
                variant="outlined"
                size="small"
                placeholder="Search patients by name, UHID, phone, Aadhaar..."
                maxWidth={400}
              />
            </FeatureFlag>
          </Box>

          {/* Right - Quick Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Inline Global Search Bar */}
            <TextField
              variant="outlined"
              size="small"
              placeholder="Search patients, bills, appointments..."
              value={globalSearchValue}
              onChange={(e) => setGlobalSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleGlobalSearch();
                }
              }}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ color: 'rgba(255,255,255,0.7)', mr: 1, fontSize: '1.2rem' }} />
                ),
                sx: {
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(255,255,255,0.3)',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(255,255,255,0.5)',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(255,255,255,0.8)',
                  },
                  '& input': {
                    color: 'white',
                    '&::placeholder': {
                      color: 'rgba(255,255,255,0.7)',
                      opacity: 1,
                    },
                  },
                }
              }}
              sx={{
                width: { xs: 200, sm: 300, md: 400 },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255,255,255,0.7)',
                },
              }}
            />

            <FeatureFlag flag="CORE_DASHBOARD_PAGE">
              <Tooltip title="Dashboard">
                <IconButton color="inherit" size="small">
                  <DashboardIcon />
                </IconButton>
              </Tooltip>
            </FeatureFlag>

            <FeatureFlag flag="AI_INSIGHTS_PAGE">
              <Tooltip title="AI Insights">
                <IconButton color="inherit" size="small">
                  <AIIcon />
                </IconButton>
              </Tooltip>
            </FeatureFlag>

            <Tooltip title="Notifications">
              <IconButton color="inherit" size="small">
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Help">
              <IconButton color="inherit" size="small">
                <HelpIcon />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Right side - User menu and sidebar toggle */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* User Profile */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.2 }}>
                  {user?.full_name || 'User Name'}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.7rem', opacity: 0.8 }}>
                  {user?.role?.replace('_', ' ').toUpperCase() || 'USER'}
                </Typography>
              </Box>

              <IconButton
                color="inherit"
                onClick={handleUserMenuOpen}
                size="small"
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: '0.9rem',
                    bgcolor: 'rgba(255,255,255,0.2)'
                  }}
                >
                  {user?.full_name?.charAt(0) || 'U'}
                </Avatar>
              </IconButton>
            </Box>

            {/* Navigation Menu Toggle */}
            <IconButton
              color="inherit"
              edge="end"
              onClick={handleSidebarToggle}
              sx={{ ml: 1 }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* User Profile Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
            {user?.full_name || 'User Name'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email || 'user@example.com'}
          </Typography>
          <br />
          <Chip
            label={organization?.subscription_tier?.toUpperCase() || 'STARTER'}
            size="small"
            color={getSubscriptionColor(organization?.subscription_tier)}
            sx={{ mt: 0.5 }}
          />
        </Box>
        <Divider />

        <MenuItem onClick={handleUserMenuClose}>
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          <ListItemText>My Profile</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleUserMenuClose}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>

        <FeatureFlag flag="ADMIN_FEATURE_FLAG_MANAGEMENT">
          <MenuItem onClick={handleUserMenuClose}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Feature Management</ListItemText>
          </MenuItem>
        </FeatureFlag>

        <Divider />

        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            backgroundColor: 'background.default',
            transition: theme.transitions.create(['width'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            width: !isMobile && sidebarOpen ? `calc(100% - ${drawerWidth}px)` : '100%'
          }}
        >
          {children}
        </Box>

        {/* Right Sidebar - Permanent on desktop/tablet */}
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          anchor="right"
          open={sidebarOpen}
          onClose={handleSidebarClose}
          sx={{
            width: sidebarOpen ? drawerWidth : 0,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              top: '64px !important',
              height: 'calc(100vh - 64px) !important',
              borderLeft: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              position: 'fixed !important',
              right: 0,
              transform: 'none !important',
              visibility: 'visible !important',
              zIndex: theme.zIndex.drawer - 1,
              marginTop: 0,
              paddingTop: 0
            },
          }}
        >
          <Sidebar
            open={true}
            onClose={handleSidebarClose}
            anchor="right"
            embedded={true}
          />
        </Drawer>
      </Box>

      {/* Global Search Dialog */}
      <GlobalSearchDialog
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
      />
    </Box>
  );
});

// Display name for React DevTools
MainLayout.displayName = 'MainLayout';

export default MainLayout;