const express = require('express');
const router = express.Router();

// Mock database for development - will be replaced with real PostgreSQL connection
const mockStaffData = [
    {
        id: '1',
        employee_id: 'EMP001',
        first_name: 'John',
        last_name: 'Smith',
        middle_name: 'David',
        title: 'Chief Medical Officer',
        role: 'doctor',
        department_id: '1',
        department_name: 'Cardiology',
        primary_phone: '+1-555-0101',
        secondary_phone: '+1-555-0102',
        mobile_phone: '+1-555-0103',
        email: 'john.smith@hospital.com',
        office_location: 'Building A, Floor 3',
        extension: '3001',
        availability_status: 'available',
        is_on_call: false,
        profile_image_url: null,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '2',
        employee_id: 'EMP002',
        first_name: 'Sarah',
        last_name: 'Johnson',
        middle_name: 'Marie',
        title: 'Senior Nurse',
        role: 'nurse',
        department_id: '2',
        department_name: 'Emergency',
        primary_phone: '+1-555-0201',
        secondary_phone: '+1-555-0202',
        mobile_phone: '+1-555-0203',
        email: 'sarah.johnson@hospital.com',
        office_location: 'Building B, Floor 1',
        extension: '1001',
        availability_status: 'on_call',
        is_on_call: true,
        profile_image_url: null,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '3',
        employee_id: 'EMP003',
        first_name: 'Michael',
        last_name: 'Davis',
        middle_name: 'Robert',
        title: 'Senior Pharmacist',
        role: 'pharmacist',
        department_id: '3',
        department_name: 'Pharmacy',
        primary_phone: '+1-555-0301',
        secondary_phone: '+1-555-0302',
        mobile_phone: '+1-555-0303',
        email: 'michael.davis@hospital.com',
        office_location: 'Building C, Floor 1',
        extension: '2001',
        availability_status: 'busy',
        is_on_call: false,
        profile_image_url: null,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '4',
        employee_id: 'EMP004',
        first_name: 'Lisa',
        last_name: 'Wilson',
        middle_name: 'Ann',
        title: 'Lab Technician',
        role: 'technician',
        department_id: '4',
        department_name: 'Laboratory',
        primary_phone: '+1-555-0401',
        secondary_phone: '+1-555-0402',
        mobile_phone: '+1-555-0403',
        email: 'lisa.wilson@hospital.com',
        office_location: 'Building B, Floor 2',
        extension: '2501',
        availability_status: 'available',
        is_on_call: false,
        profile_image_url: null,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '5',
        employee_id: 'EMP005',
        first_name: 'David',
        last_name: 'Brown',
        middle_name: 'James',
        title: 'Receptionist',
        role: 'receptionist',
        department_id: '5',
        department_name: 'Administration',
        primary_phone: '+1-555-0501',
        secondary_phone: '+1-555-0502',
        mobile_phone: '+1-555-0503',
        email: 'david.brown@hospital.com',
        office_location: 'Building A, Floor 1',
        extension: '1000',
        availability_status: 'available',
        is_on_call: false,
        profile_image_url: null,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString()
    }
];

const mockEmergencyData = [
    {
        id: '1',
        contact_type: 'hospital',
        category: 'emergency_medical',
        priority_level: 1,
        organization_name: 'City General Hospital',
        department: 'Emergency Department',
        contact_person: 'Dr. Michael Brown',
        title: 'Emergency Department Chief',
        primary_phone: '+1-911-0001',
        emergency_line: '+1-911-0000',
        email: 'emergency@citygeneral.com',
        response_time_minutes: 5,
        is_verified: true,
        verification_date: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '2',
        contact_type: 'fire_department',
        category: 'emergency_fire',
        priority_level: 1,
        organization_name: 'City Fire Department',
        department: 'Emergency Response',
        contact_person: 'Chief Williams',
        title: 'Fire Chief',
        primary_phone: '+1-911-0002',
        emergency_line: '+1-911',
        email: 'chief@cityfire.gov',
        response_time_minutes: 8,
        is_verified: true,
        verification_date: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '3',
        contact_type: 'police',
        category: 'emergency_police',
        priority_level: 1,
        organization_name: 'City Police Department',
        department: 'Emergency Response Unit',
        contact_person: 'Chief Anderson',
        title: 'Police Chief',
        primary_phone: '+1-911-0003',
        emergency_line: '+1-911',
        email: 'chief@citypolice.gov',
        response_time_minutes: 10,
        is_verified: true,
        verification_date: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '4',
        contact_type: 'ambulance',
        category: 'emergency_medical',
        priority_level: 2,
        organization_name: 'Metro Ambulance Service',
        department: 'Emergency Medical Services',
        contact_person: 'Director Thompson',
        title: 'EMS Director',
        primary_phone: '+1-911-0004',
        emergency_line: '+1-911-1000',
        email: 'director@metroems.com',
        response_time_minutes: 12,
        is_verified: true,
        verification_date: new Date().toISOString(),
        created_at: new Date().toISOString()
    },
    {
        id: '5',
        contact_type: 'poison_control',
        category: 'emergency_medical',
        priority_level: 2,
        organization_name: 'National Poison Control Center',
        department: 'Poison Information',
        contact_person: 'Dr. Martinez',
        title: 'Medical Director',
        primary_phone: '+1-800-222-1222',
        emergency_line: '+1-800-222-1222',
        email: 'info@poisoncontrol.org',
        response_time_minutes: 2,
        is_verified: true,
        verification_date: new Date().toISOString(),
        created_at: new Date().toISOString()
    }
];

// Authentication middleware - simplified for development
const authenticateUser = async (req, res, next) => {
    try {
        // For development, we'll use mock authentication
        req.user = { id: 'user-123', org_id: 'org-456' };
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
};

// STAFF DIRECTORY ROUTES

// Get all staff members with filtering and pagination
router.get('/staff', authenticateUser, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            search,
            role,
            availability_status
        } = req.query;

        let filteredStaff = [...mockStaffData];

        // Apply search filter
        if (search) {
            filteredStaff = filteredStaff.filter(staff =>
                staff.first_name.toLowerCase().includes(search.toLowerCase()) ||
                staff.last_name.toLowerCase().includes(search.toLowerCase()) ||
                staff.email.toLowerCase().includes(search.toLowerCase()) ||
                staff.employee_id.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Apply role filter
        if (role) {
            filteredStaff = filteredStaff.filter(staff => staff.role === role);
        }

        // Apply availability filter
        if (availability_status) {
            filteredStaff = filteredStaff.filter(staff => staff.availability_status === availability_status);
        }

        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedStaff = filteredStaff.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedStaff,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filteredStaff.length,
                totalPages: Math.ceil(filteredStaff.length / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching staff:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get single staff member by ID
router.get('/staff/:id', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const staff = mockStaffData.find(s => s.id === id);

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff member not found'
            });
        }

        res.json({
            success: true,
            data: staff
        });
    } catch (error) {
        console.error('Error fetching staff member:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Create new staff member
router.post('/staff', authenticateUser, async (req, res) => {
    try {
        const staffData = req.body;
        const newId = (mockStaffData.length + 1).toString();

        const newStaff = {
            id: newId,
            ...staffData,
            created_at: new Date().toISOString(),
            last_seen: new Date().toISOString()
        };

        mockStaffData.push(newStaff);

        res.status(201).json({
            success: true,
            data: newStaff,
            message: 'Staff member created successfully'
        });
    } catch (error) {
        console.error('Error creating staff member:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update staff member
router.put('/staff/:id', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const staffIndex = mockStaffData.findIndex(s => s.id === id);

        if (staffIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Staff member not found'
            });
        }

        mockStaffData[staffIndex] = {
            ...mockStaffData[staffIndex],
            ...updates,
            updated_at: new Date().toISOString()
        };

        res.json({
            success: true,
            data: mockStaffData[staffIndex],
            message: 'Staff member updated successfully'
        });
    } catch (error) {
        console.error('Error updating staff member:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// EMERGENCY CONTACTS ROUTES

// Get all emergency contacts with filtering
router.get('/emergency', authenticateUser, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            search,
            contact_type,
            priority_level
        } = req.query;

        let filteredContacts = [...mockEmergencyData];

        // Apply search filter
        if (search) {
            filteredContacts = filteredContacts.filter(contact =>
                contact.organization_name.toLowerCase().includes(search.toLowerCase()) ||
                contact.contact_person.toLowerCase().includes(search.toLowerCase()) ||
                contact.department.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Apply contact type filter
        if (contact_type) {
            filteredContacts = filteredContacts.filter(contact => contact.contact_type === contact_type);
        }

        // Apply priority filter
        if (priority_level) {
            filteredContacts = filteredContacts.filter(contact => contact.priority_level <= parseInt(priority_level));
        }

        // Sort by priority level
        filteredContacts.sort((a, b) => a.priority_level - b.priority_level);

        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedContacts = filteredContacts.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedContacts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filteredContacts.length,
                totalPages: Math.ceil(filteredContacts.length / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching emergency contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get emergency contacts by priority
router.get('/emergency/priority/:level', authenticateUser, async (req, res) => {
    try {
        const { level } = req.params;
        const priorityContacts = mockEmergencyData
            .filter(contact => contact.priority_level <= parseInt(level))
            .sort((a, b) => a.priority_level - b.priority_level);

        res.json({
            success: true,
            data: priorityContacts
        });
    } catch (error) {
        console.error('Error fetching priority emergency contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Create new emergency contact
router.post('/emergency', authenticateUser, async (req, res) => {
    try {
        const contactData = req.body;
        const newId = (mockEmergencyData.length + 1).toString();

        const newContact = {
            id: newId,
            ...contactData,
            created_at: new Date().toISOString(),
            verification_date: new Date().toISOString(),
            is_verified: false
        };

        mockEmergencyData.push(newContact);

        res.status(201).json({
            success: true,
            data: newContact,
            message: 'Emergency contact created successfully'
        });
    } catch (error) {
        console.error('Error creating emergency contact:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update emergency contact
router.put('/emergency/:id', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const contactIndex = mockEmergencyData.findIndex(c => c.id === id);

        if (contactIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Emergency contact not found'
            });
        }

        mockEmergencyData[contactIndex] = {
            ...mockEmergencyData[contactIndex],
            ...updates,
            updated_at: new Date().toISOString()
        };

        res.json({
            success: true,
            data: mockEmergencyData[contactIndex],
            message: 'Emergency contact updated successfully'
        });
    } catch (error) {
        console.error('Error updating emergency contact:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get user's favorite contacts (mock implementation)
router.get('/favorites', authenticateUser, async (req, res) => {
    try {
        // Mock favorites - in real implementation, this would come from database
        const favorites = [
            {
                id: '1',
                contact_type: 'staff',
                contact_id: '1',
                favorite_name: 'Dr. John Smith',
                contact_details: {
                    id: '1',
                    name: 'John Smith',
                    title: 'Chief Medical Officer',
                    department: 'Cardiology',
                    phone: '+1-555-0101',
                    email: 'john.smith@hospital.com'
                }
            }
        ];

        res.json({
            success: true,
            data: favorites
        });
    } catch (error) {
        console.error('Error fetching favorites:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Add contact to favorites
router.post('/favorites', authenticateUser, async (req, res) => {
    try {
        const { contact_type, contact_id, favorite_name } = req.body;

        // Mock implementation - would save to database in real app
        const newFavorite = {
            id: Date.now().toString(),
            contact_type,
            contact_id,
            favorite_name,
            added_at: new Date().toISOString()
        };

        res.status(201).json({
            success: true,
            data: newFavorite,
            message: 'Contact added to favorites successfully'
        });
    } catch (error) {
        console.error('Error adding to favorites:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;