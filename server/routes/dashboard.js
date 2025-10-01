/**
 * Dashboard and analytics routes for Kleeoh Enterprise Medical Platform
 * Feature-flag protected business intelligence and analytics endpoints
 */

import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from './auth.js';
import { requireFeatureFlag, injectFeatureFlags } from '../middleware/featureFlag.js';

const router = express.Router();

// Apply authentication and feature flags to all routes
router.use(authenticateToken);
router.use(injectFeatureFlags);

// Basic dashboard overview (available to all tiers)
router.get('/overview',
  requireFeatureFlag('CORE_DASHBOARD_PAGE'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;
      const { period = '30' } = req.query; // days

      // Get basic stats
      const statsQuery = `
        SELECT
          COUNT(CASE WHEN p.status = 'Active' THEN 1 END) as total_patients,
          COUNT(CASE WHEN DATE(p.registration_date) >= CURRENT_DATE - INTERVAL '${period} days' THEN 1 END) as new_patients,
          COUNT(CASE WHEN p.last_visit_date >= CURRENT_DATE - INTERVAL '${period} days' THEN 1 END) as recent_visits,
          COUNT(CASE WHEN u.status = 'active' THEN 1 END) as active_users
        FROM patients p
        FULL OUTER JOIN users u ON p.org_id = u.org_id
        WHERE p.org_id = $1 OR u.org_id = $1
      `;

      const statsResult = await query(statsQuery, [orgId]);
      const stats = statsResult.rows[0];

      // Get recent activity
      const recentActivityQuery = `
        SELECT
          'patient_registration' as type,
          p.first_name || ' ' || p.last_name as title,
          p.registration_date as date,
          'New patient registered' as description
        FROM patients p
        WHERE p.org_id = $1 AND p.registration_date >= CURRENT_DATE - INTERVAL '7 days'
        ORDER BY p.registration_date DESC
        LIMIT 10
      `;

      const activityResult = await query(recentActivityQuery, [orgId]);

      // Quick stats for cards
      const quickStats = {
        totalPatients: parseInt(stats.total_patients) || 0,
        newPatients: parseInt(stats.new_patients) || 0,
        recentVisits: parseInt(stats.recent_visits) || 0,
        activeUsers: parseInt(stats.active_users) || 0,
        growthRate: 12.5, // Mock calculation
        revenueThisMonth: 45000 // Mock data
      };

      res.json({
        success: true,
        data: {
          stats: quickStats,
          recentActivity: activityResult.rows,
          period: `${period} days`
        }
      });

    } catch (error) {
      console.error('Dashboard overview error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch dashboard overview',
        message: error.message
      });
    }
  }
);

// Revenue analytics (professional+ feature)
router.get('/revenue',
  requireFeatureFlag('DASHBOARD_REVENUE_WIDGET'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;
      const { period = '6' } = req.query; // months

      // Mock revenue data - in production this would come from billing tables
      const revenueData = {
        totalRevenue: 450000,
        monthlyGrowth: 15.3,
        averageRevenuePerPatient: 1200,
        revenueByMonth: [
          { month: 'Jan', revenue: 65000, target: 60000 },
          { month: 'Feb', revenue: 72000, target: 65000 },
          { month: 'Mar', revenue: 68000, target: 68000 },
          { month: 'Apr', revenue: 85000, target: 70000 },
          { month: 'May', revenue: 92000, target: 75000 },
          { month: 'Jun', revenue: 98000, target: 80000 }
        ],
        revenueByService: [
          { service: 'Consultations', revenue: 180000, percentage: 40 },
          { service: 'Procedures', revenue: 135000, percentage: 30 },
          { service: 'Diagnostics', revenue: 90000, percentage: 20 },
          { service: 'Pharmacy', revenue: 45000, percentage: 10 }
        ],
        paymentMethods: [
          { method: 'Cash', amount: 225000, percentage: 50 },
          { method: 'Card', amount: 135000, percentage: 30 },
          { method: 'Insurance', amount: 67500, percentage: 15 },
          { method: 'Credit', amount: 22500, percentage: 5 }
        ]
      };

      res.json({
        success: true,
        data: revenueData
      });

    } catch (error) {
      console.error('Revenue analytics error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch revenue analytics',
        message: error.message
      });
    }
  }
);

// Patient analytics (professional+ feature)
router.get('/patients',
  requireFeatureFlag('DASHBOARD_REVENUE_WIDGET'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;

      // Get patient demographics
      const demographicsQuery = `
        SELECT
          gender,
          COUNT(*) as count
        FROM patients
        WHERE org_id = $1 AND status = 'Active'
        GROUP BY gender
      `;

      const ageGroupsQuery = `
        SELECT
          CASE
            WHEN age_years < 18 THEN 'Under 18'
            WHEN age_years BETWEEN 18 AND 35 THEN '18-35'
            WHEN age_years BETWEEN 36 AND 50 THEN '36-50'
            WHEN age_years BETWEEN 51 AND 65 THEN '51-65'
            ELSE 'Over 65'
          END as age_group,
          COUNT(*) as count
        FROM patients
        WHERE org_id = $1 AND status = 'Active'
        GROUP BY age_group
        ORDER BY count DESC
      `;

      const [demographicsResult, ageGroupsResult] = await Promise.all([
        query(demographicsQuery, [orgId]),
        query(ageGroupsQuery, [orgId])
      ]);

      // Mock additional analytics
      const patientAnalytics = {
        totalActivePatients: 1250,
        newPatientsThisMonth: 85,
        returningPatients: 65,
        patientRetentionRate: 78.5,
        averageVisitsPerPatient: 3.2,
        patientSatisfactionScore: 4.3,
        demographics: {
          byGender: demographicsResult.rows,
          byAgeGroup: ageGroupsResult.rows
        },
        visitTrends: [
          { month: 'Jan', newPatients: 45, returningPatients: 120 },
          { month: 'Feb', newPatients: 52, returningPatients: 98 },
          { month: 'Mar', newPatients: 38, returningPatients: 115 },
          { month: 'Apr', newPatients: 67, returningPatients: 142 },
          { month: 'May', newPatients: 73, returningPatients: 156 },
          { month: 'Jun', newPatients: 85, returningPatients: 165 }
        ],
        topConditions: [
          { condition: 'Hypertension', count: 145 },
          { condition: 'Diabetes', count: 98 },
          { condition: 'Asthma', count: 76 },
          { condition: 'Arthritis', count: 54 },
          { condition: 'Migraine', count: 42 }
        ]
      };

      res.json({
        success: true,
        data: patientAnalytics
      });

    } catch (error) {
      console.error('Patient analytics error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch patient analytics',
        message: error.message
      });
    }
  }
);

// Advanced analytics (enterprise feature)
router.get('/advanced',
  requireFeatureFlag('ANALYTICS_ADVANCED_PAGE'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;

      // Mock advanced analytics data
      const advancedAnalytics = {
        operationalEfficiency: {
          averageWaitTime: 18.5, // minutes
          appointmentUtilization: 87.3, // percentage
          staffProductivity: 92.1, // percentage
          resourceUtilization: 78.4, // percentage
          patientThroughput: 45 // patients per day
        },
        qualityMetrics: {
          patientSatisfactionScore: 4.3,
          treatmentSuccessRate: 94.2,
          readmissionRate: 2.8,
          complicationRate: 1.2,
          medicationErrorRate: 0.1
        },
        financialMetrics: {
          profitMargin: 22.5,
          costPerPatient: 850,
          revenuePerPatient: 1200,
          collectionRate: 94.8,
          badDebtPercentage: 2.1
        },
        predictiveInsights: [
          {
            type: 'Revenue Forecast',
            prediction: 'Expected 18% revenue increase next quarter based on current trends',
            confidence: 87,
            category: 'Financial'
          },
          {
            type: 'Patient Volume',
            prediction: 'Patient volume likely to increase by 12% during flu season',
            confidence: 92,
            category: 'Operational'
          },
          {
            type: 'Resource Planning',
            prediction: 'May need additional staff on Mondays and Fridays',
            confidence: 78,
            category: 'Staffing'
          }
        ],
        benchmarking: {
          industryAverages: {
            patientSatisfaction: 4.1,
            treatmentSuccess: 91.5,
            profitMargin: 18.2,
            staffProductivity: 85.7
          },
          yourPerformance: {
            patientSatisfaction: 4.3,
            treatmentSuccess: 94.2,
            profitMargin: 22.5,
            staffProductivity: 92.1
          }
        }
      };

      res.json({
        success: true,
        data: advancedAnalytics
      });

    } catch (error) {
      console.error('Advanced analytics error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch advanced analytics',
        message: error.message
      });
    }
  }
);

// AI insights (enterprise feature)
router.get('/ai-insights',
  requireFeatureFlag('AI_INSIGHTS_PAGE'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;

      // Mock AI-generated insights
      const aiInsights = {
        recommendations: [
          {
            id: 1,
            type: 'Operational Efficiency',
            title: 'Optimize Appointment Scheduling',
            description: 'AI analysis suggests rescheduling appointments to reduce wait times by 23%',
            impact: 'High',
            confidence: 0.89,
            implementation: 'Implement staggered appointment slots during peak hours',
            estimatedImprovement: '23% reduction in wait times'
          },
          {
            id: 2,
            type: 'Revenue Optimization',
            title: 'Identify High-Value Services',
            description: 'Dental procedures show 45% higher profit margins than general consultations',
            impact: 'Medium',
            confidence: 0.92,
            implementation: 'Expand dental service offerings and marketing',
            estimatedImprovement: '15% revenue increase'
          },
          {
            id: 3,
            type: 'Patient Care',
            title: 'Preventive Care Opportunities',
            description: '34% of patients are due for routine check-ups but haven\'t scheduled',
            impact: 'High',
            confidence: 0.95,
            implementation: 'Automated reminder system for preventive care',
            estimatedImprovement: 'Improved patient outcomes'
          }
        ],
        riskAlerts: [
          {
            type: 'Patient Risk',
            message: '12 patients identified as high-risk for readmission',
            severity: 'Medium',
            action: 'Schedule follow-up consultations within 48 hours'
          },
          {
            type: 'Financial Risk',
            message: 'Outstanding payments increasing by 15% this month',
            severity: 'High',
            action: 'Implement automated payment reminders'
          }
        ],
        trendPredictions: [
          {
            metric: 'Patient Volume',
            currentTrend: 'Increasing',
            prediction: '+12% over next 3 months',
            factors: ['Seasonal patterns', 'Marketing campaigns', 'Referral growth']
          },
          {
            metric: 'Revenue',
            currentTrend: 'Stable Growth',
            prediction: '+8% quarterly growth',
            factors: ['Service expansion', 'Patient retention', 'Premium services']
          }
        ],
        performanceScores: {
          overall: 87.3,
          patientSatisfaction: 92.1,
          operational: 84.6,
          financial: 89.2,
          clinical: 91.8
        }
      };

      res.json({
        success: true,
        data: aiInsights
      });

    } catch (error) {
      console.error('AI insights error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch AI insights',
        message: error.message
      });
    }
  }
);

// Key Performance Indicators (KPIs)
router.get('/kpis',
  requireFeatureFlag('CORE_DASHBOARD_PAGE'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;
      const { period = '30' } = req.query;

      // Calculate real KPIs from database
      const kpiQuery = `
        SELECT
          COUNT(CASE WHEN p.status = 'Active' THEN 1 END) as total_patients,
          COUNT(CASE WHEN p.registration_date >= CURRENT_DATE - INTERVAL '${period} days' THEN 1 END) as new_patients_period,
          AVG(p.risk_score) as avg_risk_score,
          COUNT(CASE WHEN p.last_visit_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_visits
        FROM patients p
        WHERE p.org_id = $1
      `;

      const kpiResult = await query(kpiQuery, [orgId]);
      const dbKpis = kpiResult.rows[0];

      // Combine with mock data for full KPI dashboard
      const kpis = {
        core: {
          totalPatients: parseInt(dbKpis.total_patients) || 0,
          newPatients: parseInt(dbKpis.new_patients_period) || 0,
          activeUsers: 8, // Mock
          avgRiskScore: parseFloat(dbKpis.avg_risk_score) || 0
        },
        financial: {
          monthlyRevenue: 98500,
          profitMargin: 22.5,
          collectionRate: 94.8,
          averageRevenuePerPatient: 1200
        },
        operational: {
          appointmentUtilization: 87.3,
          averageWaitTime: 18.5,
          patientSatisfaction: 4.3,
          staffProductivity: 92.1
        },
        clinical: {
          treatmentSuccessRate: 94.2,
          readmissionRate: 2.8,
          complicationRate: 1.2,
          medicationAdherence: 89.6
        },
        trends: {
          patientGrowthRate: 12.5,
          revenueGrowthRate: 15.3,
          satisfactionTrend: 2.1,
          efficiencyImprovement: 8.7
        }
      };

      res.json({
        success: true,
        data: kpis
      });

    } catch (error) {
      console.error('KPIs fetch error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch KPIs',
        message: error.message
      });
    }
  }
);

// Export dashboard data (professional+ feature)
router.get('/export',
  requireFeatureFlag('DASHBOARD_REVENUE_WIDGET'),
  async (req, res) => {
    try {
      const { format = 'json', period = '30' } = req.query;

      // Mock export data
      const exportData = {
        generatedAt: new Date().toISOString(),
        period: `${period} days`,
        organization: 'Test Organization',
        summary: {
          totalPatients: 1250,
          newPatients: 85,
          totalRevenue: 98500,
          avgPatientSatisfaction: 4.3
        },
        details: {
          patientMetrics: 'Detailed patient analytics...',
          financialMetrics: 'Detailed financial data...',
          operationalMetrics: 'Detailed operational data...'
        }
      };

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=dashboard-export.csv');
        // In production, convert to CSV format
        res.send('Mock CSV export data...');
      } else {
        res.json({
          success: true,
          data: exportData
        });
      }

    } catch (error) {
      console.error('Export error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to export data',
        message: error.message
      });
    }
  }
);

export default router;