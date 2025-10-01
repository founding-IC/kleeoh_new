import React from 'react';
import { Container, Typography, Card, CardContent } from '@mui/material';
import { Helmet } from 'react-helmet-async';

const SubscriptionPage = () => {
  return (
    <>
      <Helmet>
        <title>Subscription - Kleeoh</title>
      </Helmet>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Subscription Management
        </Typography>
        <Card>
          <CardContent>
            <Typography variant="body1">
              Subscription management features coming soon...
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </>
  );
};

export default SubscriptionPage;