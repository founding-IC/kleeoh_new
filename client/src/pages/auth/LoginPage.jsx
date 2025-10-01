import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom';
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
  FormControlLabel,
  Checkbox,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Stack
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Lock,
  Person,
  Business,
  ExpandMore,
  ContentCopy
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

// Store
import {
  loginUser,
  selectAuthLoading,
  selectAuthError,
  selectLoginAttempts,
  clearError
} from '../../store/slices/authSlice';
import { showSuccess, showError } from '../../store/slices/notificationSlice';

// Types
import { VALIDATION_RULES } from '../../types';

// Validation schema
const loginSchema = yup.object({
  username: yup.string().required('Username or email is required'),
  password: yup.string().required('Password is required'),
  remember_me: yup.boolean()
});

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const loginAttempts = useSelector(selectLoginAttempts);

  const [showPassword, setShowPassword] = useState(false);
  const [testCredentials, setTestCredentials] = useState({});
  const [loadingCredentials, setLoadingCredentials] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setFocus,
    setValue
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      username: '',
      password: '',
      remember_me: false
    }
  });

  // Get redirect path from location state
  const from = location.state?.from?.pathname || '/dashboard';

  // Focus on username field when component mounts
  useEffect(() => {
    setFocus('username');
  }, [setFocus]);

  // Clear error when user starts typing
  useEffect(() => {
    if (error) {
      const subscription = watch(() => {
        dispatch(clearError());
      });
      return () => subscription.unsubscribe();
    }
  }, [error, watch, dispatch]);

  // Fetch test credentials in development mode
  useEffect(() => {
    if (import.meta.env.DEV) {
      fetchTestCredentials();
    }
  }, []);

  const fetchTestCredentials = async () => {
    try {
      setLoadingCredentials(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4001/api'}/seed/test-credentials`);
      const data = await response.json();
      if (data.success) {
        setTestCredentials(data.data);
      } else {
        // Fallback test credentials if API fails
        setTestCredentials({
          'Super Admin': [
            { username: 'super_admin', password: 'admin123', role: 'Super Admin' }
          ],
          'Admin': [
            { username: 'admin', password: 'admin123', role: 'Admin' }
          ],
          'Doctor': [
            { username: 'doctor', password: 'doctor123', role: 'Doctor' }
          ],
          'Nurse': [
            { username: 'nurse', password: 'nurse123', role: 'Nurse' }
          ]
        });
      }
    } catch (error) {
      console.error('Failed to fetch test credentials:', error);
      // Fallback test credentials if API fails
      setTestCredentials({
        'Super Admin': [
          { username: 'super_admin', password: 'admin123', role: 'Super Admin' }
        ],
        'Admin': [
          { username: 'admin', password: 'admin123', role: 'Admin' }
        ],
        'Doctor': [
          { username: 'doctor', password: 'doctor123', role: 'Doctor' }
        ],
        'Nurse': [
          { username: 'nurse', password: 'nurse123', role: 'Nurse' }
        ]
      });
    } finally {
      setLoadingCredentials(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      await dispatch(loginUser({
        username: data.username,
        password: data.password,
        remember_me: data.remember_me
      })).unwrap();

      dispatch(showSuccess('Login successful! Welcome back!'));

      // Redirect to intended page or dashboard
      navigate(from, { replace: true });
    } catch (error) {
      dispatch(showError(error.message || 'Login failed. Please check your credentials.'));
    }
  };

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleUseCredentials = (username, password) => {
    setValue('username', username);
    setValue('password', password);
    dispatch(showSuccess(`Credentials filled: ${username}`));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    dispatch(showSuccess('Copied to clipboard!'));
  };

  const isAccountLocked = loginAttempts >= 5;

  return (
    <>
      <Helmet>
        <title>Login - Kleeoh Enterprise Medical Platform</title>
        <meta name="description" content="Sign in to your Kleeoh account to access your medical practice management platform." />
      </Helmet>

      <Box className="auth-container">
        <Container maxWidth="sm">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Paper className="auth-card">
              <Box className="auth-logo">
                <Typography variant="h3" component="h1" color="primary" gutterBottom>
                  🏥 Kleeoh
                </Typography>
                <Typography variant="h4" className="auth-title">
                  Welcome Back
                </Typography>
                <Typography variant="body1" className="auth-subtitle">
                  Sign in to your medical platform
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                  {loginAttempts > 0 && (
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                      Failed attempts: {loginAttempts}/5
                    </Typography>
                  )}
                </Alert>
              )}

              {isAccountLocked && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                  Account temporarily locked due to multiple failed attempts. Please try again later or reset your password.
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Controller
                      name="username"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Username or Email"
                          error={!!errors.username}
                          helperText={errors.username?.message}
                          disabled={loading || isAccountLocked}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Person color="action" />
                              </InputAdornment>
                            )
                          }}
                          placeholder="Enter your username or email"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Password"
                          type={showPassword ? 'text' : 'password'}
                          error={!!errors.password}
                          helperText={errors.password?.message}
                          disabled={loading || isAccountLocked}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Lock color="action" />
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={handleTogglePassword}
                                  edge="end"
                                  disabled={loading || isAccountLocked}
                                >
                                  {showPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                              </InputAdornment>
                            )
                          }}
                          placeholder="Enter your password"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Controller
                        name="remember_me"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                {...field}
                                checked={field.value}
                                color="primary"
                                disabled={loading || isAccountLocked}
                              />
                            }
                            label="Remember me"
                          />
                        )}
                      />

                      <Link
                        component={RouterLink}
                        to="/forgot-password"
                        color="primary"
                        variant="body2"
                      >
                        Forgot password?
                      </Link>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      size="large"
                      disabled={loading || !isValid || isAccountLocked}
                      sx={{
                        py: 1.5,
                        fontSize: '1rem',
                        fontWeight: 600
                      }}
                    >
                      {loading ? 'Signing in...' : 'Sign In'}
                    </Button>
                  </Grid>
                </Grid>
              </form>

              <Divider sx={{ my: 3 }} />

              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Don't have an account?{' '}
                  <Link component={RouterLink} to="/register" color="primary" fontWeight={600}>
                    Create one here
                  </Link>
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Having trouble signing in?{' '}
                  <Link href="mailto:support@kleeoh.com" color="primary">
                    Contact Support
                  </Link>
                </Typography>
              </Box>

              {/* Demo Credentials for Testing */}
              {import.meta.env.DEV && testCredentials && (
                <Box sx={{ mt: 3 }}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography variant="subtitle2" color="primary">
                        🧪 Test Credentials (Development Only)
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                        Click any credential to auto-fill the login form:
                      </Typography>

                      {Object.entries(testCredentials || {}).map(([category, credentials]) => (
                        <Box key={category} sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" color="primary" gutterBottom>
                            {category}
                          </Typography>
                          <Stack spacing={1}>
                            {(Array.isArray(credentials) ? credentials : []).map((cred, index) => (
                              <Box
                                key={index}
                                sx={{
                                  p: 1.5,
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  borderRadius: 1,
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  '&:hover': {
                                    borderColor: 'primary.main',
                                    bgcolor: 'primary.50'
                                  }
                                }}
                                onClick={() => handleUseCredentials(cred.username, cred.password)}
                              >
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Box>
                                    <Typography variant="body2" fontWeight={600}>
                                      {cred.role}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {cred.org}
                                    </Typography>
                                    <Box sx={{ mt: 0.5 }}>
                                      <Chip
                                        label={cred.username}
                                        size="small"
                                        variant="outlined"
                                        sx={{ mr: 1, fontSize: '0.7rem' }}
                                      />
                                      <Chip
                                        label={cred.password}
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontSize: '0.7rem' }}
                                      />
                                    </Box>
                                  </Box>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      copyToClipboard(`${cred.username} / ${cred.password}`);
                                    }}
                                  >
                                    <ContentCopy fontSize="small" />
                                  </IconButton>
                                </Stack>
                              </Box>
                            ))}
                          </Stack>
                        </Box>
                      ))}

                      <Alert severity="info" sx={{ mt: 2 }}>
                        <Typography variant="caption">
                          💡 <strong>Tip:</strong> Each user type has different access levels based on their organization's subscription tier and role permissions.
                        </Typography>
                      </Alert>
                    </AccordionDetails>
                  </Accordion>
                </Box>
              )}

              {/* Loading state for credentials */}
              {import.meta.env.DEV && loadingCredentials && (
                <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    Loading test credentials...
                  </Typography>
                </Box>
              )}
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </>
  );
};

export default LoginPage;