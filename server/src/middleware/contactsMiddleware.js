const { Pool } = require('pg');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

// Database connection
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'kleeoh',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

// Rate limiting for contact endpoints
const contactRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many contact requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const emergencyContactRateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 50, // limit each IP to 50 requests per windowMs for emergency contacts
    message: {
        success: false,
        message: 'Too many emergency contact requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Validation rules for staff directory
const validateStaffCreation = [
    body('employee_id')
        .isLength({ min: 3, max: 50 })
        .withMessage('Employee ID must be between 3 and 50 characters')
        .matches(/^[A-Za-z0-9\-_]+$/)
        .withMessage('Employee ID can only contain letters, numbers, hyphens, and underscores'),

    body('first_name')
        .isLength({ min: 1, max: 100 })
        .withMessage('First name is required and must be less than 100 characters')
        .trim()
        .escape(),

    body('last_name')
        .isLength({ min: 1, max: 100 })
        .withMessage('Last name is required and must be less than 100 characters')
        .trim()
        .escape(),

    body('middle_name')
        .optional()
        .isLength({ max: 100 })
        .withMessage('Middle name must be less than 100 characters')
        .trim()
        .escape(),

    body('email')
        .isEmail()
        .withMessage('Must be a valid email address')
        .normalizeEmail(),

    body('primary_phone')
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Primary phone must be a valid phone number'),

    body('secondary_phone')
        .optional()
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Secondary phone must be a valid phone number'),

    body('mobile_phone')
        .optional()
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Mobile phone must be a valid phone number'),

    body('role')
        .isIn(['doctor', 'nurse', 'administrator', 'technician', 'pharmacist', 'receptionist', 'security', 'maintenance', 'other'])
        .withMessage('Role must be a valid staff role'),

    body('title')
        .optional()
        .isLength({ max: 100 })
        .withMessage('Title must be less than 100 characters')
        .trim()
        .escape(),

    body('department_id')
        .optional()
        .isUUID()
        .withMessage('Department ID must be a valid UUID'),

    body('office_location')
        .optional()
        .isLength({ max: 200 })
        .withMessage('Office location must be less than 200 characters')
        .trim()
        .escape(),

    body('extension')
        .optional()
        .matches(/^[\d]{1,10}$/)
        .withMessage('Extension must be numeric and up to 10 digits'),

    body('availability_status')
        .optional()
        .isIn(['available', 'busy', 'away', 'offline', 'on_call', 'break'])
        .withMessage('Availability status must be valid'),
];

// Validation rules for emergency contacts
const validateEmergencyContactCreation = [
    body('contact_type')
        .isIn(['hospital', 'fire_department', 'police', 'ambulance', 'poison_control', 'security', 'utility', 'vendor', 'government', 'other'])
        .withMessage('Contact type must be valid'),

    body('category')
        .isIn(['emergency_medical', 'emergency_fire', 'emergency_police', 'emergency_general', 'utility_emergency', 'security', 'vendor_critical', 'government_health', 'other'])
        .withMessage('Category must be valid'),

    body('priority_level')
        .isInt({ min: 1, max: 5 })
        .withMessage('Priority level must be between 1 and 5'),

    body('organization_name')
        .isLength({ min: 1, max: 200 })
        .withMessage('Organization name is required and must be less than 200 characters')
        .trim()
        .escape(),

    body('contact_person')
        .optional()
        .isLength({ max: 200 })
        .withMessage('Contact person name must be less than 200 characters')
        .trim()
        .escape(),

    body('primary_phone')
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Primary phone must be a valid phone number'),

    body('secondary_phone')
        .optional()
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Secondary phone must be a valid phone number'),

    body('emergency_line')
        .optional()
        .matches(/^\+?[\d\s\-\(\)]{10,20}$/)
        .withMessage('Emergency line must be a valid phone number'),

    body('email')
        .optional()
        .isEmail()
        .withMessage('Must be a valid email address')
        .normalizeEmail(),

    body('emergency_email')
        .optional()
        .isEmail()
        .withMessage('Must be a valid email address')
        .normalizeEmail(),

    body('website_url')
        .optional()
        .isURL()
        .withMessage('Must be a valid URL'),

    body('response_time_minutes')
        .optional()
        .isInt({ min: 1, max: 1440 })
        .withMessage('Response time must be between 1 and 1440 minutes'),
];

// Permission-based middleware
const checkContactPermissions = (requiredPermission) => {
    return async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }

            // Check user permissions in database
            const permissionQuery = `
                SELECT p.permission_name
                FROM user_permissions up
                JOIN permissions p ON up.permission_id = p.id
                WHERE up.user_id = $1 AND up.is_active = true
            `;

            const permissionResult = await pool.query(permissionQuery, [userId]);
            const userPermissions = permissionResult.rows.map(row => row.permission_name);

            // Check if user has required permission or is admin
            if (!userPermissions.includes(requiredPermission) && !userPermissions.includes('admin')) {
                return res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions for this operation'
                });
            }

            next();
        } catch (error) {
            console.error('Error checking permissions:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    };
};

// Audit logging middleware
const auditContactAction = (action) => {
    return async (req, res, next) => {
        try {
            const originalSend = res.send;
            res.send = function(data) {
                // Log the action after successful response
                if (res.statusCode < 400) {
                    logAuditAction(req, action, res.statusCode);
                }
                return originalSend.call(this, data);
            };
            next();
        } catch (error) {
            console.error('Error in audit middleware:', error);
            next();
        }
    };
};

// Audit log function
const logAuditAction = async (req, action, statusCode) => {
    try {
        const auditData = {
            user_id: req.user?.id,
            action: action,
            resource_type: 'contact',
            resource_id: req.params?.id || null,
            ip_address: req.ip,
            user_agent: req.get('User-Agent'),
            request_method: req.method,
            request_path: req.path,
            request_body: req.method !== 'GET' ? JSON.stringify(req.body) : null,
            response_status: statusCode,
            timestamp: new Date()
        };

        const query = `
            INSERT INTO audit_logs
            (user_id, action, resource_type, resource_id, ip_address, user_agent,
             request_method, request_path, request_body, response_status, timestamp)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `;

        const values = Object.values(auditData);
        await pool.query(query, values);
    } catch (error) {
        console.error('Error logging audit action:', error);
    }
};

// Input sanitization middleware
const sanitizeContactInput = (req, res, next) => {
    try {
        // Sanitize common fields
        if (req.body.first_name) req.body.first_name = req.body.first_name.trim();
        if (req.body.last_name) req.body.last_name = req.body.last_name.trim();
        if (req.body.organization_name) req.body.organization_name = req.body.organization_name.trim();
        if (req.body.contact_person) req.body.contact_person = req.body.contact_person.trim();
        if (req.body.notes) req.body.notes = req.body.notes.trim();

        // Remove potentially harmful characters
        const cleanPhoneNumber = (phone) => {
            return phone ? phone.replace(/[^\d\s\-\(\)\+]/g, '') : phone;
        };

        if (req.body.primary_phone) req.body.primary_phone = cleanPhoneNumber(req.body.primary_phone);
        if (req.body.secondary_phone) req.body.secondary_phone = cleanPhoneNumber(req.body.secondary_phone);
        if (req.body.mobile_phone) req.body.mobile_phone = cleanPhoneNumber(req.body.mobile_phone);
        if (req.body.emergency_line) req.body.emergency_line = cleanPhoneNumber(req.body.emergency_line);

        next();
    } catch (error) {
        console.error('Error sanitizing input:', error);
        res.status(500).json({
            success: false,
            message: 'Input processing error'
        });
    }
};

// Validation error handler
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

// Contact existence verification middleware
const verifyContactExists = (contactType) => {
    return async (req, res, next) => {
        try {
            const { id } = req.params;
            let query;

            if (contactType === 'staff') {
                query = 'SELECT id FROM staff_directory WHERE id = $1 AND is_active = true';
            } else if (contactType === 'emergency') {
                query = 'SELECT id FROM emergency_contacts WHERE id = $1 AND is_active = true';
            } else {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid contact type'
                });
            }

            const result = await pool.query(query, [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: `${contactType} contact not found`
                });
            }

            next();
        } catch (error) {
            console.error('Error verifying contact existence:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    };
};

// Data encryption/decryption for sensitive fields
const encryptSensitiveData = (req, res, next) => {
    try {
        // In a production environment, you would encrypt sensitive fields like:
        // - Phone numbers
        // - Email addresses
        // - Personal information
        // For this example, we'll just mark which fields should be encrypted

        const sensitiveFields = ['primary_phone', 'secondary_phone', 'mobile_phone', 'email', 'emergency_line'];

        // Mark fields for encryption (actual encryption would happen here)
        req.sensitiveFields = sensitiveFields;

        next();
    } catch (error) {
        console.error('Error processing sensitive data:', error);
        res.status(500).json({
            success: false,
            message: 'Data processing error'
        });
    }
};

// Response filtering middleware to remove sensitive data based on user permissions
const filterSensitiveResponse = (req, res, next) => {
    const originalJson = res.json;

    res.json = function(data) {
        try {
            // Check if user has permission to view sensitive data
            const canViewSensitive = req.user?.permissions?.includes('view_sensitive_contacts');

            if (!canViewSensitive && data.data) {
                const filteredData = Array.isArray(data.data) ? data.data : [data.data];

                filteredData.forEach(item => {
                    if (item) {
                        // Remove or mask sensitive fields for unauthorized users
                        if (item.primary_phone) item.primary_phone = item.primary_phone.replace(/\d(?=\d{4})/g, '*');
                        if (item.secondary_phone) item.secondary_phone = item.secondary_phone.replace(/\d(?=\d{4})/g, '*');
                        if (item.email) item.email = item.email.replace(/(.{2})(.*)(@.*)/, '$1***$3');
                        if (item.emergency_line) item.emergency_line = item.emergency_line.replace(/\d(?=\d{4})/g, '*');
                    }
                });

                data.data = Array.isArray(data.data) ? filteredData : filteredData[0];
            }

            return originalJson.call(this, data);
        } catch (error) {
            console.error('Error filtering response:', error);
            return originalJson.call(this, data);
        }
    };

    next();
};

// Cache management middleware
const cacheControl = (req, res, next) => {
    // Set cache headers based on the type of request
    if (req.method === 'GET') {
        if (req.path.includes('/emergency/priority/')) {
            // Emergency contacts should have shorter cache time
            res.set('Cache-Control', 'public, max-age=300'); // 5 minutes
        } else {
            // Regular staff directory can be cached longer
            res.set('Cache-Control', 'public, max-age=1800'); // 30 minutes
        }
    } else {
        // No cache for POST, PUT, DELETE operations
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    }

    next();
};

module.exports = {
    contactRateLimit,
    emergencyContactRateLimit,
    validateStaffCreation,
    validateEmergencyContactCreation,
    handleValidationErrors,
    checkContactPermissions,
    auditContactAction,
    sanitizeContactInput,
    verifyContactExists,
    encryptSensitiveData,
    filterSensitiveResponse,
    cacheControl
};