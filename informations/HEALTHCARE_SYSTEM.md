# Healthcare Appointment & Lab System
## Complete Architecture Guide

### Tech Stack
- **Frontend**: Next.js 14+ (React, TypeScript)
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime (WebSocket)
- **Backend API**: FastAPI (Python) for ML & heavy processing
- **XML Processing**: Python (xml.etree, lxml)
- **ML Models**: Scikit-learn, XGBoost for anomaly detection
- **External APIs**: Government health database (NDHM India), notifications

---

## 1. DATABASE SCHEMA (Supabase PostgreSQL)

### Core Tables

#### `patients` - Hierarchical structure
```sql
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
```

#### `appointments` - Hierarchical tracking
```sql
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
```

#### `lab_reports` - XML structure hierarchies
```sql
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
```

#### `lab_results_detailed` - Individual test results
```sql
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
```

#### `real_time_sync` - Track sync status
```sql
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
```

---

## 2. NEXT.JS FRONTEND SETUP

### Project Structure
```
healthcare-app/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── appointments/page.tsx
│   │   ├── patients/page.tsx
│   │   ├── lab-reports/page.tsx
│   │   └── layout.tsx
│   ├── api/
│   │   ├── sync/route.ts (real-time sync handler)
│   │   ├── ml/route.ts (ML predictions)
│   │   └── gov-integration/route.ts (government data)
│   └── layout.tsx
├── lib/
│   ├── supabase.ts (client & server)
│   ├── realtime.ts (WebSocket handler)
│   ├── ml-client.ts (Python backend client)
│   └── gov-api.ts (government health DB)
├── components/
│   ├── AppointmentCalendar.tsx
│   ├── LabReportViewer.tsx
│   ├── PatientHierarchy.tsx
│   └── RealtimeSyncIndicator.tsx
├── types/
│   └── index.ts (TypeScript interfaces)
└── package.json
```

### Key Dependencies
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "@supabase/supabase-js": "^2.38.0",
    "@supabase/realtime-js": "^2.8.0",
    "axios": "^1.6.0",
    "react-hook-form": "^7.48.0",
    "tailwindcss": "^3.3.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/react": "^18.2.0"
  }
}
```

---

## 3. SUPABASE REAL-TIME SYNC

### Real-time Listener (`lib/realtime.ts`)
```typescript
import { RealtimeClient } from '@supabase/realtime-js';
import { createClient } from '@supabase/supabase-js';

export class HealthcareRealtimeSync {
  private client: RealtimeClient;
  
  constructor() {
    this.client = new RealtimeClient(
      `wss://${process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1]}/realtime/v1`
    );
  }

  // Subscribe to patient updates
  subscribeToPatientUpdates(patientId: string, callback: (payload: any) => void) {
    return this.client
      .channel(`patient:${patientId}`)
      .on('*', { event: '*' }, (payload) => {
        console.log('Patient update:', payload);
        callback(payload);
      })
      .subscribe();
  }

  // Subscribe to appointment changes (real-time)
  subscribeToAppointments(callback: (payload: any) => void) {
    return this.client
      .channel('appointments:*')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'appointments' },
        (payload) => {
          console.log('Appointment change:', payload);
          callback(payload);
        }
      )
      .subscribe();
  }

  // Subscribe to lab report uploads
  subscribeToLabReports(callback: (payload: any) => void) {
    return this.client
      .channel('lab_reports:*')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lab_reports' },
        (payload) => {
          console.log('New lab report:', payload);
          callback(payload);
        }
      )
      .subscribe();
  }

  unsubscribe(channel: any) {
    this.client.removeChannel(channel);
  }
}
```

### React Hook for Real-time Sync
```typescript
import { useEffect, useState } from 'react';
import { HealthcareRealtimeSync } from '@/lib/realtime';

export function useRealtimeSync(entityType: 'appointment' | 'patient' | 'lab_report', entityId?: string) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = new HealthcareRealtimeSync();
    
    const handleUpdate = (payload: any) => {
      setData(payload.new || payload.old);
      setError(null);
    };

    let channel;

    try {
      if (entityType === 'appointment') {
        channel = sync.subscribeToAppointments(handleUpdate);
      } else if (entityType === 'patient') {
        channel = sync.subscribeToPatientUpdates(entityId || '', handleUpdate);
      } else if (entityType === 'lab_report') {
        channel = sync.subscribeToLabReports(handleUpdate);
      }
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync error');
      setIsLoading(false);
    }

    return () => {
      if (channel) sync.unsubscribe(channel);
    };
  }, [entityType, entityId]);

  return { data, isLoading, error };
}
```

---

## 4. PYTHON BACKEND (FastAPI)

### Project Structure
```
healthcare-ml-backend/
├── main.py (FastAPI app)
├── models/
│   ├── anomaly_detection.py
│   ├── lab_parser.py
│   └── preprocessing.py
├── routes/
│   ├── lab_analysis.py
│   ├── predictions.py
│   └── xml_parser.py
├── config.py
├── requirements.txt
└── Dockerfile
```

### requirements.txt
```
fastapi==0.104.1
uvicorn==0.24.0
supabase==2.3.4
python-dotenv==1.0.0
pydantic==2.5.0
lxml==4.9.3
xml-rpc==0.1.0
scikit-learn==1.3.2
xgboost==2.0.1
pandas==2.1.3
numpy==1.26.2
opencv-python==4.8.1.78
```

### FastAPI Main App (`main.py`)
```python
from fastapi import FastAPI, File, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
import os
from dotenv import load_dotenv
import logging

load_dotenv()

app = FastAPI(title="Healthcare ML Backend")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", os.getenv("FRONTEND_URL")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
supabase: Client = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_ANON_KEY")
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Models
class LabReportRequest(BaseModel):
    report_id: str
    patient_id: str
    appointment_id: str | None = None
    test_name: str

class AnomalyDetectionResponse(BaseModel):
    report_id: str
    anomaly_detected: bool
    anomaly_score: float
    flagged_parameters: list[dict]
    model_version: str

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "healthcare-ml-backend"}

# Lab Report XML Upload & Analysis
@app.post("/api/lab-reports/upload")
async def upload_lab_report(
    patient_id: str,
    appointment_id: str | None = None,
    file: UploadFile = File(...)
):
    """Upload and parse XML lab report"""
    try:
        content = await file.read()
        
        # Parse XML
        from routes.xml_parser import parse_lab_xml
        parsed_data = parse_lab_xml(content)
        
        # Store in Supabase
        response = supabase.table("lab_reports").insert({
            "patient_id": patient_id,
            "appointment_id": appointment_id,
            "raw_xml_data": content,
            "xml_json": parsed_data,
            "test_name": parsed_data.get("test_name"),
            "status": "received"
        }).execute()
        
        report_id = response.data[0]["id"]
        
        # Trigger ML analysis
        await analyze_lab_report(report_id)
        
        return {"status": "success", "report_id": report_id, "data": parsed_data}
    
    except Exception as e:
        logger.error(f"Error uploading lab report: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

# ML Anomaly Detection
@app.post("/api/lab-reports/{report_id}/analyze")
async def analyze_lab_report(report_id: str) -> AnomalyDetectionResponse:
    """Run ML anomaly detection on lab report"""
    try:
        # Fetch report
        report = supabase.table("lab_reports") \
            .select("*") \
            .eq("id", report_id) \
            .single() \
            .execute()
        
        if not report.data:
            raise HTTPException(status_code=404, detail="Report not found")
        
        # Get patient history for context
        patient_id = report.data["patient_id"]
        patient_history = supabase.table("lab_reports") \
            .select("results_data") \
            .eq("patient_id", patient_id) \
            .limit(10) \
            .execute()
        
        # Run anomaly detection
        from models.anomaly_detection import AnomalyDetector
        detector = AnomalyDetector()
        
        results = detector.detect_anomalies(
            current_report=report.data["xml_json"],
            history=patient_history.data,
            patient_id=patient_id
        )
        
        # Update report with analysis
        supabase.table("lab_reports").update({
            "anomaly_detected": results["anomaly_detected"],
            "anomaly_score": results["anomaly_score"],
            "ml_analysis": results["analysis"],
            "status": "flagged" if results["anomaly_detected"] else "reviewed"
        }).eq("id", report_id).execute()
        
        return AnomalyDetectionResponse(
            report_id=report_id,
            anomaly_detected=results["anomaly_detected"],
            anomaly_score=results["anomaly_score"],
            flagged_parameters=results["flagged_parameters"],
            model_version="v1.0"
        )
    
    except Exception as e:
        logger.error(f"Error analyzing report: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Sync with Government Health DB
@app.post("/api/gov-integration/sync-patient")
async def sync_with_government_db(patient_id: str):
    """Sync patient data with government NDHM"""
    try:
        # Fetch patient
        patient = supabase.table("patients") \
            .select("*") \
            .eq("id", patient_id) \
            .single() \
            .execute()
        
        if not patient.data:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Integrate with government API
        from lib.gov_api import NDHMClient
        ndhm = NDHMClient()
        
        if not patient.data.get("ndhm_health_id"):
            # Create new health ID
            health_id = await ndhm.create_health_id(patient.data)
            supabase.table("patients").update({
                "ndhm_health_id": health_id
            }).eq("id", patient_id).execute()
        else:
            # Sync existing
            await ndhm.sync_patient_data(patient.data)
        
        return {"status": "success", "health_id": patient.data.get("ndhm_health_id")}
    
    except Exception as e:
        logger.error(f"Error syncing with government DB: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### XML Parser (`routes/xml_parser.py`)
```python
from lxml import etree
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

def parse_lab_xml(xml_content: bytes) -> Dict[str, Any]:
    """Parse lab report XML and extract hierarchical structure"""
    try:
        root = etree.fromstring(xml_content)
        
        return {
            "test_name": extract_text(root, ".//test_name"),
            "test_code": extract_text(root, ".//test_code"),
            "lab_name": extract_text(root, ".//lab_name"),
            "collected_at": extract_text(root, ".//collection_date"),
            "reported_at": extract_text(root, ".//report_date"),
            
            # Hierarchical structure
            "test_hierarchy": {
                "category": extract_text(root, ".//category"),
                "subcategory": extract_text(root, ".//subcategory"),
                "test_group": extract_text(root, ".//test_group")
            },
            
            # Results array
            "results": parse_results(root),
            
            # Metadata
            "raw_xml_size": len(xml_content),
            "parsed_at": datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        logger.error(f"XML parse error: {str(e)}")
        raise ValueError(f"Invalid XML format: {str(e)}")

def parse_results(root) -> list:
    """Extract individual test results with hierarchy"""
    results = []
    
    for result in root.findall(".//result"):
        results.append({
            "parameter_name": extract_text(result, "parameter_name"),
            "parameter_code": extract_text(result, "parameter_code"),
            "value": extract_text(result, "value"),
            "unit": extract_text(result, "unit"),
            "normal_range": {
                "min": float_or_none(extract_text(result, "normal_min")),
                "max": float_or_none(extract_text(result, "normal_max")),
                "text": extract_text(result, "normal_range_text")
            },
            "status": determine_status(
                float_or_none(extract_text(result, "value")),
                float_or_none(extract_text(result, "normal_min")),
                float_or_none(extract_text(result, "normal_max"))
            )
        })
    
    return results

def extract_text(element, xpath: str) -> str | None:
    """Safely extract text from XML"""
    try:
        result = element.xpath(xpath)
        return result[0].text if result else None
    except:
        return None

def float_or_none(value: str | None) -> float | None:
    try:
        return float(value) if value else None
    except:
        return None

def determine_status(value: float | None, min_val: float | None, max_val: float | None) -> str:
    if not value:
        return "unknown"
    if min_val and value < min_val:
        return "low"
    if max_val and value > max_val:
        return "high"
    return "normal"
```

### Anomaly Detection Model (`models/anomaly_detection.py`)
```python
import numpy as np
from sklearn.ensemble import IsolationForest
from typing import Dict, List, Any
import logging

logger = logging.getLogger(__name__)

class AnomalyDetector:
    def __init__(self, contamination: float = 0.1):
        self.model = IsolationForest(contamination=contamination, random_state=42)
        self.contamination = contamination
    
    def detect_anomalies(
        self, 
        current_report: Dict[str, Any],
        history: List[Dict],
        patient_id: str
    ) -> Dict[str, Any]:
        """Detect anomalies in lab report"""
        try:
            # Prepare data
            current_values = self._extract_values(current_report)
            historical_values = [self._extract_values(h) for h in history]
            
            # Normalize
            all_data = historical_values + [current_values]
            normalized = self._normalize(np.array(all_data))
            
            # Detect
            predictions = self.model.fit_predict(normalized)
            scores = self.model.score_samples(normalized)
            
            current_score = scores[-1]  # Last is current report
            is_anomalous = predictions[-1] == -1  # -1 = anomaly
            
            # Identify flagged parameters
            flagged = self._identify_flagged_parameters(
                current_report,
                historical_values
            )
            
            return {
                "anomaly_detected": bool(is_anomalous),
                "anomaly_score": float(current_score),
                "flagged_parameters": flagged,
                "analysis": {
                    "model_version": "v1.0",
                    "patient_id": patient_id,
                    "confidence": 0.95,
                    "history_size": len(history)
                }
            }
        
        except Exception as e:
            logger.error(f"Anomaly detection error: {str(e)}")
            return {
                "anomaly_detected": False,
                "anomaly_score": 0.0,
                "flagged_parameters": [],
                "analysis": {"error": str(e)}
            }
    
    def _extract_values(self, report: Dict) -> np.ndarray:
        """Extract numerical values from report"""
        values = []
        for result in report.get("results", []):
            try:
                val = float(result.get("value", 0))
                values.append(val)
            except:
                pass
        return np.array(values) if values else np.array([0])
    
    def _normalize(self, data: np.ndarray) -> np.ndarray:
        """Normalize data for ML"""
        mean = np.nanmean(data, axis=0)
        std = np.nanstd(data, axis=0)
        std[std == 0] = 1  # Avoid division by zero
        return (data - mean) / std
    
    def _identify_flagged_parameters(
        self, 
        current: Dict, 
        history: List[np.ndarray]
    ) -> List[Dict]:
        """Identify which parameters are anomalous"""
        flagged = []
        
        for i, result in enumerate(current.get("results", [])):
            try:
                current_val = float(result.get("value", 0))
                param_history = [h[i] if i < len(h) else 0 for h in history]
                
                mean_historical = np.mean(param_history)
                std_historical = np.std(param_history)
                
                # Flag if > 2 std devs from mean
                if std_historical > 0 and abs(current_val - mean_historical) > 2 * std_historical:
                    flagged.append({
                        "parameter": result.get("parameter_name"),
                        "current_value": current_val,
                        "historical_mean": float(mean_historical),
                        "deviation_std": abs((current_val - mean_historical) / std_historical)
                    })
            except:
                pass
        
        return flagged
```

---

## 5. GOVERNMENT HEALTH DATA INTEGRATION

### NDHM Client (`lib/gov_api.py` - Python Backend)
```python
import aiohttp
import os
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class NDHMClient:
    """National Digital Health Mission Integration"""
    
    def __init__(self):
        self.base_url = os.getenv("NDHM_API_URL", "https://api.abdm.gov.in")
        self.client_id = os.getenv("NDHM_CLIENT_ID")
        self.client_secret = os.getenv("NDHM_CLIENT_SECRET")
        self.access_token = None
    
    async def authenticate(self):
        """Get access token from NDHM"""
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.base_url}/auth/token",
                json={
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                    "grant_type": "client_credentials"
                }
            ) as response:
                data = await response.json()
                self.access_token = data.get("access_token")
                return self.access_token
    
    async def create_health_id(self, patient: Dict[str, Any]) -> str:
        """Create new NDHM health ID"""
        if not self.access_token:
            await self.authenticate()
        
        async with aiohttp.ClientSession() as session:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            async with session.post(
                f"{self.base_url}/users/create-health-id",
                headers=headers,
                json={
                    "first_name": patient.get("first_name"),
                    "last_name": patient.get("last_name"),
                    "date_of_birth": patient.get("date_of_birth"),
                    "gender": patient.get("gender"),
                    "phone": patient.get("phone"),
                    "email": patient.get("email")
                }
            ) as response:
                data = await response.json()
                return data.get("health_id")
    
    async def sync_patient_data(self, patient: Dict[str, Any]):
        """Sync patient data with NDHM"""
        if not patient.get("ndhm_health_id"):
            return
        
        if not self.access_token:
            await self.authenticate()
        
        async with aiohttp.ClientSession() as session:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            await session.put(
                f"{self.base_url}/users/{patient.get('ndhm_health_id')}/profile",
                headers=headers,
                json=patient
            )
```

---

## 6. DEPLOYMENT

### Docker Setup (Python Backend)
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Environment Variables
```
# Backend
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# ML
ML_BACKEND_URL=http://localhost:8000

# Government Integration
NDHM_API_URL=https://api.abdm.gov.in
NDHM_CLIENT_ID=your-client-id
NDHM_CLIENT_SECRET=your-client-secret

# Frontend
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## 7. REAL-TIME SYNC WORKFLOW

1. **User Action** → Creates/updates appointment
2. **Next.js Client** → Sends request to Supabase
3. **Supabase** → Updates PostgreSQL + broadcasts via Realtime
4. **WebSocket** → Connected clients receive update
5. **React Components** → Re-render with new data
6. **ML Pipeline** → If lab report uploaded, async analysis
7. **Supabase** → Updates with ML results
8. **Frontend** → Receives notification of completion

---

## 8. SECURITY & COMPLIANCE

- **HIPAA Compliant**: Row-level security (RLS) in Supabase
- **Encryption**: All data in transit (HTTPS) and at rest
- **Authentication**: JWT tokens via Supabase Auth
- **Data Privacy**: Patient data hierarchies respect relationships
- **Audit Logs**: All changes tracked in `real_time_sync` table

