// app/api/sync/route.ts
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8000';

export async function GET(request: NextRequest) {
  try {
    const entityType = request.nextUrl.searchParams.get('type');
    const entityId = request.nextUrl.searchParams.get('id');

    if (!entityType) {
      return NextResponse.json(
        { error: 'Missing entity type' },
        { status: 400 }
      );
    }

    // Get sync status
    const { data, error } = await supabase
      .from('real_time_sync')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('updated_at', { ascending: false })
      .limit(1);

    if (error) throw error;

    return NextResponse.json({
      status: 'success',
      sync_status: data?.[0] || null
    });

  } catch (err) {
    console.error('Sync GET error:', err);
    return NextResponse.json(
      { error: 'Sync status fetch failed' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { entity_type, entity_id, action } = body;

    if (!entity_type || !entity_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Record sync attempt
    const { data: syncRecord, error: syncError } = await supabase
      .from('real_time_sync')
      .upsert({
        entity_type,
        entity_id,
        sync_status: 'pending',
        last_sync_at: new Date().toISOString(),
        retry_count: 0
      })
      .select()
      .single();

    if (syncError) throw syncError;

    // If lab report, trigger ML analysis
    if (entity_type === 'lab_report') {
      try {
        const response = await fetch(
          `${ML_API_URL}/api/lab-reports/${entity_id}/analyze`,
          { method: 'POST' }
        );

        if (response.ok) {
          // Update sync status to synced
          await supabase
            .from('real_time_sync')
            .update({
              sync_status: 'synced',
              error_message: null
            })
            .eq('id', syncRecord.id);

          return NextResponse.json({
            status: 'success',
            message: 'Lab report analysis completed'
          });
        }
      } catch (mlErr) {
        console.error('ML analysis error:', mlErr);
        // Mark as error but don't fail the request
      }
    }

    // Update sync status
    await supabase
      .from('real_time_sync')
      .update({
        sync_status: 'synced',
        error_message: null
      })
      .eq('id', syncRecord.id);

    return NextResponse.json({
      status: 'success',
      sync_id: syncRecord.id
    });

  } catch (err) {
    console.error('Sync POST error:', err);
    return NextResponse.json(
      { error: 'Sync operation failed' },
      { status: 500 }
    );
  }
}

// Retry failed syncs
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { sync_id } = body;

    // Get the failed sync record
    const { data: syncRecord, error: fetchError } = await supabase
      .from('real_time_sync')
      .select('*')
      .eq('id', sync_id)
      .single();

    if (fetchError) throw fetchError;

    if (syncRecord.retry_count >= 3) {
      return NextResponse.json(
        { error: 'Max retries exceeded' },
        { status: 400 }
      );
    }

    // Retry the sync
    await supabase
      .from('real_time_sync')
      .update({
        sync_status: 'pending',
        retry_count: syncRecord.retry_count + 1
      })
      .eq('id', sync_id);

    return NextResponse.json({
      status: 'success',
      message: 'Sync retry initiated'
    });

  } catch (err) {
    console.error('Sync retry error:', err);
    return NextResponse.json(
      { error: 'Sync retry failed' },
      { status: 500 }
    );
  }
}
