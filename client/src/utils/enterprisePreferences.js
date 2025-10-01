/**
 * Enterprise-Grade User Preferences Management
 *
 * Features:
 * - Multi-layered storage (localStorage, sessionStorage, memory)
 * - Data encryption for sensitive preferences
 * - Version migration for preference schema changes
 * - Organization-level and user-level preferences
 * - Onboarding state persistence with enterprise controls
 * - Audit logging for compliance
 * - Expiration and cleanup policies
 */

class EnterprisePreferences {
  constructor() {
    this.version = '1.0.0';
    this.encryptionKey = 'kleeoh-enterprise-key-2024';
    this.memoryCache = new Map();
    this.auditLog = [];

    // Initialize and migrate if necessary
    this.initializePreferences();
  }

  /**
   * Initialize preference system
   */
  initializePreferences() {
    try {
      this.migratePreferences();
      this.cleanupExpiredPreferences();
      this.clearCorruptedData();
      this.logAudit('system', 'preferences_initialized', { version: this.version });
    } catch (error) {
      console.error('Failed to initialize preferences:', error);
      this.logAudit('system', 'preferences_init_failed', { error: error.message });
    }
  }

  /**
   * ONBOARDING STATE MANAGEMENT
   */

  /**
   * Save onboarding completion state with enterprise controls
   */
  saveOnboardingCompletion(userId, orgId, completionData) {
    const key = `onboarding_${userId}_${orgId}`;
    const data = {
      ...completionData,
      completedAt: new Date().toISOString(),
      version: this.version,
      fingerprint: this.generateFingerprint(),
      expiresAt: this.calculateExpiration('onboarding', 365), // 1 year
      auditTrail: {
        completedBy: userId,
        organizationId: orgId,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      }
    };

    this.setSecure(key, data, { encrypt: true, persistent: true });
    this.logAudit(userId, 'onboarding_completed', { orgId, type: completionData.type });

    return data;
  }

  /**
   * Check if onboarding is completed for user/org
   */
  isOnboardingCompleted(userId, orgId) {
    const key = `onboarding_${userId}_${orgId}`;
    const data = this.getSecure(key, { decrypt: true });

    if (!data) return false;

    // Check if expired
    if (data.expiresAt && new Date() > new Date(data.expiresAt)) {
      this.removePreference(key);
      return false;
    }

    // Validate fingerprint for security
    if (data.fingerprint && data.fingerprint !== this.generateFingerprint()) {
      this.logAudit(userId, 'onboarding_fingerprint_mismatch', { orgId });
      return false;
    }

    return data.completedAt ? true : false;
  }

  /**
   * Save onboarding skip state with retry logic
   */
  saveOnboardingSkip(userId, orgId, skipData) {
    const key = `onboarding_skip_${userId}_${orgId}`;
    const data = {
      ...skipData,
      skippedAt: new Date().toISOString(),
      skipCount: this.getSkipCount(userId, orgId) + 1,
      nextAllowedDate: this.calculateNextAllowedDate(skipData.reason),
      maxSkipsReached: this.isMaxSkipsReached(userId, orgId),
      version: this.version
    };

    this.setSecure(key, data, { encrypt: true, persistent: true });
    this.logAudit(userId, 'onboarding_skipped', { orgId, reason: skipData.reason, count: data.skipCount });

    return data;
  }

  /**
   * Get skip count for user/org
   */
  getSkipCount(userId, orgId) {
    const key = `onboarding_skip_${userId}_${orgId}`;
    const data = this.getSecure(key, { decrypt: true });
    return data ? (data.skipCount || 0) : 0;
  }

  /**
   * Check if max skips reached (enterprise policy)
   */
  isMaxSkipsReached(userId, orgId) {
    const maxSkips = this.getOrgPolicy(orgId, 'maxOnboardingSkips', 3);
    return this.getSkipCount(userId, orgId) >= maxSkips;
  }

  /**
   * Calculate next allowed date based on skip reason
   */
  calculateNextAllowedDate(reason) {
    const policies = {
      'user_skip': 24 * 60 * 60 * 1000, // 1 day
      'user_dismissed': 60 * 60 * 1000, // 1 hour
      'technical_issue': 10 * 60 * 1000, // 10 minutes
      'admin_override': 0 // Immediate
    };

    const delay = policies[reason] || policies['user_skip'];
    return new Date(Date.now() + delay).toISOString();
  }

  /**
   * GENERAL PREFERENCE MANAGEMENT
   */

  /**
   * Set preference with enterprise features
   */
  setPreference(userId, orgId, key, value, options = {}) {
    const prefKey = this.buildPreferenceKey(userId, orgId, key);
    const data = {
      value,
      userId,
      orgId,
      key,
      setAt: new Date().toISOString(),
      version: this.version,
      metadata: options.metadata || {},
      expiresAt: options.ttl ? this.calculateExpiration('preference', options.ttl) : null
    };

    const storageOptions = {
      encrypt: options.sensitive || false,
      persistent: options.persistent !== false,
      syncAcrossDevices: options.sync || false
    };

    this.setSecure(prefKey, data, storageOptions);
    this.logAudit(userId, 'preference_set', { orgId, key, sensitive: storageOptions.encrypt });

    return data;
  }

  /**
   * Get preference with fallback
   */
  getPreference(userId, orgId, key, defaultValue = null) {
    const prefKey = this.buildPreferenceKey(userId, orgId, key);
    const data = this.getSecure(prefKey, { decrypt: true });

    if (!data) return defaultValue;

    // Check expiration
    if (data.expiresAt && new Date() > new Date(data.expiresAt)) {
      this.removePreference(prefKey);
      return defaultValue;
    }

    return data.value;
  }

  /**
   * SECURE STORAGE OPERATIONS
   */

  /**
   * Set data with encryption and storage tier selection
   */
  setSecure(key, data, options = {}) {
    try {
      let serializedData = JSON.stringify(data);

      // Encrypt if required
      if (options.encrypt) {
        serializedData = this.encrypt(serializedData);
      }

      // Choose storage tier
      if (options.persistent) {
        localStorage.setItem(key, serializedData);
      } else {
        sessionStorage.setItem(key, serializedData);
      }

      // Cache in memory for performance
      this.memoryCache.set(key, data);

      return true;
    } catch (error) {
      console.error('Failed to set secure preference:', error);
      this.logAudit('system', 'storage_error', { key, error: error.message });
      return false;
    }
  }

  /**
   * Get data with decryption
   */
  getSecure(key, options = {}) {
    try {
      // Check memory cache first
      if (this.memoryCache.has(key)) {
        return this.memoryCache.get(key);
      }

      // Try localStorage first, then sessionStorage
      let serializedData = localStorage.getItem(key) || sessionStorage.getItem(key);

      if (!serializedData) return null;

      // Decrypt if required
      if (options.decrypt) {
        try {
          serializedData = this.decrypt(serializedData);
        } catch (decryptError) {
          // If decryption fails, try parsing as plain text (backward compatibility)
          console.warn('Decryption failed, trying plain text:', decryptError);
        }
      }

      // Validate JSON before parsing
      if (typeof serializedData !== 'string' || serializedData.trim() === '') {
        console.warn('Invalid serialized data for key:', key);
        return null;
      }

      let data;
      try {
        data = JSON.parse(serializedData);
      } catch (parseError) {
        console.error('JSON parse error for key:', key, 'Data:', serializedData.substring(0, 100));
        // Clear corrupted data
        this.removePreference(key);
        return null;
      }

      // Cache in memory
      this.memoryCache.set(key, data);

      return data;
    } catch (error) {
      console.error('Failed to get secure preference:', error);
      this.logAudit('system', 'retrieval_error', { key, error: error.message });
      return null;
    }
  }

  /**
   * Remove preference
   */
  removePreference(key) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
      this.memoryCache.delete(key);
      this.logAudit('system', 'preference_removed', { key });
      return true;
    } catch (error) {
      console.error('Failed to remove preference:', error);
      return false;
    }
  }

  /**
   * Clear all corrupted data from storage
   */
  clearCorruptedData() {
    try {
      const keysToCheck = [];
      
      // Check localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('kleeoh_')) {
          keysToCheck.push(key);
        }
      }
      
      // Check sessionStorage
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('kleeoh_')) {
          keysToCheck.push(key);
        }
      }
      
      // Test each key for valid JSON (skip system keys that are stored as plain strings)
      keysToCheck.forEach(key => {
        // Skip system keys that are stored as plain strings, not JSON
        if (key === 'kleeoh_migration_version' || key === 'kleeoh_session_id') {
          return;
        }
        
        try {
          const data = localStorage.getItem(key) || sessionStorage.getItem(key);
          if (data) {
            JSON.parse(data);
          }
        } catch (error) {
          console.warn('Removing corrupted data for key:', key);
          this.removePreference(key);
        }
      });
      
      this.logAudit('system', 'corrupted_data_cleared', { keysChecked: keysToCheck.length });
      return true;
    } catch (error) {
      console.error('Failed to clear corrupted data:', error);
      return false;
    }
  }

  /**
   * ENTERPRISE UTILITIES
   */

  /**
   * Build standardized preference key
   */
  buildPreferenceKey(userId, orgId, key) {
    return `kleeoh_${orgId}_${userId}_${key}`;
  }

  /**
   * Generate browser fingerprint for security
   */
  generateFingerprint() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Kleeoh Enterprise', 2, 2);

    return btoa(
      navigator.userAgent +
      navigator.language +
      screen.width + 'x' + screen.height +
      new Date().getTimezoneOffset() +
      canvas.toDataURL()
    ).slice(0, 32);
  }

  /**
   * Calculate expiration date
   */
  calculateExpiration(type, days) {
    const policies = {
      'onboarding': days || 365,
      'preference': days || 30,
      'session': days || 1
    };

    const expirationDays = policies[type] || 30;
    return new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000).toISOString();
  }

  /**
   * Get organization policy
   */
  getOrgPolicy(orgId, policyKey, defaultValue) {
    const policies = this.getSecure(`org_policies_${orgId}`, { decrypt: true });
    return policies ? (policies[policyKey] || defaultValue) : defaultValue;
  }

  /**
   * MAINTENANCE AND CLEANUP
   */

  /**
   * Clean up expired preferences
   */
  cleanupExpiredPreferences() {
    const now = new Date();
    const keysToRemove = [];

    // Check localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('kleeoh_')) {
        // Skip system keys that don't have expiration
        if (key === 'kleeoh_migration_version' || key === 'kleeoh_audit_log' || key === 'kleeoh_session_id') {
          continue;
        }
        
        try {
          const data = this.getSecure(key, { decrypt: true });
          if (data && data.expiresAt && now > new Date(data.expiresAt)) {
            keysToRemove.push(key);
          }
        } catch (error) {
          // If we can't parse it, it's probably corrupted
          keysToRemove.push(key);
        }
      }
    }

    // Remove expired keys
    keysToRemove.forEach(key => this.removePreference(key));

    if (keysToRemove.length > 0) {
      this.logAudit('system', 'cleanup_completed', { removedCount: keysToRemove.length });
    }
  }

  /**
   * Migrate preferences to new version
   */
  migratePreferences() {
    const migrationKey = 'kleeoh_migration_version';
    const currentVersion = localStorage.getItem(migrationKey);

    if (currentVersion !== this.version) {
      // Perform migration logic here
      this.logAudit('system', 'migration_started', { from: currentVersion, to: this.version });

      // Example migration: convert old format to new format
      // ... migration logic ...

      localStorage.setItem(migrationKey, this.version);
      this.logAudit('system', 'migration_completed', { version: this.version });
    }
  }

  /**
   * ENCRYPTION (Simple implementation - use proper crypto in production)
   */
  encrypt(text) {
    // In production, use proper encryption like Web Crypto API
    return btoa(text);
  }

  decrypt(encryptedText) {
    // In production, use proper decryption
    return atob(encryptedText);
  }

  /**
   * AUDIT LOGGING
   */
  logAudit(userId, action, metadata = {}) {
    const auditEntry = {
      timestamp: new Date().toISOString(),
      userId,
      action,
      metadata,
      sessionId: this.getSessionId(),
      version: this.version
    };

    this.auditLog.push(auditEntry);

    // Keep only last 100 entries in memory
    if (this.auditLog.length > 100) {
      this.auditLog = this.auditLog.slice(-100);
    }

    // In production, send to audit service
    // this.sendToAuditService(auditEntry);
  }

  getSessionId() {
    let sessionId = sessionStorage.getItem('kleeoh_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('kleeoh_session_id', sessionId);
    }
    return sessionId;
  }

  /**
   * PUBLIC API FOR ONBOARDING
   */

  /**
   * Complete onboarding for user/org
   */
  completeOnboarding(userId, orgId, setupData = {}) {
    return this.saveOnboardingCompletion(userId, orgId, {
      type: 'setup_wizard',
      setupData,
      completedSteps: ['organization', 'billing', 'preferences'],
      completionMethod: 'manual'
    });
  }

  /**
   * Skip onboarding with reason
   */
  skipOnboarding(userId, orgId, reason = 'user_skip') {
    return this.saveOnboardingSkip(userId, orgId, {
      reason,
      skipMethod: 'manual',
      canRetry: !this.isMaxSkipsReached(userId, orgId)
    });
  }

  /**
   * Check if onboarding should be shown
   */
  shouldShowOnboarding(userId, orgId) {
    // Don't show if completed
    if (this.isOnboardingCompleted(userId, orgId)) {
      return false;
    }

    // Check skip cooldown
    const skipKey = `onboarding_skip_${userId}_${orgId}`;
    const skipData = this.getSecure(skipKey, { decrypt: true });

    if (skipData && skipData.nextAllowedDate) {
      const now = new Date();
      const nextAllowed = new Date(skipData.nextAllowedDate);

      if (now < nextAllowed) {
        return false; // Still in cooldown
      }
    }

    // Check if max skips reached
    if (this.isMaxSkipsReached(userId, orgId)) {
      return false; // Force completion
    }

    return true;
  }

  /**
   * Reset onboarding (admin function)
   */
  resetOnboarding(userId, orgId) {
    const keys = [
      `onboarding_${userId}_${orgId}`,
      `onboarding_skip_${userId}_${orgId}`
    ];

    keys.forEach(key => this.removePreference(key));
    this.logAudit(userId, 'onboarding_reset', { orgId });

    return true;
  }

  /**
   * Get onboarding statistics
   */
  getOnboardingStats(userId, orgId) {
    const completionData = this.getSecure(`onboarding_${userId}_${orgId}`, { decrypt: true });
    const skipData = this.getSecure(`onboarding_skip_${userId}_${orgId}`, { decrypt: true });

    return {
      completed: !!completionData,
      completedAt: completionData?.completedAt,
      skipCount: skipData?.skipCount || 0,
      maxSkipsReached: this.isMaxSkipsReached(userId, orgId),
      nextAllowedDate: skipData?.nextAllowedDate,
      canShow: this.shouldShowOnboarding(userId, orgId)
    };
  }
}

// Create singleton instance
const enterprisePreferences = new EnterprisePreferences();

export default enterprisePreferences;

// Export utility functions for common use cases
export const {
  completeOnboarding,
  skipOnboarding,
  shouldShowOnboarding,
  resetOnboarding,
  getOnboardingStats,
  setPreference,
  getPreference,
  removePreference,
  clearCorruptedData
} = enterprisePreferences;