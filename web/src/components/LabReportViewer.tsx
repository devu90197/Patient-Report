'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface TestResult {
  parameter_name: string;
  parameter_code: string;
  value: string;
  unit: string;
  status: string;
  reference_range?: string;
}

interface LabReport {
  id: string;
  report_id: string;
  test_name: string;
  lab_name: string;
  collected_at: string;
  reported_at: string;
  status: string;
  results_data: TestResult[];
  anomaly_score?: number;
  anomaly_detected?: boolean;
  patient?: {
    first_name: string;
    last_name: string;
    gender: string;
    date_of_birth: string;
    height_cm: number;
    weight_kg: number;
  };
  ml_analysis?: {
    risk_assessment: string;
    patient_age: number;
    patient_bmi: number;
    precautions: string[];
    recommendations: string[];
  };
}

export function LabReportViewer({ reportId }: { reportId: string }) {
  const [report, setReport] = useState<LabReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('lab_reports')
          .select('*, patient:patients(first_name, last_name, gender, date_of_birth, height_cm, weight_kg)')
          .eq('id', reportId)
          .single();

        if (error) throw error;
        setReport(data as LabReport);
      } catch (err) {
        console.error('Error fetching report:', err);
        setError('Failed to load report');
      } finally {
        setIsLoading(false);
      }
    };

    if (reportId) fetchReport();
  }, [reportId]);

  if (isLoading) return <div className="p-8 text-center animate-pulse">Running AI Medical Audit...</div>;
  if (error || !report) return <div className="p-8 text-red-500">{error || 'No report found'}</div>;

  return (
    <div className="bg-white dark:bg-zinc-950 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden max-w-4xl mx-auto">
      {/* AI Dashboard Header */}
      <div className="bg-blue-600 text-white p-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tight">{report.test_name}</h1>
            <p className="text-blue-100 font-medium mt-1">{report.lab_name} • Digital AI Audit</p>
          </div>
          <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-xl text-xs font-bold uppercase tracking-widest border border-white/30">
            Internal AI Report
          </div>
        </div>

        {/* Patient Profile Section */}
        {report.patient && (
          <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Patient Name</p>
              <p className="text-sm font-bold truncate">{report.patient.first_name} {report.patient.last_name}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Gender / Age</p>
              <p className="text-sm font-bold">
                {report.patient.gender === 'M' ? 'Male' : 'Female'} • {report.ml_analysis?.patient_age || '?'} yrs
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Height / Weight</p>
              <p className="text-sm font-bold">{report.patient.height_cm}cm / {report.patient.weight_kg}kg</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Report ID</p>
              <p className="text-sm font-bold font-mono">{report.report_id}</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 space-y-10">
        {/* ML Hero Section */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between overflow-hidden">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl shadow-lg">🧠</div>
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Custom ML Health Audit</h3>
                <p className="text-sm text-zinc-500 mt-1 max-w-md italic">
                  {report.ml_analysis?.risk_assessment || 
                    (report.anomaly_detected 
                      ? "Significant deviations detected. Review required." 
                      : "Standard patterns detected. No significant anomalies.")}
                </p>
              </div>
            </div>
            <div className="text-right flex flex-col items-end gap-2">
              <div className="flex items-center gap-4">
                {report.patient?.height_cm && report.patient?.weight_kg && (
                  <div className="text-right border-r border-zinc-200 dark:border-zinc-800 pr-4">
                    <p className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
                      {(report.patient.weight_kg / ((report.patient.height_cm / 100) ** 2)).toFixed(1)}
                    </p>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Calculated BMI</p>
                  </div>
                )}
                <div>
                  <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                    {report.anomaly_score?.toFixed(2) || '-0.50'}
                  </p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">AI Anomaly Score</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Data Table */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <span className="w-4 h-[2px] bg-blue-500"></span>
            Analyzed Parameters
          </h3>
          <div className="overflow-hidden border border-zinc-100 dark:border-zinc-800 rounded-2xl">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                <tr>
                  <th className="px-6 py-4">Parameter</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Reference</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {report.results_data?.map((res, i) => (
                  <tr key={i} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                    <td className="px-6 py-5">
                      <p className="font-bold text-zinc-900 dark:text-zinc-50">{res.parameter_name}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">{res.parameter_code}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xl font-black text-zinc-900 dark:text-zinc-50">{res.value}</span>
                      <span className="ml-1 text-xs text-zinc-500 font-medium">{res.unit}</span>
                    </td>
                    <td className="px-6 py-5 text-xs text-zinc-500 font-bold font-mono">
                      {res.parameter_code === 'HGB' ? '13.5 - 17.5' : res.parameter_code === 'WBC' ? '4.0 - 11.0' : '--'}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        res.status.toLowerCase() === 'normal' 
                          ? 'bg-green-500/10 text-green-600 border-green-500/20'
                          : 'bg-red-500/10 text-red-600 border-red-500/20 animate-pulse'
                      }`}>
                        {res.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Gemini AI Deep Insights Section */}
        {report.ml_analysis?.precautions && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-2xl">
              <h3 className="text-xs font-bold text-amber-600 uppercase tracking-widest flex items-center gap-2 mb-4">
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-ping"></span>
                AI Clinical Precautions
              </h3>
              <ul className="space-y-2">
                {report.ml_analysis?.precautions?.map((item, i) => (
                  <li key={i} className="text-sm text-zinc-700 dark:text-zinc-300 flex items-start gap-2">
                    <span className="text-amber-500">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-2xl">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2 mb-4">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
                AI Recommendations
              </h3>
              <ul className="space-y-2">
                {report.ml_analysis.recommendations?.map((item, i) => (
                  <li key={i} className="text-sm text-zinc-700 dark:text-zinc-300 flex items-start gap-2">
                    <span className="text-blue-500">→</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Dynamic Footer */}
        <div className="pt-10 flex justify-between items-center border-t border-zinc-100 dark:border-zinc-800">
          <div>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Reported on</p>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {new Date(report.reported_at).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
            </p>
          </div>
          <div className="flex gap-4">
            <button className="px-8 py-3 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 text-sm font-bold rounded-xl hover:opacity-90 transition-all shadow-xl active:scale-95">
              Export Analysis PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
