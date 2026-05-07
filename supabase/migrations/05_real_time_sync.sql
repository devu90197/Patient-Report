CREATE TABLE real_time_sync (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type VARCHAR(100), -- patient, appointment, lab_report
  entity_id UUID,
  sync_status VARCHAR(50), -- pending, synced, error, retry
  last_sync_at TIMESTAMPTZ,
  error_message TEXT,
  retry_count INT DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sync_pending ON real_time_sync(sync_status) WHERE sync_status = 'pending';
