import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001';

class ContactService {
    constructor() {
        this.api = axios.create({
            baseURL: `${API_BASE_URL}/api/contacts`,
            timeout: 30000,
        });

        // Add request interceptor for authentication
        this.api.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('authToken');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        // Add response interceptor for error handling
        this.api.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    // Handle unauthorized access
                    localStorage.removeItem('authToken');
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        );
    }

    // STAFF DIRECTORY METHODS

    async getStaffDirectory(filters = {}) {
        try {
            const params = new URLSearchParams();

            Object.keys(filters).forEach(key => {
                if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
                    params.append(key, filters[key]);
                }
            });

            const response = await this.api.get(`/staff?${params.toString()}`);
            return {
                success: true,
                data: response.data.data,
                pagination: response.data.pagination,
                message: 'Staff directory retrieved successfully'
            };
        } catch (error) {
            console.error('Error fetching staff directory:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch staff directory',
                error: error.response?.data || error.message
            };
        }
    }

    async getStaffMember(id) {
        try {
            const response = await this.api.get(`/staff/${id}`);
            return {
                success: true,
                data: response.data.data,
                message: 'Staff member retrieved successfully'
            };
        } catch (error) {
            console.error('Error fetching staff member:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch staff member',
                error: error.response?.data || error.message
            };
        }
    }

    async createStaffMember(staffData) {
        try {
            const response = await this.api.post('/staff', staffData);
            return {
                success: true,
                data: response.data.data,
                message: 'Staff member created successfully'
            };
        } catch (error) {
            console.error('Error creating staff member:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to create staff member',
                error: error.response?.data || error.message
            };
        }
    }

    async updateStaffMember(id, updates) {
        try {
            const response = await this.api.put(`/staff/${id}`, updates);
            return {
                success: true,
                data: response.data.data,
                message: 'Staff member updated successfully'
            };
        } catch (error) {
            console.error('Error updating staff member:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to update staff member',
                error: error.response?.data || error.message
            };
        }
    }

    async updateStaffAvailability(id, availabilityData) {
        try {
            const response = await this.api.patch(`/staff/${id}/availability`, availabilityData);
            return {
                success: true,
                data: response.data.data,
                message: 'Staff availability updated successfully'
            };
        } catch (error) {
            console.error('Error updating staff availability:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to update staff availability',
                error: error.response?.data || error.message
            };
        }
    }

    async deleteStaffMember(id) {
        try {
            const response = await this.api.delete(`/staff/${id}`);
            return {
                success: true,
                data: response.data.data,
                message: 'Staff member deleted successfully'
            };
        } catch (error) {
            console.error('Error deleting staff member:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to delete staff member',
                error: error.response?.data || error.message
            };
        }
    }

    async searchStaff(searchTerm, filters = {}) {
        try {
            const searchFilters = {
                ...filters,
                search: searchTerm,
                limit: filters.limit || 50
            };
            return await this.getStaffDirectory(searchFilters);
        } catch (error) {
            console.error('Error searching staff:', error);
            return {
                success: false,
                message: 'Failed to search staff directory',
                error: error.message
            };
        }
    }

    async getOnCallStaff() {
        try {
            return await this.getStaffDirectory({ on_call_only: true, limit: 100 });
        } catch (error) {
            console.error('Error fetching on-call staff:', error);
            return {
                success: false,
                message: 'Failed to fetch on-call staff',
                error: error.message
            };
        }
    }

    async getStaffByDepartment(departmentId) {
        try {
            return await this.getStaffDirectory({ department: departmentId, limit: 100 });
        } catch (error) {
            console.error('Error fetching staff by department:', error);
            return {
                success: false,
                message: 'Failed to fetch staff by department',
                error: error.message
            };
        }
    }

    async getStaffByRole(role) {
        try {
            return await this.getStaffDirectory({ role: role, limit: 100 });
        } catch (error) {
            console.error('Error fetching staff by role:', error);
            return {
                success: false,
                message: 'Failed to fetch staff by role',
                error: error.message
            };
        }
    }

    // EMERGENCY CONTACTS METHODS

    async getEmergencyContacts(filters = {}) {
        try {
            const params = new URLSearchParams();

            Object.keys(filters).forEach(key => {
                if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
                    params.append(key, filters[key]);
                }
            });

            const response = await this.api.get(`/emergency?${params.toString()}`);
            return {
                success: true,
                data: response.data.data,
                pagination: response.data.pagination,
                message: 'Emergency contacts retrieved successfully'
            };
        } catch (error) {
            console.error('Error fetching emergency contacts:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch emergency contacts',
                error: error.response?.data || error.message
            };
        }
    }

    async getEmergencyContactsByPriority(priorityLevel) {
        try {
            const response = await this.api.get(`/emergency/priority/${priorityLevel}`);
            return {
                success: true,
                data: response.data.data,
                message: 'Priority emergency contacts retrieved successfully'
            };
        } catch (error) {
            console.error('Error fetching priority emergency contacts:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch priority emergency contacts',
                error: error.response?.data || error.message
            };
        }
    }

    async createEmergencyContact(contactData) {
        try {
            const response = await this.api.post('/emergency', contactData);
            return {
                success: true,
                data: response.data.data,
                message: 'Emergency contact created successfully'
            };
        } catch (error) {
            console.error('Error creating emergency contact:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to create emergency contact',
                error: error.response?.data || error.message
            };
        }
    }

    async updateEmergencyContact(id, updates) {
        try {
            const response = await this.api.put(`/emergency/${id}`, updates);
            return {
                success: true,
                data: response.data.data,
                message: 'Emergency contact updated successfully'
            };
        } catch (error) {
            console.error('Error updating emergency contact:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to update emergency contact',
                error: error.response?.data || error.message
            };
        }
    }

    async verifyEmergencyContact(id, isVerified) {
        try {
            const response = await this.api.patch(`/emergency/${id}/verify`, { is_verified: isVerified });
            return {
                success: true,
                data: response.data.data,
                message: 'Emergency contact verification updated successfully'
            };
        } catch (error) {
            console.error('Error verifying emergency contact:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to verify emergency contact',
                error: error.response?.data || error.message
            };
        }
    }

    async searchEmergencyContacts(searchTerm, filters = {}) {
        try {
            const searchFilters = {
                ...filters,
                search: searchTerm,
                limit: filters.limit || 50
            };
            return await this.getEmergencyContacts(searchFilters);
        } catch (error) {
            console.error('Error searching emergency contacts:', error);
            return {
                success: false,
                message: 'Failed to search emergency contacts',
                error: error.message
            };
        }
    }

    async getEmergencyContactsByType(contactType) {
        try {
            return await this.getEmergencyContacts({ contact_type: contactType, limit: 100 });
        } catch (error) {
            console.error('Error fetching emergency contacts by type:', error);
            return {
                success: false,
                message: 'Failed to fetch emergency contacts by type',
                error: error.message
            };
        }
    }

    async getEmergencyContactsByCategory(category) {
        try {
            return await this.getEmergencyContacts({ category: category, limit: 100 });
        } catch (error) {
            console.error('Error fetching emergency contacts by category:', error);
            return {
                success: false,
                message: 'Failed to fetch emergency contacts by category',
                error: error.message
            };
        }
    }

    // FAVORITES METHODS

    async getFavoriteContacts() {
        try {
            const response = await this.api.get('/favorites');
            return {
                success: true,
                data: response.data.data,
                message: 'Favorite contacts retrieved successfully'
            };
        } catch (error) {
            console.error('Error fetching favorite contacts:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to fetch favorite contacts',
                error: error.response?.data || error.message
            };
        }
    }

    async addToFavorites(contactType, contactId, favoriteName, displayOrder = 0) {
        try {
            const response = await this.api.post('/favorites', {
                contact_type: contactType,
                contact_id: contactId,
                favorite_name: favoriteName,
                display_order: displayOrder
            });
            return {
                success: true,
                data: response.data.data,
                message: 'Contact added to favorites successfully'
            };
        } catch (error) {
            console.error('Error adding to favorites:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to add contact to favorites',
                error: error.response?.data || error.message
            };
        }
    }

    async removeFromFavorites(favoriteId) {
        try {
            const response = await this.api.delete(`/favorites/${favoriteId}`);
            return {
                success: true,
                message: 'Contact removed from favorites successfully'
            };
        } catch (error) {
            console.error('Error removing from favorites:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to remove contact from favorites',
                error: error.response?.data || error.message
            };
        }
    }

    // USAGE LOGGING METHODS

    async logContactUsage(contactType, contactId, actionType, methodUsed, responseReceived, responseTime, successStatus, notes) {
        try {
            const response = await this.api.post('/usage-log', {
                contact_type: contactType,
                contact_id: contactId,
                action_type: actionType,
                method_used: methodUsed,
                response_received: responseReceived,
                response_time: responseTime,
                success_status: successStatus,
                notes: notes
            });
            return {
                success: true,
                data: response.data.data,
                message: 'Contact usage logged successfully'
            };
        } catch (error) {
            console.error('Error logging contact usage:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to log contact usage',
                error: error.response?.data || error.message
            };
        }
    }

    // UTILITY METHODS

    formatPhoneNumber(phoneNumber) {
        if (!phoneNumber) return '';

        // Remove all non-numeric characters
        const cleaned = phoneNumber.replace(/\D/g, '');

        // Format based on length
        if (cleaned.length === 10) {
            return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
        } else if (cleaned.length === 11 && cleaned[0] === '1') {
            return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
        } else {
            return phoneNumber; // Return original if format not recognized
        }
    }

    validatePhoneNumber(phoneNumber) {
        if (!phoneNumber) return false;
        const phoneRegex = /^\+?[\d\s\-\(\)]{10,20}$/;
        return phoneRegex.test(phoneNumber);
    }

    validateEmail(email) {
        if (!email) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    getContactTypeDisplayName(contactType) {
        const displayNames = {
            'hospital': 'Hospital',
            'fire_department': 'Fire Department',
            'police': 'Police',
            'ambulance': 'Ambulance',
            'poison_control': 'Poison Control',
            'security': 'Security',
            'utility': 'Utility',
            'vendor': 'Vendor',
            'government': 'Government',
            'other': 'Other'
        };
        return displayNames[contactType] || contactType;
    }

    getStaffRoleDisplayName(role) {
        const displayNames = {
            'doctor': 'Doctor',
            'nurse': 'Nurse',
            'administrator': 'Administrator',
            'technician': 'Technician',
            'pharmacist': 'Pharmacist',
            'receptionist': 'Receptionist',
            'security': 'Security',
            'maintenance': 'Maintenance',
            'other': 'Other'
        };
        return displayNames[role] || role;
    }

    getAvailabilityStatusDisplayName(status) {
        const displayNames = {
            'available': 'Available',
            'busy': 'Busy',
            'away': 'Away',
            'offline': 'Offline',
            'on_call': 'On Call',
            'break': 'On Break'
        };
        return displayNames[status] || status;
    }

    getAvailabilityStatusColor(status) {
        const colors = {
            'available': '#4caf50',    // Green
            'busy': '#ff9800',        // Orange
            'away': '#2196f3',        // Blue
            'offline': '#9e9e9e',     // Grey
            'on_call': '#f44336',     // Red
            'break': '#ffeb3b'        // Yellow
        };
        return colors[status] || '#9e9e9e';
    }

    getPriorityLevelDisplayName(level) {
        const displayNames = {
            1: 'Critical',
            2: 'High',
            3: 'Medium',
            4: 'Low',
            5: 'Information'
        };
        return displayNames[level] || `Level ${level}`;
    }

    getPriorityLevelColor(level) {
        const colors = {
            1: '#f44336',  // Red - Critical
            2: '#ff9800',  // Orange - High
            3: '#ffeb3b',  // Yellow - Medium
            4: '#4caf50',  // Green - Low
            5: '#2196f3'   // Blue - Information
        };
        return colors[level] || '#9e9e9e';
    }

    async exportContactsToCSV(contactType, filters = {}) {
        try {
            let data;
            if (contactType === 'staff') {
                const result = await this.getStaffDirectory({ ...filters, limit: 10000 });
                data = result.data;
            } else if (contactType === 'emergency') {
                const result = await this.getEmergencyContacts({ ...filters, limit: 10000 });
                data = result.data;
            } else {
                throw new Error('Invalid contact type for export');
            }

            if (!data || data.length === 0) {
                return {
                    success: false,
                    message: 'No data available for export'
                };
            }

            // Convert to CSV format
            const headers = Object.keys(data[0]).join(',');
            const rows = data.map(item =>
                Object.values(item).map(value =>
                    typeof value === 'string' && value.includes(',') ? `"${value}"` : value
                ).join(',')
            );

            const csvContent = [headers, ...rows].join('\n');

            // Create and download file
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${contactType}_contacts_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            return {
                success: true,
                message: 'Contacts exported successfully'
            };
        } catch (error) {
            console.error('Error exporting contacts:', error);
            return {
                success: false,
                message: 'Failed to export contacts',
                error: error.message
            };
        }
    }
}

export default new ContactService();