/**
 * useAdmissions - React Query hook for IPD admission data management
 * Enterprise-grade data fetching with real-time updates and caching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// IPD Admission Service
const admissionService = {
  getAdmissions: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/ipd/admissions`, { params: filters });
    return data;
  },
  getAdmissionById: async (id) => {
    const { data } = await axios.get(`${API_BASE_URL}/ipd/admissions/${id}`);
    return data;
  },
  createAdmission: async (admissionData) => {
    const { data } = await axios.post(`${API_BASE_URL}/ipd/admissions`, admissionData);
    return data;
  },
  updateAdmission: async (id, admissionData) => {
    const { data } = await axios.put(`${API_BASE_URL}/ipd/admissions/${id}`, admissionData);
    return data;
  },
  dischargePatient: async (id, dischargeData) => {
    const { data } = await axios.post(`${API_BASE_URL}/ipd/admissions/${id}/discharge`, dischargeData);
    return data;
  },
};

// Query keys
export const admissionKeys = {
  all: ['admissions'],
  lists: () => [...admissionKeys.all, 'list'],
  list: (filters) => [...admissionKeys.lists(), filters],
  details: () => [...admissionKeys.all, 'detail'],
  detail: (id) => [...admissionKeys.details(), id],
  active: () => [...admissionKeys.all, 'active'],
};

/**
 * Fetch all IPD admissions with filters
 */
export const useAdmissions = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: admissionKeys.list(filters),
    queryFn: () => admissionService.getAdmissions(filters),
    staleTime: 3 * 60 * 1000, // 3 minutes (more frequent updates for real-time data)
    cacheTime: 10 * 60 * 1000,
    refetchOnWindowFocus: true, // Refetch on focus for real-time updates
    ...options,
  });
};

/**
 * Fetch single admission by ID
 */
export const useAdmission = (admissionId, options = {}) => {
  return useQuery({
    queryKey: admissionKeys.detail(admissionId),
    queryFn: () => admissionService.getAdmissionById(admissionId),
    staleTime: 3 * 60 * 1000,
    enabled: !!admissionId,
    ...options,
  });
};

/**
 * Fetch active admissions only
 */
export const useActiveAdmissions = (options = {}) => {
  return useQuery({
    queryKey: admissionKeys.active(),
    queryFn: () => admissionService.getAdmissions({ status: 'active' }),
    staleTime: 2 * 60 * 1000, // 2 minutes for active admissions
    refetchInterval: 30 * 1000, // Auto-refetch every 30 seconds for real-time updates
    ...options,
  });
};

/**
 * Create new IPD admission with optimistic updates
 */
export const useCreateAdmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (admissionData) => admissionService.createAdmission(admissionData),
    onMutate: async (newAdmission) => {
      await queryClient.cancelQueries({ queryKey: admissionKeys.lists() });

      const previousAdmissions = queryClient.getQueryData(admissionKeys.lists());

      queryClient.setQueryData(admissionKeys.lists(), (old) => {
        return old ? [...old, { ...newAdmission, id: 'temp-' + Date.now(), status: 'active' }] : [newAdmission];
      });

      return { previousAdmissions };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(admissionKeys.lists(), context.previousAdmissions);
      toast.error(`Failed to create admission: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Patient admitted successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: admissionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: admissionKeys.active() });
    },
  });
};

/**
 * Update admission details
 */
export const useUpdateAdmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => admissionService.updateAdmission(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: admissionKeys.detail(id) });

      const previousAdmission = queryClient.getQueryData(admissionKeys.detail(id));

      queryClient.setQueryData(admissionKeys.detail(id), (old) => ({
        ...old,
        ...data,
      }));

      return { previousAdmission, id };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(admissionKeys.detail(context.id), context.previousAdmission);
      toast.error(`Failed to update admission: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Admission updated successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: admissionKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: admissionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: admissionKeys.active() });
    },
  });
};

/**
 * Discharge patient
 */
export const useDischargePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dischargeData }) => admissionService.dischargePatient(id, dischargeData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: admissionKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: admissionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: admissionKeys.active() });
      toast.success('Patient discharged successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to discharge patient: ${err.message}`);
    },
  });
};
