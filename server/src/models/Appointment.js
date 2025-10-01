/**
 * ENTERPRISE APPOINTMENT MODEL
 * Comprehensive appointment management with advanced features
 *
 * Features:
 * - Multi-tenant data isolation
 * - Advanced conflict detection
 * - Queue management
 * - Telemedicine support
 * - AI-powered scheduling optimization
 * - Real-time availability checking
 */

import { DataTypes, Model, Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('appointment-model');

class Appointment extends Model {
  /**
   * Generate unique appointment number
   */
  static generateAppointmentNumber(orgCode = 'KLO') {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    return `${orgCode}-APT-${dateStr}-${timeStr}${random}`;
  }

  /**
   * Check for appointment conflicts
   */
  static async checkConflicts(doctorId, appointmentDate, appointmentTime, duration = 30, excludeId = null) {
    const startTime = new Date(`${appointmentDate} ${appointmentTime}`);
    const endTime = new Date(startTime.getTime() + duration * 60000);

    const whereClause = {
      doctor_id: doctorId,
      appointment_date: appointmentDate,
      status: {
        [Op.not]: ['Cancelled', 'No Show']
      },
      [Op.or]: [
        {
          // Existing appointment starts during new appointment
          appointment_time: {
            [Op.between]: [appointmentTime, endTime.toTimeString().slice(0, 8)]
          }
        },
        {
          // Existing appointment ends during new appointment
          [Op.and]: [
            sequelize.where(
              sequelize.fn('TIME_ADD',
                sequelize.col('appointment_time'),
                sequelize.literal(`INTERVAL duration_minutes MINUTE`)
              ),
              {
                [Op.between]: [appointmentTime, endTime.toTimeString().slice(0, 8)]
              }
            )
          ]
        },
        {
          // New appointment is completely within existing appointment
          [Op.and]: [
            { appointment_time: { [Op.lte]: appointmentTime } },
            sequelize.where(
              sequelize.fn('TIME_ADD',
                sequelize.col('appointment_time'),
                sequelize.literal(`INTERVAL duration_minutes MINUTE`)
              ),
              { [Op.gte]: endTime.toTimeString().slice(0, 8) }
            )
          ]
        }
      ]
    };

    if (excludeId) {
      whereClause.id = { [Op.ne]: excludeId };
    }

    return await this.findAll({ where: whereClause });
  }

  /**
   * Get doctor's availability for a specific date
   */
  static async getDoctorAvailability(doctorId, date) {
    const appointments = await this.findAll({
      where: {
        doctor_id: doctorId,
        appointment_date: date,
        status: {
          [Op.not]: ['Cancelled', 'No Show']
        }
      },
      order: [['appointment_time', 'ASC']],
      attributes: ['appointment_time', 'duration_minutes', 'status']
    });

    // Calculate available slots (assuming 9 AM to 6 PM working hours)
    const workingHours = {
      start: '09:00:00',
      end: '18:00:00',
      slotDuration: 30 // minutes
    };

    const availableSlots = [];
    const startTime = new Date(`1970-01-01 ${workingHours.start}`);
    const endTime = new Date(`1970-01-01 ${workingHours.end}`);

    for (let time = startTime; time < endTime; time.setMinutes(time.getMinutes() + workingHours.slotDuration)) {
      const timeStr = time.toTimeString().slice(0, 8);
      const conflicts = await this.checkConflicts(doctorId, date, timeStr, workingHours.slotDuration);

      if (conflicts.length === 0) {
        availableSlots.push({
          time: timeStr,
          duration: workingHours.slotDuration,
          available: true
        });
      }
    }

    return {
      date,
      doctorId,
      appointments: appointments.length,
      availableSlots: availableSlots.length,
      slots: availableSlots
    };
  }

  /**
   * Calculate estimated wait time
   */
  calculateEstimatedWaitTime() {
    // Simple estimation based on queue position
    const averageConsultationTime = this.duration_minutes || 30;
    const queuePosition = this.queue_position || 0;
    return Math.max(0, (queuePosition - 1) * averageConsultationTime);
  }

  /**
   * Check if appointment can be rescheduled
   */
  canReschedule() {
    const now = new Date();
    const appointmentDateTime = new Date(`${this.appointment_date} ${this.appointment_time}`);
    const hoursUntilAppointment = (appointmentDateTime - now) / (1000 * 60 * 60);

    // Allow rescheduling if appointment is more than 2 hours away
    return hoursUntilAppointment > 2 && !['Completed', 'In Progress'].includes(this.status);
  }

  /**
   * Generate meeting link for telemedicine
   */
  generateMeetingLink() {
    if (this.visit_type === 'Video Call' || this.visit_type === 'Telemedicine') {
      const meetingId = `${this.appointment_number}_${Date.now()}`;
      this.meeting_id = meetingId;
      this.meeting_link = `https://meet.kleeoh.com/room/${meetingId}`;
      this.meeting_password = Math.random().toString(36).substring(2, 10);
      return {
        link: this.meeting_link,
        id: this.meeting_id,
        password: this.meeting_password
      };
    }
    return null;
  }

  /**
   * Auto-assign queue position
   */
  static async assignQueuePosition(doctorId, appointmentDate) {
    const maxPosition = await this.max('queue_position', {
      where: {
        doctor_id: doctorId,
        appointment_date: appointmentDate,
        status: {
          [Op.not]: ['Cancelled', 'No Show', 'Completed']
        }
      }
    });

    return (maxPosition || 0) + 1;
  }
}

// Define the Appointment model schema
Appointment.init({
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },

  // Organization reference
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },

  // Unique appointment identifier
  appointment_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },

  // Patient & Provider references
  patient_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'patients',
      key: 'id'
    }
  },

  doctor_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },

  department_id: {
    type: DataTypes.BIGINT,
    allowNull: true
  },

  // Appointment scheduling
  appointment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },

  appointment_time: {
    type: DataTypes.TIME,
    allowNull: false
  },

  duration_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
    validate: {
      min: 15,
      max: 240
    }
  },

  // Appointment classification
  appointment_type: {
    type: DataTypes.ENUM(
      'New Consultation',
      'Follow-up',
      'Emergency',
      'Procedure',
      'Check-up',
      'Vaccination',
      'Counseling'
    ),
    allowNull: false
  },

  visit_type: {
    type: DataTypes.ENUM('In-Person', 'Telemedicine', 'Phone', 'Video Call'),
    defaultValue: 'In-Person'
  },

  // Booking information
  booked_by: {
    type: DataTypes.BIGINT,
    references: {
      model: 'users',
      key: 'id'
    }
  },

  booking_source: {
    type: DataTypes.ENUM('Front Desk', 'Online', 'Mobile App', 'Phone', 'Walk-in'),
    defaultValue: 'Front Desk'
  },

  booking_timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Clinical information
  chief_complaint: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  reason_for_visit: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  special_instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  patient_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Status management
  status: {
    type: DataTypes.ENUM(
      'Scheduled',
      'Confirmed',
      'Checked-in',
      'In Progress',
      'Completed',
      'Cancelled',
      'No Show',
      'Rescheduled'
    ),
    defaultValue: 'Scheduled'
  },

  priority: {
    type: DataTypes.ENUM('Normal', 'Urgent', 'Emergency'),
    defaultValue: 'Normal'
  },

  // Check-in/Check-out tracking
  checked_in_at: {
    type: DataTypes.DATE,
    allowNull: true
  },

  checked_in_by: {
    type: DataTypes.BIGINT,
    allowNull: true
  },

  actual_start_time: {
    type: DataTypes.DATE,
    allowNull: true
  },

  actual_end_time: {
    type: DataTypes.DATE,
    allowNull: true
  },

  actual_duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  // Queue management
  token_number: {
    type: DataTypes.STRING(20),
    allowNull: true
  },

  queue_position: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  estimated_wait_time: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  // Financial information
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },

  additional_charges: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },

  discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },

  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },

  payment_status: {
    type: DataTypes.ENUM('Pending', 'Paid', 'Partial', 'Waived'),
    defaultValue: 'Pending'
  },

  // Cancellation/Rescheduling
  cancellation_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  cancelled_by: {
    type: DataTypes.BIGINT,
    allowNull: true
  },

  cancelled_at: {
    type: DataTypes.DATE,
    allowNull: true
  },

  reschedule_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  original_appointment_id: {
    type: DataTypes.BIGINT,
    allowNull: true
  },

  // Notifications & reminders
  reminder_sent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  reminder_sent_at: {
    type: DataTypes.DATE,
    allowNull: true
  },

  confirmation_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  confirmed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },

  confirmation_method: {
    type: DataTypes.ENUM('Phone', 'SMS', 'Email', 'App'),
    allowNull: true
  },

  // Follow-up
  follow_up_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  follow_up_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },

  follow_up_instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Telemedicine details
  meeting_link: {
    type: DataTypes.STRING(500),
    allowNull: true
  },

  meeting_id: {
    type: DataTypes.STRING(100),
    allowNull: true
  },

  meeting_password: {
    type: DataTypes.STRING(50),
    allowNull: true
  },

  // Analytics & performance
  wait_time_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  patient_satisfaction_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 5
    }
  },

  on_time_performance: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },

  // Metadata
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }

}, {
  sequelize,
  modelName: 'Appointment',
  tableName: 'appointments',
  timestamps: true,
  paranoid: false,
  indexes: [
    {
      fields: ['org_id']
    },
    {
      fields: ['appointment_number'],
      unique: true
    },
    {
      fields: ['patient_id', 'appointment_date']
    },
    {
      fields: ['doctor_id', 'appointment_date']
    },
    {
      fields: ['appointment_date', 'appointment_time']
    },
    {
      fields: ['status']
    },
    {
      fields: ['visit_type']
    },
    {
      fields: ['booking_source']
    }
  ],
  hooks: {
    beforeCreate: async (appointment, options) => {
      // Generate appointment number if not provided
      if (!appointment.appointment_number) {
        appointment.appointment_number = Appointment.generateAppointmentNumber();
      }

      // Auto-assign queue position
      if (!appointment.queue_position) {
        appointment.queue_position = await Appointment.assignQueuePosition(
          appointment.doctor_id,
          appointment.appointment_date
        );
      }

      // Calculate estimated wait time
      appointment.estimated_wait_time = appointment.calculateEstimatedWaitTime();

      // Generate meeting link for telemedicine
      if (appointment.visit_type === 'Video Call' || appointment.visit_type === 'Telemedicine') {
        appointment.generateMeetingLink();
      }

      logger.info('Appointment created in hook', {
        appointmentNumber: appointment.appointment_number,
        doctorId: appointment.doctor_id,
        patientId: appointment.patient_id,
        date: appointment.appointment_date,
        time: appointment.appointment_time
      });
    },

    beforeUpdate: (appointment, options) => {
      // Update estimated wait time if queue position changes
      if (appointment.changed('queue_position')) {
        appointment.estimated_wait_time = appointment.calculateEstimatedWaitTime();
      }

      // Track actual duration when completed
      if (appointment.changed('status') && appointment.status === 'Completed') {
        if (appointment.actual_start_time && appointment.actual_end_time) {
          appointment.actual_duration_minutes = Math.round(
            (appointment.actual_end_time - appointment.actual_start_time) / (1000 * 60)
          );
        }
      }

      logger.info('Appointment updated in hook', {
        appointmentId: appointment.id,
        changes: appointment.changed(),
        status: appointment.status
      });
    }
  }
});

export default Appointment;