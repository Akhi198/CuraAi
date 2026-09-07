// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'VERIFIED' | 'ONBOARDING';
  phoneNumber: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  abhaId?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Doctor Types
export interface Doctor {
  id: string;
  userId: string;
  user: User;
  specialization: SpecialistType;
  yearsOfExperience: number;
  languages: string[];
  fees: number;
  hospitalName: string;
  bio?: string;
  qualifications?: string;
  consultationType: 'VIDEO' | 'PHYSICAL' | 'CHAT';
  availabilityStatus: 'AVAILABLE' | 'BUSY' | 'UNAVAILABLE';
  rating: number;
  totalReviews: number;
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export type SpecialistType =
  | 'GENERAL_PRACTITIONER'
  | 'CARDIOLOGIST'
  | 'NEUROLOGIST'
  | 'PULMONOLOGIST'
  | 'DERMATOLOGIST'
  | 'ORTHOPEDIST'
  | 'PSYCHIATRIST'
  | 'ONCOLOGIST'
  | 'PEDIATRICIAN'
  | 'GYNECOLOGIST'
  | 'OPHTHALMOLOGIST'
  | 'OTORHINOLARYNGOLOGIST'
  | 'UROLOGIST'
  | 'NEUROSURGEON'
  | 'CARDIOVASCURGEON'
  | 'NEPHROLOGIST'
  | 'GASTROENTEROLOGIST'
  | 'ENDOCRINOLOGIST'
  | 'HEMATOLOGIST'
  | 'INFECTIOLOGIST'
  | 'RHEUMATOLOGIST'
  | 'ANESTHESIOLOGIST';

// Appointment Types
export interface Appointment {
  id: string;
  patientId: string;
  patient: User;
  doctorId: string;
  doctor: Doctor;
  appointmentType: 'VIDEO' | 'PHYSICAL' | 'CHAT';
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
  reason?: string;
  symptoms?: string;
  notes?: string;
  videoUrl?: string;
  rating?: number;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  cancelledReason?: string;
}

// Medical Record Types
export interface MedicalRecord {
  id: string;
  userId: string;
  title: string;
  description?: string;
  type: string;
  source?: string;
  fileUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// Conversation Types
export interface Conversation {
  id: string;
  userId: string;
  type: 'SYMPTOM_CHECK' | 'CONSULTATION' | 'FOLLOW_UP' | 'MEDICATION_REVIEW';
  title: string;
  symptoms?: string;
  assessment?: MedicalAssessment;
  conditions?: Condition[];
  confidenceScore?: number;
  riskLevel?: string;
  recommendedSpecialist?: SpecialistType;
  recommendedTests?: string[];
  disclaimerProvided: boolean;
  language: string;
  startedAt: string;
  endedAt?: string;
  summary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  language: string;
  createdAt: string;
}

export interface ConversationWithMessages extends Conversation {
  messages: ConversationMessage[];
}

// Medical Assessment Types
export interface MedicalAssessment {
  symptoms: string[];
  possibleConditions: Condition[];
  confidenceScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendedSpecialist: SpecialistType;
  recommendedTests: string[];
  disclaimer: string;
  followUpQuestions?: string[];
  language: string;
  originalLanguage: string;
}

export interface Condition {
  name: string;
  probability: number;
  description: string;
}

// Symptom Extraction
export interface SymptomExtractionResult {
  symptoms: string[];
  duration?: string;
  severity?: 'MILD' | 'MODERATE' | 'SEVERE';
  age?: number;
  gender?: string;
  medicalHistory?: string[];
  medications?: string[];
  allergies?: string[];
}

// Hospital Types
export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  website?: string;
  rating: number;
  beds: number;
  bedsAvailable: number;
  emergency: boolean;
  services: string[];
  latitude?: number;
  longitude?: number;
  distance?: number;
  estimatedTime?: string;
}

// ABHA Types
export interface ABHAProfile {
  abhaId: string;
  phoneNumber: string;
  name?: string;
  yearOfBirth?: number;
  gender?: string;
  address?: string;
  email?: string;
  profilePhoto?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING_VERIFICATION';
}

export interface HealthRecord {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  doctorName?: string;
  hospitalName?: string;
  fileUrl?: string;
}

// Language Types
export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

// API Response Types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  statusCode: number;
  data: T;
  message?: string;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  phoneNumber: string;
  dateOfBirth?: string;
  gender?: string;
  role?: 'PATIENT' | 'DOCTOR';
  address?: string;
}

export interface AppointmentFormData {
  doctorId: string;
  appointmentType: 'VIDEO' | 'PHYSICAL' | 'CHAT';
  startTime: string;
  endTime: string;
  reason?: string;
  symptoms?: string;
}

// Consultation State
export type ConsultationState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'typing';

export interface ConsultationContext {
  state: ConsultationState;
  sessionId?: string;
  messages: ConversationMessage[];
  extraction?: SymptomExtractionResult;
  assessment?: MedicalAssessment;
  language: string;
  isVoiceMode: boolean;
}
