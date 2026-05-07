# MINIMAL SETUP - Get Running TODAY (No API Keys Required)

## 🎯 What You Can Do RIGHT NOW With NO API Keys

The system works **100% standalone** with just:
- ✅ Your computer
- ✅ Node.js + Python (free)
- ✅ Supabase (free tier)

---

## STEP 1: Get Supabase (Takes 5 minutes)

### 1. Create Account
```
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with Google or GitHub (fastest)
```

### 2. Create Project
```
Name: healthcare-system
Region: Choose closest to you (India = ap-south-1)
Password: Auto-generate
```

### 3. Copy These 3 Things
After project is created, go to **Settings → API**:

```
SUPABASE_URL = https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY = eyJhbGc... (long string starting with eyJ)
SUPABASE_SERVICE_ROLE = eyJhbGc... (another long string)
```

That's it! ✅

---

## STEP 2: Setup Frontend (5 minutes)

### Create Next.js Project
```bash
npx create-next-app@latest healthcare-app \
  --typescript \
  --tailwind \
  --eslint

cd healthcare-app
```

### Install Dependencies
```bash
npm install @supabase/supabase-js axios react-hook-form date-fns
```

### Create .env.local
```bash
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-key-here
NEXT_PUBLIC_ML_API_URL=http://localhost:8000
EOF
```

### Copy Components
1. Copy `AppointmentCalendar.tsx` → `app/components/AppointmentCalendar.tsx`
2. Copy `LabReportViewer.tsx` → `app/components/LabReportViewer.tsx`
3. Copy `sync-route.ts` → `app/api/sync/route.ts`
4. Copy `healthcare-types.ts` → `types/healthcare.ts`

### Run It
```bash
npm run dev
# Open http://localhost:3000
```

✅ **Frontend is running!**

---

## STEP 3: Setup Database (3 minutes)

### Run SQL in Supabase

Go to **Supabase Dashboard → SQL Editor → New Query**

Paste this entire SQL (from HEALTHCARE_SYSTEM.md section 1):

```sql
-- Copy entire database schema from HEALTHCARE_SYSTEM.md
-- Paste in Supabase SQL Editor
-- Click "Run"
```

### Enable Realtime
```sql
-- Run these 3 queries
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_reports;
ALTER PUBLICATION supabase_realtime ADD TABLE patients;
```

✅ **Database is ready!**

---

## STEP 4: Setup Python Backend (3 minutes)

### Create Python Project
```bash
mkdir healthcare-ml-backend
cd healthcare-ml-backend

python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### Install Python Packages
```bash
pip install fastapi uvicorn supabase python-dotenv pydantic lxml scikit-learn xgboost pandas numpy
```

### Create .env
```bash
cat > .env << EOF
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-key-here
EOF
```

### Create main.py
Copy the entire Python code from HEALTHCARE_SYSTEM.md section 4 into `main.py`

### Run Backend
```bash
uvicorn main:app --reload --port 8000
```

✅ **Backend is running on http://localhost:8000**

---

## STEP 5: Test Everything Works (2 minutes)

### Add Test Patient (in browser console)
```javascript
// Open http://localhost:3000
// Open DevTools (F12) → Console

const { createClient } = await import('@supabase/supabase-js');

const supabase = createClient(
  'https://YOUR-PROJECT.supabase.co',
  'your-anon-key-here'
);

// Insert test patient
const { data, error } = await supabase
  .from('patients')
  .insert({
    patient_id: 'TEST001',
    first_name: 'John',
    last_name: 'Doe',
    date_of_birth: '1990-01-01',
    gender: 'M',
    phone: '+91-9876543210',
    email: 'john@example.com'
  });

console.log(data, error);
```

### Add Test Appointment
```javascript
// Get patient ID from above response
const patientId = data[0].id;

const { data: apt } = await supabase
  .from('appointments')
  .insert({
    appointment_id: 'APT001',
    patient_id: patientId,
    scheduled_at: new Date().toISOString(),
    appointment_type: 'consultation',
    department: 'General',
    reason_for_visit: 'Regular checkup',
    sync_status: 'synced'
  });

console.log('Appointment created:', apt);
```

### See Real-time Update
```javascript
// Subscribe to appointments
supabase
  .channel('appointments:*')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'appointments' },
    (payload) => console.log('Real-time update:', payload)
  )
  .subscribe();

// Now create another appointment and watch console
```

✅ **Everything is working!**

---

## WHAT YOU HAVE NOW (No API Keys Needed)

### ✅ Running Locally:
- Next.js Frontend (port 3000)
- Python Backend (port 8000)
- Supabase Database (cloud)
- Real-time sync (WebSocket)

### ✅ Features Working:
- Patient management
- Appointment scheduling
- Real-time updates
- Lab report storage (structure ready)
- ML analysis (code ready to use)

### ✅ Data:
- 100% yours (in your Supabase project)
- Can add/edit freely
- Real-time sync across clients
- No external API calls

---

## Sample Workflow (Copy-Paste Ready)

### 1. Create Patient
```bash
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Rajesh",
    "last_name": "Kumar",
    "date_of_birth": "1985-03-15",
    "gender": "M",
    "phone": "+91-9876543210",
    "email": "rajesh@example.com"
  }'
```

### 2. Create Appointment
```bash
curl -X POST http://localhost:3000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": "PATIENT_ID_FROM_ABOVE",
    "scheduled_at": "2024-12-20T10:00:00Z",
    "appointment_type": "consultation",
    "department": "Cardiology",
    "reason_for_visit": "Heart checkup"
  }'
```

### 3. Upload Lab Report
```bash
# Create test XML file first
cat > lab_report.xml << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<lab_report>
  <test_name>Complete Blood Count</test_name>
  <test_code>CBC</test_code>
  <lab_name>City Labs</lab_name>
  <collection_date>2024-12-20T09:00:00Z</collection_date>
  <report_date>2024-12-20T15:00:00Z</report_date>
  <category>Hematology</category>
  <subcategory>CBC</subcategory>
  <test_group>CBC</test_group>
  <result>
    <parameter_name>Red Blood Cells</parameter_name>
    <parameter_code>RBC</parameter_code>
    <value>4.8</value>
    <unit>10^6/μL</unit>
    <normal_min>4.5</normal_min>
    <normal_max>5.5</normal_max>
  </result>
</lab_report>
EOF

# Upload
curl -X POST http://localhost:8000/api/lab-reports/upload \
  -F "patient_id=PATIENT_ID" \
  -F "file=@lab_report.xml"
```

---

## Folder Structure After Setup

```
healthcare-app/                          ← Your frontend project
├── app/
│   ├── components/
│   │   ├── AppointmentCalendar.tsx      ✅ Copied
│   │   └── LabReportViewer.tsx           ✅ Copied
│   └── api/
│       └── sync/route.ts                 ✅ Copied
├── types/
│   └── healthcare.ts                     ✅ Copied
├── .env.local                            ✅ Created
└── ...

healthcare-ml-backend/                   ← Your backend project
├── main.py                               ✅ Copied
├── models/
│   ├── anomaly_detection.py              ✅ Copied
│   └── lab_parser.py                     ✅ Copied
├── routes/
│   └── xml_parser.py                     ✅ Copied
├── .env                                  ✅ Created
└── requirements.txt                      ✅ Created
```

---

## Optional: Add API Integrations Later

### When You Need Email Alerts:
```
Go to SendGrid.com → Sign up → Copy API key → Add to .env
Cost: FREE (100 emails/day)
```

### When You Need SMS Alerts:
```
Go to Twilio.com → Sign up → Copy credentials → Add to .env
Cost: $0.0075 per SMS
```

### When You Need File Storage:
```
Use Supabase Storage (built-in) → No API key needed
Cost: Included in Supabase plan
```

### When You Need Government Health Data:
```
Register at NDHM.gov.in → Get credentials → Add to .env
Cost: FREE
```

---

## Troubleshooting

### Real-time not working?
```sql
-- In Supabase SQL Editor, check:
SELECT * FROM pg_publication_rel;

-- Should show your tables. If not, run:
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
```

### Python backend won't start?
```bash
# Check Python version
python --version  # Should be 3.8+

# Check dependencies
pip list

# Try again
uvicorn main:app --reload
```

### Frontend can't connect to Supabase?
```javascript
// In browser console:
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)

// Should show your URL, not undefined
```

---

## WHAT'S NEXT?

### Now That You Have Working System:

1. **Add More Patients** - Use the UI or API
2. **Create Appointments** - Schedule them
3. **Upload Lab Reports** - Test XML parsing
4. **Watch Real-time Sync** - Add data, see updates instantly
5. **Check ML Analysis** - Upload lab report, see anomaly scores

### When Ready for Production:

1. Upgrade Supabase (add users → plan)
2. Add NDHM integration (free registration)
3. Setup email notifications (SendGrid)
4. Deploy to Vercel (frontend) + Railway (backend)
5. Setup backup and monitoring

---

## ONE-COMMAND SETUP

Want everything in one go? Save this as `setup.sh`:

```bash
#!/bin/bash

# Frontend
npx create-next-app healthcare-app --typescript --tailwind
cd healthcare-app
npm install @supabase/supabase-js axios react-hook-form date-fns

# Copy files (assuming they're in current directory)
mkdir -p app/components types
cp ../AppointmentCalendar.tsx app/components/
cp ../LabReportViewer.tsx app/components/
cp ../sync-route.ts app/api/sync/route.ts
cp ../healthcare-types.ts types/

# Create .env.local
echo 'NEXT_PUBLIC_SUPABASE_URL=YOUR_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_KEY
NEXT_PUBLIC_ML_API_URL=http://localhost:8000' > .env.local

# Backend
cd ..
mkdir healthcare-ml-backend
cd healthcare-ml-backend
python -m venv venv
source venv/bin/activate
pip install fastapi uvicorn supabase python-dotenv pydantic lxml scikit-learn xgboost pandas numpy

echo 'SUPABASE_URL=YOUR_URL
SUPABASE_ANON_KEY=YOUR_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_KEY' > .env

echo "✅ Setup complete!"
echo "Frontend: cd healthcare-app && npm run dev"
echo "Backend: cd healthcare-ml-backend && uvicorn main:app --reload"
```

Run it:
```bash
chmod +x setup.sh
./setup.sh
```

---

## Summary

| What | Time | Cost | API Key | Status |
|-----|------|------|---------|--------|
| Create Supabase | 5 min | FREE | 1 (copy-paste) | ✅ TODAY |
| Frontend setup | 5 min | FREE | 0 new | ✅ TODAY |
| Backend setup | 3 min | FREE | 0 new | ✅ TODAY |
| Database schema | 3 min | FREE | 0 new | ✅ TODAY |
| Test data | 2 min | FREE | 0 new | ✅ TODAY |
| **Total** | **18 min** | **$0** | **1** | **✅ READY** |

You can be fully operational in **under 20 minutes** with only Supabase!

