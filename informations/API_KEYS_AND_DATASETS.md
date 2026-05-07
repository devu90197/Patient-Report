# API Keys & Data Sources - Healthcare System

## 1. WHAT YOU NEED TO SET UP (External Services)

### A. SUPABASE (Database & Real-time) - FREE TIER AVAILABLE
**Website**: https://supabase.com

**What to get:**
```
NEXT_PUBLIC_SUPABASE_URL = https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY = eyJhbGc...
```

**How to get it:**
1. Create account at supabase.com
2. Create new project
3. Go to Settings → API → Copy URLs and keys
4. Enable Realtime for tables (SQL: ALTER PUBLICATION supabase_realtime ADD TABLE appointments;)

**Free Tier Includes:**
- Up to 500 MB storage
- 2 GB bandwidth/month
- Real-time subscriptions
- PostgreSQL database

**Cost**: Free for development, $25/month for production

---

### B. NDHM (India's National Digital Health Mission) - FREE
**Website**: https://www.ndhm.gov.in

**What to get:**
```
NDHM_API_URL = https://api.abdm.gov.in
NDHM_CLIENT_ID = your-app-id (from NDHM dashboard)
NDHM_CLIENT_SECRET = your-secret (from NDHM dashboard)
```

**How to get it:**
1. Visit https://abdm.gov.in
2. Register as healthcare provider
3. Complete KYC verification (official process)
4. Get credentials from ABDM provider dashboard
5. Integrate using their OAuth 2.0 flow

**Available Data**:
- Patient Health IDs
- Linked health records
- Consent management
- Medical documents

**Cost**: FREE for registered providers

---

### C. GOVERNMENT HEALTH DATABASES (India-specific)

#### **NDHM Health Records Repository** - FREE
- Patient health records (with consent)
- Historical medical data
- Lab reports from linked facilities

#### **NIC Health Portal** - FREE
- Vaccination records
- Disease surveillance
- Public health data

#### **Medical Council of India (MCI) Database** - FREE
- Doctor verification
- License validation

---

## 2. SAMPLE/TEST DATA (NO API KEY NEEDED)

### A. Test Patient Data (Hard-coded for Development)

```json
{
  "patients": [
    {
      "id": "p1",
      "first_name": "Rajesh",
      "last_name": "Kumar",
      "date_of_birth": "1985-03-15",
      "gender": "M",
      "blood_type": "O+",
      "phone": "+91-9876543210",
      "email": "rajesh@example.com"
    },
    {
      "id": "p2",
      "first_name": "Priya",
      "last_name": "Singh",
      "date_of_birth": "1992-07-22",
      "gender": "F",
      "blood_type": "A+",
      "phone": "+91-9123456789",
      "email": "priya@example.com"
    }
  ]
}
```

### B. Test Appointment Data

```json
{
  "appointments": [
    {
      "id": "apt1",
      "patient_id": "p1",
      "scheduled_at": "2024-12-20T10:00:00Z",
      "status": "scheduled",
      "appointment_type": "consultation",
      "department": "Cardiology",
      "notes": "Regular checkup"
    }
  ]
}
```

### C. Sample Lab Report XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<lab_report>
  <test_name>Complete Blood Count</test_name>
  <test_code>CBC</test_code>
  <lab_name>City Diagnostics</lab_name>
  <collection_date>2024-12-18T09:00:00Z</collection_date>
  <report_date>2024-12-18T15:30:00Z</report_date>
  
  <category>Hematology</category>
  <subcategory>Complete Blood Count</subcategory>
  <test_group>CBC</test_group>
  
  <result>
    <parameter_name>Red Blood Cells</parameter_name>
    <parameter_code>RBC</parameter_code>
    <value>4.8</value>
    <unit>10^6/μL</unit>
    <normal_min>4.5</normal_min>
    <normal_max>5.5</normal_max>
  </result>
  
  <result>
    <parameter_name>Hemoglobin</parameter_name>
    <parameter_code>HB</parameter_code>
    <value>14.2</value>
    <unit>g/dL</unit>
    <normal_min>13.5</normal_min>
    <normal_max>17.5</normal_max>
  </result>
</lab_report>
```

---

## 3. PUBLIC HEALTH DATASETS (Open Source - NO KEY NEEDED)

### A. WHO Public Data
**URL**: https://data.who.int
**Use**: Disease statistics, health indicators
**Format**: CSV, JSON
**Cost**: FREE

### B. NIH (National Institutes of Health)
**URL**: https://clinicaltrials.gov/api/query
**Use**: Clinical trial data
**Format**: JSON
**Cost**: FREE

### C. CDC (Centers for Disease Control)
**URL**: https://data.cdc.gov
**Use**: Disease surveillance, vaccination data
**Format**: CSV, JSON
**Cost**: FREE

### D. India's National Health Data Platform (NHD)
**URL**: https://nhdplus.ncd.gov.in
**Use**: Health statistics, disease data
**Format**: Dashboard + CSV export
**Cost**: FREE

---

## 4. THIRD-PARTY INTEGRATIONS (Optional - With API Keys)

### A. SendGrid (Email Notifications)
```
SENDGRID_API_KEY = SG.XXXXXXXXXXXX
```
**Use**: Send appointment reminders, lab report notifications
**Cost**: FREE tier (100 emails/day)
**Get it**: https://sendgrid.com/signup

### B. Twilio (SMS Notifications)
```
TWILIO_ACCOUNT_SID = ACXXXXXXXXXXXXXXXXX
TWILIO_AUTH_TOKEN = your_auth_token
TWILIO_PHONE_NUMBER = +1234567890
```
**Use**: SMS appointment reminders
**Cost**: $0.0075 per SMS
**Get it**: https://www.twilio.com/console

### C. AWS S3 (File Storage)
```
AWS_ACCESS_KEY_ID = AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_S3_BUCKET = healthcare-documents
AWS_REGION = ap-south-1
```
**Use**: Store PDF reports, XML documents
**Cost**: Pay per use (~$0.023/GB)
**Get it**: https://aws.amazon.com

### D. Google Maps API (Location Services - Optional)
```
GOOGLE_MAPS_API_KEY = AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxx
```
**Use**: Find nearby hospitals/clinics
**Cost**: FREE tier (1000 requests/day)
**Get it**: https://cloud.google.com/maps-platform

---

## 5. CURRENT SYSTEM - WHAT'S INCLUDED VS WHAT'S NOT

### ✅ INCLUDED (No API Key Needed)

| Feature | Source | Cost |
|---------|--------|------|
| Database | Supabase PostgreSQL | FREE tier |
| Real-time sync | Supabase Realtime | FREE tier |
| Lab report parsing | Python (lxml) | LOCAL (installed) |
| Anomaly detection | Scikit-learn | LOCAL (installed) |
| Authentication | Supabase Auth | FREE tier |
| Patient hierarchy | Custom schema | LOCAL (database) |
| Appointment management | Custom schema | LOCAL (database) |

### ⚠️ NOT YET IMPLEMENTED (Optional - Need Setup)

| Feature | Need | Cost |
|---------|------|------|
| Email notifications | SendGrid API | $0 (100/day free) |
| SMS notifications | Twilio API | $0.0075/SMS |
| File storage | AWS S3 | Pay-per-use |
| NDHM integration | NDHM credentials | $0 (registration) |
| Google Maps | Google API | $0 (1000 req/day free) |
| Analytics | Firebase/Mixpanel | $0 (free tier) |

---

## 6. DATA FLOW - WHERE DATA COMES FROM

### Current Setup (What You Have NOW):

```
1. You Create Patient Data
   ↓
2. Store in Supabase (YOUR database)
   ↓
3. Upload Lab Report XML
   ↓
4. Python backend parses XML
   ↓
5. ML model analyzes (local)
   ↓
6. Results stored in Supabase
   ↓
7. Real-time updates to frontend
```

**Data is 100% YOURS** - Stored in your Supabase project

---

### To Add Government Data (Optional):

```
1. Patient creates NDHM Health ID (free registration)
   ↓
2. You request NDHM API credentials
   ↓
3. Sync with government database
   ↓
4. Get linked health records
   ↓
5. Store in your Supabase (with consent)
```

**Cost**: FREE (just registration)

---

## 7. SAMPLE .ENV FILE (For Development)

```bash
# SUPABASE (Get from supabase.com)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ML Backend
ML_API_URL=http://localhost:8000
NEXT_PUBLIC_ML_API_URL=http://localhost:8000

# NDHM (Optional - Get from abdm.gov.in)
NDHM_API_URL=https://api.abdm.gov.in
NDHM_CLIENT_ID=
NDHM_CLIENT_SECRET=

# Optional Services
SENDGRID_API_KEY=SG.
TWILIO_ACCOUNT_SID=AC
TWILIO_AUTH_TOKEN=
GOOGLE_MAPS_API_KEY=AIzaSy

# AWS S3 (Optional)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_REGION=ap-south-1
```

---

## 8. HOW TO GET EACH KEY (Step by Step)

### Supabase (REQUIRED)

```
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with email/GitHub
4. Create new organization
5. Create new project
   - Name: "healthcare-app"
   - Region: India (ap-south-1) or closest
   - Password: Generate strong password
6. Wait for project to be created (2-5 min)
7. Go to Settings → API → Copy:
   - Project URL
   - anon (public) key
   - service_role (secret) key
8. Paste into .env.local
```

### NDHM Health Integration (OPTIONAL)

```
1. Go to https://www.ndhm.gov.in
2. Click "Register as Healthcare Provider"
3. Fill application form
4. KYC verification (takes 3-7 days)
5. Once approved, login to ABDM portal
6. Go to Applications → Create New
7. Register your app
8. Get:
   - Client ID
   - Client Secret
9. Paste into .env
```

### SendGrid (Optional - For Email)

```
1. Go to https://sendgrid.com
2. Sign up (free)
3. Verify email
4. Go to Settings → API Keys
5. Create new key
6. Copy API key
7. Paste into .env
```

---

## 9. WHAT DATA ALREADY EXISTS IN YOUR SYSTEM

### Supabase Default Tables:
- `auth.users` - Auto-created
- `storage.buckets` - For file uploads
- `realtime.subscriptions` - Auto-managed

### Your Custom Tables (You Create):
- `patients` - You enter patient data
- `appointments` - You create appointments
- `lab_reports` - You upload XML reports
- `lab_results_detailed` - Auto-populated from XML
- `doctors` - You add doctors
- `prescriptions` - You add prescriptions

**No data comes pre-loaded** - You populate it yourself

---

## 10. DEMO DATA SCRIPT

To quickly populate test data:

```python
# seed_data.py (run once)
import supabase_client

# Create test patients
patients = [
    {"first_name": "Rajesh", "last_name": "Kumar", ...},
    {"first_name": "Priya", "last_name": "Singh", ...},
]

# Create test appointments
appointments = [
    {"patient_id": "p1", "scheduled_at": "2024-12-20...", ...},
]

# Upload to Supabase
for patient in patients:
    supabase.table("patients").insert(patient).execute()

for apt in appointments:
    supabase.table("appointments").insert(apt).execute()
```

---

## 11. CURRENT STATUS - What You're Getting

### Without Any Setup:
✗ Real patient data
✗ API integrations
✗ Email/SMS

### After Supabase Setup (5 min):
✓ Database ready
✓ Real-time sync working
✓ Can store patient data

### After Full Setup (30 min):
✓ Frontend + Backend running
✓ ML analysis working
✓ Lab reports parsing
✓ Real-time appointments

### After Optional Setup (1-2 hours):
✓ NDHM integration
✓ Email notifications
✓ SMS alerts
✓ File storage

---

## 12. COST BREAKDOWN

| Service | Free Tier | When You Need | Cost |
|---------|-----------|---------------|------|
| Supabase | 500MB, 2GB bandwidth | Up to ~10k users | $25/mo |
| NDHM | Unlimited | Patient health ID sync | $0 |
| SendGrid | 100 emails/day | More notifications | $20/mo |
| Twilio | Free credits | SMS messages | $0.0075/SMS |
| AWS S3 | 1GB free year | Large file storage | $0.023/GB |
| **TOTAL** | **$0** | Production scale | **~$100/mo** |

**For development**: Everything is FREE

---

## 13. WHAT DATASETS ARE YOU CURRENTLY USING

### RIGHT NOW (In the code I provided):

1. **Hard-coded Test Data**
   - Sample patients (Rajesh, Priya)
   - Sample appointments
   - Sample lab reports (XML)

2. **Your Data** (Once you add it)
   - Patient records you input
   - Appointments you create
   - Lab reports you upload

3. **Generated Data** (System creates)
   - Anomaly scores (ML)
   - Sync status tracking
   - Audit logs

### NOT Using (Yet):

- ✗ Government health database
- ✗ Public health datasets
- ✗ Clinical trial data
- ✗ External patient records
- ✗ Third-party medical data

---

## 14. RECOMMENDATION

### For Development/Testing:
```
Just setup Supabase (FREE)
- No API keys needed
- No integrations required
- Full system works locally
- Use test data provided
```

### For Production:
```
1. Supabase (production plan) - $25/mo
2. NDHM credentials (FREE - register)
3. SendGrid (optional) - $20/mo
4. AWS S3 (optional) - pay-per-use
5. Domain + hosting - varies
```

