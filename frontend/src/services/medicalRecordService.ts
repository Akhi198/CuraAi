import api from './api';
import type { MedicalRecord, PaginatedResponse } from '../types';

export const medicalRecordService = {
  async getRecords(filters: { type?: string; page?: number; limit?: number } = {}): Promise<PaginatedResponse<MedicalRecord>> {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await api.get<PaginatedResponse<MedicalRecord>>(`/medical-records?${params.toString()}`);
    return response.data;
  },

  async getRecordById(id: string): Promise<MedicalRecord> {
    const response = await api.get<MedicalRecord>(`/medical-records/${id}`);
    return response.data;
  },

  async getTimeline(): Promise<{ timeline: Record<string, MedicalRecord[]>; records: MedicalRecord[] }> {
    const response = await api.get('/medical-records/timeline');
    return response.data;
  },

  async getSummary(): Promise<{
    totalRecords: number;
    recordsByType: Array<{ type: string; count: number }>;
    recentPrescriptions: any[];
  }> {
    const response = await api.get('/medical-records/summary');
    return response.data;
  },

  async createRecord(data: {
    title: string;
    description?: string;
    type: string;
    source?: string;
    fileUrl?: string;
    metadata?: any;
  }): Promise<MedicalRecord> {
    const response = await api.post<MedicalRecord>('/medical-records', data);
    return response.data;
  },

  async deleteRecord(id: string): Promise<void> {
    await api.delete(`/medical-records/${id}`);
  },
};
