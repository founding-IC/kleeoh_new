/**
 * APPOINTMENT CONFLICT DETECTION & RESOLUTION SERVICE
 *
 * Features:
 * - Advanced conflict detection algorithms
 * - Multi-level conflict resolution strategies
 * - Real-time availability optimization
 * - Smart scheduling recommendations
 * - Resource utilization analysis
 * - Automated conflict prevention
 * - Performance optimization with caching
 */

import { Op } from 'sequelize';
import Appointment from '../models/Appointment.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('conflict-service');

class AppointmentConflictService {
  constructor() {
    this.conflictCache = new Map(); // Cache for performance optimization
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * CORE CONFLICT DETECTION
   */

  /**
   * Comprehensive conflict detection for appointment scheduling
   * @param {Object} appointmentData - New appointment data
   * @param {number} excludeId - Appointment ID to exclude from conflict check
   * @returns {Object} Conflict analysis result
   */
  async detectConflicts(appointmentData, excludeId = null) {
    const startTime = performance.now();

    try {
      const {
        doctor_id,
        appointment_date,
        appointment_time,
        duration_minutes = 30,
        org_id
      } = appointmentData;

      // Calculate appointment time window
      const appointmentStart = new Date(`${appointment_date}T${appointment_time}`);
      const appointmentEnd = new Date(appointmentStart.getTime() + duration_minutes * 60000);

      // Check cache first
      const cacheKey = `${doctor_id}_${appointment_date}_${appointment_time}_${duration_minutes}`;
      const cachedResult = this.getFromCache(cacheKey);
      if (cachedResult && !excludeId) {
        logger.debug('Conflict check served from cache', { cacheKey });
        return cachedResult;
      }

      // Build base query
      const whereClause = {
        org_id,
        doctor_id,
        appointment_date,
        status: {
          [Op.notIn]: ['Cancelled', 'No Show', 'Rescheduled']
        }
      };

      if (excludeId) {
        whereClause.id = { [Op.ne]: excludeId };
      }

      // Get all appointments for the doctor on this date
      const existingAppointments = await Appointment.findAll({
        where: whereClause,
        attributes: [
          'id', 'appointment_time', 'duration_minutes', 'status',
          'priority', 'patient_id', 'appointment_type', 'visit_type'
        ],
        order: [['appointment_time', 'ASC']]
      });

      // Perform conflict analysis
      const conflictAnalysis = this.analyzeConflicts(
        appointmentStart,
        appointmentEnd,
        existingAppointments,
        appointmentData
      );

      // Cache the result (if not excluding an ID)
      if (!excludeId) {
        this.setCache(cacheKey, conflictAnalysis);
      }

      const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

      logger.info('Conflict detection completed', {
        doctor_id,
        appointment_date,
        appointment_time,
        conflicts_found: conflictAnalysis.hasConflicts,
        response_time_ms: responseTime
      });

      return conflictAnalysis;

    } catch (error) {
      const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

      logger.error('Conflict detection failed', {
        error: error.message,
        appointment_data: appointmentData,
        response_time_ms: responseTime
      });

      throw new Error(`Conflict detection failed: ${error.message}`);
    }
  }

  /**
   * Analyze conflicts between new appointment and existing appointments
   * @param {Date} newStart - New appointment start time
   * @param {Date} newEnd - New appointment end time
   * @param {Array} existingAppointments - Existing appointments
   * @param {Object} newAppointmentData - New appointment data
   * @returns {Object} Detailed conflict analysis
   */
  analyzeConflicts(newStart, newEnd, existingAppointments, newAppointmentData) {
    const conflicts = [];
    const warnings = [];
    const suggestions = [];

    existingAppointments.forEach(existing => {
      const existingStart = new Date(`${existing.appointment_date}T${existing.appointment_time}`);
      const existingEnd = new Date(existingStart.getTime() + existing.duration_minutes * 60000);

      // Check for time overlap
      const overlap = this.calculateTimeOverlap(newStart, newEnd, existingStart, existingEnd);

      if (overlap.hasOverlap) {
        conflicts.push({
          type: 'TIME_OVERLAP',
          severity: 'HIGH',
          existingAppointment: existing,
          overlap: overlap,
          message: `Conflicts with existing appointment at ${existing.appointment_time}`,
          resolutionOptions: this.generateResolutionOptions(newStart, newEnd, existing)
        });
      }

      // Check for buffer time violations (5-minute buffer between appointments)
      const bufferViolation = this.checkBufferViolation(newStart, newEnd, existingStart, existingEnd);
      if (bufferViolation.hasViolation) {
        warnings.push({
          type: 'BUFFER_VIOLATION',
          severity: 'MEDIUM',
          existingAppointment: existing,
          violation: bufferViolation,
          message: `Insufficient buffer time with appointment at ${existing.appointment_time}`,
          recommendation: 'Consider adding 5-minute buffer between appointments'
        });
      }
    });

    // Generate smart suggestions
    suggestions.push(...this.generateSmartSuggestions(newStart, newEnd, existingAppointments, newAppointmentData));

    // Calculate workload analysis
    const workloadAnalysis = this.analyzeWorkload(existingAppointments, newAppointmentData);

    return {
      hasConflicts: conflicts.length > 0,
      hasWarnings: warnings.length > 0,
      conflicts,
      warnings,
      suggestions,
      workloadAnalysis,
      summary: this.generateConflictSummary(conflicts, warnings, suggestions)
    };
  }

  /**
   * Calculate time overlap between two appointments
   * @param {Date} start1 - First appointment start
   * @param {Date} end1 - First appointment end
   * @param {Date} start2 - Second appointment start
   * @param {Date} end2 - Second appointment end
   * @returns {Object} Overlap analysis
   */
  calculateTimeOverlap(start1, end1, start2, end2) {
    const overlapStart = new Date(Math.max(start1.getTime(), start2.getTime()));
    const overlapEnd = new Date(Math.min(end1.getTime(), end2.getTime()));

    const hasOverlap = overlapStart < overlapEnd;
    const overlapMinutes = hasOverlap ? (overlapEnd - overlapStart) / (1000 * 60) : 0;

    return {
      hasOverlap,
      overlapMinutes,
      overlapStart: hasOverlap ? overlapStart : null,
      overlapEnd: hasOverlap ? overlapEnd : null,
      overlapPercentage: hasOverlap ? (overlapMinutes / ((end1 - start1) / (1000 * 60))) * 100 : 0
    };
  }

  /**
   * Check for buffer time violations
   * @param {Date} start1 - First appointment start
   * @param {Date} end1 - First appointment end
   * @param {Date} start2 - Second appointment start
   * @param {Date} end2 - Second appointment end
   * @returns {Object} Buffer violation analysis
   */
  checkBufferViolation(start1, end1, start2, end2) {
    const bufferMinutes = 5; // Required buffer time
    const bufferMs = bufferMinutes * 60 * 1000;

    let hasViolation = false;
    let violationType = null;
    let actualBuffer = 0;

    // Check if appointments are adjacent
    if (end1.getTime() <= start2.getTime()) {
      // First appointment ends before second starts
      actualBuffer = (start2.getTime() - end1.getTime()) / (1000 * 60);
      if (actualBuffer < bufferMinutes) {
        hasViolation = true;
        violationType = 'INSUFFICIENT_BUFFER_AFTER';
      }
    } else if (end2.getTime() <= start1.getTime()) {
      // Second appointment ends before first starts
      actualBuffer = (start1.getTime() - end2.getTime()) / (1000 * 60);
      if (actualBuffer < bufferMinutes) {
        hasViolation = true;
        violationType = 'INSUFFICIENT_BUFFER_BEFORE';
      }
    }

    return {
      hasViolation,
      violationType,
      actualBuffer,
      requiredBuffer: bufferMinutes,
      bufferDeficit: hasViolation ? bufferMinutes - actualBuffer : 0
    };
  }

  /**
   * SMART SCHEDULING & RESOLUTION
   */

  /**
   * Generate resolution options for conflicts
   * @param {Date} newStart - New appointment start
   * @param {Date} newEnd - New appointment end
   * @param {Object} existingAppointment - Conflicting appointment
   * @returns {Array} Resolution options
   */
  generateResolutionOptions(newStart, newEnd, existingAppointment) {
    const options = [];
    const duration = (newEnd - newStart) / (1000 * 60);

    // Option 1: Reschedule to next available slot
    options.push({
      type: 'RESCHEDULE_NEW',
      description: 'Reschedule new appointment to next available slot',
      action: 'FIND_NEXT_SLOT',
      impact: 'LOW'
    });

    // Option 2: Suggest alternative time slots
    options.push({
      type: 'ALTERNATIVE_TIMES',
      description: 'Show alternative time slots for the same day',
      action: 'SHOW_ALTERNATIVES',
      impact: 'LOW'
    });

    // Option 3: Suggest different date
    options.push({
      type: 'ALTERNATIVE_DATE',
      description: 'Suggest scheduling on a different day',
      action: 'SHOW_ALTERNATIVE_DATES',
      impact: 'MEDIUM'
    });

    // Option 4: Emergency override (if new appointment is urgent)
    if (existingAppointment.priority !== 'Emergency') {
      options.push({
        type: 'EMERGENCY_OVERRIDE',
        description: 'Override existing appointment (requires approval)',
        action: 'EMERGENCY_OVERRIDE',
        impact: 'HIGH',
        requiresApproval: true
      });
    }

    return options;
  }

  /**
   * Generate smart scheduling suggestions
   * @param {Date} newStart - New appointment start
   * @param {Date} newEnd - New appointment end
   * @param {Array} existingAppointments - Existing appointments
   * @param {Object} newAppointmentData - New appointment data
   * @returns {Array} Smart suggestions
   */
  generateSmartSuggestions(newStart, newEnd, existingAppointments, newAppointmentData) {
    const suggestions = [];
    const duration = (newEnd - newStart) / (1000 * 60);

    // Find optimal time slots
    const optimalSlots = this.findOptimalTimeSlots(newStart, existingAppointments, duration);

    if (optimalSlots.length > 0) {
      suggestions.push({
        type: 'OPTIMAL_SCHEDULING',
        priority: 'HIGH',
        message: 'Better time slots available for optimal scheduling',
        slots: optimalSlots.slice(0, 3), // Top 3 suggestions
        benefits: ['Reduced waiting time', 'Better workflow', 'Improved efficiency']
      });
    }

    // Workload optimization suggestions
    const workloadSuggestion = this.generateWorkloadOptimization(existingAppointments, newAppointmentData);
    if (workloadSuggestion) {
      suggestions.push(workloadSuggestion);
    }

    // Patient preference suggestions
    const patientSuggestion = this.generatePatientPreferenceSuggestion(newAppointmentData);
    if (patientSuggestion) {
      suggestions.push(patientSuggestion);
    }

    return suggestions;
  }

  /**
   * Find optimal time slots for scheduling
   * @param {Date} preferredStart - Preferred start time
   * @param {Array} existingAppointments - Existing appointments
   * @param {number} duration - Appointment duration in minutes
   * @returns {Array} Optimal time slots
   */
  findOptimalTimeSlots(preferredStart, existingAppointments, duration) {
    const slots = [];
    const workingHours = { start: 9, end: 18 }; // 9 AM to 6 PM
    const slotInterval = 15; // 15-minute intervals

    const appointmentDate = preferredStart.toISOString().split('T')[0];

    for (let hour = workingHours.start; hour < workingHours.end; hour++) {
      for (let minute = 0; minute < 60; minute += slotInterval) {
        const slotStart = new Date(`${appointmentDate}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
        const slotEnd = new Date(slotStart.getTime() + duration * 60000);

        // Skip if slot ends outside working hours
        if (slotEnd.getHours() >= workingHours.end) continue;

        // Check for conflicts
        const hasConflict = existingAppointments.some(apt => {
          const aptStart = new Date(`${apt.appointment_date}T${apt.appointment_time}`);
          const aptEnd = new Date(aptStart.getTime() + apt.duration_minutes * 60000);

          return this.calculateTimeOverlap(slotStart, slotEnd, aptStart, aptEnd).hasOverlap;
        });

        if (!hasConflict) {
          // Calculate optimization score
          const score = this.calculateSlotOptimizationScore(slotStart, preferredStart, existingAppointments);

          slots.push({
            startTime: slotStart.toTimeString().slice(0, 5),
            endTime: slotEnd.toTimeString().slice(0, 5),
            score,
            benefits: this.calculateSlotBenefits(slotStart, existingAppointments)
          });
        }
      }
    }

    // Sort by optimization score (highest first)
    return slots.sort((a, b) => b.score - a.score);
  }

  /**
   * Calculate optimization score for a time slot
   * @param {Date} slotStart - Slot start time
   * @param {Date} preferredStart - Preferred start time
   * @param {Array} existingAppointments - Existing appointments
   * @returns {number} Optimization score (0-100)
   */
  calculateSlotOptimizationScore(slotStart, preferredStart, existingAppointments) {
    let score = 100;

    // Penalty for deviation from preferred time
    const timeDiff = Math.abs(slotStart - preferredStart) / (1000 * 60); // minutes
    score -= timeDiff * 0.5; // 0.5 points per minute difference

    // Bonus for optimal workflow positioning
    const workflowBonus = this.calculateWorkflowBonus(slotStart, existingAppointments);
    score += workflowBonus;

    // Penalty for peak hours (11 AM - 2 PM)
    const hour = slotStart.getHours();
    if (hour >= 11 && hour <= 14) {
      score -= 10; // Peak hour penalty
    }

    // Bonus for morning slots (generally preferred)
    if (hour >= 9 && hour <= 11) {
      score += 5;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate workflow positioning bonus
   * @param {Date} slotStart - Slot start time
   * @param {Array} existingAppointments - Existing appointments
   * @returns {number} Workflow bonus
   */
  calculateWorkflowBonus(slotStart, existingAppointments) {
    let bonus = 0;

    // Find adjacent appointments
    const adjacentAppointments = existingAppointments.filter(apt => {
      const aptStart = new Date(`${apt.appointment_date}T${apt.appointment_time}`);
      const timeDiff = Math.abs(slotStart - aptStart) / (1000 * 60);
      return timeDiff <= 60; // Within 1 hour
    });

    // Bonus for grouping similar appointment types
    const similarTypes = adjacentAppointments.filter(apt =>
      apt.appointment_type === 'New Consultation' || apt.appointment_type === 'Follow-up'
    );
    bonus += similarTypes.length * 2;

    // Bonus for maintaining visit type consistency
    const sameVisitType = adjacentAppointments.filter(apt => apt.visit_type === 'In-Person');
    bonus += sameVisitType.length * 1;

    return bonus;
  }

  /**
   * Calculate benefits for a time slot
   * @param {Date} slotStart - Slot start time
   * @param {Array} existingAppointments - Existing appointments
   * @returns {Array} Slot benefits
   */
  calculateSlotBenefits(slotStart, existingAppointments) {
    const benefits = [];
    const hour = slotStart.getHours();

    if (hour >= 9 && hour <= 11) {
      benefits.push('Morning slot - better patient energy');
    }

    if (hour >= 14 && hour <= 16) {
      benefits.push('Afternoon slot - reduced waiting time');
    }

    // Check for workflow continuity
    const adjacentAppointments = existingAppointments.filter(apt => {
      const aptStart = new Date(`${apt.appointment_date}T${apt.appointment_time}`);
      const timeDiff = Math.abs(slotStart - aptStart) / (1000 * 60);
      return timeDiff <= 30;
    });

    if (adjacentAppointments.length === 0) {
      benefits.push('No adjacent appointments - flexible timing');
    }

    return benefits;
  }

  /**
   * WORKLOAD & OPTIMIZATION ANALYSIS
   */

  /**
   * Analyze doctor workload for the day
   * @param {Array} existingAppointments - Existing appointments
   * @param {Object} newAppointmentData - New appointment data
   * @returns {Object} Workload analysis
   */
  analyzeWorkload(existingAppointments, newAppointmentData) {
    const totalExistingMinutes = existingAppointments.reduce(
      (sum, apt) => sum + apt.duration_minutes, 0
    );

    const totalWithNew = totalExistingMinutes + (newAppointmentData.duration_minutes || 30);
    const workingMinutes = 8 * 60; // 8 hours

    const currentUtilization = (totalExistingMinutes / workingMinutes) * 100;
    const projectedUtilization = (totalWithNew / workingMinutes) * 100;

    return {
      currentUtilization: Math.round(currentUtilization),
      projectedUtilization: Math.round(projectedUtilization),
      additionalLoad: Math.round(projectedUtilization - currentUtilization),
      totalAppointments: existingAppointments.length + 1,
      averageAppointmentDuration: Math.round(totalWithNew / (existingAppointments.length + 1)),
      workloadStatus: this.getWorkloadStatus(projectedUtilization),
      recommendations: this.getWorkloadRecommendations(projectedUtilization, existingAppointments.length)
    };
  }

  /**
   * Get workload status based on utilization percentage
   * @param {number} utilization - Utilization percentage
   * @returns {string} Workload status
   */
  getWorkloadStatus(utilization) {
    if (utilization <= 50) return 'LIGHT';
    if (utilization <= 75) return 'OPTIMAL';
    if (utilization <= 90) return 'HEAVY';
    return 'OVERLOADED';
  }

  /**
   * Get workload recommendations
   * @param {number} utilization - Utilization percentage
   * @param {number} appointmentCount - Number of appointments
   * @returns {Array} Recommendations
   */
  getWorkloadRecommendations(utilization, appointmentCount) {
    const recommendations = [];

    if (utilization > 90) {
      recommendations.push('Consider rescheduling non-urgent appointments');
      recommendations.push('Add buffer time between appointments');
    }

    if (utilization > 75 && appointmentCount > 15) {
      recommendations.push('Monitor for potential delays');
      recommendations.push('Consider extending appointment durations');
    }

    if (utilization < 50) {
      recommendations.push('Opportunity for additional appointments');
      recommendations.push('Consider patient waitlist');
    }

    return recommendations;
  }

  /**
   * Generate workload optimization suggestion
   * @param {Array} existingAppointments - Existing appointments
   * @param {Object} newAppointmentData - New appointment data
   * @returns {Object|null} Workload optimization suggestion
   */
  generateWorkloadOptimization(existingAppointments, newAppointmentData) {
    const workload = this.analyzeWorkload(existingAppointments, newAppointmentData);

    if (workload.projectedUtilization > 85) {
      return {
        type: 'WORKLOAD_WARNING',
        priority: 'HIGH',
        message: 'High workload detected - consider optimization',
        currentUtilization: workload.currentUtilization,
        projectedUtilization: workload.projectedUtilization,
        recommendations: workload.recommendations
      };
    }

    return null;
  }

  /**
   * Generate patient preference suggestion
   * @param {Object} appointmentData - Appointment data
   * @returns {Object|null} Patient preference suggestion
   */
  generatePatientPreferenceSuggestion(appointmentData) {
    // This would typically integrate with patient preference data
    // For now, return basic suggestions based on appointment type

    if (appointmentData.appointment_type === 'Follow-up') {
      return {
        type: 'PATIENT_PREFERENCE',
        priority: 'MEDIUM',
        message: 'Follow-up appointments typically scheduled in morning hours',
        suggestion: 'Consider scheduling between 9:00 AM - 11:00 AM for better patient compliance'
      };
    }

    return null;
  }

  /**
   * UTILITY METHODS
   */

  /**
   * Generate conflict summary
   * @param {Array} conflicts - Conflicts found
   * @param {Array} warnings - Warnings found
   * @param {Array} suggestions - Suggestions generated
   * @returns {Object} Conflict summary
   */
  generateConflictSummary(conflicts, warnings, suggestions) {
    return {
      canSchedule: conflicts.length === 0,
      riskLevel: this.calculateRiskLevel(conflicts, warnings),
      totalIssues: conflicts.length + warnings.length,
      hasOptimizations: suggestions.length > 0,
      primaryRecommendation: this.getPrimaryRecommendation(conflicts, warnings, suggestions)
    };
  }

  /**
   * Calculate risk level for scheduling
   * @param {Array} conflicts - Conflicts found
   * @param {Array} warnings - Warnings found
   * @returns {string} Risk level
   */
  calculateRiskLevel(conflicts, warnings) {
    if (conflicts.length > 0) return 'HIGH';
    if (warnings.length > 2) return 'MEDIUM';
    if (warnings.length > 0) return 'LOW';
    return 'NONE';
  }

  /**
   * Get primary recommendation
   * @param {Array} conflicts - Conflicts found
   * @param {Array} warnings - Warnings found
   * @param {Array} suggestions - Suggestions available
   * @returns {string} Primary recommendation
   */
  getPrimaryRecommendation(conflicts, warnings, suggestions) {
    if (conflicts.length > 0) {
      return 'RESCHEDULE_REQUIRED';
    }

    if (warnings.length > 0) {
      return 'PROCEED_WITH_CAUTION';
    }

    if (suggestions.length > 0) {
      return 'OPTIMIZATION_AVAILABLE';
    }

    return 'SCHEDULE_APPROVED';
  }

  /**
   * CACHING METHODS
   */

  /**
   * Get result from cache
   * @param {string} key - Cache key
   * @returns {Object|null} Cached result
   */
  getFromCache(key) {
    const cached = this.conflictCache.get(key);
    if (cached && (Date.now() - cached.timestamp) < this.cacheExpiry) {
      return cached.data;
    }

    if (cached) {
      this.conflictCache.delete(key);
    }

    return null;
  }

  /**
   * Set result in cache
   * @param {string} key - Cache key
   * @param {Object} data - Data to cache
   */
  setCache(key, data) {
    this.conflictCache.set(key, {
      data,
      timestamp: Date.now()
    });

    // Clean up expired cache entries periodically
    if (this.conflictCache.size % 100 === 0) {
      this.cleanupCache();
    }
  }

  /**
   * Clean up expired cache entries
   */
  cleanupCache() {
    const now = Date.now();
    for (const [key, value] of this.conflictCache.entries()) {
      if ((now - value.timestamp) >= this.cacheExpiry) {
        this.conflictCache.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clearCache() {
    this.conflictCache.clear();
    logger.info('Conflict detection cache cleared');
  }
}

// Export singleton instance
const appointmentConflictService = new AppointmentConflictService();
export default appointmentConflictService;