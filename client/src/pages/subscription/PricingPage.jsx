import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Box
} from '@mui/material';
import { Helmet } from 'react-helmet-async';
import { SUBSCRIPTION_PLANS } from '../../types';

const PricingPage = () => {
  return (
    <>
      <Helmet>
        <title>Pricing - Kleeoh</title>
      </Helmet>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Choose Your Plan
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6 }}>
          Flexible pricing for healthcare practices of all sizes
        </Typography>

        <Grid container spacing={4}>
          {Object.entries(SUBSCRIPTION_PLANS).map(([tier, plan]) => (
            <Grid item xs={12} md={3} key={tier}>
              <Card sx={{ height: '100%', position: 'relative' }}>
                {tier === 'professional' && (
                  <Chip
                    label="Most Popular"
                    color="primary"
                    sx={{ position: 'absolute', top: 16, right: 16 }}
                  />
                )}
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    {plan.name}
                  </Typography>
                  <Typography variant="h3" color="primary" gutterBottom>
                    ₹{plan.price}
                    <Typography component="span" variant="body2" color="text.secondary">
                      /month
                    </Typography>
                  </Typography>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                      • Patients: {plan.limits.patients}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Users: {plan.limits.users}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Features: {plan.features.length}+
                    </Typography>
                  </Box>
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant={tier === 'professional' ? 'contained' : 'outlined'}
                    fullWidth
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
};

export default PricingPage;