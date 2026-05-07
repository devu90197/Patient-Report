-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  date_of_birth DATE,
  gender CHAR(1),
  blood_type VARCHAR(10),
  phone VARCHAR(20),
  email VARCHAR(255),
  address JSONB, -- {street, city, state, zip}
  emergency_contact JSONB,
  
  -- Hierarchical relationships
  parent_id UUID REFERENCES patients(id), -- For pediatric patients
  referred_by_doctor UUID,
  primary_doctor UUID,
  
  -- Health IDs (Government integration)
  ndhm_health_id VARCHAR(100) UNIQUE,
  aadhar_hash VARCHAR(255),
  mobile_linked BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  CONSTRAINT valid_patient CHECK (patient_id NOT LIKE '')
);

CREATE INDEX idx_patients_ndhm ON patients(ndhm_health_id);
CREATE INDEX idx_patients_parent ON patients(parent_id);
