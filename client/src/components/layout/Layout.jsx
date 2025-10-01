import React from 'react';
import { Box, Container } from '@mui/material';
import Header from './Header';

const Layout = ({ children, maxWidth = 'xl', noPadding = false }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: 'background.default',
          py: noPadding ? 0 : 3,
        }}
      >
        <Container maxWidth={maxWidth} sx={{ px: noPadding ? 0 : undefined }}>
          {children}
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;