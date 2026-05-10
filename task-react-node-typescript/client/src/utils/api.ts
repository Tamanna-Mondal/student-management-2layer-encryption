import axios from 'axios';
import { prepareEncryptedPayload, decryptStudentRecord } from '../utils/crypto';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

export interface StudentFormData {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password: string;
}

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  createdAt?: string;
  updatedAt?: string;
}

export const authAPI = {
  login: async (email: string, password: string) => {
    const payload = prepareEncryptedPayload({ email, password });
    const { data } = await api.post('/login', payload);
    if (data.success && data.data) {
      return {
        ...data,
        data: {
          id: data.data.id,
          fullName: decryptStudentRecord({ fullName: data.data.fullName }).fullName,
          email: decryptStudentRecord({ email: data.data.email }).email,
        },
      };
    }
    return data;
  },
};

export const studentAPI = {
  register: async (formData: StudentFormData) => {
    const payload = prepareEncryptedPayload(formData as unknown as Record<string, unknown>);
    const { data } = await api.post('/register', payload);
    return data;
  },

  getAll: async (): Promise<Student[]> => {
    const { data } = await api.get('/students');
    if (data.success && Array.isArray(data.data)) {
      return data.data.map((s: Record<string, string>) => ({
        id: s.id,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        ...decryptStudentRecord({
          fullName: s.fullName,
          email: s.email,
          phone: s.phone,
          dateOfBirth: s.dateOfBirth,
          gender: s.gender,
          address: s.address,
          courseEnrolled: s.courseEnrolled,
        }),
      }));
    }
    return [];
  },

  update: async (id: string, formData: Partial<StudentFormData>) => {
    const payload = prepareEncryptedPayload(formData as Record<string, unknown>);
    const { data } = await api.put(`/student/${id}`, payload);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/student/${id}`);
    return data;
  },
};
