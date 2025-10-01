import { sequelize } from '../config/database.js';
import { DataTypes } from 'sequelize';

// Real Sequelize models
const OrganizationSettings = sequelize.define('OrganizationSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  primary_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#1976d2'
  },
  secondary_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#dc004e'
  },
  working_hours: {
    type: DataTypes.JSON,
    defaultValue: { monday: { start: '09:00', end: '18:00' } }
  },
  notifications_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

const UserRole = sequelize.define('UserRole', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  permissions: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  description: {
    type: DataTypes.TEXT
  }
});

const ReportTemplate = sequelize.define('ReportTemplate', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('PDF', 'Excel', 'CSV', 'Chart'),
    defaultValue: 'PDF'
  },
  layout: {
    type: DataTypes.STRING(50),
    defaultValue: 'standard'
  },
  fields: {
    type: DataTypes.JSON,
    defaultValue: []
  }
});

const DiagnosisCode = sequelize.define('DiagnosisCode', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(100)
  }
});

const FeatureFlag = sequelize.define('FeatureFlag', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  environment: {
    type: DataTypes.ENUM('development', 'staging', 'production'),
    defaultValue: 'development'
  },
  rollout_percentage: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

const WhiteLabelSettings = sequelize.define('WhiteLabelSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  logo_url: {
    type: DataTypes.STRING(500),
    defaultValue: '/assets/logo.png'
  },
  primary_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#1976d2'
  },
  favicon_url: {
    type: DataTypes.STRING(500),
    defaultValue: '/assets/favicon.ico'
  },
  company_name: {
    type: DataTypes.STRING(200),
    defaultValue: 'Medical Center'
  }
});

const ReportSettings = sequelize.define('ReportSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  default_format: {
    type: DataTypes.ENUM('PDF', 'Excel', 'CSV'),
    defaultValue: 'PDF'
  },
  auto_email: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  retention_days: {
    type: DataTypes.INTEGER,
    defaultValue: 365
  },
  watermark_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

const DiagnosisSettings = sequelize.define('DiagnosisSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  icd_version: {
    type: DataTypes.ENUM('ICD-10', 'ICD-11'),
    defaultValue: 'ICD-10'
  },
  auto_suggest: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  favorites_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  custom_codes_allowed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

const User = sequelize.define('User', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  }
});

// Sync models with database
await sequelize.sync({ alter: true });

class SettingsController {
  // Organization Settings
  async getOrganizationSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      let settings = await OrganizationSettings.findOne({ where: { org_id: orgId } });

      if (!settings) {
        settings = await OrganizationSettings.create({ org_id: orgId });
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateOrganizationSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      const [settings, created] = await OrganizationSettings.findOrCreate({
        where: { org_id: orgId },
        defaults: { org_id: orgId, ...req.body }
      });

      if (!created) {
        await settings.update(req.body);
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Role Management
  async getRoles(req, res) {
    try {
      const orgId = req.user.org_id;
      const roles = await UserRole.findAll({
        where: { org_id: orgId }
      });
      res.json(roles);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async createRole(req, res) {
    try {
      const orgId = req.user.org_id;
      const role = await UserRole.create({
        ...req.body,
        org_id: orgId
      });
      res.status(201).json(role);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const role = await UserRole.findOne({
        where: { id, org_id: orgId }
      });

      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      await role.update(req.body);
      res.json(role);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteRole(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const role = await UserRole.findOne({
        where: { id, org_id: orgId }
      });

      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      await role.destroy();
      res.json({ message: 'Role deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Report Templates
  async getReportTemplates(req, res) {
    try {
      const orgId = req.user.org_id;
      const templates = await ReportTemplate.findAll({
        where: { org_id: orgId }
      });
      res.json(templates);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async createReportTemplate(req, res) {
    try {
      const orgId = req.user.org_id;
      const template = await ReportTemplate.create({
        ...req.body,
        org_id: orgId
      });
      res.status(201).json(template);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateReportTemplate(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const template = await ReportTemplate.findOne({
        where: { id, org_id: orgId }
      });

      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      await template.update(req.body);
      res.json(template);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteReportTemplate(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const template = await ReportTemplate.findOne({
        where: { id, org_id: orgId }
      });

      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      await template.destroy();
      res.json({ message: 'Template deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Diagnosis Codes
  async getDiagnosisCodes(req, res) {
    try {
      const orgId = req.user.org_id;
      const { search, category } = req.query;

      let whereClause = { org_id: orgId };

      if (search) {
        // For mock implementation, we'll filter in memory
        // In real implementation, this would use Sequelize Op.or and Op.iLike
        whereClause.search = search;
      }

      if (category) {
        whereClause.category = category;
      }

      const codes = await DiagnosisCode.findAll({
        where: whereClause,
        order: [['code', 'ASC']]
      });
      res.json(codes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async createDiagnosisCode(req, res) {
    try {
      const orgId = req.user.org_id;
      const code = await DiagnosisCode.create({
        ...req.body,
        org_id: orgId
      });
      res.status(201).json(code);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateDiagnosisCode(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const code = await DiagnosisCode.findOne({
        where: { id, org_id: orgId }
      });

      if (!code) {
        return res.status(404).json({ error: 'Diagnosis code not found' });
      }

      await code.update(req.body);
      res.json(code);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Feature Flags
  async getFeatureFlags(req, res) {
    try {
      const orgId = req.user.org_id;
      const { environment } = req.query;

      let whereClause = { org_id: orgId };
      if (environment) {
        whereClause.environment = environment;
      }

      const flags = await FeatureFlag.findAll({
        where: whereClause,
        order: [['name', 'ASC']]
      });
      res.json(flags);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async createFeatureFlag(req, res) {
    try {
      const orgId = req.user.org_id;
      const flag = await FeatureFlag.create({
        ...req.body,
        org_id: orgId
      });
      res.status(201).json(flag);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateFeatureFlag(req, res) {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const flag = await FeatureFlag.findOne({
        where: { id, org_id: orgId }
      });

      if (!flag) {
        return res.status(404).json({ error: 'Feature flag not found' });
      }

      await flag.update(req.body);
      res.json(flag);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // White Label Settings
  async getWhiteLabelSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      let settings = await WhiteLabelSettings.findOne({
        where: { org_id: orgId }
      });

      if (!settings) {
        settings = await WhiteLabelSettings.create({ org_id: orgId });
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateWhiteLabelSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      const [settings, created] = await WhiteLabelSettings.findOrCreate({
        where: { org_id: orgId },
        defaults: { org_id: orgId, ...req.body }
      });

      if (!created) {
        await settings.update(req.body);
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Report Settings
  async getReportSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      let settings = await ReportSettings.findOne({
        where: { org_id: orgId }
      });

      if (!settings) {
        settings = await ReportSettings.create({ org_id: orgId });
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateReportSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      const [settings, created] = await ReportSettings.findOrCreate({
        where: { org_id: orgId },
        defaults: { org_id: orgId, ...req.body }
      });

      if (!created) {
        await settings.update(req.body);
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Diagnosis Settings
  async getDiagnosisSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      let settings = await DiagnosisSettings.findOne({
        where: { org_id: orgId }
      });

      if (!settings) {
        settings = await DiagnosisSettings.create({ org_id: orgId });
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateDiagnosisSettings(req, res) {
    try {
      const orgId = req.user.org_id;
      const [settings, created] = await DiagnosisSettings.findOrCreate({
        where: { org_id: orgId },
        defaults: { org_id: orgId, ...req.body }
      });

      if (!created) {
        await settings.update(req.body);
      }

      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new SettingsController();