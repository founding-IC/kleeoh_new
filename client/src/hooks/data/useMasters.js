/**
 * useMasters - React Query hooks for master/reference data management
 * Centralized management for doctors, departments, services, and other reference data
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Masters Service
const mastersService = {
  // Doctors
  getDoctors: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/doctors`, { params: filters });
    return data;
  },
  getDoctorById: async (id) => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/doctors/${id}`);
    return data;
  },
  createDoctor: async (doctorData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/doctors`, doctorData);
    return data;
  },
  updateDoctor: async (id, doctorData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/doctors/${id}`, doctorData);
    return data;
  },

  // Departments
  getDepartments: async () => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/departments`);
    return data;
  },
  createDepartment: async (departmentData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/departments`, departmentData);
    return data;
  },
  updateDepartment: async (id, departmentData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/departments/${id}`, departmentData);
    return data;
  },

  // Services (OPD/IPD)
  getServices: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/services`, { params: filters });
    return data;
  },
  createService: async (serviceData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/services`, serviceData);
    return data;
  },
  updateService: async (id, serviceData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/services/${id}`, serviceData);
    return data;
  },

  // Wards
  getWards: async () => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/wards`);
    return data;
  },
  createWard: async (wardData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/wards`, wardData);
    return data;
  },
  updateWard: async (id, wardData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/wards/${id}`, wardData);
    return data;
  },

  // Room Types
  getRoomTypes: async () => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/room-types`);
    return data;
  },
  createRoomType: async (roomTypeData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/room-types`, roomTypeData);
    return data;
  },
  updateRoomType: async (id, roomTypeData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/room-types/${id}`, roomTypeData);
    return data;
  },

  // Beds
  getBeds: async (filters = {}) => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/beds`, { params: filters });
    return data;
  },
  createBed: async (bedData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/beds`, bedData);
    return data;
  },
  updateBed: async (id, bedData) => {
    const { data } = await axios.put(`${API_BASE_URL}/masters/beds/${id}`, bedData);
    return data;
  },
  updateBedStatus: async (id, status) => {
    const { data } = await axios.patch(`${API_BASE_URL}/masters/beds/${id}/status`, { status });
    return data;
  },

  // Insurance Companies / TPA
  getInsuranceCompanies: async () => {
    const { data } = await axios.get(`${API_BASE_URL}/masters/insurance-companies`);
    return data;
  },
  createInsuranceCompany: async (insuranceData) => {
    const { data } = await axios.post(`${API_BASE_URL}/masters/insurance-companies`, insuranceData);
    return data;
  },
};

// Query keys
export const masterKeys = {
  all: ['masters'],
  doctors: () => [...masterKeys.all, 'doctors'],
  doctor: (id) => [...masterKeys.doctors(), id],
  departments: () => [...masterKeys.all, 'departments'],
  services: (filters) => [...masterKeys.all, 'services', filters],
  wards: () => [...masterKeys.all, 'wards'],
  roomTypes: () => [...masterKeys.all, 'room-types'],
  beds: (filters) => [...masterKeys.all, 'beds', filters],
  insuranceCompanies: () => [...masterKeys.all, 'insurance-companies'],
};

// ======================
// DOCTORS HOOKS
// ======================

/**
 * Fetch all doctors with filters
 */
export const useDoctors = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: masterKeys.doctors(),
    queryFn: () => mastersService.getDoctors(filters),
    staleTime: 10 * 60 * 1000, // 10 minutes - master data doesn't change often
    cacheTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Fetch single doctor by ID
 */
export const useDoctor = (doctorId, options = {}) => {
  return useQuery({
    queryKey: masterKeys.doctor(doctorId),
    queryFn: () => mastersService.getDoctorById(doctorId),
    staleTime: 10 * 60 * 1000,
    enabled: !!doctorId,
    ...options,
  });
};

/**
 * Create new doctor
 */
export const useCreateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (doctorData) => mastersService.createDoctor(doctorData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.doctors() });
      toast.success('Doctor added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add doctor: ${err.message}`);
    },
  });
};

/**
 * Update doctor
 */
export const useUpdateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateDoctor(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: masterKeys.doctor(variables.id) });
      queryClient.invalidateQueries({ queryKey: masterKeys.doctors() });
      toast.success('Doctor updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update doctor: ${err.message}`);
    },
  });
};

// ======================
// DEPARTMENTS HOOKS
// ======================

/**
 * Fetch all departments
 */
export const useDepartments = (options = {}) => {
  return useQuery({
    queryKey: masterKeys.departments(),
    queryFn: () => mastersService.getDepartments(),
    staleTime: 15 * 60 * 1000, // 15 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Create new department
 */
export const useCreateDepartment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (departmentData) => mastersService.createDepartment(departmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.departments() });
      toast.success('Department added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add department: ${err.message}`);
    },
  });
};

/**
 * Update department
 */
export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateDepartment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.departments() });
      toast.success('Department updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update department: ${err.message}`);
    },
  });
};

// ======================
// SERVICES HOOKS
// ======================

/**
 * Fetch all services with filters (OPD/IPD)
 */
export const useServices = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: masterKeys.services(filters),
    queryFn: () => mastersService.getServices(filters),
    staleTime: 10 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Create new service
 */
export const useCreateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceData) => mastersService.createService(serviceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.services() });
      toast.success('Service added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add service: ${err.message}`);
    },
  });
};

/**
 * Update service
 */
export const useUpdateService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.services() });
      toast.success('Service updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update service: ${err.message}`);
    },
  });
};

// ======================
// WARDS HOOKS
// ======================

/**
 * Fetch all wards
 */
export const useWards = (options = {}) => {
  return useQuery({
    queryKey: masterKeys.wards(),
    queryFn: () => mastersService.getWards(),
    staleTime: 15 * 60 * 1000,
    cacheTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Create new ward
 */
export const useCreateWard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (wardData) => mastersService.createWard(wardData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.wards() });
      toast.success('Ward added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add ward: ${err.message}`);
    },
  });
};

/**
 * Update ward
 */
export const useUpdateWard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateWard(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.wards() });
      toast.success('Ward updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update ward: ${err.message}`);
    },
  });
};

// ======================
// ROOM TYPES HOOKS
// ======================

/**
 * Fetch all room types
 */
export const useRoomTypes = (options = {}) => {
  return useQuery({
    queryKey: masterKeys.roomTypes(),
    queryFn: () => mastersService.getRoomTypes(),
    staleTime: 15 * 60 * 1000,
    cacheTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Create new room type
 */
export const useCreateRoomType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roomTypeData) => mastersService.createRoomType(roomTypeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.roomTypes() });
      toast.success('Room type added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add room type: ${err.message}`);
    },
  });
};

/**
 * Update room type
 */
export const useUpdateRoomType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateRoomType(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.roomTypes() });
      toast.success('Room type updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update room type: ${err.message}`);
    },
  });
};

// ======================
// BEDS HOOKS
// ======================

/**
 * Fetch all beds with filters
 */
export const useBeds = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: masterKeys.beds(filters),
    queryFn: () => mastersService.getBeds(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes - bed availability changes frequently
    refetchInterval: 30 * 1000, // Auto-refresh every 30 seconds
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Create new bed
 */
export const useCreateBed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bedData) => mastersService.createBed(bedData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.beds() });
      toast.success('Bed added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add bed: ${err.message}`);
    },
  });
};

/**
 * Update bed details
 */
export const useUpdateBed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => mastersService.updateBed(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.beds() });
      toast.success('Bed updated successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to update bed: ${err.message}`);
    },
  });
};

/**
 * Update bed status (Available/Occupied/Maintenance)
 */
export const useUpdateBedStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => mastersService.updateBedStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: masterKeys.beds() });

      const previousBeds = queryClient.getQueryData(masterKeys.beds());

      // Optimistically update bed status
      queryClient.setQueriesData(masterKeys.beds(), (old) => {
        if (!old) return old;
        return old.map(bed => bed.id === id ? { ...bed, status } : bed);
      });

      return { previousBeds };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(masterKeys.beds(), context.previousBeds);
      toast.error(`Failed to update bed status: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Bed status updated successfully!');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.beds() });
    },
  });
};

// ======================
// INSURANCE COMPANIES HOOKS
// ======================

/**
 * Fetch all insurance companies
 */
export const useInsuranceCompanies = (options = {}) => {
  return useQuery({
    queryKey: masterKeys.insuranceCompanies(),
    queryFn: () => mastersService.getInsuranceCompanies(),
    staleTime: 15 * 60 * 1000,
    cacheTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
};

/**
 * Create new insurance company
 */
export const useCreateInsuranceCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (insuranceData) => mastersService.createInsuranceCompany(insuranceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: masterKeys.insuranceCompanies() });
      toast.success('Insurance company added successfully!');
    },
    onError: (err) => {
      toast.error(`Failed to add insurance company: ${err.message}`);
    },
  });
};
