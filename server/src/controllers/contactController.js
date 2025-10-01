import { sequelize } from '../config/database.js';
import { DataTypes, Op } from 'sequelize';

// Contact Management Models
const Contact = sequelize.define('Contact', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },

  // Basic Information
  contact_type: {
    type: DataTypes.ENUM('internal', 'external', 'vendor', 'supplier', 'patient_family', 'referring_doctor', 'consultant', 'emergency', 'government', 'insurance'),
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('doctor', 'nurse', 'admin', 'technician', 'vendor', 'supplier', 'patient', 'family', 'emergency', 'consultant', 'government', 'insurance', 'other'),
    allowNull: false
  },

  // Personal Details
  title: { type: DataTypes.ENUM('Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.', 'Er.', 'CA', 'Adv.'), defaultValue: 'Mr.' },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  middle_name: { type: DataTypes.STRING(100) },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  display_name: { type: DataTypes.STRING(255) },
  nickname: { type: DataTypes.STRING(100) },

  // Professional Information
  designation: { type: DataTypes.STRING(200) },
  department: { type: DataTypes.STRING(200) },
  specialization: { type: DataTypes.STRING(500) },
  qualification: { type: DataTypes.STRING(500) },
  experience_years: { type: DataTypes.INTEGER },
  license_number: { type: DataTypes.STRING(100) },
  registration_number: { type: DataTypes.STRING(100) },

  // Organization Details
  organization_name: { type: DataTypes.STRING(300) },
  organization_type: { type: DataTypes.STRING(100) },
  organization_address: { type: DataTypes.TEXT },
  website: { type: DataTypes.STRING(255) },

  // Contact Information
  mobile_primary: { type: DataTypes.STRING(15), allowNull: false },
  mobile_secondary: { type: DataTypes.STRING(15) },
  phone_office: { type: DataTypes.STRING(15) },
  phone_home: { type: DataTypes.STRING(15) },
  extension: { type: DataTypes.STRING(10) },

  email_primary: { type: DataTypes.STRING(255) },
  email_secondary: { type: DataTypes.STRING(255) },
  email_office: { type: DataTypes.STRING(255) },

  // Address Information
  address_office: { type: DataTypes.JSON },
  address_home: { type: DataTypes.JSON },
  address_clinic: { type: DataTypes.JSON },

  // Emergency Contact Details
  emergency_relationship: { type: DataTypes.STRING(100) },
  emergency_priority: { type: DataTypes.ENUM('primary', 'secondary', 'tertiary'), defaultValue: 'primary' },
  availability_hours: { type: DataTypes.JSON },
  response_time_expected: { type: DataTypes.STRING(50) },

  // Social & Communication Preferences
  preferred_communication: { type: DataTypes.ENUM('mobile', 'phone', 'email', 'whatsapp', 'sms'), defaultValue: 'mobile' },
  communication_restrictions: { type: DataTypes.JSON },
  social_profiles: { type: DataTypes.JSON },

  // Professional Network
  referring_capabilities: { type: DataTypes.JSON },
  consultation_fee: { type: DataTypes.DECIMAL(10,2) },
  consultation_mode: { type: DataTypes.JSON },
  accepts_referrals: { type: DataTypes.BOOLEAN, defaultValue: false },

  // Business Information
  tax_id: { type: DataTypes.STRING(50) },
  payment_terms: { type: DataTypes.STRING(100) },
  credit_limit: { type: DataTypes.DECIMAL(12,2) },
  vendor_code: { type: DataTypes.STRING(50) },
  supplier_rating: { type: DataTypes.DECIMAL(3,2) },

  // Relationship & History
  relationship_start_date: { type: DataTypes.DATE },
  last_interaction_date: { type: DataTypes.DATE },
  interaction_frequency: { type: DataTypes.ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'as_needed') },
  relationship_strength: { type: DataTypes.ENUM('strong', 'medium', 'weak'), defaultValue: 'medium' },

  // Analytics & Tracking
  total_interactions: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_referrals_sent: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_referrals_received: { type: DataTypes.INTEGER, defaultValue: 0 },
  average_response_time: { type: DataTypes.INTEGER },
  reliability_score: { type: DataTypes.DECIMAL(4,2) },

  // Tags & Categories
  tags: { type: DataTypes.JSON },
  custom_fields: { type: DataTypes.JSON },
  internal_notes: { type: DataTypes.TEXT },
  public_notes: { type: DataTypes.TEXT },

  // Privacy & Access
  visibility_level: { type: DataTypes.ENUM('public', 'department', 'role_restricted', 'private'), defaultValue: 'department' },
  access_permissions: { type: DataTypes.JSON },
  data_sharing_consent: { type: DataTypes.BOOLEAN, defaultValue: false },

  // Status & Management
  status: { type: DataTypes.ENUM('active', 'inactive', 'blocked', 'pending_verification'), defaultValue: 'active' },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  verification_date: { type: DataTypes.DATE },
  verified_by: { type: DataTypes.BIGINT },

  // Metadata
  created_by: { type: DataTypes.BIGINT, allowNull: false },
  last_updated_by: { type: DataTypes.BIGINT },
  source: { type: DataTypes.ENUM('manual', 'import', 'api', 'referral', 'auto_generated'), defaultValue: 'manual' }
});

const ContactGroup = sequelize.define('ContactGroup', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },

  group_name: { type: DataTypes.STRING(200), allowNull: false },
  group_type: { type: DataTypes.ENUM('department', 'specialty', 'location', 'vendor_category', 'emergency_level', 'custom'), allowNull: false },
  description: { type: DataTypes.TEXT },

  auto_assignment_rules: { type: DataTypes.JSON },
  notification_settings: { type: DataTypes.JSON },
  escalation_rules: { type: DataTypes.JSON },

  visibility: { type: DataTypes.ENUM('public', 'restricted', 'private'), defaultValue: 'public' },
  access_roles: { type: DataTypes.JSON },

  created_by: { type: DataTypes.BIGINT, allowNull: false },
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' }
});

const ContactGroupMember = sequelize.define('ContactGroupMember', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },
  group_id: { type: DataTypes.BIGINT, allowNull: false },

  role_in_group: { type: DataTypes.STRING(100) },
  priority_level: { type: DataTypes.INTEGER, defaultValue: 1 },
  notification_enabled: { type: DataTypes.BOOLEAN, defaultValue: true },

  added_by: { type: DataTypes.BIGINT, allowNull: false },
  added_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

const ContactInteraction = sequelize.define('ContactInteraction', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },

  interaction_type: {
    type: DataTypes.ENUM('call', 'email', 'meeting', 'referral', 'consultation', 'emergency', 'business', 'social', 'other'),
    allowNull: false
  },
  interaction_date: { type: DataTypes.DATE, allowNull: false },
  duration_minutes: { type: DataTypes.INTEGER },

  subject: { type: DataTypes.STRING(300) },
  summary: { type: DataTypes.TEXT },
  outcome: { type: DataTypes.ENUM('successful', 'partial', 'failed', 'pending', 'follow_up_required') },
  follow_up_required: { type: DataTypes.BOOLEAN, defaultValue: false },
  follow_up_date: { type: DataTypes.DATE },

  initiated_by: { type: DataTypes.ENUM('us', 'them'), allowNull: false },
  participants: { type: DataTypes.JSON },

  patient_id: { type: DataTypes.BIGINT },
  appointment_id: { type: DataTypes.BIGINT },
  referral_id: { type: DataTypes.BIGINT },

  communication_method: { type: DataTypes.STRING(50) },
  communication_quality: { type: DataTypes.ENUM('excellent', 'good', 'average', 'poor') },
  response_time_minutes: { type: DataTypes.INTEGER },

  attachments: { type: DataTypes.JSON },
  documents_shared: { type: DataTypes.JSON },

  satisfaction_rating: { type: DataTypes.DECIMAL(3,2) },
  effectiveness_score: { type: DataTypes.DECIMAL(3,2) },

  recorded_by: { type: DataTypes.BIGINT, allowNull: false },
  private_notes: { type: DataTypes.TEXT }
});

const EmergencyContact = sequelize.define('EmergencyContact', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },

  emergency_type: {
    type: DataTypes.ENUM('medical', 'fire', 'police', 'technical', 'administrative', 'security', 'utilities', 'vendor', 'regulatory'),
    allowNull: false
  },
  priority_level: { type: DataTypes.INTEGER, allowNull: false },

  available_24x7: { type: DataTypes.BOOLEAN, defaultValue: false },
  availability_schedule: { type: DataTypes.JSON },
  backup_contact_id: { type: DataTypes.BIGINT },

  expected_response_time: { type: DataTypes.STRING(50) },
  escalation_time: { type: DataTypes.INTEGER },
  escalation_contact_id: { type: DataTypes.BIGINT },

  contact_methods: { type: DataTypes.JSON },
  emergency_numbers: { type: DataTypes.JSON },

  contact_protocol: { type: DataTypes.TEXT },
  escalation_protocol: { type: DataTypes.TEXT },
  special_instructions: { type: DataTypes.TEXT },

  coverage_areas: { type: DataTypes.JSON },
  location_restrictions: { type: DataTypes.JSON },

  last_contacted: { type: DataTypes.DATE },
  average_response_time: { type: DataTypes.INTEGER },
  total_emergency_calls: { type: DataTypes.INTEGER, defaultValue: 0 },
  successful_responses: { type: DataTypes.INTEGER, defaultValue: 0 },

  status: { type: DataTypes.ENUM('active', 'inactive', 'temporarily_unavailable'), defaultValue: 'active' },
  last_verified: { type: DataTypes.DATE },
  verification_frequency: { type: DataTypes.ENUM('weekly', 'monthly', 'quarterly'), defaultValue: 'monthly' }
});

// Sync models with database
await sequelize.sync({ alter: true });

class ContactController {
  // === CONTACT MANAGEMENT ===

  async getAllContacts(req, res) {
    try {
      const orgId = req.user.org_id;
      const {
        page = 1,
        limit = 50,
        search,
        contact_type,
        category,
        department,
        status = 'active',
        sort_by = 'first_name',
        sort_order = 'ASC'
      } = req.query;

      const offset = (page - 1) * limit;
      let whereClause = { org_id: orgId };

      // Apply filters
      if (status) whereClause.status = status;
      if (contact_type) whereClause.contact_type = contact_type;
      if (category) whereClause.category = category;
      if (department) whereClause.department = department;

      // Search functionality
      if (search) {
        whereClause[Op.or] = [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { mobile_primary: { [Op.like]: `%${search}%` } },
          { email_primary: { [Op.iLike]: `%${search}%` } },
          { organization_name: { [Op.iLike]: `%${search}%` } },
          { designation: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows: contacts } = await Contact.findAndCountAll({
        where: whereClause,
        order: [[sort_by, sort_order.toUpperCase()]],
        limit: parseInt(limit),
        offset: parseInt(offset),
        attributes: { exclude: ['internal_notes', 'private_notes'] } // Hide sensitive data
      });

      // Calculate statistics
      const stats = await this.getContactStatistics(orgId);

      res.json({
        success: true,
        data: {
          contacts,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(count / limit)
          },
          statistics: stats
        }
      });
    } catch (error) {
      console.error('Error fetching contacts:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getContactById(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const contact = await Contact.findOne({
        where: { id, org_id: orgId }
      });

      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }

      // Get recent interactions
      const recentInteractions = await ContactInteraction.findAll({
        where: { contact_id: id, org_id: orgId },
        order: [['interaction_date', 'DESC']],
        limit: 10
      });

      // Get emergency contact details if applicable
      let emergencyDetails = null;
      if (contact.contact_type === 'emergency') {
        emergencyDetails = await EmergencyContact.findOne({
          where: { contact_id: id, org_id: orgId }
        });
      }

      res.json({
        success: true,
        data: {
          contact,
          recent_interactions: recentInteractions,
          emergency_details: emergencyDetails
        }
      });
    } catch (error) {
      console.error('Error fetching contact:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createContact(req, res) {
    try {
      const orgId = req.user.org_id;
      const userId = req.user.id;

      // Generate display name if not provided
      const displayName = req.body.display_name ||
        `${req.body.title || ''} ${req.body.first_name} ${req.body.last_name}`.trim();

      const contactData = {
        ...req.body,
        org_id: orgId,
        display_name: displayName,
        created_by: userId,
        last_updated_by: userId
      };

      const contact = await Contact.create(contactData);

      // If it's an emergency contact, create emergency details
      if (req.body.contact_type === 'emergency' && req.body.emergency_details) {
        await EmergencyContact.create({
          ...req.body.emergency_details,
          org_id: orgId,
          contact_id: contact.id
        });
      }

      res.status(201).json({
        success: true,
        data: contact,
        message: 'Contact created successfully'
      });
    } catch (error) {
      console.error('Error creating contact:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateContact(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;
      const userId = req.user.id;

      const contact = await Contact.findOne({
        where: { id, org_id: orgId }
      });

      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }

      // Update display name if name fields changed
      if (req.body.first_name || req.body.last_name || req.body.title) {
        const firstName = req.body.first_name || contact.first_name;
        const lastName = req.body.last_name || contact.last_name;
        const title = req.body.title || contact.title;
        req.body.display_name = `${title || ''} ${firstName} ${lastName}`.trim();
      }

      await contact.update({
        ...req.body,
        last_updated_by: userId
      });

      res.json({
        success: true,
        data: contact,
        message: 'Contact updated successfully'
      });
    } catch (error) {
      console.error('Error updating contact:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async deleteContact(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const contact = await Contact.findOne({
        where: { id, org_id: orgId }
      });

      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }

      // Soft delete by changing status
      await contact.update({ status: 'inactive' });

      res.json({
        success: true,
        message: 'Contact deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting contact:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // === EMERGENCY CONTACTS ===

  async getEmergencyContacts(req, res) {
    try {
      const orgId = req.user.org_id;
      const { emergency_type, priority_level } = req.query;

      let whereClause = { org_id: orgId, status: 'active' };
      let emergencyWhere = { org_id: orgId, status: 'active' };

      if (emergency_type) emergencyWhere.emergency_type = emergency_type;
      if (priority_level) emergencyWhere.priority_level = priority_level;

      const emergencyContacts = await EmergencyContact.findAll({
        where: emergencyWhere,
        include: [{
          model: Contact,
          where: whereClause,
          required: true
        }],
        order: [['priority_level', 'ASC']]
      });

      res.json({
        success: true,
        data: emergencyContacts
      });
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createEmergencyContact(req, res) {
    try {
      const orgId = req.user.org_id;
      const { contact_id, ...emergencyData } = req.body;

      // Verify contact exists and belongs to organization
      const contact = await Contact.findOne({
        where: { id: contact_id, org_id: orgId }
      });

      if (!contact) {
        return res.status(404).json({ success: false, error: 'Contact not found' });
      }

      const emergencyContact = await EmergencyContact.create({
        ...emergencyData,
        org_id: orgId,
        contact_id
      });

      res.status(201).json({
        success: true,
        data: emergencyContact,
        message: 'Emergency contact created successfully'
      });
    } catch (error) {
      console.error('Error creating emergency contact:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // === CONTACT GROUPS ===

  async getContactGroups(req, res) {
    try {
      const orgId = req.user.org_id;
      const { group_type, status = 'active' } = req.query;

      let whereClause = { org_id: orgId };
      if (status) whereClause.status = status;
      if (group_type) whereClause.group_type = group_type;

      const groups = await ContactGroup.findAll({
        where: whereClause,
        include: [{
          model: ContactGroupMember,
          include: [{ model: Contact }]
        }],
        order: [['group_name', 'ASC']]
      });

      res.json({
        success: true,
        data: groups
      });
    } catch (error) {
      console.error('Error fetching contact groups:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createContactGroup(req, res) {
    try {
      const orgId = req.user.org_id;
      const userId = req.user.id;

      const group = await ContactGroup.create({
        ...req.body,
        org_id: orgId,
        created_by: userId
      });

      res.status(201).json({
        success: true,
        data: group,
        message: 'Contact group created successfully'
      });
    } catch (error) {
      console.error('Error creating contact group:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // === INTERACTIONS ===

  async recordInteraction(req, res) {
    try {
      const orgId = req.user.org_id;
      const userId = req.user.id;

      const interaction = await ContactInteraction.create({
        ...req.body,
        org_id: orgId,
        recorded_by: userId
      });

      // Update contact's last interaction date
      await Contact.update(
        {
          last_interaction_date: new Date(),
          total_interactions: sequelize.literal('total_interactions + 1')
        },
        { where: { id: req.body.contact_id, org_id: orgId } }
      );

      res.status(201).json({
        success: true,
        data: interaction,
        message: 'Interaction recorded successfully'
      });
    } catch (error) {
      console.error('Error recording interaction:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // === ADVANCED SEARCH ===

  async advancedSearch(req, res) {
    try {
      const orgId = req.user.org_id;
      const {
        query,
        filters = {},
        sort_by = 'relevance',
        limit = 50
      } = req.body;

      let whereClause = { org_id: orgId, status: 'active' };

      // Apply advanced filters
      if (filters.contact_types?.length) {
        whereClause.contact_type = { [Op.in]: filters.contact_types };
      }
      if (filters.categories?.length) {
        whereClause.category = { [Op.in]: filters.categories };
      }
      if (filters.departments?.length) {
        whereClause.department = { [Op.in]: filters.departments };
      }

      // Full-text search across multiple fields
      if (query) {
        whereClause[Op.or] = [
          { first_name: { [Op.iLike]: `%${query}%` } },
          { last_name: { [Op.iLike]: `%${query}%` } },
          { display_name: { [Op.iLike]: `%${query}%` } },
          { mobile_primary: { [Op.like]: `%${query}%` } },
          { email_primary: { [Op.iLike]: `%${query}%` } },
          { organization_name: { [Op.iLike]: `%${query}%` } },
          { designation: { [Op.iLike]: `%${query}%` } },
          { specialization: { [Op.iLike]: `%${query}%` } }
        ];
      }

      const contacts = await Contact.findAll({
        where: whereClause,
        limit: parseInt(limit),
        order: sort_by === 'relevance' ? [['total_interactions', 'DESC']] : [[sort_by, 'ASC']]
      });

      res.json({
        success: true,
        data: contacts
      });
    } catch (error) {
      console.error('Error in advanced search:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // === STATISTICS ===

  async getContactStatistics(orgId) {
    try {
      const totalContacts = await Contact.count({
        where: { org_id: orgId, status: 'active' }
      });

      const contactsByType = await Contact.findAll({
        where: { org_id: orgId, status: 'active' },
        attributes: [
          'contact_type',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['contact_type']
      });

      const contactsByCategory = await Contact.findAll({
        where: { org_id: orgId, status: 'active' },
        attributes: [
          'category',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['category']
      });

      const recentInteractions = await ContactInteraction.count({
        where: {
          org_id: orgId,
          interaction_date: {
            [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      });

      return {
        total_contacts: totalContacts,
        by_type: contactsByType,
        by_category: contactsByCategory,
        recent_interactions: recentInteractions
      };
    } catch (error) {
      console.error('Error calculating statistics:', error);
      return {};
    }
  }

  async getDashboardStats(req, res) {
    try {
      const orgId = req.user.org_id;
      const stats = await this.getContactStatistics(orgId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new ContactController();