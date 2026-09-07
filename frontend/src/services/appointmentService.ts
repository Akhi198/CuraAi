import api from './api';
import type { Appointment, AppointmentFormData, PaginatedResponse } from '../types';

export const appointmentService = {
  async createAppointment(data: AppointmentFormData): Promise<Appointment> {
    const response = await api.post<Appointment>('/appointments', data);
    return response.data;
  },

  async getAppointments(filters: { status?: string; page?: number; limit?: number } = {}): Promise<PaginatedResponse<Appointment>> {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await api.get<PaginatedResponse<Appointment>>(`/appointments?${params.toString()}`);
    return response.data;
  },

  async getAppointmentById(id: string): Promise<Appointment> {
    const response = await api.get<Appointment>(`/appointments/${id}`);
    return response.data;
  },

  async cancelAppointment(id: string, reason?: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/appointments/${id}/cancel`, { reason });
    return response.data;
  },

  async confirmAppointment(id: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/appointments/${id}/confirm`);
    return response.data;
  },

  async completeAppointment(id: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(`/appointments/${id}/complete`);
    return response.data;
  },
};
