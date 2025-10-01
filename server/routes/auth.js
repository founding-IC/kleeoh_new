/**
 * Authentication routes for Kleeoh Enterprise Medical Platform
 * Includes login, logout, token refresh, and profile management
 */

import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import featureFlagService from '../services/featureFlagService.js';
import { requireFeatureFlag, injectFeatureFlags } from '../middleware/featureFlag.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'kleeoh-dev-secret-key';
const JWT_EXPIRES_IN = '15m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

// Mock authentication for development
router.post('/login/mock', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Mock user validation
    if (username === 'admin' && password === 'Admin123!') {
      // Generate tokens
      const accessToken = jwt.sign(
        {
          userId: 1,
          orgId: 1,
          username: 'admin',
          role: 'admin',
          tokenType: 'access'
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      const refreshToken = jwt.sign(
        {
          userId: 1,
          orgId: 1,
          tokenType: 'refresh'
        },
        JWT_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
      );

      // Get user's feature flags
      const featureFlags = await featureFlagService.getOrgFeatureFlags(1);

      // Mock user profile
      const userProfile = {
        id: 1,
        username: 'admin',
        email: 'admin@testorg.com',
        firstName: 'Test',
        lastName: 'Admin',
        role: 'admin',
        orgId: 1,
        orgName: 'Test Organization',
        lastLogin: new Date().toISOString()
      };

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: userProfile,
          tokens: {
            accessToken,
            refreshToken,
            expiresIn: JWT_EXPIRES_IN
          },
          featureFlags
        }
      });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Username or password is incorrect'
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed',
      message: 'An error occurred during login'
    });
  }
});

// Real authentication (production)
router.post('/login', async (req, res) => {
  try {
    const { username, password, orgCode } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Missing credentials',
        message: 'Username and password are required'
      });
    }

    // Get user from database
    const userQuery = `
      SELECT u.*, o.org_name, o.subscription_tier
      FROM users u
      JOIN organizations o ON u.org_id = o.id
      WHERE u.username = $1 AND u.status = 'active'
      ${orgCode ? 'AND o.org_code = $3' : ''}
    `;

    const params = orgCode ? [username, password, orgCode] : [username];
    const result = await query(userQuery, params);

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Username, password, or organization code is incorrect'
      });
    }

    const user = result.rows[0];

    // Verify password
    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Username or password is incorrect'
      });
    }

    // Generate tokens
    const accessToken = jwt.sign(
      {
        userId: user.id,
        orgId: user.org_id,
        username: user.username,
        role: user.role,
        tokenType: 'access'
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const refreshToken = jwt.sign(
      {
        userId: user.id,
        orgId: user.org_id,
        tokenType: 'refresh'
      },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    );

    // Update last login
    await query(
      'UPDATE users SET last_login = NOW() WHERE id = $1',
      [user.id]
    );

    // Get user's feature flags
    const featureFlags = await featureFlagService.getOrgFeatureFlags(user.org_id);

    // Prepare user profile (remove sensitive data)
    const userProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      orgId: user.org_id,
      orgName: user.org_name,
      subscriptionTier: user.subscription_tier,
      lastLogin: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userProfile,
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: JWT_EXPIRES_IN
        },
        featureFlags
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed',
      message: 'An error occurred during login'
    });
  }
});

// Token refresh
router.post('/refresh-token', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'No refresh token',
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    if (decoded.tokenType !== 'refresh') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token type',
        message: 'Token is not a refresh token'
      });
    }

    // Get updated user info
    const userResult = await query(
      `SELECT u.*, o.org_name, o.subscription_tier
       FROM users u
       JOIN organizations o ON u.org_id = o.id
       WHERE u.id = $1 AND u.status = 'active'`,
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        message: 'User account may have been deactivated'
      });
    }

    const user = userResult.rows[0];

    // Generate new access token
    const newAccessToken = jwt.sign(
      {
        userId: user.id,
        orgId: user.org_id,
        username: user.username,
        role: user.role,
        tokenType: 'access'
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Get updated feature flags
    const featureFlags = await featureFlagService.getOrgFeatureFlags(user.org_id);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: newAccessToken,
        expiresIn: JWT_EXPIRES_IN,
        featureFlags
      }
    });

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Refresh token expired',
        message: 'Please log in again'
      });
    }

    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      error: 'Token refresh failed',
      message: 'An error occurred while refreshing token'
    });
  }
});

// JWT verification middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'No access token',
      message: 'Access token is required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: 'Invalid token',
        message: 'Access token is invalid or expired'
      });
    }

    if (decoded.tokenType !== 'access') {
      return res.status(403).json({
        success: false,
        error: 'Invalid token type',
        message: 'Token is not an access token'
      });
    }

    req.user = {
      id: decoded.userId,
      org_id: decoded.orgId,
      username: decoded.username,
      role: decoded.role
    };
    next();
  });
};

// Get current user profile
router.get('/profile', authenticateToken, injectFeatureFlags, async (req, res) => {
  try {
    const userResult = await query(
      `SELECT u.*, o.org_name, o.subscription_tier
       FROM users u
       JOIN organizations o ON u.org_id = o.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: 'User profile not found'
      });
    }

    const user = userResult.rows[0];
    const userProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      orgId: user.org_id,
      orgName: user.org_name,
      subscriptionTier: user.subscription_tier,
      lastLogin: user.last_login,
      joinedAt: user.created_at
    };

    res.json({
      success: true,
      data: {
        user: userProfile,
        featureFlags: req.featureFlags
      }
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Profile fetch failed',
      message: 'An error occurred while fetching profile'
    });
  }
});

// Logout
router.post('/logout', authenticateToken, (req, res) => {
  // In a production system, you would invalidate the token in a blacklist
  // For now, we'll just return success and let the client handle token removal
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// Change password
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Missing passwords',
        message: 'Current password and new password are required'
      });
    }

    // Get current user
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const user = userResult.rows[0];

    // Verify current password
    const passwordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid current password',
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, password_changed_at = NOW() WHERE id = $2',
      [newPasswordHash, req.user.id]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({
      success: false,
      error: 'Password change failed',
      message: 'An error occurred while changing password'
    });
  }
});

export { authenticateToken };
export default router;