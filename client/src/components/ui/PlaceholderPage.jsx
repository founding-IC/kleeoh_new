import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Chip,
  Grid,
  Paper
} from '@mui/material';
import {
  Construction as ConstructionIcon,
  Lightbulb as LightbulbIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';

const PlaceholderPage = ({
  title,
  description,
  module = 'Core',
  features = [],
  comingSoon = false,
  navigationPath = ''
}) => {
  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body1" color="textSecondary">
            {description}
          </Typography>
        </Box>
        <Box>
          <Chip
            label={module}
            color="primary"
            variant="outlined"
            sx={{ mr: 1 }}
          />
          <Chip
            label={comingSoon ? "Coming Soon" : "In Development"}
            color={comingSoon ? "warning" : "info"}
            variant="filled"
          />
        </Box>
      </Box>

      {/* Status Alert */}
      <Alert
        severity={comingSoon ? "warning" : "info"}
        icon={comingSoon ? <TimelineIcon /> : <ConstructionIcon />}
        sx={{ mb: 3 }}
      >
        <Typography variant="body1">
          <strong>{comingSoon ? "Coming Soon!" : "Under Development"}</strong>
          {comingSoon
            ? " This feature is planned for an upcoming release. Check back soon!"
            : " This page is currently being developed. Basic functionality will be available soon."
          }
        </Typography>
      </Alert>

      {/* Feature Overview */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <LightbulbIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Planned Features
                </Typography>
              </Box>

              {features.length > 0 ? (
                <Box>
                  {features.map((feature, index) => (
                    <Box key={index} sx={{ mb: 1 }}>
                      <Typography variant="body1" component="li">
                        {feature}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Feature specifications are being finalized. Comprehensive functionality will include:
                  data management, reporting, analytics, and integration with other modules.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={1} sx={{ p: 3, textAlign: 'center' }}>
            <ConstructionIcon sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Development in Progress
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Our development team is working on bringing this feature to life.
            </Typography>

            {navigationPath && (
              <Typography variant="caption" color="textSecondary">
                Route: {navigationPath}
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Progress Indicator */}
      <Box mt={4}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Development Progress
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • Design & Planning: ✅ Complete<br/>
              • Database Schema: ✅ Complete<br/>
              • UI Components: 🔄 In Progress<br/>
              • Backend APIs: ⏳ Planned<br/>
              • Testing & QA: ⏳ Planned
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default PlaceholderPage;