'use client';

import { AppointmentCalendar } from '@/components/AppointmentCalendar';
import { AddPatientModal } from '@/components/AddPatientModal';
import { PatientList } from '@/components/PatientList';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Healthcare Dashboard</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2">Manage appointments and patient records in real-time.</p>
          </div>
          <div className="flex gap-4">
            <AddPatientModal onPatientAdded={(p) => console.log('New patient:', p)} />
            <a 
              href="/lab-reports"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              View Lab Reports
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <section className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-xl font-semibold mb-6">Upcoming Appointments</h2>
            <AppointmentCalendar />
          </section>

          <section>
            <PatientList />
          </section>
        </div>
      </div>
    </div>
  );
}
