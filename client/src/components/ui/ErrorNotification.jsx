import React, { useState, useEffect, useCallback } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  IconButton,
  Box,
  Typography,
  Button,
  Slide,
  Fade
} from '@mui/material';
import {
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Support as SupportIcon,
  Upgrade as UpgradeIcon,
  Login as LoginIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useErrorHandler } from '../../utils/errorHandler';

const SlideTransition = (props) => {
  return <Slide {...props} direction="up" />;
};

const FadeTransition = (props) => {
  return <Fade {...props} />;
};

/**
 * Enterprise-grade error notification system
 */
const ErrorNotification = ({
  error,
  onRetry,
  onDismiss,
  onContactSupport,
  position = 'bottom-right',
  maxNotifications = 3,
  autoHideDelay = 6000,
  className = ''
}) => {
  const navigate = useNavigate();
  const { shouldRetry, recordRetry, clearRetries } = useErrorHandler();
  const [open, setOpen] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  // Auto-hide for non-critical errors
  useEffect(() => {
    if (error.severity !== 'high' && error.severity !== 'critical') {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [error.severity, autoHideDelay]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    if (onDismiss) {
      onDismiss();
    }
  }, [onDismiss]);

  const handleRetry = useCallback(() => {
    if (shouldRetry(error, { endpoint: error.endpoint })) {
      recordRetry(error, { endpoint: error.endpoint });
      setRetryCount(prev => prev + 1);
      
      if (onRetry) {
        onRetry();
      }
    }
  }, [error, onRetry, shouldRetry, recordRetry]);

  const handleContactSupport = useCallback(() => {
    if (onContactSupport) {
      onContactSupport();
    } else {
      // Default support contact
      window.open('mailto:support@kleeoh.com?subject=Support Request', '_blank');
    }
  }, [onContactSupport]);

  const handleUpgrade = useCallback(() => {
    navigate('/subscription');
  }, [navigate]);

  const handleLogin = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  const getSeverity = (severity) => {
    switch (severity) {
      case 'high':
      case 'critical':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'info';
    }
  };

  const getTransition = (severity) => {
    return severity === 'high' || severity === 'critical' ? FadeTransition : SlideTransition;
  };

  const getAnchorOrigin = (position) => {
    switch (position) {
      case 'top-left':
        return { vertical: 'top', horizontal: 'left' };
      case 'top-center':
        return { vertical: 'top', horizontal: 'center' };
      case 'top-right':
        return { vertical: 'top', horizontal: 'right' };
      case 'bottom-left':
        return { vertical: 'bottom', horizontal: 'left' };
      case 'bottom-center':
        return { vertical: 'bottom', horizontal: 'center' };
      case 'bottom-right':
      default:
        return { vertical: 'bottom', horizontal: 'right' };
    }
  };

  const getActionButtons = () => {
    const buttons = [];

    if (error.showRetry && error.retryable && shouldRetry(error, { endpoint: error.endpoint })) {
      buttons.push(
        <Button
          key="retry"
          color="inherit"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={handleRetry}
        >
          Retry
        </Button>
      );
    }

    if (error.showSupport && error.supportContact) {
      buttons.push(
        <Button
          key="support"
          color="inherit"
          size="small"
          startIcon={<SupportIcon />}
          onClick={handleContactSupport}
        >
          Support
        </Button>
      );
    }

    if (error.showUpgradeLink) {
      buttons.push(
        <Button
          key="upgrade"
          color="inherit"
          size="small"
          startIcon={<UpgradeIcon />}
          onClick={handleUpgrade}
        >
          Upgrade
        </Button>
      );
    }

    if (error.showLoginLink) {
      buttons.push(
        <Button
          key="login"
          color="inherit"
          size="small"
          startIcon={<LoginIcon />}
          onClick={handleLogin}
        >
          Login
        </Button>
      );
    }

    return buttons;
  };

  return (
    <Snackbar
      open={open}
      onClose={handleDismiss}
      TransitionComponent={getTransition(error.severity)}
      anchorOrigin={getAnchorOrigin(position)}
      autoHideDuration={error.severity === 'high' || error.severity === 'critical' ? null : autoHideDelay}
      className={className}
    >
      <Alert
        onClose={handleDismiss}
        severity={getSeverity(error.severity)}
        variant="filled"
        sx={{
          minWidth: 300,
          maxWidth: 500,
          '& .MuiAlert-message': {
            width: '100%'
          }
        }}
        action={
          <Box display="flex" alignItems="center" gap={1}>
            {getActionButtons()}
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={handleDismiss}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        }
      >
        <AlertTitle>{error.title}</AlertTitle>
        <Typography variant="body2">
          {error.userMessage}
        </Typography>
        
        {retryCount > 0 && (
          <Typography variant="caption" display="block" sx={{ mt: 1, opacity: 0.8 }}>
            Retry attempt: {retryCount}
          </Typography>
        )}
        
        {error.requestId && (
          <Typography variant="caption" display="block" sx={{ mt: 0.5, opacity: 0.6 }}>
            ID: {error.requestId.slice(-8)}
          </Typography>
        )}
      </Alert>
    </Snackbar>
  );
};

/**
 * Error notification manager component
 */
export const ErrorNotificationManager = ({
  errors = [],
  onRetry,
  onDismiss,
  onContactSupport,
  position = 'bottom-right',
  maxNotifications = 3,
  autoHideDelay = 6000
}) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Add new errors to notifications
    const newErrors = errors.filter(error => 
      !notifications.some(notification => notification.id === error.id)
    );
    
    if (newErrors.length > 0) {
      setNotifications(prev => {
        const updated = [...prev, ...newErrors];
        // Keep only the most recent notifications
        return updated.slice(-maxNotifications);
      });
    }
  }, [errors, notifications, maxNotifications]);

  const handleDismiss = (errorId) => {
    setNotifications(prev => prev.filter(notification => notification.id !== errorId));
    if (onDismiss) {
      onDismiss(errorId);
    }
  };

  const handleRetry = (error) => {
    if (onRetry) {
      onRetry(error);
    }
  };

  const handleContactSupport = (error) => {
    if (onContactSupport) {
      onContactSupport(error);
    }
  };

  return (
    <Box>
      {notifications.map((error) => (
        <ErrorNotification
          key={error.id}
          error={error}
          onRetry={() => handleRetry(error)}
          onDismiss={() => handleDismiss(error.id)}
          onContactSupport={() => handleContactSupport(error)}
          position={position}
          maxNotifications={maxNotifications}
          autoHideDelay={autoHideDelay}
        />
      ))}
    </Box>
  );
};

export default ErrorNotification;
