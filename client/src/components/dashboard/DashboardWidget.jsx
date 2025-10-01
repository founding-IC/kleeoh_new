import React from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Box,
  IconButton,
  Skeleton,
  Alert
} from '@mui/material';
import {
  MoreVert,
  Refresh,
  TrendingUp,
  TrendingDown,
  Remove
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const DashboardWidget = ({
  title,
  subtitle,
  value,
  previousValue,
  icon: IconComponent,
  loading = false,
  error = null,
  trend = null,
  trendPercentage = null,
  color = 'primary',
  size = 'medium',
  actions = null,
  children,
  onRefresh = null,
  className = '',
  testId = ''
}) => {
  const getTrendIcon = () => {
    if (!trend) return <Remove fontSize="small" />;

    switch (trend) {
      case 'up':
        return <TrendingUp fontSize="small" color="success" />;
      case 'down':
        return <TrendingDown fontSize="small" color="error" />;
      default:
        return <Remove fontSize="small" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'success.main';
      case 'down':
        return 'error.main';
      default:
        return 'text.secondary';
    }
  };

  const getCardHeight = () => {
    switch (size) {
      case 'small':
        return 180;
      case 'large':
        return 400;
      case 'xl':
        return 500;
      default:
        return 250;
    }
  };

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={className}
      >
        <Card
          sx={{
            height: getCardHeight(),
            display: 'flex',
            flexDirection: 'column'
          }}
          data-testid={testId}
        >
          <CardHeader
            title={title}
            subheader={subtitle}
            avatar={IconComponent && <IconComponent color="error" />}
            action={
              <Box>
                {onRefresh && (
                  <IconButton onClick={onRefresh} size="small">
                    <Refresh />
                  </IconButton>
                )}
                {actions}
              </Box>
            }
          />
          <CardContent sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <Alert severity="error" sx={{ width: '100%' }}>
              {error}
            </Alert>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <Card
        sx={{
          height: getCardHeight(),
          display: 'flex',
          flexDirection: 'column',
          '&:hover': {
            boxShadow: (theme) => theme.shadows[4],
            transform: 'translateY(-2px)',
            transition: 'all 0.2s ease-in-out'
          }
        }}
        data-testid={testId}
      >
        <CardHeader
          title={
            loading ? (
              <Skeleton variant="text" width="60%" />
            ) : (
              <Typography variant="h6" component="h2">
                {title}
              </Typography>
            )
          }
          subheader={
            loading ? (
              <Skeleton variant="text" width="40%" />
            ) : (
              subtitle && (
                <Typography variant="body2" color="text.secondary">
                  {subtitle}
                </Typography>
              )
            )
          }
          avatar={
            loading ? (
              <Skeleton variant="circular" width={40} height={40} />
            ) : (
              IconComponent && <IconComponent color={color} fontSize="large" />
            )
          }
          action={
            <Box>
              {onRefresh && (
                <IconButton
                  onClick={onRefresh}
                  size="small"
                  disabled={loading}
                >
                  <Refresh />
                </IconButton>
              )}
              {actions}
              <IconButton size="small">
                <MoreVert />
              </IconButton>
            </Box>
          }
        />

        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {children ? (
            children
          ) : (
            <>
              {/* Main Value */}
              <Box sx={{ mb: 2 }}>
                {loading ? (
                  <Skeleton variant="text" width="80%" height={48} />
                ) : (
                  <Typography
                    variant="h3"
                    component="div"
                    color={`${color}.main`}
                    fontWeight="bold"
                  >
                    {value}
                  </Typography>
                )}
              </Box>

              {/* Trend Information */}
              {(trend || trendPercentage) && !loading && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mt: 'auto'
                  }}
                >
                  {getTrendIcon()}
                  <Typography
                    variant="body2"
                    color={getTrendColor()}
                    fontWeight="medium"
                  >
                    {trendPercentage && `${Math.abs(trendPercentage)}%`}
                    {previousValue && ` from ${previousValue}`}
                  </Typography>
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

DashboardWidget.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  previousValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  icon: PropTypes.elementType,
  loading: PropTypes.bool,
  error: PropTypes.string,
  trend: PropTypes.oneOf(['up', 'down', 'neutral']),
  trendPercentage: PropTypes.number,
  color: PropTypes.oneOf(['primary', 'secondary', 'success', 'error', 'warning', 'info']),
  size: PropTypes.oneOf(['small', 'medium', 'large', 'xl']),
  actions: PropTypes.node,
  children: PropTypes.node,
  onRefresh: PropTypes.func,
  className: PropTypes.string,
  testId: PropTypes.string
};

export default DashboardWidget;