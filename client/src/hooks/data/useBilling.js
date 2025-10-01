/**
 * useBilling - React Query hook for comprehensive billing data management
 * Real-time billing operations with optimistic updates and payment tracking
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Billing Service
const billingService = {
  getBills: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/billing`, { params: filters });
    return data;
  },
  getBillById: async (id) => {
    const { data } = await axios.get(`${API_BASE_URL}/billing/${id}`);
    return data;
  },
  createBill: async (billData) => {
    const { data } = await axios.post(`${API_BASE_URL}/billing`, billData);
    return data;
  },
  updateBill: async (id, billData) => {
    const { data } = await axios.put(`${API_BASE_URL}/billing/${id}`, billData);
    return data;
  },
  cancelBill: async (id, reason) => {
    const { data } = await axios.post(`${API_BASE_URL}/billing/${id}/cancel`, { reason });
    return data;
  },
  recordPayment: async (billId, paymentData) => {
    const { data } = await axios.post(`${API_BASE_URL}/billing/${billId}/payment`, paymentData);
    return data;
  },
  getOutstanding: async (patientId) => {
    const { data } = await axios.get(`${API_BASE_URL}/billing/outstanding/${patientId}`);
    return data;
  },
  generateReceipt: async (paymentId) => {
    const { data } = await axios.get(`${API_BASE_URL}/billing/receipt/${paymentId}`);
    return data;
  },
  getPaymentHistory: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/billing/payments`, { params: filters });
    return data;
  },
  applyDiscount: async (billId, discountData) => {
    const { data } = await axios.post(`${API_BASE_URL}/billing/${billId}/discount`, discountData);
    return data;
  },
  processRefund: async (billId, refundData) => {
    const { data } = await axios.post(`${API_BASE_URL}/billing/${billId}/refund`, refundData);
    return data;
  }
};

// Query keys
export const billingKeys = {
  all: ['billing'],
  lists: () => [...billingKeys.all, 'list'],
  list: (filters) => [...billingKeys.lists(), filters],
  details: () => [...billingKeys.all, 'detail'],
  detail: (id) => [...billingKeys.details(), id],
  outstanding: (patientId) => [...billingKeys.all, 'outstanding', patientId],
  payments: (filters) => [...billingKeys.all, 'payments', filters],
  today: () => [...billingKeys.all, 'today'],
  pending: () => [...billingKeys.all, 'pending'],
};

/**
 * Fetch all bills with filters
 */
export const useBills = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: billingKeys.list(filters),
    queryFn: () => billingService.getBills(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch single bill by ID
 */
export const useBill = (billId, options = {}) => {
  return useQuery({
    queryKey: billingKeys.detail(billId),
    queryFn: () => billingService.getBillById(billId),
    staleTime: 2 * 60 * 1000,
    enabled: !!billId,
    ...options,
  });
};

/**
 * Fetch today's bills
 */
export const useTodayBills = (options = {}) => {
  const today = new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: billingKeys.today(),
    queryFn: () => billingService.getBills({ date: today }),
    staleTime: 1 * 60 * 1000, // 1 minute for today's bills
    refetchInterval: 30 * 1000, // Refresh every 30 seconds
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch pending bills (unpaid/partial)
 */
export const usePendingBills = (options = {}) => {
  return useQuery({
    queryKey: billingKeys.pending(),
    queryFn: () => billingService.getBills({ payment_status: ['Pending', 'Partial'] }),
    staleTime: 2 * 60 * 1000,
    refetchInterval: 60 * 1000, // Refresh every minute
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Fetch patient's outstanding bills
 */
export const useOutstandingBills = (patientId, options = {}) => {
  return useQuery({
    queryKey: billingKeys.outstanding(patientId),
    queryFn: () => billingService.getOutstanding(patientId),
    staleTime: 1 * 60 * 1000,
    enabled: !!patientId,
    ...options,
  });
};

/**
 * Fetch payment history with filters
 */
export const usePaymentHistory = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: billingKeys.payments(filters),
    queryFn: () => billingService.getPaymentHistory(filters),
    staleTime: 3 * 60 * 1000, // 3 minutes
    ...options,
  });
};

/**
 * Create new bill with optimistic updates
 */
export const useCreateBill = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (billData) => billingService.createBill(billData),
    onMutate: async (newBill) => {
      await queryClient.cancelQueries({ queryKey: billingKeys.lists() });

      const previousBills = queryClient.getQueryData(billingKeys.lists());

      queryClient.setQueryData(billingKeys.lists(), (old) => {
        return old ? [...old, { ...newBill, id: 'temp-' + Date.now(), payment_status: 'Pending' }] : [newBill];
      });

      return { previousBills };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(billingKeys.lists(), context.previousBills);
      toast.error(`Failed to create bill: ${err.message}`);
    },
    onSuccess: (data) => {
      toast.success('Bill created successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: billingKeys.today() });
      queryClient.invalidateQueries({ queryKey: billingKeys.pending() });
    },
  });
};

/**
 * Update bill
 */
export const useUpdateBill = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => billingService.updateBill(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: billingKeys.detail(id) });

      const previousBill = queryClient.getQueryData(billingKeys.detail(id));

      queryClient.setQueryData(billingKeys.detail(id), (old) => ({
        ...old,
        ...data,
      }));

      return { previousBill, id };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(billingKeys.detail(context.id), context.previousBill);
      toast.error(`Failed to update bill: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Bill updated successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: billingKeys.today() });
      queryClient.invalidateQueries({ queryKey: billingKeys.pending() });
    },
  });
};

/**
 * Cancel bill
 */
export const useCancelBill = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }) => billingService.cancelBill(id, reason),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: billingKeys.today() });
      queryClient.invalidateQueries({ queryKey: billingKeys.pending() });
      toast.success('Bill cancelled successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to cancel bill: ${err.message}`);
    },
  });
};

/**
 * Record payment with instant feedback
 */
export const useRecordPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ billId, paymentData }) => billingService.recordPayment(billId, paymentData),
    onMutate: async ({ billId, paymentData }) => {
      await queryClient.cancelQueries({ queryKey: billingKeys.detail(billId) });

      const previousBill = queryClient.getQueryData(billingKeys.detail(billId));

      // Optimistically update bill payment status
      queryClient.setQueryData(billingKeys.detail(billId), (old) => ({
        ...old,
        paid_amount: (old?.paid_amount || 0) + (paymentData.amount || 0),
        balance_amount: (old?.balance_amount || 0) - (paymentData.amount || 0),
        payment_status: (old?.balance_amount - paymentData.amount) <= 0 ? 'Paid' : 'Partial',
      }));

      return { previousBill, billId };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(billingKeys.detail(context.billId), context.previousBill);
      toast.error(`Failed to record payment: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Payment recorded successfully!');
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.detail(variables.billId) });
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: billingKeys.payments() });
      queryClient.invalidateQueries({ queryKey: billingKeys.pending() });

      // Invalidate outstanding amounts for this patient
      if (data?.patient_id) {
        queryClient.invalidateQueries({ queryKey: billingKeys.outstanding(data.patient_id) });
      }
    },
  });
};

/**
 * Apply discount to bill
 */
export const useApplyDiscount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ billId, discountData }) => billingService.applyDiscount(billId, discountData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.detail(variables.billId) });
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      toast.success('Discount applied successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to apply discount: ${err.message}`);
    },
  });
};

/**
 * Process refund
 */
export const useProcessRefund = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ billId, refundData }) => billingService.processRefund(billId, refundData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.detail(variables.billId) });
      queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: billingKeys.payments() });
      toast.success('Refund processed successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to process refund: ${err.message}`);
    },
  });
};

/**
 * Generate and download receipt
 */
export const useGenerateReceipt = () => {
  return useMutation({
    mutationFn: (paymentId) => billingService.generateReceipt(paymentId),
    onSuccess: (data) => {
      // Trigger download or open in new tab
      if (data.receipt_url) {
        window.open(data.receipt_url, '_blank');
      }
      toast.success('Receipt generated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to generate receipt: ${err.message}`);
    },
  });
};
