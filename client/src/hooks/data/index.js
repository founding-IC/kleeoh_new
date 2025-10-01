/**
 * Data Hooks - Centralized export for all React Query data fetching hooks
 * Single import point for clean and consistent data management across the application
 *
 * Usage:
 * import { usePatients, useBills, useDoctors } from '@/hooks/data';
 */

// Patient Management Hooks
export {
  usePatients,
  usePatient,
  usePatientSearch,
  useCreatePatient,
  useUpdatePatient,
  useDeletePatient,
  usePrefetchPatient,
  patientKeys
} from './usePatients';

// IPD Admission Hooks
export {
  useAdmissions,
  useAdmission,
  useActiveAdmissions,
  useCreateAdmission,
  useUpdateAdmission,
  useDischargePatient,
  admissionKeys
} from './useAdmissions';

// OPD Appointment Hooks
export {
  useAppointments,
  useAppointment,
  useTodayAppointments,
  useAvailableSlots,
  useCreateAppointment,
  useUpdateAppointment,
  useCancelAppointment,
  appointmentKeys
} from './useAppointments';

// Billing Hooks
export {
  useBills,
  useBill,
  useTodayBills,
  usePendingBills,
  useOutstandingBills,
  usePaymentHistory,
  useCreateBill,
  useUpdateBill,
  useCancelBill,
  useRecordPayment,
  useApplyDiscount,
  useProcessRefund,
  useGenerateReceipt,
  billingKeys
} from './useBilling';

// Consultation Hooks
export {
  useConsultations,
  useConsultation,
  usePatientConsultations,
  useDoctorConsultations,
  useActiveConsultations,
  useTodayConsultations,
  useAIDiagnosticSuggestions,
  useCreateConsultation,
  useUpdateConsultation,
  useCompleteConsultation,
  useAddVitalSigns,
  useAddDiagnosis,
  useAddPrescription,
  consultationKeys
} from './useConsultations';

// Master Data Hooks
export {
  // Doctors
  useDoctors,
  useDoctor,
  useCreateDoctor,
  useUpdateDoctor,

  // Departments
  useDepartments,
  useCreateDepartment,
  useUpdateDepartment,

  // Services
  useServices,
  useCreateService,
  useUpdateService,

  // Wards
  useWards,
  useCreateWard,
  useUpdateWard,

  // Room Types
  useRoomTypes,
  useCreateRoomType,
  useUpdateRoomType,

  // Beds
  useBeds,
  useCreateBed,
  useUpdateBed,
  useUpdateBedStatus,

  // Insurance
  useInsuranceCompanies,
  useCreateInsuranceCompany,

  masterKeys
} from './useMasters';

/**
 * Re-export all query keys for advanced cache management
 */
export const queryKeys = {
  patients: 'patientKeys',
  admissions: 'admissionKeys',
  appointments: 'appointmentKeys',
  billing: 'billingKeys',
  consultations: 'consultationKeys',
  masters: 'masterKeys'
};

/**
 * Helper function to invalidate all queries for a specific module
 * Useful when doing bulk operations or needing to refresh all data
 */
export const invalidateModule = (queryClient, moduleName) => {
  const moduleKeys = {
    patients: patientKeys.all,
    admissions: admissionKeys.all,
    appointments: appointmentKeys.all,
    billing: billingKeys.all,
    consultations: consultationKeys.all,
    masters: masterKeys.all
  };

  if (moduleKeys[moduleName]) {
    queryClient.invalidateQueries({ queryKey: moduleKeys[moduleName] });
  }
};

/**
 * Helper function to clear all cached data
 * Use with caution - typically only needed after logout or major data changes
 */
export const clearAllCache = (queryClient) => {
  queryClient.clear();
};
