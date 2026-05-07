// app/components/LabReportViewer.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

interface TestResult {
  parameter_name: string;
  parameter_code: string;
  value: string;
  unit: string;
  normal_range_min: number | null;
  normal_range_max: number | null;
  status: 'normal' | 'low' | 'high' | 'critical';
  reference_value: number | null;
}

interface LabReport {
  id: string;
  report_id: string;
  patient_id: string;
  test_name: string;
  test_code: string;
  lab_name: string;
  collected_at: string;
  reported_at: string;
  status: 'received' | 'reviewed' | 'completed' | 'flagged';
  anomaly_detected: boolean;
  anomaly_score: number;
  ml_analysis: {
    model_version: string;
    predictions: any;
    confidence: number;
  };
  test_hierarchy: {
    category: string;
    subcategory: string;
    test_group: string;
  };
  results_data: TestResult[];
  created_at: string;
}

export function LabReportViewer({ reportId }: { reportId: string }) {
  const [report, setReport] = useState<LabReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch report
  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data, error } = await supabase
          .from('lab_reports')
          .select('*')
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

    fetchReport();
  }, [reportId]);

  // Trigger ML analysis if not done
  useEffect(() => {
    if (report && !report.ml_analysis) {
      const analyzeReport = async () => {
        try {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_ML_API_URL}/api/lab-reports/${reportId}/analyze`
          );
          setReport(prev => prev ? { ...prev, ...response.data } : null);
        } catch (err) {
          console.error('Error analyzing report:', err);
        }
      };

      analyzeReport();
    }
  }, [report?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'text-green-600 bg-green-50';
      case 'low':
        return 'text-amber-600 bg-amber-50';
      case 'high':
        return 'text-orange-600 bg-orange-50';
      case 'critical':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const groupResultsByHierarchy = (results: TestResult[]) => {
    const grouped: Record<string, TestResult[]> = {};
    
    results.forEach(result => {
      const key = `${result.parameter_code}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(result);
    });

    return grouped;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600"></div>
        <p className="text-gray-600 mt-4">Loading lab report...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error || 'Report not found'}
      </div>
    );
  }

  const groupedResults = groupResultsByHierarchy(report.results_data || []);

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-lg border border-gray-200">
      {/* Header Section */}
      <div className="mb-6 pb-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{report.test_name}</h1>
            <p className="text-sm text-gray-600 mt-1">
              Code: {report.test_code} • Lab: {report.lab_name}
            </p>
          </div>
          
          {/* Status Badge */}
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              report.status === 'flagged'
                ? 'bg-red-100 text-red-800'
                : report.status === 'completed'
                ? 'bg-green-100 text-green-800'
                : report.status === 'reviewed'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
            </span>
            
            {/* ML Anomaly Badge */}
            {report.anomaly_detected && (
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                ⚠ Anomaly Detected
              </span>
            )}
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Collected</p>
            <p className="font-medium text-gray-900">
              {new Date(report.collected_at).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Reported</p>
            <p className="font-medium text-gray-900">
              {new Date(report.reported_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Hierarchy & ML Analysis */}
      {report.test_hierarchy && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Test Hierarchy</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Category</p>
              <p className="font-medium text-gray-900">{report.test_hierarchy.category}</p>
            </div>
            <div>
              <p className="text-gray-600">Subcategory</p>
              <p className="font-medium text-gray-900">{report.test_hierarchy.subcategory}</p>
            </div>
            <div>
              <p className="text-gray-600">Group</p>
              <p className="font-medium text-gray-900">{report.test_hierarchy.test_group}</p>
            </div>
          </div>
        </div>
      )}

      {/* ML Analysis Results */}
      {report.ml_analysis && (
        <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">AI Analysis</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Anomaly Score</p>
              <p className="text-2xl font-bold text-purple-600">
                {report.anomaly_score.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Confidence</p>
              <p className="text-2xl font-bold text-purple-600">
                {(report.ml_analysis.confidence * 100).toFixed(0)}%
              </p>
            </div>
            <div>
              <p className="text-gray-600">Model</p>
              <p className="font-medium text-purple-600">{report.ml_analysis.model_version}</p>
            </div>
          </div>
        </div>
      )}

      {/* Test Results */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Test Results</h2>
        
        <div className="space-y-4">
          {Object.entries(groupedResults).map(([groupKey, results]) => (
            <div key={groupKey} className="border border-gray-200 rounded-lg overflow-hidden">
              {/* Group Header */}
              <button
                onClick={() => {
                  setExpandedGroups(prev => {
                    const newSet = new Set(prev);
                    if (newSet.has(groupKey)) {
                      newSet.delete(groupKey);
                    } else {
                      newSet.add(groupKey);
                    }
                    return newSet;
                  });
                }}
                className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition"
              >
                <div className="text-left">
                  <p className="font-semibold text-gray-900">{results[0].parameter_name}</p>
                  <p className="text-sm text-gray-600">{results[0].parameter_code}</p>
                </div>
                <span className={`transition-transform ${expandedGroups.has(groupKey) ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {/* Results Table */}
              {expandedGroups.has(groupKey) && (
                <table className="w-full">
                  <thead className="bg-gray-100 border-t border-gray-200">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">Parameter</th>
                      <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Value</th>
                      <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Unit</th>
                      <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Range</th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, idx) => (
                      <tr key={idx} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{result.parameter_name}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-gray-900">
                          {result.value}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-gray-600">{result.unit}</td>
                        <td className="px-4 py-3 text-right text-sm text-gray-600">
                          {result.normal_range_min !== null && result.normal_range_max !== null
                            ? `${result.normal_range_min}-${result.normal_range_max}`
                            : '-'}
                        </td>
                        <td className={`px-4 py-3 text-center`}>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(result.status)}`}>
                            {result.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-6 border-t border-gray-200 text-xs text-gray-600">
        <p>Report ID: {report.report_id}</p>
        <p>Created: {new Date(report.created_at).toLocaleString()}</p>
      </div>
    </div>
  );
}
