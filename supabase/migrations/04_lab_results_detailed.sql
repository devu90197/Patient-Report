CREATE TABLE lab_results_detailed (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES lab_reports(id) ON DELETE CASCADE,
  
  parameter_name VARCHAR(255),
  parameter_code VARCHAR(50),
  value VARCHAR(100),
  unit VARCHAR(50),
  
  normal_range_min FLOAT,
  normal_range_max FLOAT,
  normal_range_text VARCHAR(255),
  
  status VARCHAR(50), -- normal, low, high, critical
  reference_value FLOAT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_results_report ON lab_results_detailed(report_id);
