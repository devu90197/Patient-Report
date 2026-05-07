# QUICK REFERENCE CARD

## 📋 Cheat Sheet - Print This!

---

## 🔑 API KEYS YOU NEED

### REQUIRED (Do This First)
```
1. Go to: supabase.com
2. Sign up (2 min)
3. Create project (2 min)
4. Copy 3 things:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY  
   - SUPABASE_SERVICE_ROLE_KEY
5. Paste in .env.local
```

### OPTIONAL (Do Later)
- SendGrid: sendgrid.com (email)
- Twilio: twilio.com (SMS)
- NDHM: ndhm.gov.in (India health)
- AWS: aws.amazon.com (storage)

---

## 📊 DATA SOURCES

```
RIGHT NOW:
✅ Your data only (you create)
✅ No external APIs
✅ No external datasets
✅ 100% self-contained

LATER (OPTIONAL):
- Government health DB (NDHM)
- Public datasets (WHO, CDC)
- External health records
```

---

## ⚡ QUICK SETUP

```bash
# 1. Frontend (5 min)
npx create-next-app healthcare-app --typescript --tailwind
cd healthcare-app
npm install @supabase/supabase-js axios react-hook-form date-fns

# 2. Copy files
# Copy: AppointmentCalendar.tsx → app/components/
# Copy: LabReportViewer.tsx → app/components/
# Copy: sync-route.ts → app/api/sync/
# Copy: healthcare-types.ts → types/

# 3. Add .env.local (paste 3 Supabase keys)

# 4. Run
npm run dev
# Open http://localhost:3000

# 5. Database (3 min)
# Paste SQL from HEALTHCARE_SYSTEM.md in Supabase SQL Editor
# Run it

# 6. Backend (3 min)
cd ../healthcare-ml-backend
python -m venv venv
source venv/bin/activate
pip install fastapi uvicorn supabase python-dotenv pydantic lxml scikit-learn
python main.py
# Running on http://localhost:8000
```

---

## 📁 FILE MAPPING

```
WHAT YOU HAVE:
├── README.md                    ← Overview
├── HEALTHCARE_SYSTEM.md         ← Full architecture
├── QUICK_START.md               ← Step-by-step
├── MINIMAL_SETUP.md             ← Get running today
├── API_KEYS_AND_DATASETS.md     ← All sources explained
├── TLDR_API_KEYS.md             ← This summary

COPY THESE TO YOUR PROJECT:
├── AppointmentCalendar.tsx      → app/components/
├── LabReportViewer.tsx          → app/components/
├── sync-route.ts                → app/api/sync/route.ts
└── healthcare-types.ts          → types/healthcare.ts
```

---

## 🚀 WORKING SYSTEM IN 20 MIN

```
Step 1: Supabase account        (5 min)
Step 2: Frontend setup          (5 min)
Step 3: Database schema         (3 min)
Step 4: Backend setup           (3 min)
Step 5: Test it                 (2 min)
────────────────────────────────────
TOTAL:                          (18 min)

Result: Full working system!
Cost: $0
API keys: 1
```

---

## 💾 .env.local TEMPLATE

```env
# REQUIRED - Get from Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# BACKEND
NEXT_PUBLIC_ML_API_URL=http://localhost:8000

# OPTIONAL - Add Later
# SENDGRID_API_KEY=SG...
# TWILIO_ACCOUNT_SID=AC...
# NDHM_API_URL=https://api.abdm.gov.in
```

---

## 🔄 REAL-TIME SYNC EXPLAINED

```
You add appointment in DB
        ↓
Supabase broadcasts change
        ↓
WebSocket notifies frontend
        ↓
React re-renders instantly
        ↓
User sees update
        
= All instant, no manual refresh needed
```

---

## 📋 DATABASE TABLES

```
patients
├── id, patient_id, name, phone, email
├── date_of_birth, gender, blood_type
├── parent_id (for children)
└── ndhm_health_id (govt. optional)

appointments
├── id, appointment_id, patient_id
├── scheduled_at, status
├── appointment_type, department
└── sync_status

lab_reports
├── id, report_id, patient_id
├── raw_xml_data, xml_json
├── anomaly_score, anomaly_detected
├── ml_analysis (AI results)
└── test_hierarchy (category/subcategory)

lab_results_detailed
├── report_id, parameter_name
├── value, unit, status
└── normal_range_min/max

real_time_sync
├── entity_type, entity_id
├── sync_status (pending/synced/error)
└── retry_count
```

---

## 🧪 TEST IT

### Create Patient (Browser Console)
```javascript
const { createClient } = await import('@supabase/supabase-js');
const supabase = createClient('YOUR_URL', 'YOUR_KEY');

const { data } = await supabase.from('patients').insert({
  patient_id: 'TEST001',
  first_name: 'John',
  last_name: 'Doe',
  gender: 'M',
  phone: '+91-9876543210',
  email: 'john@example.com',
  date_of_birth: '1990-01-01'
});

console.log(data);
```

### Watch Real-time Update
```javascript
supabase.channel('appointments:*')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'appointments' },
    (p) => console.log('Update:', p)
  )
  .subscribe();
```

### Upload Lab Report
```bash
curl -X POST http://localhost:8000/api/lab-reports/upload \
  -F "patient_id=PATIENT_ID" \
  -F "file=@lab_report.xml"
```

---

## 💡 FEATURES AT A GLANCE

✅ Real-time sync (WebSocket)
✅ Patient hierarchies (parent-child)
✅ Appointment tracking
✅ XML lab report parsing
✅ ML anomaly detection
✅ Test hierarchies
✅ Sync status tracking
✅ Government health integration ready
✅ Email/SMS ready (add services)
✅ File storage ready (add S3)

---

## 📞 HELP QUICK LINKS

| Problem | Solution |
|---------|----------|
| Real-time not working | Run: `ALTER PUBLICATION supabase_realtime ADD TABLE appointments;` |
| Python won't start | Check: `python --version` (need 3.8+) |
| Frontend can't connect | Check: `.env.local` has correct Supabase URL |
| ML analysis slow | Normal on first run; local processing only |
| XML parsing errors | Validate XML format (use xmllint) |

---

## 🎯 NEXT STEPS

### WEEK 1
- [ ] Setup Supabase (5 min)
- [ ] Run frontend (5 min)
- [ ] Setup database (3 min)
- [ ] Run backend (3 min)
- [ ] Add test data (5 min)
- [ ] Test real-time (5 min)

### WEEK 2
- [ ] Add patients (your real data)
- [ ] Create appointments
- [ ] Upload lab reports
- [ ] Check ML analysis

### WEEK 3
- [ ] Add email alerts (SendGrid)
- [ ] Add SMS alerts (Twilio)
- [ ] Deploy to Vercel (frontend)
- [ ] Deploy to Railway (backend)

### WEEK 4+
- [ ] NDHM integration
- [ ] Public health datasets
- [ ] Advanced analytics
- [ ] Doctor-patient messaging

---

## 🔐 SECURITY CHECKLIST

✅ Use `.env` files (never commit keys)
✅ Enable Supabase RLS (Row-level Security)
✅ Use service role key only on backend
✅ Use anon key only on frontend
✅ Hash Aadhar numbers
✅ Encrypt sensitive data
✅ Set up audit logs
✅ Use HTTPS only

---

## 💰 COST BREAKDOWN

| Service | Free Tier | When Needed | Cost |
|---------|-----------|------------|------|
| Supabase | 500MB | Always | $25/mo |
| Backend | N/A | Always | $0 (local) |
| Frontend | N/A | Vercel | $0 |
| Email | 100/day | Optional | $20/mo |
| SMS | None | Optional | $0.0075/SMS |
| Storage | 1GB | Optional | Pay-per-use |

**Total for Dev**: $0
**Total for Small Prod**: $25/mo
**Total with Extras**: $75/mo

---

## 📞 SUPPORT RESOURCES

- **Supabase**: https://supabase.com/docs
- **Next.js**: https://nextjs.org/docs
- **FastAPI**: https://fastapi.tiangolo.com
- **Scikit-learn**: https://scikit-learn.org
- **Real-time**: https://supabase.com/docs/guides/realtime

---

## ⭐ TLDR (Very Short Version)

**What API keys do we use?**
Only Supabase (1 account, free)

**What datasets?**
Only your data (you create it)

**Any external services?**
No (optional later)

**Time to work?**
20 minutes

**Cost?**
$0 for development

Done! 🎉

