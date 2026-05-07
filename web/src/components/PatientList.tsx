'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  current_symptoms: string;
  height_cm?: number;
  weight_kg?: number;
  created_at: string;
}

export function PatientList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) setPatients(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients();

    const channel = supabase
      .channel('patients_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, () => {
        fetchPatients();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient) return;

    const { error } = await supabase
      .from('patients')
      .update({
        first_name: editingPatient.first_name,
        last_name: editingPatient.last_name,
        email: editingPatient.email,
        current_symptoms: editingPatient.current_symptoms,
        height_cm: editingPatient.height_cm,
        weight_kg: editingPatient.weight_kg
      })
      .eq('id', editingPatient.id);

    if (!error) {
      setEditingPatient(null);
      alert('Patient updated successfully!');
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Patient Directory</h2>
        <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-xs text-zinc-500">{patients.length} Registered</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Symptoms</th>
              <th className="px-6 py-4">BMI</th>
              <th className="px-6 py-4">Registered</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center animate-pulse">Loading patients...</td></tr>
            ) : patients.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-zinc-500">No patients registered yet.</td></tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-zinc-900 dark:text-zinc-50">{p.first_name} {p.last_name}</p>
                    <p className="text-xs text-zinc-500">{p.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-1">{p.current_symptoms || 'No symptoms reported'}</p>
                  </td>
                  <td className="px-6 py-4">
                    {p.height_cm && p.weight_kg ? (
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {(p.weight_kg / ((p.height_cm / 100) ** 2)).toFixed(1)}
                        </span>
                        <span className="text-[10px] text-zinc-500 uppercase font-bold">BMI</span>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button 
                      onClick={() => setEditingPatient(p)}
                      className="text-blue-600 hover:underline text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={async () => {
                        const btn = document.getElementById(`gen-${p.id}`);
                        if (btn) btn.innerText = 'Generating...';
                        
                        try {
                          // Create a dummy XML blob to simulate the automated generation
                          const xmlContent = await fetch('/lab_report.xml').then(res => res.text());
                          const blob = new Blob([xmlContent], { type: 'text/xml' });
                          const formData = new FormData();
                          formData.append('file', blob, 'lab_report.xml');

                          const response = await fetch(`http://localhost:8000/api/lab-reports/upload?patient_id=${p.id}`, {
                            method: 'POST',
                            body: formData
                          });

                          if (response.ok) {
                            const data = await response.json();
                            alert('Lab Report Generated Successfully! Redirecting to AI Audit...');
                            window.location.href = `/lab-reports?id=${data.report_id}`;
                          }
                        } catch (err) {
                          alert('Error generating report. Make sure backend is running.');
                        } finally {
                          if (btn) btn.innerText = 'Generate Lab Report';
                        }
                      }}
                      id={`gen-${p.id}`}
                      className="px-3 py-1 bg-green-600 text-white rounded text-xs font-bold hover:bg-green-700 transition-colors"
                    >
                      Generate Lab Report
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingPatient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h3 className="text-xl font-bold">Edit Patient</h3>
              <button onClick={() => setEditingPatient(null)}>✕</button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase">First Name</label>
                  <input 
                    className="w-full p-2 border rounded bg-zinc-950 border-zinc-800 text-zinc-50"
                    value={editingPatient.first_name || ''} 
                    onChange={e => setEditingPatient({...editingPatient, first_name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase">Last Name</label>
                  <input 
                    className="w-full p-2 border rounded bg-zinc-950 border-zinc-800 text-zinc-50"
                    value={editingPatient.last_name || ''} 
                    onChange={e => setEditingPatient({...editingPatient, last_name: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase">Height (cm)</label>
                  <input 
                    type="number"
                    className="w-full p-2 border rounded bg-zinc-950 border-zinc-800 text-zinc-50"
                    value={editingPatient.height_cm || ''} 
                    onChange={e => setEditingPatient({...editingPatient, height_cm: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase">Weight (kg)</label>
                  <input 
                    type="number"
                    className="w-full p-2 border rounded bg-zinc-950 border-zinc-800 text-zinc-50"
                    value={editingPatient.weight_kg || ''} 
                    onChange={e => setEditingPatient({...editingPatient, weight_kg: Number(e.target.value)})}
                  />
                </div>
              </div>

              {/* Live BMI Preview */}
              {editingPatient.height_cm && editingPatient.weight_kg && (
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Live BMI Preview</p>
                    <p className="text-xs font-medium text-zinc-400">
                      Category: {(() => {
                        const bmi = Number(editingPatient.weight_kg) / ((Number(editingPatient.height_cm) / 100) ** 2);
                        if (bmi < 18.5) return 'Underweight';
                        if (bmi < 25) return 'Normal';
                        if (bmi < 30) return 'Overweight';
                        return 'Obese';
                      })()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-blue-500">
                      {(Number(editingPatient.weight_kg) / ((Number(editingPatient.height_cm) / 100) ** 2)).toFixed(1)}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 uppercase">Current Symptoms</label>
                <textarea 
                  className="w-full p-2 border rounded bg-zinc-950 border-zinc-800 h-24 text-zinc-50"
                  value={editingPatient.current_symptoms || ''} 
                  onChange={e => setEditingPatient({...editingPatient, current_symptoms: e.target.value})}
                />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
