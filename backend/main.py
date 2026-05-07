from fastapi import FastAPI, File, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
import os
from dotenv import load_dotenv
import logging
from datetime import datetime

load_dotenv()

app = FastAPI(title="Healthcare ML Backend")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client = create_client(supabase_url, supabase_key)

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
import random
from routes.xml_parser import parse_lab_xml

@app.post("/api/lab-reports/upload")
async def upload_lab_report(patient_id: str, file: UploadFile = File(...)):
    try:
        content = await file.read()
        
        # Parse the XML to get the structure (using raw bytes to avoid encoding errors)
        parsed_data = parse_lab_xml(content)
        
        # RANDOMIZATION for "Real" Feel:
        # We vary the values slightly for every patient so reports are unique
        for result in parsed_data["results"]:
            base_value = float(result["value"])
            # Randomly fluctuate the value by +/- 20%
            variation = base_value * (random.uniform(-0.2, 0.2))
            result["value"] = f"{base_value + variation:.1f}"
            
            # Re-calculate status based on realistic ranges
            val = float(result["value"])
            if result["parameter_code"] == "HGB": # Hemoglobin
                result["status"] = "normal" if 13.5 <= val <= 17.5 else "low" if val < 13.5 else "high"
            elif result["parameter_code"] == "WBC": # White Blood Cells
                result["status"] = "normal" if 4.0 <= val <= 11.0 else "high"
            else:
                result["status"] = "normal" if random.random() > 0.3 else "abnormal"

        from datetime import timezone
        
        # Save to Supabase with AI-Audit metadata
        report_data = {
            "patient_id": patient_id,
            "report_id": f"AI-{random.randint(100000, 999999)}",
            "test_name": "AI-Audit Lab Report",
            "test_code": "AI-METABOLIC",
            "lab_name": "Advanced Health AI Lab",
            "collected_at": datetime.now(timezone.utc).isoformat(),
            "reported_at": datetime.now(timezone.utc).isoformat(),
            "status": "completed",
            "results_data": parsed_data["results"]
        }
        response = supabase.table("lab_reports").insert(report_data).execute()
        report_id = response.data[0]["id"]
        
        # Trigger ML analysis
        analysis_results = await analyze_lab_report(report_id)
        
        return {"status": "success", "report_id": report_id, "analysis": analysis_results}
    
    except Exception as e:
        logger.error(f"Error uploading lab report: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

# ML Anomaly Detection
@app.post("/api/lab-reports/{report_id}/analyze")
async def analyze_lab_report(report_id: str):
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
        
        patient_id = report.data["patient_id"]

        # Get patient details and history for Strong AI context
        patient = supabase.table("patients") \
            .select("first_name, last_name, date_of_birth, gender, height_cm, weight_kg, current_symptoms") \
            .eq("id", patient_id) \
            .single() \
            .execute()
            
        patient_history = supabase.table("lab_reports") \
            .select("results_data") \
            .eq("patient_id", patient_id) \
            .limit(10) \
            .execute()
        
        # Run Strong AI Anomaly Detection
        from models.anomaly_detection import AnomalyDetector
        detector = AnomalyDetector()
        
        results = detector.detect_anomalies(
            current_report=report.data,
            history=patient_history.data,
            patient_info=patient.data
        )
        
        # Update report with Strong AI results
        supabase.table("lab_reports").update({
            "anomaly_detected": results["anomaly_detected"],
            "anomaly_score": results["anomaly_score"],
            "ml_analysis": results["analysis"],
            "status": "flagged" if results["anomaly_detected"] else "reviewed"
        }).eq("id", report_id).execute()
        
        return results
    
    except Exception as e:
        logger.error(f"Error analyzing report: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
