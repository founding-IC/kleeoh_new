// Enterprise Patient Data Hook with caching and real-time updates
import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientService } from '../services/patientService';
import { toast } from 'react-hot-toast';

// Cache keys for React Query
export const PATIENT_QUERY_KEYS = {
  patient: (id) => ['patient', id],
  timeline: (id, options) => ['patient', id, 'timeline', options],
  vitals: (id, options) => ['patient', id, 'vitals', options],
  documents: (id, options) => ['patient', id, 'documents', options],
  search: (query, filters) => ['patients', 'search', query, filters],
};

// Main patient data hook
export const usePatientData = (patientId) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshIntervalRef = useRef(null);

  // Main patient query
  const {
    data: patient,
    isLoading: isLoadingPatient,
    error: patientError,
    refetch: refetchPatient
  } = useQuery({
    queryKey: PATIENT_QUERY_KEYS.patient(patientId),
    queryFn: () => patientService.getPatient(patientId),
    enabled: !!patientId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      setError(error);
      toast.error('Failed to load patient data');
    }
  });

  // Patient timeline query
  const {
    data: timeline,
    isLoading: isLoadingTimeline,
    refetch: refetchTimeline
  } = useQuery({
    queryKey: PATIENT_QUERY_KEYS.timeline(patientId, {}),
    queryFn: () => patientService.getPatientTimeline(patientId),
    enabled: !!patientId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Patient vitals query
  const {
    data: vitals,
    isLoading: isLoadingVitals,
    refetch: refetchVitals
  } = useQuery({
    queryKey: PATIENT_QUERY_KEYS.vitals(patientId, {}),
    queryFn: () => patientService.getPatientVitals(patientId),
    enabled: !!patientId,
    staleTime: 1 * 60 * 1000, // 1 minute for vitals
  });

  // Patient documents query
  const {
    data: documents,
    isLoading: isLoadingDocuments,
    refetch: refetchDocuments
  } = useQuery({
    queryKey: PATIENT_QUERY_KEYS.documents(patientId, {}),
    queryFn: () => patientService.getPatientDocuments(patientId),
    enabled: !!patientId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Update patient mutation
  const updatePatientMutation = useMutation({
    mutationFn: ({ updates, reason }) => patientService.updatePatient(patientId, updates, reason),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: PATIENT_QUERY_KEYS.patient(patientId) });
        toast.success('Patient updated successfully');
      } else {
        toast.error(data.error || 'Failed to update patient');
      }
    },
    onError: (error) => {
      toast.error('Failed to update patient');
      console.error('Patient update error:', error);
    }
  });

  // Add note mutation
  const addNoteMutation = useMutation({
    mutationFn: (note) => patientService.addPatientNote(patientId, note),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: PATIENT_QUERY_KEYS.timeline(patientId, {}) });
        toast.success('Note added successfully');
      } else {
        toast.error(data.error || 'Failed to add note');
      }
    }
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: ({ file, metadata }) => patientService.uploadDocument(patientId, file, metadata),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: PATIENT_QUERY_KEYS.documents(patientId, {}) });
        toast.success('Document uploaded successfully');
      } else {
        toast.error(data.error || 'Failed to upload document');
      }
    }
  });

  // Generate QR code mutation
  const generateQRMutation = useMutation({
    mutationFn: (options) => patientService.generateQRCode(patientId, options),
    onSuccess: (data) => {
      if (data.success) {
        toast.success('QR code generated successfully');
        return data.data;
      } else {
        toast.error(data.error || 'Failed to generate QR code');
      }
    }
  });

  // Refresh all patient data
  const refreshAllData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchPatient(),
        refetchTimeline(),
        refetchVitals(),
        refetchDocuments()
      ]);
    } catch (error) {
      console.error('Failed to refresh patient data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchPatient, refetchTimeline, refetchVitals, refetchDocuments]);

  // Auto-refresh functionality
  const startAutoRefresh = useCallback((interval = 60000) => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
    refreshIntervalRef.current = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refetchVitals(); // Only refresh vitals on auto-refresh
      }
    }, interval);
  }, [refetchVitals]);

  const stopAutoRefresh = useCallback(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAutoRefresh();
    };
  }, [stopAutoRefresh]);

  // Handle visibility change for smart refreshing
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Refresh data when user comes back to the tab
        const lastUpdate = queryClient.getQueryState(PATIENT_QUERY_KEYS.patient(patientId))?.dataUpdatedAt;
        if (lastUpdate && Date.now() - lastUpdate > 5 * 60 * 1000) { // 5 minutes
          refreshAllData();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [patientId, queryClient, refreshAllData]);

  // Combined loading state
  const isLoading = isLoadingPatient || isLoadingTimeline || isLoadingVitals || isLoadingDocuments;

  // Combined error state
  const hasError = !!(patientError || error);

  // Patient data with fallbacks
  const patientData = patient?.success ? patient.data : null;
  const timelineData = timeline?.success ? timeline.data : [];
  const vitalsData = vitals?.success ? vitals.data : [];
  const documentsData = documents?.success ? documents.data : [];

  return {
    // Data
    patient: patientData,
    timeline: timelineData,
    vitals: vitalsData,
    documents: documentsData,
    vitalsAlerts: vitals?.alerts || [],
    vitalsTrends: vitals?.trends || {},

    // Loading states
    isLoading,
    isLoadingPatient,
    isLoadingTimeline,
    isLoadingVitals,
    isLoadingDocuments,
    isRefreshing,

    // Error states
    error: patientError || error,
    hasError,

    // Actions
    updatePatient: updatePatientMutation.mutate,
    addNote: addNoteMutation.mutate,
    uploadDocument: uploadDocumentMutation.mutate,
    generateQR: generateQRMutation.mutate,
    refreshAllData,
    startAutoRefresh,
    stopAutoRefresh,

    // Mutation states
    isUpdating: updatePatientMutation.isLoading,
    isAddingNote: addNoteMutation.isLoading,
    isUploadingDocument: uploadDocumentMutation.isLoading,
    isGeneratingQR: generateQRMutation.isLoading,

    // Utility functions
    invalidateCache: () => {
      queryClient.invalidateQueries({ queryKey: ['patient', patientId] });
    },

    getCachedData: (queryKey) => {
      return queryClient.getQueryData(queryKey);
    }
  };
};

// Patient search hook
export const usePatientSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError
  } = useQuery({
    queryKey: PATIENT_QUERY_KEYS.search(debouncedQuery, filters),
    queryFn: () => patientService.searchPatients(debouncedQuery, filters),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30 * 1000, // 30 seconds
  });

  return {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    searchResults: searchResults?.success ? searchResults.data : [],
    totalResults: searchResults?.total || 0,
    hasMore: searchResults?.hasMore || false,
    isSearching,
    searchError
  };
};

export default usePatientData;