-- Enable RLS on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results_detailed ENABLE ROW LEVEL SECURITY;
ALTER TABLE real_time_sync ENABLE ROW LEVEL SECURITY;

-- Basic policies for authenticated users
CREATE POLICY "Enable all access for authenticated users" ON patients FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all access for authenticated users" ON appointments FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all access for authenticated users" ON lab_reports FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all access for authenticated users" ON lab_results_detailed FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all access for authenticated users" ON real_time_sync FOR ALL TO authenticated USING (true);

-- Enable Realtime for these tables
ALTER PUBLICATION supabase_realtime ADD TABLE patients;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_reports;
