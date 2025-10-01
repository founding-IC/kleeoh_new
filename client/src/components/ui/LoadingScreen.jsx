import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Container,
  Paper
} from '@mui/material';
import { motion } from 'framer-motion';
import { LocalHospital } from '@mui/icons-material';

const LoadingScreen = ({ message = 'Loading...', fullScreen = true }) => {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: fullScreen ? '100vh' : '400px',
        bgcolor: fullScreen ? 'background.default' : 'transparent',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderRadius: 2,
            minWidth: 280,
          }}
        >
          {/* Logo Animation */}
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <LocalHospital
              sx={{
                fontSize: 48,
                color: 'primary.main',
                mb: 2,
              }}
            />
          </motion.div>

          {/* Brand Name */}
          <Typography
            variant="h5"
            component="h1"
            gutterBottom
            sx={{ fontWeight: 'bold', color: 'primary.main' }}
          >
            KLEEOH HMS
          </Typography>

          {/* Loading Progress */}
          <CircularProgress
            size={40}
            thickness={4}
            sx={{ my: 2 }}
          />

          {/* Loading Message */}
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mt: 1 }}
          >
            {message}
          </Typography>
        </Paper>
      </motion.div>
    </Box>
  );

  return fullScreen ? content : <Container maxWidth="sm">{content}</Container>;
};

export default LoadingScreen;
