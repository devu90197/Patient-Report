// app/components/AppointmentCalendar.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRealtimeSync } from '@/lib/realtime-hook';
import { formatDistanceToNow } from 'date-fns';

interface Appointment {
  id: string;
  appointment_id: string;
  patient_id: string;
  scheduled_at: string;
  status: 'scheduled' | 'checked-in' | 'completed' | 'cancelled';
  appointment_type: string;
  department: string;
  notes?: string;
  doctor_id?: string;
  sync_status: 'pending' | 'synced' | 'error';
}

export function AppointmentCalendar() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('all');
  
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch initial appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('*')
          .order('scheduled_at', { ascending: true });

        if (error) throw error;
        setAppointments(data || []);
      } catch (err) {
        console.error('Error fetching appointments:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('appointments:*')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
        },
        (payload) => {
          console.log('Appointment update:', payload);
          
          if (payload.eventType === 'INSERT') {
            setAppointments(prev => [...prev, payload.new as Appointment]);
          } else if (payload.eventType === 'UPDATE') {
            setAppointments(prev =>
              prev.map(apt => apt.id === payload.new.id ? payload.new as Appointment : apt)
            );
          } else if (payload.eventType === 'DELETE') {
            setAppointments(prev => prev.filter(apt => apt.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.scheduled_at);
    const today = new Date();

    if (filter === 'today') {
      return aptDate.toDateString() === today.toDateString();
    } else if (filter === 'upcoming') {
      return aptDate >= today;
    }
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'checked-in':
        return 'bg-amber-100 text-amber-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSyncIndicator = (syncStatus: string) => {
    switch (syncStatus) {
      case 'synced':
        return (
          <span className="inline-flex items-center gap-1 text-xs text-green-600">
            ✓ Synced
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-xs text-amber-600">
            ⟳ Syncing...
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 text-xs text-red-600">
            ⚠ Sync Error
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Appointments</h1>
        
        {/* Filters */}
        <div className="flex gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('today')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'today'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'upcoming'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            Upcoming
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading appointments...</p>
        </div>
      )}

      {/* Appointments List */}
      {!isLoading && (
        <div className="space-y-3">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-600">No appointments found</p>
            </div>
          ) : (
            filteredAppointments.map(apt => (
              <div
                key={apt.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Top row: Time & Type */}
                    <div className="flex items-center gap-3 mb-2">
                      <time className="font-semibold text-gray-900">
                        {new Date(apt.scheduled_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          meridiem: 'short',
                        })}
                      </time>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(apt.status)}`}>
                        {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                      </span>
                    </div>

                    {/* Details */}
                    <p className="text-gray-600 text-sm">
                      <span className="font-medium">{apt.appointment_type}</span>
                      {apt.department && ` • ${apt.department}`}
                    </p>

                    {/* Notes */}
                    {apt.notes && (
                      <p className="text-gray-600 text-sm mt-2">{apt.notes}</p>
                    )}

                    {/* Sync Status */}
                    <div className="mt-3 flex items-center gap-4">
                      {getSyncIndicator(apt.sync_status)}
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(apt.scheduled_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button className="ml-4 px-3 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 text-sm font-medium">
                    View Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Stats */}
      {!isLoading && (
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Total</p>
            <p className="text-2xl font-bold text-blue-600">{appointments.length}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Synced</p>
            <p className="text-2xl font-bold text-green-600">
              {appointments.filter(a => a.sync_status === 'synced').length}
            </p>
          </div>
          <div className="bg-amber-50 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Syncing</p>
            <p className="text-2xl font-bold text-amber-600">
              {appointments.filter(a => a.sync_status === 'pending').length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
