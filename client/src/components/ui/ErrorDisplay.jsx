import React, { useState, useEffect } from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Link,
  Typography,
  LinearProgress,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Support as SupportIcon,
  Upgrade as UpgradeIcon,
  Login as LoginIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

const StyledAlert = styled(Alert)(({ theme, severity }) => ({
  marginBottom: theme.spacing(2),
  '& .MuiAlert-message': {
    width: '100%'
  },
  '& .MuiAlert-action': {
    alignItems: 'flex-start',
    paddingTop: theme.spacing(1)
  }
}));

const ErrorCard = styled(Card)(({ theme, severity }) => ({
  borderLeft: `4px solid ${
    severity === 'high' ? theme.palette.error.main :
    severity === 'medium' ? theme.palette.warning.main :
    severity === 'low' ? theme.palette.info.main :
    theme.palette.grey[400]
  }`,
  marginBottom: theme.spacing(2)
}));

const CountdownProgress = styled(LinearProgress)(({ theme }) => ({
  marginTop: theme.spacing(1),
  height: 4,
  borderRadius: 2
}));

/**
 * Enterprise-grade error display component
 */
const ErrorDisplay = ({
  error,
  onRetry,
  onDismiss,
  onContactSupport,
  showDetails = false,
  autoHide = false,
  autoHideDelay = 5000,
  className = ''
}) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(showDetails);
  const [countdown, setCountdown] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);

  // Handle countdown for auto-hide or retry delays
  useEffect(() => {
    if (error.countdown && error.countdown > 0) {
      setTimeRemaining(error.countdown);
      setCountdown(error.countdown);

      const interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1000) {
            clearInterval(interval);
            if (autoHide && onDismiss) {
              onDismiss();
            }
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [error.countdown, autoHide, onDismiss]);

  // Auto-hide for non-critical errors
  useEffect(() => {
    if (autoHide && error.severity !== 'high' && error.severity !== 'critical') {
      const timer = setTimeout(() => {
        if (onDismiss) {
          onDismiss();
        }
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [autoHide, error.severity, autoHideDelay, onDismiss]);

  const getSeverityColor = (severity) => {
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

  const getIcon = (iconType, severity) => {
    const iconProps = { fontSize: 'small' };
    
    switch (iconType) {
      case 'error':
        return <ErrorIcon {...iconProps} />;
      case 'warning':
        return <WarningIcon {...iconProps} />;
      case 'info':
        return <InfoIcon {...iconProps} />;
      case 'success':
        return <SuccessIcon {...iconProps} />;
      case 'lock':
        return <ErrorIcon {...iconProps} />;
      case 'block':
        return <ErrorIcon {...iconProps} />;
      case 'time':
        return <InfoIcon {...iconProps} />;
      case 'user':
        return <InfoIcon {...iconProps} />;
      case 'email':
        return <InfoIcon {...iconProps} />;
      case 'password':
        return <InfoIcon {...iconProps} />;
      case 'organization':
        return <InfoIcon {...iconProps} />;
      case 'validation':
        return <WarningIcon {...iconProps} />;
      case 'required':
        return <WarningIcon {...iconProps} />;
      case 'phone':
        return <InfoIcon {...iconProps} />;
      case 'rate-limit':
        return <WarningIcon {...iconProps} />;
      case 'security':
        return <ErrorIcon {...iconProps} />;
      case 'device':
        return <WarningIcon {...iconProps} />;
      case 'server':
        return <ErrorIcon {...iconProps} />;
      case 'database':
        return <ErrorIcon {...iconProps} />;
      case 'maintenance':
        return <InfoIcon {...iconProps} />;
      case 'permission':
        return <WarningIcon {...iconProps} />;
      case 'subscription':
        return <InfoIcon {...iconProps} />;
      case 'feature':
        return <InfoIcon {...iconProps} />;
      case 'network':
        return <WarningIcon {...iconProps} />;
      case 'timeout':
        return <WarningIcon {...iconProps} />;
      default:
        return <ErrorIcon {...iconProps} />;
    }
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    }
  };

  const handleContactSupport = () => {
    if (onContactSupport) {
      onContactSupport();
    } else {
      // Default support contact
      window.open('mailto:support@kleeoh.com?subject=Support Request', '_blank');
    }
  };

  const handleUpgrade = () => {
    navigate('/subscription');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const formatTimeRemaining = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgressValue = () => {
    if (!countdown || countdown === 0) return 0;
    return ((countdown - timeRemaining) / countdown) * 100;
  };

  return (
    <ErrorCard severity={error.severity} className={className}>
      <CardContent>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box display="flex" alignItems="flex-start" flex={1}>
            <Box mr={2} mt={0.5}>
              {getIcon(error.icon, error.severity)}
            </Box>
            
            <Box flex={1}>
              <Typography variant="h6" component="h3" gutterBottom>
                {error.title}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" paragraph>
                {error.userMessage}
              </Typography>

              {/* Error metadata */}
              <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                <Chip
                  label={error.category}
                  size="small"
                  variant="outlined"
                  color={getSeverityColor(error.severity)}
                />
                <Chip
                  label={error.severity}
                  size="small"
                  variant="outlined"
                  color={getSeverityColor(error.severity)}
                />
                {error.requestId && (
                  <Chip
                    label={`ID: ${error.requestId.slice(-8)}`}
                    size="small"
                    variant="outlined"
                  />
                )}
              </Box>

              {/* Countdown display */}
              {countdown && timeRemaining > 0 && (
                <Box mb={2}>
                  <Typography variant="caption" color="text.secondary">
                    Retry available in: {formatTimeRemaining(timeRemaining)}
                  </Typography>
                  <CountdownProgress
                    variant="determinate"
                    value={getProgressValue()}
                    color={getSeverityColor(error.severity)}
                  />
                </Box>
              )}

              {/* Action buttons */}
              <Box display="flex" gap={1} flexWrap="wrap">
                {error.showRetry && error.retryable && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={handleRetry}
                    disabled={countdown && timeRemaining > 0}
                  >
                    Retry
                  </Button>
                )}

                {error.showSupport && error.supportContact && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<SupportIcon />}
                    onClick={handleContactSupport}
                  >
                    Contact Support
                  </Button>
                )}

                {error.showUpgradeLink && (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<UpgradeIcon />}
                    onClick={handleUpgrade}
                    color="primary"
                  >
                    Upgrade Plan
                  </Button>
                )}

                {error.showLoginLink && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<LoginIcon />}
                    onClick={handleLogin}
                  >
                    Go to Login
                  </Button>
                )}

                {onDismiss && (
                  <Button
                    variant="text"
                    size="small"
                    onClick={onDismiss}
                  >
                    Dismiss
                  </Button>
                )}
              </Box>

              {/* Password requirements */}
              {error.showRequirements && (
                <Box mt={2}>
                  <Typography variant="subtitle2" gutterBottom>
                    Password Requirements:
                  </Typography>
                  <Box component="ul" pl={2}>
                    <Typography component="li" variant="body2">
                      At least 8 characters long
                    </Typography>
                    <Typography component="li" variant="body2">
                      Contains uppercase letter
                    </Typography>
                    <Typography component="li" variant="body2">
                      Contains lowercase letter
                    </Typography>
                    <Typography component="li" variant="body2">
                      Contains number
                    </Typography>
                    <Typography component="li" variant="body2">
                      Contains special character (@$!%*?&)
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Error details */}
              {error.details && (
                <Box mt={2}>
                  <Button
                    size="small"
                    onClick={() => setExpanded(!expanded)}
                    endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  >
                    {expanded ? 'Hide' : 'Show'} Details
                  </Button>
                  
                  <Collapse in={expanded}>
                    <Box mt={1}>
                      <Divider />
                      <Box mt={1}>
                        <Typography variant="subtitle2" gutterBottom>
                          Error Details:
                        </Typography>
                        {Array.isArray(error.details) ? (
                          <Box component="ul" pl={2}>
                            {error.details.map((detail, index) => (
                              <Typography key={index} component="li" variant="body2">
                                <strong>{detail.field}:</strong> {detail.message}
                              </Typography>
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                            {JSON.stringify(error.details, null, 2)}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Collapse>
                </Box>
              )}
            </Box>
          </Box>

          {onDismiss && (
            <IconButton
              size="small"
              onClick={onDismiss}
              sx={{ ml: 1 }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </Box>
      </CardContent>
    </ErrorCard>
  );
};

export default ErrorDisplay;
