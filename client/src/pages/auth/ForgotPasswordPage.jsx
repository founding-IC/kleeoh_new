import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Link
} from '@mui/material';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

import { forgotPassword, selectAuthLoading, selectAuthError } from '../../store/slices/authSlice';
import { showSuccess } from '../../store/slices/notificationSlice';
import { VALIDATION_RULES } from '../../types';

const schema = yup.object({
  email: VALIDATION_RULES.email
});

const ForgotPasswordPage = () => {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });

  const onSubmit = async (data) => {
    try {
      await dispatch(forgotPassword(data.email)).unwrap();
      dispatch(showSuccess('Password reset email sent! Check your inbox.'));
    } catch (error) {
      // Error handled by Redux
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password - Kleeoh</title>
      </Helmet>
      <Box className="auth-container">
        <Container maxWidth="sm">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Paper className="auth-card">
              <Box className="auth-logo">
                <Typography variant="h3" color="primary" gutterBottom>🏥 Kleeoh</Typography>
                <Typography variant="h4" className="auth-title">Reset Password</Typography>
                <Typography variant="body1" className="auth-subtitle">
                  Enter your email to receive reset instructions
                </Typography>
              </Box>

              {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

              <form onSubmit={handleSubmit(onSubmit)}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Email Address"
                      type="email"
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      disabled={loading}
                      sx={{ mb: 3 }}
                    />
                  )}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{ mb: 3 }}
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </form>

              <Box textAlign="center">
                <Link component={RouterLink} to="/login" color="primary">
                  Back to Sign In
                </Link>
              </Box>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </>
  );
};

export default ForgotPasswordPage;