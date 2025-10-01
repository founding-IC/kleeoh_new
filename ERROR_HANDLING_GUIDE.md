# Enterprise-Grade Error Handling Guide

This guide provides comprehensive documentation for the enterprise-grade error handling system implemented in the Kleeoh Medical Platform.

## Overview

The error handling system provides:
- **Standardized error codes** across frontend and backend
- **User-friendly error messages** with actionable guidance
- **Comprehensive error tracking** and analytics
- **Automatic retry mechanisms** for recoverable errors
- **Security-aware error handling** with appropriate logging
- **Production-ready error responses** with proper HTTP status codes

## Backend Error System

### Error Codes Structure

All backend errors follow a standardized format with the following properties:

```javascript
{
  code: 'AUTH_1001',           // Unique error code
  message: 'Invalid credentials', // Technical message
  userMessage: 'The username or password...', // User-friendly message
  statusCode: 401,             // HTTP status code
  category: 'authentication',  // Error category
  severity: 'medium',          // Error severity
  retryable: true,             // Whether error can be retried
  supportContact: false        // Whether to show support contact
}
```

### Error Categories

1. **Authentication Errors (1000-1999)**
   - `AUTH_1001`: Invalid credentials
   - `AUTH_1002`: Account locked
   - `AUTH_1003`: Account suspended
   - `AUTH_1004`: Account inactive
   - `AUTH_1005`: Token expired
   - `AUTH_1006`: Invalid token
   - `AUTH_1007`: Refresh token expired
   - `AUTH_1008`: Invalid refresh token

2. **Registration Errors (2000-2999)**
   - `REG_2001`: Username taken
   - `REG_2002`: Email already registered
   - `REG_2003`: Invalid email format
   - `REG_2004`: Weak password
   - `REG_2005`: Invalid username format
   - `REG_2006`: Organization not found
   - `REG_2007`: Organization inactive

3. **Validation Errors (3000-3999)**
   - `VAL_3001`: Input validation failed
   - `VAL_3002`: Required field missing
   - `VAL_3003`: Invalid phone format

4. **Security Errors (4000-4999)**
   - `SEC_4001`: Rate limit exceeded
   - `SEC_4002`: Suspicious activity
   - `SEC_4003`: IP blocked
   - `SEC_4004`: Device not trusted

5. **System Errors (5000-5999)**
   - `SYS_5001`: Internal server error
   - `SYS_5002`: Database error
   - `SYS_5003`: Service unavailable

6. **Permission Errors (6000-6999)**
   - `PERM_6001`: Insufficient permissions
   - `PERM_6002`: Subscription limit exceeded
   - `PERM_6003`: Feature not available

### Usage Examples

#### Creating Error Responses

```javascript
import { createErrorResponse, createValidationErrorResponse } from '../utils/errorCodes.js';

// Simple error response
const { statusCode, response } = createErrorResponse('INVALID_CREDENTIALS', {
  timing_ms: Date.now() - startTime,
  request_id: requestId
});
return res.status(statusCode).json(response);

// Validation error response
const { statusCode, response } = createValidationErrorResponse(validationErrors, {
  timing_ms: Date.now() - startTime,
  request_id: requestId
});
return res.status(statusCode).json(response);

// Security error response
const { statusCode, response } = createSecurityErrorResponse('SUSPICIOUS_ACTIVITY', {
  riskLevel: securityAnalysis.risk_level,
  deviceFingerprint,
  ipAddress: clientInfo.ip_address
});
return res.status(statusCode).json(response);
```

#### Enhanced Authentication Controller

The enhanced authentication controller (`authControllerEnhanced.js`) provides:

- **Comprehensive input validation** with detailed error messages
- **Security risk analysis** with appropriate blocking mechanisms
- **Database constraint handling** with specific error mapping
- **Performance monitoring** with timing analytics
- **Audit logging** for security events

## Frontend Error System

### Error Handler Class

The `ErrorHandler` class provides:

```javascript
import { errorHandler } from '../utils/errorHandler';

// Handle API errors
const result = await authService.login(credentials);
if (!result.success) {
  const frontendError = errorHandler.handleApiError(result.error, {
    endpoint: '/auth/login',
    action: 'login'
  });
  // Display error to user
}
```

### Error Display Components

#### ErrorDisplay Component

```jsx
import ErrorDisplay from '../components/ui/ErrorDisplay';

<ErrorDisplay
  error={frontendError}
  onRetry={() => handleRetry()}
  onDismiss={() => handleDismiss()}
  onContactSupport={() => handleContactSupport()}
  showDetails={true}
  autoHide={false}
/>
```

#### ErrorNotification Component

```jsx
import { ErrorNotificationManager } from '../components/ui/ErrorNotification';

<ErrorNotificationManager
  errors={activeErrors}
  onRetry={(error) => handleRetry(error)}
  onDismiss={(errorId) => handleDismiss(errorId)}
  onContactSupport={(error) => handleContactSupport(error)}
  position="bottom-right"
  maxNotifications={3}
/>
```

### React Hook Usage

```javascript
import { useErrorHandler } from '../utils/errorHandler';

const MyComponent = () => {
  const { handleError, shouldRetry, recordRetry } = useErrorHandler();
  
  const handleApiCall = async () => {
    try {
      const result = await api.call();
      return result;
    } catch (error) {
      const frontendError = handleError(error, { endpoint: '/api/endpoint' });
      
      if (shouldRetry(frontendError, { endpoint: '/api/endpoint' })) {
        recordRetry(frontendError, { endpoint: '/api/endpoint' });
        // Show retry option to user
      }
      
      return { success: false, error: frontendError };
    }
  };
};
```

## Error Response Examples

### Login Error Responses

#### Invalid Credentials
```json
{
  "success": false,
  "error": {
    "code": "AUTH_1001",
    "message": "Invalid username or password",
    "userMessage": "The username or password you entered is incorrect. Please check your credentials and try again.",
    "category": "authentication",
    "severity": "medium",
    "retryable": true,
    "supportContact": false,
    "timestamp": "2024-01-15T10:30:00.000Z"
  },
  "timing_ms": 245,
  "request_id": "req_1705312200000_abc123"
}
```

#### Account Locked
```json
{
  "success": false,
  "error": {
    "code": "AUTH_1002",
    "message": "Account temporarily locked",
    "userMessage": "Your account has been temporarily locked due to multiple failed login attempts. Please try again in 30 minutes or contact support.",
    "category": "security",
    "severity": "high",
    "retryable": true,
    "supportContact": true,
    "lockoutDuration": 30,
    "timestamp": "2024-01-15T10:30:00.000Z"
  },
  "timing_ms": 156,
  "request_id": "req_1705312200000_def456"
}
```

### Registration Error Responses

#### Username Taken
```json
{
  "success": false,
  "error": {
    "code": "REG_2001",
    "message": "Username already exists",
    "userMessage": "This username is already taken. Please choose a different username.",
    "category": "validation",
    "severity": "low",
    "retryable": true,
    "supportContact": false,
    "timestamp": "2024-01-15T10:30:00.000Z"
  },
  "timing_ms": 89,
  "request_id": "req_1705312200000_ghi789"
}
```

#### Validation Failed
```json
{
  "success": false,
  "error": {
    "code": "VAL_3001",
    "message": "Input validation failed",
    "userMessage": "Please check your input and try again.",
    "category": "validation",
    "severity": "low",
    "retryable": true,
    "supportContact": false,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "details": [
      {
        "field": "password",
        "message": "Password must contain at least one special character",
        "value": "password123"
      },
      {
        "field": "mobile_primary",
        "message": "Please enter a valid phone number",
        "value": "123"
      }
    ]
  },
  "timing_ms": 12,
  "request_id": "req_1705312200000_jkl012"
}
```

## Security Considerations

### Error Information Disclosure

- **Production**: Generic error messages to prevent information disclosure
- **Development**: Detailed error messages for debugging
- **Security Events**: Comprehensive logging for audit trails

### Rate Limiting

- **Authentication endpoints**: 10 requests per 15 minutes
- **Sensitive operations**: 5 requests per 15 minutes
- **Automatic blocking**: High-risk IP addresses and devices

### Audit Logging

All authentication events are logged with:
- User identification
- IP address and location
- Device fingerprint
- Security risk assessment
- Timing analytics
- Error details

## Best Practices

### Backend

1. **Always use standardized error codes**
2. **Include timing information** for performance monitoring
3. **Log security events** with appropriate severity
4. **Validate input thoroughly** before processing
5. **Handle database constraints** gracefully
6. **Provide actionable error messages**

### Frontend

1. **Handle all API errors** consistently
2. **Show user-friendly messages** with clear actions
3. **Implement retry mechanisms** for recoverable errors
4. **Track error analytics** for monitoring
5. **Provide support contact** for critical errors
6. **Auto-hide non-critical errors** to reduce noise

### Testing

1. **Test all error scenarios** thoroughly
2. **Verify error messages** are user-friendly
3. **Check retry mechanisms** work correctly
4. **Validate security logging** captures events
5. **Test rate limiting** behavior
6. **Verify error analytics** collection

## Monitoring and Analytics

### Error Metrics

- Error frequency by code and category
- Response times for error scenarios
- User retry behavior
- Support contact rates
- Security event patterns

### Alerting

- High-severity errors trigger immediate alerts
- Rate limit violations require investigation
- Security events need real-time monitoring
- Performance degradation alerts

### Dashboards

- Real-time error monitoring
- Error trend analysis
- User experience metrics
- Security event overview
- Performance impact assessment

## Support Integration

### Error Escalation

1. **Low severity**: Auto-hide after delay
2. **Medium severity**: Show with retry option
3. **High severity**: Show with support contact
4. **Critical severity**: Immediate support escalation

### Support Information

- Error code and details
- User context and session
- Request timing and performance
- Device and location information
- Error history and patterns

This comprehensive error handling system ensures a professional, secure, and user-friendly experience while providing detailed insights for monitoring and improvement.
