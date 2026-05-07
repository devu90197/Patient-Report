'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LabReportViewer } from '@/components/LabReportViewer';
import { supabase } from '@/lib/supabase';

export default function LabReportsPage() {
  const searchParams = useSearchParams();
  const urlReportId = searchParams.get('id');
  
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (urlReportId) {
      setSelectedReportId(urlReportId);
    }
  }, [urlReportId]);

  useEffect(() => {
    const fetchReports = async () => {
      const { data, error } = await supabase
        .from('lab_reports')
        .select('id, test_name, reported_at, anomaly_detected')
        .order('reported_at', { ascending: false });

      if (!error && data) {
        setReports(data);
        if (data.length > 0) {
          setSelectedReportId(data[0].id);
        }
      }
      setLoading(false);
    };

    fetchReports();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('lab_reports_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'lab_reports',
        },
        (payload) => {
          console.log('New report received:', payload);
          setReports((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a 
              href="/"
              className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              ← Back
            </a>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Lab Reports</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar: Report List */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Recent Reports</h2>
            <div className="space-y-2">
              {loading ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded-lg"></div>
                  <div className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded-lg"></div>
                </div>
              ) : reports.length === 0 ? (
                <p className="text-zinc-500 text-sm">No reports found.</p>
              ) : (
                reports.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReportId(report.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      selectedReportId === report.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900'
                    }`}
                  >
                    <p className="font-medium text-sm truncate">{report.test_name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-zinc-500">
                        {new Date(report.reported_at).toLocaleDateString()}
                      </p>
                      {report.anomaly_detected && (
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Main Content: Report Details */}
          <div className="lg:col-span-3">
            {selectedReportId ? (
              <LabReportViewer reportId={selectedReportId} />
            ) : (
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                <p className="text-zinc-500">Select a report to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
