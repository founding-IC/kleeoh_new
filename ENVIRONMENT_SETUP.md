# Environment Variables Setup

## Frontend (Vite) Environment Variables

Create a `.env.local` file in the `client/` directory with the following variables:

```bash
# API Configuration
VITE_API_URL=http://localhost:5001/api

# Application Version
VITE_APP_VERSION=1.0.0

# Google Places API (Optional - for address autocomplete)
VITE_GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
```

## Backend Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kleeoh_enterprise
DB_USER=postgres
DB_PASSWORD=password

# JWT Configuration
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=30d

# Application Configuration
NODE_ENV=development
PORT=5001
APP_VERSION=1.0.0

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Important Notes

1. **Vite Environment Variables**: Must be prefixed with `VITE_` to be accessible in the browser
2. **Development vs Production**: Vite automatically sets `import.meta.env.DEV` and `import.meta.env.PROD`
3. **Security**: Never commit `.env` files to version control
4. **API URLs**: Make sure the frontend API URL matches your backend server port

## Quick Setup

1. Copy the environment variables above to the appropriate `.env` files
2. Update the values according to your setup
3. Restart both frontend and backend servers
