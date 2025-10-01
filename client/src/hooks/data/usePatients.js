/**
 * usePatients - React Query hook for patient data management
 * Enterprise-grade data fetching with caching, pagination, and optimistic updates
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientService } from '../../services/patientService';
import { toast } from 'react-hot-toast';

// Query keys for cache management
export const patientKeys = {
  all: ['patients'],
  lists: () => [...patientKeys.all, 'list'],
  list: (filters) => [...patientKeys.lists(), filters],
  details: () => [...patientKeys.all, 'detail'],
  detail: (id) => [...patientKeys.details(), id],
  search: (query) => [...patientKeys.all, 'search', query],
};

/**
 * Fetch all patients with optional filters
 * @param {Object} filters - Search, pagination, and filter options
 * @param {Object} options - React Query options
 */
export const usePatients = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: patientKeys.list(filters),
    queryFn: () => patientService.getPatients(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Fetch single patient by ID
 * @param {string} patientId - Patient ID
 * @param {Object} options - React Query options
 */
export const usePatient = (patientId, options = {}) => {
  return useQuery({
    queryKey: patientKeys.detail(patientId),
    queryFn: () => patientService.getPatientById(patientId),
    staleTime: 5 * 60 * 1000,
    enabled: !!patientId, // Only fetch if patientId exists
    ...options,
  });
};

/**
 * Search patients with debouncing
 * @param {string} searchQuery - Search term
 * @param {Object} options - React Query options
 */
export const usePatientSearch = (searchQuery, options = {}) => {
  return useQuery({
    queryKey: patientKeys.search(searchQuery),
    queryFn: () => patientService.searchPatients(searchQuery),
    staleTime: 2 * 60 * 1000, // 2 minutes for search results
    enabled: searchQuery?.length >= 3, // Only search with 3+ characters
    ...options,
  });
};

/**
 * Create new patient with optimistic updates
 */
export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patientData) => patientService.createPatient(patientData),
    onMutate: async (newPatient) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: patientKeys.lists() });

      // Snapshot previous value
      const previousPatients = queryClient.getQueryData(patientKeys.lists());

      // Optimistically update
      queryClient.setQueryData(patientKeys.lists(), (old) => {
        return old ? [...old, { ...newPatient, id: 'temp-' + Date.now() }] : [newPatient];
      });

      return { previousPatients };
    },
    onError: (err, newPatient, context) => {
      // Rollback on error
      queryClient.setQueryData(patientKeys.lists(), context.previousPatients);
      toast.error(`Failed to create patient: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Patient created successfully!');
    },
    onSettled: () => {
      // Refetch to sync with server
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
    },
  });
};

/**
 * Update existing patient with optimistic updates
 */
export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => patientService.updatePatient(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: patientKeys.detail(id) });

      const previousPatient = queryClient.getQueryData(patientKeys.detail(id));

      queryClient.setQueryData(patientKeys.detail(id), (old) => ({
        ...old,
        ...data,
      }));

      return { previousPatient, id };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(patientKeys.detail(context.id), context.previousPatient);
      toast.error(`Failed to update patient: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Patient updated successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
    },
  });
};

/**
 * Delete patient
 */
export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patientId) => patientService.deletePatient(patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() });
      toast.success('Patient deleted successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to delete patient: ${err.message}`);
    },
  });
};

/**
 * Prefetch patient data for faster navigation
 */
export const usePrefetchPatient = () => {
  const queryClient = useQueryClient();

  return (patientId) => {
    queryClient.prefetchQuery({
      queryKey: patientKeys.detail(patientId),
      queryFn: () => patientService.getPatientById(patientId),
      staleTime: 5 * 60 * 1000,
    });
  };
};
