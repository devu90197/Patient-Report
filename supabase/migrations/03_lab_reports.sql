CREATE TABLE lab_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id VARCHAR(100) UNIQUE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id),
  
  -- Report metadata
  test_name VARCHAR(255),
  test_code VARCHAR(50),
  lab_name VARCHAR(255),
  collected_at TIMESTAMPTZ,
  reported_at TIMESTAMPTZ,
  
  -- XML storage
  raw_xml_data BYTEA, -- Original XML
  xml_json JSONB, -- Parsed XML as JSON (for querying)
  
  -- Hierarchical structure
  parent_report_id UUID REFERENCES lab_reports(id), -- For multi-part tests
  test_hierarchy JSONB, -- {category, subcategory, test_group}
  
  -- Results
  results_data JSONB, -- Array of {parameter, value, unit, normal_range, status}
  
  -- ML fields
  anomaly_score FLOAT,
  anomaly_detected BOOLEAN DEFAULT FALSE,
  ml_analysis JSONB, -- {model_version, predictions, confidence}
  
  -- Status
  status VARCHAR(50) DEFAULT 'received', -- received, reviewed, completed, flagged
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_report_status CHECK (status IN ('received', 'reviewed', 'completed', 'flagged'))
);

CREATE INDEX idx_lab_reports_patient ON lab_reports(patient_id);
CREATE INDEX idx_lab_reports_appointment ON lab_reports(appointment_id);
CREATE INDEX idx_lab_reports_hierarchy ON lab_reports USING GIN(test_hierarchy);
