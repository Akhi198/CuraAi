import api from './api';
import type { Doctor, PaginatedResponse } from '../types';

export interface DoctorFilters {
  specialization?: string;
  availability?: string;
  city?: string;
  languages?: string[];
  consultationType?: string;
  page?: number;
  limit?: number;
}

export const doctorService = {
  async getDoctors(filters: DoctorFilters = {}): Promise<PaginatedResponse<Doctor>> {
    const params = new URLSearchParams();
    if (filters.specialization) params.append('specialization', filters.specialization);
    if (filters.availability) params.append('availability', filters.availability);
    if (filters.city) params.append('city', filters.city);
    if (filters.languages?.length) params.append('languages', filters.languages.join(','));
    if (filters.consultationType) params.append('consultationType', filters.consultationType);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await api.get<PaginatedResponse<Doctor>>(`/doctors?${params.toString()}`);
    return response.data;
  },

  async getDoctorById(id: string): Promise<Doctor> {
    const response = await api.get<Doctor>(`/doctors/${id}`);
    return response.data;
  },

  async getAvailability(id: string): Promise<{ availabilityStatus: string; consultationType: string }> {
    const response = await api.get(`/doctors/availability/${id}`);
    return response.data;
  },
};
