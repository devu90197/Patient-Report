// types/healthcare.ts
import { UUID } from 'crypto';

// ============ PATIENT MODELS ============

export interface Patient {
  id: string;
  patient_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string; // ISO 8601
  gender: 'M' | 'F' | 'O';
  blood_type?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  phone: string;
  email: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  emergency_contact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  
  // Hierarchical relationships
  parent_id?: string; // For pediatric patients
  referred_by_doctor?: string;
  primary_doctor?: string;
  
  // Government health integration
  ndhm_health_id?: string; // National Digital Health Mission ID
  aadhar_hash?: string;
  mobile_linked: boolean;
  
  // Metadata
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface PatientWithRelations extends Patient {
  appointments?: Appointment[];
  lab_reports?: LabReport[];
  prescriptions?: Prescription[];
  parent_patient?: Patient; // If this is a child patient
}

// ============ APPOINTMENT MODELS ============

export type AppointmentStatus = 'scheduled' | 'checked-in' | 'completed' | 'cancelled' | 'no-show';
export type AppointmentType = 'consultation' | 'follow-up' | 'procedure' | 'lab' | 'emergency';

export interface Appointment {
  id: string;
  appointment_id: string;
  patient_id: string;
  doctor_id?: string;
  
  scheduled_at: string; // ISO 8601
  status: AppointmentStatus;
  appointment_type: AppointmentType;
  department: string;
  notes?: string;
  
  // Hierarchical
  parent_appointment_id?: string; // For follow-ups
  reason_for_visit: string;
  
  // Real-time sync
  created_at: string;
  updated_at: string;
  synced_at?: string;
  sync_status: 'pending' | 'synced' | 'error';
}

export interface AppointmentWithDetails extends Appointment {
  patient?: Patient;
  doctor?: Doctor;
  lab_reports?: LabReport[];
  prescriptions?: Prescription[];
  parent_appointment?: Appointment;
  follow_up_appointments?: Appointment[];
}

// ============ LAB REPORT MODELS ============

export type LabReportStatus = 'received' | 'reviewed' | 'completed' | 'flagged';

export interface TestResult {
  parameter_name: string;
  parameter_code: string;
  value: string;
  unit: string;
  normal_range_min?: number;
  normal_range_max?: number;
  normal_range_text?: string;
  status: 'normal' | 'low' | 'high' | 'critical';
  reference_value?: number;
}

export interface TestHierarchy {
  category: string; // e.g., "Hematology"
  subcategory: string; // e.g., "Complete Blood Count"
  test_group: string; // e.g., "CBC"
}

export interface MLAnalysis {
  model_version: string;
  predictions: Record<string, any>;
  confidence: number;
  flagged_parameters?: Array<{
    parameter: string;
    current_value: number;
    historical_mean: number;
    deviation_std: number;
  }>;
}

export interface LabReport {
  id: string;
  report_id: string;
  patient_id: string;
  appointment_id?: string;
  
  // Report metadata
  test_name: string;
  test_code: string;
  lab_name: string;
  collected_at: string; // ISO 8601
  reported_at: string; // ISO 8601
  
  // XML storage
  raw_xml_data?: Buffer;
  xml_json?: Record<string, any>;
  
  // Hierarchical
  parent_report_id?: string;
  test_hierarchy: TestHierarchy;
  
  // Results
  results_data?: TestResult[];
  
  // ML analysis
  anomaly_score: number;
  anomaly_detected: boolean;
  ml_analysis?: MLAnalysis;
  
  // Status
  status: LabReportStatus;
  created_at: string;
  updated_at: string;
}

export interface LabReportWithDetails extends LabReport {
  patient?: Patient;
  appointment?: Appointment;
  parent_report?: LabReport;
  related_reports?: LabReport[];
}

// ============ PRESCRIPTION MODELS ============

export interface Prescription {
  id: string;
  prescription_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id?: string;
  
  medication_name: string;
  medication_code: string;
  dosage: string;
  frequency: string; // e.g., "3 times daily"
  duration: string; // e.g., "7 days"
  
  instructions?: string;
  quantity: number;
  refills_remaining: number;
  
  is_active: boolean;
  prescribed_at: string;
  expires_at?: string;
  
  created_at: string;
  updated_at: string;
}

// ============ DOCTOR MODELS ============

export interface Doctor {
  id: string;
  doctor_id: string;
  first_name: string;
  last_name: string;
  specialization: string;
  license_number: string;
  phone: string;
  email: string;
  department: string;
  
  ndhm_provider_id?: string;
  
  created_at: string;
  updated_at: string;
}

// ============ REAL-TIME SYNC MODELS ============

export type SyncEntityType = 'patient' | 'appointment' | 'lab_report' | 'prescription';
export type SyncStatus = 'pending' | 'synced' | 'error' | 'retry';

export interface RealTimeSync {
  id: string;
  entity_type: SyncEntityType;
  entity_id: string;
  sync_status: SyncStatus;
  last_sync_at?: string;
  error_message?: string;
  retry_count: number;
  
  created_at: string;
  updated_at: string;
}

// ============ GOVERNMENT INTEGRATION MODELS ============

export interface NDHMHealthID {
  health_id: string;
  patient_id: string;
  mobile: string;
  aadhar_hash?: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface GovernmentHealthRecord {
  health_id: string;
  patient_data: Record<string, any>;
  last_synced: string;
  sync_status: 'synced' | 'pending' | 'error';
}

// ============ API REQUEST/RESPONSE MODELS ============

// Patient API
export interface CreatePatientRequest {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: 'M' | 'F' | 'O';
  phone: string;
  email: string;
  address?: Patient['address'];
  emergency_contact?: Patient['emergency_contact'];
  parent_id?: string;
}

export interface UpdatePatientRequest {
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  address?: Patient['address'];
  emergency_contact?: Patient['emergency_contact'];
}

// Appointment API
export interface CreateAppointmentRequest {
  patient_id: string;
  doctor_id?: string;
  scheduled_at: string;
  appointment_type: AppointmentType;
  department: string;
  reason_for_visit: string;
  notes?: string;
}

export interface UpdateAppointmentRequest {
  status?: AppointmentStatus;
  notes?: string;
  scheduled_at?: string;
}

// Lab Report API
export interface LabReportAnalysisResponse {
  report_id: string;
  anomaly_detected: boolean;
  anomaly_score: number;
  flagged_parameters: Array<{
    parameter: string;
    current_value: number;
    historical_mean: number;
    deviation_std: number;
  }>;
  model_version: string;
  confidence: number;
}

export interface XMLParseResponse {
  test_name: string;
  test_code: string;
  lab_name: string;
  collected_at: string;
  reported_at: string;
  test_hierarchy: TestHierarchy;
  results: TestResult[];
  raw_xml_size: number;
  parsed_at: string;
}

// ============ ERROR MODELS ============

export interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface ValidationError extends APIError {
  field: string;
  value: any;
}

// ============ PAGINATION MODELS ============

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// ============ STATISTICS MODELS ============

export interface AppointmentStats {
  total: number;
  scheduled: number;
  completed: number;
  cancelled: number;
  no_show: number;
  average_duration_minutes: number;
}

export interface LabReportStats {
  total: number;
  received: number;
  reviewed: number;
  completed: number;
  flagged: number;
  anomaly_percentage: number;
}

export interface PatientStats {
  total_patients: number;
  active_patients: number;
  pediatric_patients: number;
  with_health_id: number;
}

// ============ NOTIFICATION MODELS ============

export type NotificationType = 'appointment_reminder' | 'report_ready' | 'anomaly_detected' | 'prescription_ready';

export interface Notification {
  id: string;
  patient_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_id?: string; // appointment_id, report_id, etc.
  is_read: boolean;
  
  created_at: string;
  read_at?: string;
}

// ============ AUDIT LOG MODELS ============

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  changes: Record<string, { old: any; new: any }>;
  
  created_at: string;
}
