# Production Configuration Template

## Environment Variables for Production

Create a `.env` file in the `server/` directory with these variables:

```bash
# Application
NODE_ENV=production
PORT=5001
APP_VERSION=1.0.0

# Database Configuration (AWS RDS)
DB_HOST=your-rds-endpoint.amazonaws.com
DB_PORT=5432
DB_NAME=kleeoh_production
DB_USER=kleeoh_user
DB_PASSWORD=your-secure-database-password

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=30d

# CORS Configuration
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# AWS Configuration
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
S3_BUCKET_NAME=kleeoh-patient-documents

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# SMS Configuration
SMS_API_KEY=your-sms-api-key
SMS_SENDER_ID=KLEEOH

# Monitoring
LOG_LEVEL=info
ENABLE_METRICS=true
```

## Frontend Environment Variables

Create a `.env.production` file in the `client/` directory:

```bash
# API Configuration
VITE_API_URL=https://api.yourdomain.com
VITE_APP_VERSION=1.0.0

# Google Places API (Optional)
VITE_GOOGLE_PLACES_API_KEY=your-google-places-api-key

# Analytics (Optional)
VITE_GOOGLE_ANALYTICS_ID=your-ga-id
```

## Security Checklist

- [ ] Use strong, unique passwords
- [ ] Enable RDS encryption at rest
- [ ] Configure VPC security groups
- [ ] Set up SSL certificates
- [ ] Enable CloudWatch logging
- [ ] Configure backup retention
- [ ] Set up monitoring alerts
- [ ] Enable MFA for AWS account
- [ ] Regular security updates
- [ ] Data encryption in transit
