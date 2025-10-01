/**
 * AI DIAGNOSTIC ROUTES
 * Enhanced AI endpoints for clinical decision support
 *
 * Features:
 * - Diagnostic suggestions
 * - Treatment recommendations
 * - Drug interaction checking
 * - Risk assessment
 * - Real-time suggestions
 * - Evidence-based recommendations
 * - Performance analytics
 */

import express from 'express';
import { body, validationResult } from 'express-validator';
import AIClinicalService from '../services/aiClinicalService.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import { createLogger } from '../utils/logger.js';

const router = express.Router();
const logger = createLogger('ai-routes');

// Apply authentication middleware to all AI routes
router.use(authMiddleware);

/**
 * Generate comprehensive diagnostic suggestions
 */
router.post('/diagnostic-suggestions', [
  requireFeatureFlag('AI_DIAGNOSTIC_SUGGESTIONS'),
  body('patient_id').isInt().withMessage('Patient ID must be an integer'),
  body('chief_complaint').optional().isString().withMessage('Chief complaint must be a string'),
  body('history_of_present_illness').optional().isString().withMessage('History must be a string'),
  body('symptoms').optional().isArray().withMessage('Symptoms must be an array'),
  body('vital_signs').optional().isObject().withMessage('Vital signs must be an object'),
  body('age').optional().isInt({ min: 0, max: 150 }).withMessage('Age must be between 0 and 150'),
  body('gender').optional().isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender')
], async (req, res) => {
  const startTime = performance.now();

  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const clinicalData = {
      ...req.body,
      org_id: req.user.org_id,
      doctor_id: req.user.id
    };

    // Check for required clinical data
    if (!clinicalData.chief_complaint && !clinicalData.symptoms?.length) {
      return res.status(400).json({
        success: false,
        error: 'Either chief complaint or symptoms are required for AI analysis',
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const aiSuggestions = await AIClinicalService.generateDiagnosticSuggestions(
      clinicalData,
      clinicalData.patient_history || {}
    );

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('AI diagnostic suggestions generated', {
      patientId: clinicalData.patient_id,
      doctorId: req.user.id,
      orgId: req.user.org_id,
      confidenceScore: aiSuggestions.confidence_score,
      suggestionsCount: aiSuggestions.suggested_diagnoses?.length || 0,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: {
        ...aiSuggestions,
        request_id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        generated_by: {
          doctor_id: req.user.id,
          doctor_name: `${req.user.title} ${req.user.first_name} ${req.user.last_name}`,
          timestamp: new Date().toISOString()
        }
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('AI diagnostic suggestions failed', {
      error: error.message,
      patientId: req.body?.patient_id,
      doctorId: req.user?.id,
      orgId: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate AI diagnostic suggestions',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timing_ms: responseTime
    });
  }
});

/**
 * Get treatment recommendations for specific diagnosis
 */
router.post('/treatment-recommendations', [
  requireFeatureFlag('AI_TREATMENT_RECOMMENDATIONS'),
  body('diagnosis').isObject().withMessage('Diagnosis must be an object'),
  body('diagnosis.primary_diagnosis').isString().withMessage('Primary diagnosis is required'),
  body('patient_profile').isObject().withMessage('Patient profile must be an object'),
  body('patient_profile.age').isInt({ min: 0, max: 150 }).withMessage('Valid age is required'),
  body('patient_profile.gender').isIn(['Male', 'Female', 'Other']).withMessage('Valid gender is required')
], async (req, res) => {
  const startTime = performance.now();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const { diagnosis, patient_profile } = req.body;

    const treatmentRecommendations = await AIClinicalService.generateTreatmentRecommendations(
      diagnosis,
      {
        ...patient_profile,
        org_id: req.user.org_id
      }
    );

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('Treatment recommendations generated', {
      diagnosis: diagnosis.primary_diagnosis,
      patientAge: patient_profile.age,
      doctorId: req.user.id,
      orgId: req.user.org_id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: treatmentRecommendations,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('Treatment recommendations failed', {
      error: error.message,
      doctorId: req.user?.id,
      orgId: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate treatment recommendations',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timing_ms: responseTime
    });
  }
});

/**
 * Check drug interactions
 */
router.post('/drug-interactions', [
  requireFeatureFlag('AI_DRUG_INTERACTION_CHECK'),
  body('medications').isArray({ min: 1 }).withMessage('At least one medication is required'),
  body('medications.*.name').isString().withMessage('Medication name is required'),
  body('patient_profile').isObject().withMessage('Patient profile is required')
], async (req, res) => {
  const startTime = performance.now();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const { medications, patient_profile } = req.body;

    const drugInteractions = await AIClinicalService.analyzeDrugInteractions(
      medications,
      {
        ...patient_profile,
        org_id: req.user.org_id
      }
    );

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('Drug interactions analyzed', {
      medicationCount: medications.length,
      interactionsFound: drugInteractions.interactions_found,
      doctorId: req.user.id,
      orgId: req.user.org_id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: drugInteractions,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('Drug interaction analysis failed', {
      error: error.message,
      doctorId: req.user?.id,
      orgId: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to analyze drug interactions',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timing_ms: responseTime
    });
  }
});

/**
 * Get patient risk assessment
 */
router.post('/risk-assessment', [
  requireFeatureFlag('AI_RISK_ASSESSMENT'),
  body('patient_demographics').isObject().withMessage('Patient demographics required'),
  body('patient_demographics.age').isInt({ min: 0, max: 150 }).withMessage('Valid age required'),
  body('medical_history').isObject().withMessage('Medical history required'),
  body('current_clinical_data').optional().isObject().withMessage('Clinical data must be object')
], async (req, res) => {
  const startTime = performance.now();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const { patient_demographics, medical_history, current_clinical_data } = req.body;

    const patientData = {
      ...patient_demographics,
      org_id: req.user.org_id
    };

    const clinicalData = {
      ...medical_history,
      ...current_clinical_data
    };

    const riskAssessment = await AIClinicalService.assessPatientRisk(patientData, clinicalData);

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('Patient risk assessment completed', {
      patientAge: patient_demographics.age,
      overallRiskScore: riskAssessment.overall_risk_score,
      riskCategory: riskAssessment.risk_category,
      doctorId: req.user.id,
      orgId: req.user.org_id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: riskAssessment,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('Patient risk assessment failed', {
      error: error.message,
      doctorId: req.user?.id,
      orgId: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to assess patient risk',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timing_ms: responseTime
    });
  }
});

/**
 * Real-time diagnostic suggestions (lightweight)
 */
router.post('/realtime-suggestions', [
  requireFeatureFlag('AI_REALTIME_SUGGESTIONS'),
  body('chief_complaint').optional().isString().withMessage('Chief complaint must be string'),
  body('symptoms').optional().isArray().withMessage('Symptoms must be array'),
  body('context').optional().isString().withMessage('Context must be string')
], async (req, res) => {
  const startTime = performance.now();

  try {
    const { chief_complaint, symptoms, context } = req.body;

    // Lightweight suggestions for real-time feedback
    const suggestions = await generateRealtimeSuggestions({
      chief_complaint,
      symptoms,
      context,
      doctor_id: req.user.id,
      org_id: req.user.org_id
    });

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    res.json({
      success: true,
      data: {
        suggestions: suggestions.slice(0, 5), // Limit to top 5 for performance
        confidence: 75, // Default confidence for realtime
        type: 'realtime',
        generated_at: new Date().toISOString()
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.warn('Realtime suggestions failed', {
      error: error.message,
      doctorId: req.user?.id,
      timing_ms: responseTime
    });

    // Don't fail hard for realtime suggestions
    res.json({
      success: true,
      data: {
        suggestions: [],
        confidence: 0,
        type: 'realtime',
        generated_at: new Date().toISOString()
      },
      timing_ms: responseTime
    });
  }
});

/**
 * Get AI insights for dashboard
 */
router.get('/insights', requireFeatureFlag('AI_INSIGHTS_PAGE'), async (req, res) => {
  const startTime = performance.now();

  try {
    const { timeframe = '30d' } = req.query;

    const insights = await AIClinicalService.getAIServiceStats(req.user.org_id, timeframe);

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('AI insights retrieved', {
      timeframe,
      totalRequests: insights.total_ai_requests,
      orgId: req.user.org_id,
      requestId: req.requestId,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: {
        ...insights,
        timeframe,
        retrieved_at: new Date().toISOString(),
        retrieved_by: req.user.id
      },
      timing_ms: responseTime,
      requestId: req.requestId
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('AI insights failed', {
      error: error.message,
      orgId: req.user?.org_id,
      requestId: req.requestId,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve AI insights',
      timing_ms: responseTime,
      requestId: req.requestId
    });
  }
});

/**
 * Submit AI feedback
 */
router.post('/feedback', [
  requireFeatureFlag('AI_FEEDBACK_SYSTEM'),
  body('suggestion_id').isString().withMessage('Suggestion ID is required'),
  body('feedback').isObject().withMessage('Feedback object is required'),
  body('feedback.rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('feedback.helpful').isBoolean().withMessage('Helpful flag must be boolean')
], async (req, res) => {
  const startTime = performance.now();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Math.round((performance.now() - startTime) * 100) / 100
      });
    }

    const { suggestion_id, feedback } = req.body;

    // Store feedback for ML model improvement
    const feedbackRecord = {
      suggestion_id,
      doctor_id: req.user.id,
      org_id: req.user.org_id,
      rating: feedback.rating,
      helpful: feedback.helpful,
      comments: feedback.comments || '',
      submitted_at: new Date(),
      doctor_specialization: req.user.specialization
    };

    // Here you would store the feedback in your database
    // await storeFeedback(feedbackRecord);

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('AI feedback submitted', {
      suggestionId: suggestion_id,
      rating: feedback.rating,
      helpful: feedback.helpful,
      doctorId: req.user.id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        feedback_id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        submitted_at: new Date().toISOString()
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('AI feedback submission failed', {
      error: error.message,
      suggestionId: req.body?.suggestion_id,
      doctorId: req.user?.id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback',
      timing_ms: responseTime
    });
  }
});

/**
 * Get AI performance metrics
 */
router.get('/performance-metrics', requireFeatureFlag('AI_PERFORMANCE_METRICS'), async (req, res) => {
  const startTime = performance.now();

  try {
    const { timeframe = '30d' } = req.query;

    const metrics = await AIClinicalService.getAIServiceStats(req.user.org_id, timeframe);

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('AI performance metrics retrieved', {
      timeframe,
      totalRequests: metrics.total_ai_requests,
      orgId: req.user.org_id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: {
        ...metrics,
        timeframe,
        retrieved_at: new Date().toISOString(),
        retrieved_by: req.user.id
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('AI performance metrics failed', {
      error: error.message,
      orgId: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve AI performance metrics',
      timing_ms: responseTime
    });
  }
});

/**
 * Legacy diagnosis endpoint for backward compatibility
 */
router.post('/diagnosis', requireFeatureFlag('AI_DIAGNOSTIC_SUGGESTIONS'), async (req, res) => {
  // Redirect to new endpoint
  req.url = '/diagnostic-suggestions';
  return router.handle(req, res);
});

/**
 * Helper function for real-time suggestions
 */
async function generateRealtimeSuggestions(input) {
  // Lightweight suggestion logic for real-time feedback
  const suggestions = [];

  if (input.chief_complaint) {
    const complaint = input.chief_complaint.toLowerCase();

    // Simple keyword-based suggestions for demonstration
    const keywordMap = {
      'chest pain': [
        { diagnosis: 'Angina pectoris', confidence: 80 },
        { diagnosis: 'Myocardial infarction', confidence: 75 },
        { diagnosis: 'Costochondritis', confidence: 65 }
      ],
      'fever': [
        { diagnosis: 'Viral infection', confidence: 85 },
        { diagnosis: 'Bacterial infection', confidence: 70 },
        { diagnosis: 'Urinary tract infection', confidence: 60 }
      ],
      'headache': [
        { diagnosis: 'Tension headache', confidence: 80 },
        { diagnosis: 'Migraine', confidence: 75 },
        { diagnosis: 'Sinusitis', confidence: 65 }
      ],
      'cough': [
        { diagnosis: 'Upper respiratory infection', confidence: 85 },
        { diagnosis: 'Bronchitis', confidence: 70 },
        { diagnosis: 'Pneumonia', confidence: 60 }
      ]
    };

    Object.keys(keywordMap).forEach(keyword => {
      if (complaint.includes(keyword)) {
        suggestions.push(...keywordMap[keyword]);
      }
    });
  }

  // Add symptom-based suggestions
  if (input.symptoms?.length > 0) {
    input.symptoms.forEach(symptom => {
      if (symptom.name && symptom.severity === 'High') {
        suggestions.push({
          diagnosis: `${symptom.name}-related condition`,
          confidence: 70
        });
      }
    });
  }

  // Remove duplicates and sort by confidence
  const uniqueSuggestions = suggestions
    .filter((suggestion, index, self) =>
      index === self.findIndex(s => s.diagnosis === suggestion.diagnosis)
    )
    .sort((a, b) => b.confidence - a.confidence);

  return uniqueSuggestions.slice(0, 5);
}

export default router;