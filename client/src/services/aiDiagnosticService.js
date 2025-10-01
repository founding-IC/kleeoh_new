/**
 * AI DIAGNOSTIC SERVICE
 * Frontend service for AI-powered diagnostic suggestions
 *
 * Features:
 * - Real-time diagnostic suggestions
 * - Confidence scoring
 * - Drug interaction checking
 * - Risk assessment
 * - Treatment recommendations
 * - Evidence-based decision support
 */

import axios from 'axios';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4001/api',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '1.0.0'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('AI Diagnostic Service API Error:', error);
    return Promise.reject(error);
  }
);

export class AIDiagnosticService {
  constructor() {
    this.isAnalyzing = false;
    this.lastAnalysis = null;
    this.confidenceThreshold = 75;
  }

  /**
   * Generate AI diagnostic suggestions based on patient data
   */
  async generateDiagnosticSuggestions(patientData, consultationData) {
    try {
      this.isAnalyzing = true;

      const clinicalPayload = {
        patient_id: patientData.id,
        chief_complaint: consultationData.chiefComplaint,
        history_of_present_illness: consultationData.historyOfPresentIllness,
        symptoms: consultationData.symptoms?.map(s => ({
          name: s.name,
          severity: s.severity,
          duration: s.duration,
          onset: s.onset
        })),
        vital_signs: consultationData.vitalSigns,
        physical_examination: consultationData.physicalExamination,
        past_medical_history: patientData.pastMedicalHistory,
        family_history: patientData.familyHistory,
        current_medications: patientData.currentMedications,
        allergies: patientData.allergies,
        age: patientData.age,
        gender: patientData.gender
      };

      const response = await api.post('/ai/diagnostic-suggestions', clinicalPayload);

      if (response.data.success) {
        this.lastAnalysis = {
          ...response.data.data,
          generated_at: new Date(),
          patient_id: patientData.id
        };

        return this.lastAnalysis;
      } else {
        throw new Error(response.data.error || 'Failed to generate diagnostic suggestions');
      }
    } catch (error) {
      console.error('AI Diagnostic Service Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to generate AI diagnostic suggestions'
      );
    } finally {
      this.isAnalyzing = false;
    }
  }

  /**
   * Get treatment recommendations for a specific diagnosis
   */
  async getTreatmentRecommendations(diagnosisData, patientData) {
    try {
      const payload = {
        diagnosis: diagnosisData,
        patient_profile: {
          age: patientData.age,
          gender: patientData.gender,
          weight: patientData.weight,
          height: patientData.height,
          comorbidities: patientData.comorbidities,
          allergies: patientData.allergies,
          current_medications: patientData.currentMedications
        }
      };

      const response = await api.post('/ai/treatment-recommendations', payload);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to get treatment recommendations');
      }
    } catch (error) {
      console.error('Treatment Recommendations Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to get treatment recommendations'
      );
    }
  }

  /**
   * Check for drug interactions
   */
  async checkDrugInteractions(medications, patientData) {
    try {
      const payload = {
        medications: medications.map(med => ({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          route: med.route
        })),
        patient_profile: {
          age: patientData.age,
          weight: patientData.weight,
          kidney_function: patientData.kidneyFunction,
          liver_function: patientData.liverFunction,
          allergies: patientData.allergies,
          current_medications: patientData.currentMedications
        }
      };

      const response = await api.post('/ai/drug-interactions', payload);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to check drug interactions');
      }
    } catch (error) {
      console.error('Drug Interaction Check Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to check drug interactions'
      );
    }
  }

  /**
   * Get AI risk assessment for patient
   */
  async getPatientRiskAssessment(patientData, clinicalData) {
    try {
      const payload = {
        patient_demographics: {
          age: patientData.age,
          gender: patientData.gender,
          bmi: this.calculateBMI(patientData.weight, patientData.height)
        },
        medical_history: {
          past_conditions: patientData.pastMedicalHistory,
          family_history: patientData.familyHistory,
          lifestyle_factors: patientData.lifestyleFactors
        },
        current_clinical_data: {
          vital_signs: clinicalData.vitalSigns,
          symptoms: clinicalData.symptoms,
          lab_results: clinicalData.labResults
        }
      };

      const response = await api.post('/ai/risk-assessment', payload);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to get risk assessment');
      }
    } catch (error) {
      console.error('Risk Assessment Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to get risk assessment'
      );
    }
  }

  /**
   * Get diagnostic suggestions for specific consultation
   */
  async getConsultationAISuggestions(consultationId) {
    try {
      const response = await api.get(`/consultations/${consultationId}/ai-suggestions`);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to get AI suggestions');
      }
    } catch (error) {
      console.error('Consultation AI Suggestions Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to get AI suggestions for consultation'
      );
    }
  }

  /**
   * Real-time diagnostic suggestion as user types
   */
  async getRealtimeSuggestions(inputData, debounceMs = 500) {
    return new Promise((resolve) => {
      clearTimeout(this.debounceTimer);

      this.debounceTimer = setTimeout(async () => {
        try {
          if (!inputData.chiefComplaint && !inputData.symptoms?.length) {
            resolve({ suggestions: [], confidence: 0 });
            return;
          }

          const response = await api.post('/ai/realtime-suggestions', {
            chief_complaint: inputData.chiefComplaint,
            symptoms: inputData.symptoms,
            context: 'realtime'
          });

          if (response.data.success) {
            resolve(response.data.data);
          } else {
            resolve({ suggestions: [], confidence: 0 });
          }
        } catch (error) {
          console.warn('Realtime suggestions failed:', error);
          resolve({ suggestions: [], confidence: 0 });
        }
      }, debounceMs);
    });
  }

  /**
   * Get evidence-based medicine recommendations
   */
  async getEvidenceBasedRecommendations(diagnosisCode, patientAge, patientGender) {
    try {
      const response = await api.post('/ai/evidence-based-recommendations', {
        diagnosis_code: diagnosisCode,
        patient_age: patientAge,
        patient_gender: patientGender
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to get evidence-based recommendations');
      }
    } catch (error) {
      console.error('Evidence-Based Recommendations Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to get evidence-based recommendations'
      );
    }
  }

  /**
   * Utility Methods
   */
  calculateBMI(weight, height) {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  }

  formatConfidenceScore(score) {
    if (score >= 90) return { level: 'Very High', color: 'success' };
    if (score >= 75) return { level: 'High', color: 'info' };
    if (score >= 60) return { level: 'Moderate', color: 'warning' };
    return { level: 'Low', color: 'error' };
  }

  categorizeRisk(riskScore) {
    if (riskScore >= 80) return { level: 'Critical', color: 'error', priority: 'urgent' };
    if (riskScore >= 60) return { level: 'High', color: 'warning', priority: 'high' };
    if (riskScore >= 40) return { level: 'Moderate', color: 'info', priority: 'medium' };
    return { level: 'Low', color: 'success', priority: 'low' };
  }

  /**
   * Feedback and Learning
   */
  async provideFeedback(suggestionId, feedback) {
    try {
      const response = await api.post('/ai/feedback', {
        suggestion_id: suggestionId,
        feedback: feedback, // 'helpful', 'not_helpful', 'incorrect'
        comments: feedback.comments
      });

      return response.data.success;
    } catch (error) {
      console.error('AI Feedback Error:', error);
      return false;
    }
  }

  /**
   * Get AI performance metrics
   */
  async getAIPerformanceMetrics(timeframe = '30d') {
    try {
      const response = await api.get(`/ai/performance-metrics?timeframe=${timeframe}`);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.error || 'Failed to get AI performance metrics');
      }
    } catch (error) {
      console.error('AI Performance Metrics Error:', error);
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        'Unable to get AI performance metrics'
      );
    }
  }

  /**
   * Cache Management
   */
  clearCache() {
    this.lastAnalysis = null;
    clearTimeout(this.debounceTimer);
  }

  getLastAnalysis() {
    return this.lastAnalysis;
  }

  isCurrentlyAnalyzing() {
    return this.isAnalyzing;
  }
}

// Export singleton instance
export default new AIDiagnosticService();