import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Divider,
  ListItemIcon,
  ListItemText,
  Chip
} from '@mui/material';
import {
  LocalHospital,
  AccountCircle,
  Logout,
  Settings,
  Dashboard,
  KeyboardArrowDown,
  Person
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser, selectOrganization } from '../../store/slices/authSlice';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    handleClose();
  };

  const handleDashboard = () => {
    navigate('/dashboard');
    handleClose();
  };

  const handleSettings = () => {
    navigate('/settings');
    handleClose();
  };

  const getSubscriptionColor = (tier) => {
    switch(tier) {
      case 'enterprise': return 'error';
      case 'professional': return 'warning';
      case 'starter': return 'info';
      case 'multi_location': return 'success';
      default: return 'default';
    }
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    const firstName = user.first_name || user.username || '';
    const lastName = user.last_name || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'U';
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar>
        {/* Logo and Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="logo"
            onClick={() => navigate('/dashboard')}
            sx={{ mr: 1 }}
          >
            <LocalHospital sx={{ fontSize: 32 }} />
          </IconButton>
          <Box>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
              KLEEOH HMS
            </Typography>
            {organization && (
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {organization.org_name}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Subscription Tier Badge */}
        {organization?.subscription_tier && (
          <Chip
            label={organization.subscription_tier.toUpperCase()}
            color={getSubscriptionColor(organization.subscription_tier)}
            size="small"
            sx={{ mr: 2, fontWeight: 'bold' }}
          />
        )}

        {/* Quick Actions */}
        <Button
          color="inherit"
          startIcon={<Dashboard />}
          onClick={() => navigate('/dashboard')}
          sx={{ mr: 2, display: { xs: 'none', md: 'flex' } }}
        >
          Dashboard
        </Button>

        {/* User Menu */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            color="inherit"
            onClick={handleMenu}
            endIcon={<KeyboardArrowDown />}
            sx={{ textTransform: 'none' }}
          >
            <Avatar
              sx={{
                bgcolor: 'primary.dark',
                width: 32,
                height: 32,
                mr: 1,
                fontSize: '0.875rem'
              }}
            >
              {getUserInitials()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {user?.first_name || user?.username || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {user?.role?.replace('_', ' ').toUpperCase() || 'Staff'}
              </Typography>
            </Box>
          </Button>

          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 200
              }
            }}
          >
            {/* User Info Section */}
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {user?.first_name} {user?.last_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email || user?.username}
              </Typography>
              <Typography variant="caption" display="block" color="primary" sx={{ mt: 0.5 }}>
                {user?.role?.replace('_', ' ').toUpperCase()}
              </Typography>
            </Box>

            <Divider />

            <MenuItem onClick={handleDashboard}>
              <ListItemIcon>
                <Dashboard fontSize="small" />
              </ListItemIcon>
              <ListItemText>Dashboard</ListItemText>
            </MenuItem>

            <MenuItem onClick={handleSettings}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              <ListItemText>Settings</ListItemText>
            </MenuItem>

            <MenuItem onClick={() => navigate('/profile')}>
              <ListItemIcon>
                <Person fontSize="small" />
              </ListItemIcon>
              <ListItemText>My Profile</ListItemText>
            </MenuItem>

            <Divider />

            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>
                <Typography color="error">Logout</Typography>
              </ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;