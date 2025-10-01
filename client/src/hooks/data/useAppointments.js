/**
 * useAppointments - React Query hook for OPD appointment management
 * Real-time appointment scheduling with optimistic updates
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Appointment Service
const appointmentService = {
  getAppointments: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/appointments`, { params: filters });
    return data;
  },
  getAppointmentById: async (id) => {
    const { data } = await axios.get(`${API_BASE_URL}/appointments/${id}`);
    return data;
  },
  createAppointment: async (appointmentData) => {
    const { data } = await axios.post(`${API_BASE_URL}/appointments`, appointmentData);
    return data;
  },
  updateAppointment: async (id, appointmentData) => {
    const { data} = await axios.put(`${API_BASE_URL}/appointments/${id}`, appointmentData);
    return data;
  },
  cancelAppointment: async (id, reason) => {
    const { data } = await axios.post(`${API_BASE_URL}/appointments/${id}/cancel`, { reason });
    return data;
  },
  getAvailableSlots: async (doctorId, date) => {
    const { data } = await axios.get(`${API_BASE_URL}/appointments/slots`, {
      params: { doctorId, date },
    });
    return data;
  },
};

// Query keys
export const appointmentKeys = {
  all: ['appointments'],
  lists: () => [...appointmentKeys.all, 'list'],
  list: (filters) => [...appointmentKeys.lists(), filters],
  details: () => [...appointmentKeys.all, 'detail'],
  detail: (id) => [...appointmentKeys.details(), id],
  today: () => [...appointmentKeys.all, 'today'],
  slots: (doctorId, date) => [...appointmentKeys.all, 'slots', doctorId, date],
};

/**
 * Fetch appointments with filters
 */
export const useAppointments = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: appointmentKeys.list(filters),
    queryFn: () => appointmentService.getAppointments(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30 * 1000, // Auto-refresh every 30 seconds for real-time updates
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch single appointment
 */
export const useAppointment = (appointmentId, options = {}) => {
  return useQuery({
    queryKey: appointmentKeys.detail(appointmentId),
    queryFn: () => appointmentService.getAppointmentById(appointmentId),
    staleTime: 2 * 60 * 1000,
    enabled: !!appointmentId,
    ...options,
  });
};

/**
 * Fetch today's appointments
 */
export const useTodayAppointments = (options = {}) => {
  const today = new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: appointmentKeys.today(),
    queryFn: () => appointmentService.getAppointments({ date: today }),
    staleTime: 1 * 60 * 1000, // 1 minute for today's appointments
    refetchInterval: 20 * 1000, // Refresh every 20 seconds
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch available time slots for booking
 */
export const useAvailableSlots = (doctorId, date, options = {}) => {
  return useQuery({
    queryKey: appointmentKeys.slots(doctorId, date),
    queryFn: () => appointmentService.getAvailableSlots(doctorId, date),
    staleTime: 1 * 60 * 1000, // 1 minute
    enabled: !!doctorId && !!date,
    ...options,
  });
};

/**
 * Create new appointment with optimistic updates
 */
export const useCreateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentData) => appointmentService.createAppointment(appointmentData),
    onMutate: async (newAppointment) => {
      await queryClient.cancelQueries({ queryKey: appointmentKeys.lists() });

      const previousAppointments = queryClient.getQueryData(appointmentKeys.lists());

      queryClient.setQueryData(appointmentKeys.lists(), (old) => {
        return old ? [...old, { ...newAppointment, id: 'temp-' + Date.now(), status: 'scheduled' }] : [newAppointment];
      });

      return { previousAppointments };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(appointmentKeys.lists(), context.previousAppointments);
      toast.error(`Failed to create appointment: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Appointment scheduled successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.today() });
      // Invalidate slots to update availability
      queryClient.invalidateQueries({ queryKey: [...appointmentKeys.all, 'slots'] });
    },
  });
};

/**
 * Update appointment
 */
export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => appointmentService.updateAppointment(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: appointmentKeys.detail(id) });

      const previousAppointment = queryClient.getQueryData(appointmentKeys.detail(id));

      queryClient.setQueryData(appointmentKeys.detail(id), (old) => ({
        ...old,
        ...data,
      }));

      return { previousAppointment, id };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(appointmentKeys.detail(context.id), context.previousAppointment);
      toast.error(`Failed to update appointment: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Appointment updated successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.today() });
    },
  });
};

/**
 * Cancel appointment
 */
export const useCancelAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }) => appointmentService.cancelAppointment(id, reason),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.today() });
      queryClient.invalidateQueries({ queryKey: [...appointmentKeys.all, 'slots'] });
      toast.success('Appointment cancelled successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to cancel appointment: ${err.message}`);
    },
  });
};
