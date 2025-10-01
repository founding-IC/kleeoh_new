/**
 * useConsultations - React Query hook for OPD consultation management
 * Clinical consultation tracking with real-time updates and AI integration
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Consultation Service
const consultationService = {
  getConsultations: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations`, { params: filters });
    return data;
  },
  getConsultationById: async (id) => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations/${id}`);
    return data;
  },
  createConsultation: async (consultationData) => {
    const { data } = await axios.post(`${API_BASE_URL}/consultations`, consultationData);
    return data;
  },
  updateConsultation: async (id, consultationData) => {
    const { data } = await axios.put(`${API_BASE_URL}/consultations/${id}`, consultationData);
    return data;
  },
  completeConsultation: async (id, completionData) => {
    const { data } = await axios.post(`${API_BASE_URL}/consultations/${id}/complete`, completionData);
    return data;
  },
  getPatientHistory: async (patientId) => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations/patient/${patientId}`);
    return data;
  },
  getDoctorConsultations: async (doctorId, filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations/doctor/${doctorId}`, { params: filters });
    return data;
  },
  getActiveConsultations: async () => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations/active`);
    return data;
  },
  addVitalSigns: async (consultationId, vitalsData) => {
    const { data } = await axios.post(`${API_BASE_URL}/consultations/${consultationId}/vitals`, vitalsData);
    return data;
  },
  addDiagnosis: async (consultationId, diagnosisData) => {
    const { data } = await axios.post(`${API_BASE_URL}/consultations/${consultationId}/diagnosis`, diagnosisData);
    return data;
  },
  addPrescription: async (consultationId, prescriptionData) => {
    const { data } = await axios.post(`${API_BASE_URL}/consultations/${consultationId}/prescription`, prescriptionData);
    return data;
  },
  getAIDiagnosticSuggestions: async (consultationId) => {
    const { data } = await axios.get(`${API_BASE_URL}/consultations/${consultationId}/ai-suggestions`);
    return data;
  }
};

// Query keys
export const consultationKeys = {
  all: ['consultations'],
  lists: () => [...consultationKeys.all, 'list'],
  list: (filters) => [...consultationKeys.lists(), filters],
  details: () => [...consultationKeys.all, 'detail'],
  detail: (id) => [...consultationKeys.details(), id],
  patient: (patientId) => [...consultationKeys.all, 'patient', patientId],
  doctor: (doctorId, filters) => [...consultationKeys.all, 'doctor', doctorId, filters],
  active: () => [...consultationKeys.all, 'active'],
  today: () => [...consultationKeys.all, 'today'],
  aiSuggestions: (consultationId) => [...consultationKeys.all, 'ai-suggestions', consultationId],
};

/**
 * Fetch all consultations with filters
 */
export const useConsultations = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: consultationKeys.list(filters),
    queryFn: () => consultationService.getConsultations(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch single consultation by ID
 */
export const useConsultation = (consultationId, options = {}) => {
  return useQuery({
    queryKey: consultationKeys.detail(consultationId),
    queryFn: () => consultationService.getConsultationById(consultationId),
    staleTime: 1 * 60 * 1000, // 1 minute for active consultations
    enabled: !!consultationId,
    ...options,
  });
};

/**
 * Fetch patient consultation history
 */
export const usePatientConsultations = (patientId, options = {}) => {
  return useQuery({
    queryKey: consultationKeys.patient(patientId),
    queryFn: () => consultationService.getPatientHistory(patientId),
    staleTime: 3 * 60 * 1000, // 3 minutes for history
    enabled: !!patientId,
    ...options,
  });
};

/**
 * Fetch doctor's consultations
 */
export const useDoctorConsultations = (doctorId, filters = {}, options = {}) => {
  return useQuery({
    queryKey: consultationKeys.doctor(doctorId, filters),
    queryFn: () => consultationService.getDoctorConsultations(doctorId, filters),
    staleTime: 1 * 60 * 1000,
    refetchInterval: 30 * 1000, // Auto-refresh every 30 seconds
    enabled: !!doctorId,
    ...options,
  });
};

/**
 * Fetch active consultations (in progress)
 */
export const useActiveConsultations = (options = {}) => {
  return useQuery({
    queryKey: consultationKeys.active(),
    queryFn: () => consultationService.getActiveConsultations(),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 20 * 1000, // Refresh every 20 seconds for real-time updates
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch today's consultations
 */
export const useTodayConsultations = (options = {}) => {
  const today = new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: consultationKeys.today(),
    queryFn: () => consultationService.getConsultations({ date: today }),
    staleTime: 1 * 60 * 1000,
    refetchInterval: 30 * 1000,
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Get AI diagnostic suggestions for consultation
 */
export const useAIDiagnosticSuggestions = (consultationId, options = {}) => {
  return useQuery({
    queryKey: consultationKeys.aiSuggestions(consultationId),
    queryFn: () => consultationService.getAIDiagnosticSuggestions(consultationId),
    staleTime: 5 * 60 * 1000, // 5 minutes for AI suggestions
    enabled: !!consultationId,
    ...options,
  });
};

/**
 * Create new consultation with optimistic updates
 */
export const useCreateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (consultationData) => consultationService.createConsultation(consultationData),
    onMutate: async (newConsultation) => {
      await queryClient.cancelQueries({ queryKey: consultationKeys.lists() });

      const previousConsultations = queryClient.getQueryData(consultationKeys.lists());

      queryClient.setQueryData(consultationKeys.lists(), (old) => {
        return old ? [...old, { ...newConsultation, id: 'temp-' + Date.now(), status: 'In Progress' }] : [newConsultation];
      });

      return { previousConsultations };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(consultationKeys.lists(), context.previousConsultations);
      toast.error(`Failed to create consultation: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Consultation started successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: consultationKeys.active() });
      queryClient.invalidateQueries({ queryKey: consultationKeys.today() });
    },
  });
};

/**
 * Update consultation details
 */
export const useUpdateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => consultationService.updateConsultation(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: consultationKeys.detail(id) });

      const previousConsultation = queryClient.getQueryData(consultationKeys.detail(id));

      queryClient.setQueryData(consultationKeys.detail(id), (old) => ({
        ...old,
        ...data,
      }));

      return { previousConsultation, id };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(consultationKeys.detail(context.id), context.previousConsultation);
      toast.error(`Failed to update consultation: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Consultation updated successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: consultationKeys.lists() });
    },
  });
};

/**
 * Complete consultation
 */
export const useCompleteConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, completionData }) => consultationService.completeConsultation(id, completionData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: consultationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: consultationKeys.active() });
      queryClient.invalidateQueries({ queryKey: consultationKeys.today() });

      // Invalidate patient history
      if (data.patient_id) {
        queryClient.invalidateQueries({ queryKey: consultationKeys.patient(data.patient_id) });
      }

      toast.success('Consultation completed successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to complete consultation: ${err.message}`);
    },
  });
};

/**
 * Add vital signs to consultation
 */
export const useAddVitalSigns = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ consultationId, vitalsData }) => consultationService.addVitalSigns(consultationId, vitalsData),
    onMutate: async ({ consultationId, vitalsData }) => {
      await queryClient.cancelQueries({ queryKey: consultationKeys.detail(consultationId) });

      const previousConsultation = queryClient.getQueryData(consultationKeys.detail(consultationId));

      queryClient.setQueryData(consultationKeys.detail(consultationId), (old) => ({
        ...old,
        vital_signs: vitalsData,
      }));

      return { previousConsultation, consultationId };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(consultationKeys.detail(context.consultationId), context.previousConsultation);
      toast.error(`Failed to add vital signs: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Vital signs recorded successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.consultationId) });
    },
  });
};

/**
 * Add diagnosis to consultation
 */
export const useAddDiagnosis = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ consultationId, diagnosisData }) => consultationService.addDiagnosis(consultationId, diagnosisData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.consultationId) });
      toast.success('Diagnosis added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add diagnosis: ${err.message}`);
    },
  });
};

/**
 * Add prescription to consultation
 */
export const useAddPrescription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ consultationId, prescriptionData }) => consultationService.addPrescription(consultationId, prescriptionData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.consultationId) });
      toast.success('Prescription added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add prescription: ${err.message}`);
    },
  });
};
