# Quick Start Guide - Healthcare System

## 1. Prerequisites
- Node.js 18+
- Python 3.11+
- Supabase account
- PostgreSQL knowledge (basic)

## 2. Frontend Setup (Next.js)

```bash
# Create project
npx create-next-app@latest healthcare-app --typescript --tailwind

cd healthcare-app

# Install dependencies
npm install @supabase/supabase-js @supabase/realtime-js axios react-hook-form zod date-fns

# Create .env.local
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
NEXT_PUBLIC_ML_API_URL=http://localhost:8000
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY
EOF

# Run development server
npm run dev
```

## 3. Supabase Setup

### Create Project
1. Go to supabase.com
2. Create new project
3. Copy URL and keys to .env files

### Run SQL Migrations
```bash
# Copy all SQL from HEALTHCARE_SYSTEM.md "DATABASE SCHEMA" section
# Run in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
```

### Enable Realtime
```sql
-- In Supabase SQL Editor
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_reports;
ALTER PUBLICATION supabase_realtime ADD TABLE patients;
```

### Row-Level Security (RLS)
```sql
-- Enable RLS on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_reports ENABLE ROW LEVEL SECURITY;

-- Create policies (example for patients table)
CREATE POLICY "users_can_view_own_patients"
ON patients FOR SELECT
USING (auth.uid() = user_id OR is_admin = true);

CREATE POLICY "users_can_update_own_patients"
ON patients FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

## 4. Python Backend Setup

```bash
# Create Python project
mkdir healthcare-ml-backend
cd healthcare-ml-backend

# Create virtual env
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Create requirements.txt
cat > requirements.txt << EOF
fastapi==0.104.1
uvicorn==0.24.0
supabase==2.3.4
python-dotenv==1.0.0
pydantic==2.5.0
lxml==4.9.3
scikit-learn==1.3.2
xgboost==2.0.1
pandas==2.1.3
numpy==1.26.2
aiohttp==3.9.1
EOF

# Install dependencies
pip install -r requirements.txt

# Create .env
cat > .env << EOF
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR-ANON-KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY
NDHM_API_URL=https://api.abdm.gov.in
NDHM_CLIENT_ID=your-client-id
NDHM_CLIENT_SECRET=your-client-secret
EOF

# Run server
uvicorn main:app --reload --port 8000
```

## 5. Test the System

### Create Test Patient
```bash
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "date_of_birth": "1990-01-01",
    "gender": "M",
    "phone": "+91-9876543210",
    "email": "john@example.com"
  }'
```

### Create Test Appointment
```bash
curl -X POST http://localhost:3000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": "PATIENT_ID_HERE",
    "scheduled_at": "2024-12-20T10:00:00Z",
    "appointment_type": "consultation",
    "department": "General"
  }'
```

### Upload Lab Report (XML)
```bash
curl -X POST http://localhost:8000/api/lab-reports/upload \
  -H "Content-Type: multipart/form-data" \
  -F "patient_id=PATIENT_ID" \
  -F "file=@lab_report.xml"
```

## 6. Real-time Testing

Open browser DevTools Console and run:
```javascript
// Subscribe to appointments
const supabase = window.supabase; // Already loaded in Next.js

supabase
  .channel('appointments:*')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'appointments' },
    (payload) => console.log('Appointment update:', payload)
  )
  .subscribe();
```

Create/update appointment and watch real-time updates in console.

## 7. ML Analysis Testing

### Sample XML for Lab Report
```xml
<?xml version="1.0" encoding="UTF-8"?>
<lab_report>
  <test_name>Complete Blood Count</test_name>
  <test_code>CBC</test_code>
  <lab_name>City Health Labs</lab_name>
  <collection_date>2024-12-20T09:00:00Z</collection_date>
  <report_date>2024-12-20T15:00:00Z</report_date>
  
  <category>Hematology</category>
  <subcategory>Complete Blood Count</subcategory>
  <test_group>CBC</test_group>
  
  <result>
    <parameter_name>Red Blood Cells</parameter_name>
    <parameter_code>RBC</parameter_code>
    <value>4.5</value>
    <unit>10^6/μL</unit>
    <normal_min>4.5</normal_min>
    <normal_max>5.5</normal_max>
    <normal_range_text>4.5-5.5</normal_range_text>
  </result>
  
  <result>
    <parameter_name>White Blood Cells</parameter_name>
    <parameter_code>WBC</parameter_code>
    <value>7.2</value>
    <unit>10^3/μL</unit>
    <normal_min>4.5</normal_min>
    <normal_max>11.0</normal_max>
    <normal_range_text>4.5-11.0</normal_range_text>
  </result>
</lab_report>
```

Upload this to test XML parsing and ML analysis.

## 8. Deployment

### Next.js to Vercel
```bash
npm run build
npm install -g vercel
vercel
```

### Python Backend to Railway/Render
```bash
# Create Dockerfile (included in architecture doc)
# Push to GitHub
# Connect to Railway/Render
```

### Environment Variables (Production)
Set all .env variables in deployment platform dashboard.

## 9. Monitoring & Logs

### Supabase Logs
Dashboard → Logs → Real-time to see subscription events

### Backend Logs
```bash
# Check ML analysis logs
docker logs CONTAINER_ID | grep "anomaly_detection"
```

### Frontend Network
DevTools → Network tab to verify API calls
DevTools → Application → WebSocket to verify real-time connection

## 10. Common Issues

### Real-time not working
- Check Realtime is enabled in Supabase
- Verify RLS policies allow SELECT
- Check WebSocket connection in DevTools

### ML analysis slow
- Check Python backend is running
- Monitor CPU/memory usage
- Consider using background jobs (Celery)

### XML parsing errors
- Validate XML format (use xmllint)
- Check encoding is UTF-8
- Ensure all required fields present

## 11. Next Steps

1. Add authentication (Supabase Auth)
2. Implement PDF export for reports
3. Add file storage for large XMLs
4. Set up email notifications
5. Create admin dashboard
6. Implement doctor-patient messaging
7. Add appointment reminders
8. Set up automated backup system

