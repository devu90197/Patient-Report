CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id VARCHAR(100) UNIQUE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID,
  
  scheduled_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, checked-in, completed, cancelled
  
  -- Appointment details
  appointment_type VARCHAR(100), -- consultation, follow-up, procedure, lab
  department VARCHAR(100),
  notes TEXT,
  
  -- Hierarchical context
  parent_appointment_id UUID REFERENCES appointments(id), -- For follow-ups
  reason_for_visit TEXT,
  
  -- Real-time fields
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ,
  sync_status VARCHAR(50) DEFAULT 'pending', -- pending, synced, error
  
  CONSTRAINT valid_appointment_type CHECK (appointment_type IN ('consultation', 'follow-up', 'procedure', 'lab'))
);

CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_scheduled ON appointments(scheduled_at);
