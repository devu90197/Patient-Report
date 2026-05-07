'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface MedicalInsightsProps {
  parameters: { name: string; value: string; status: string }[];
}

export function MedicalInsights({ parameters }: MedicalInsightsProps) {
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      const abnormalParams = parameters.filter(p => p.status.toLowerCase() !== 'normal');
      if (abnormalParams.length === 0) return;

      setLoading(true);
      try {
        const apiKey = process.env.NEXT_PUBLIC_OPENFDA_API_KEY;
        const query = abnormalParams[0].name;
        const response = await axios.get(`https://api.fda.gov/drug/label.json?api_key=${apiKey}&search=adverse_reactions:${query}&limit=3`);
        
        setInsights(response.data.results || []);
      } catch (error) {
        console.error('Error fetching OpenFDA data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [parameters]);

  if (loading) return <div className="animate-pulse text-sm text-zinc-500">Fetching medical insights...</div>;
  if (insights.length === 0) return null;

  return (
    <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
      <h3 className="text-sm font-bold text-amber-900 dark:text-amber-400 mb-2 flex items-center gap-2">
        <span>💡</span> Open Source Medical Insights (OpenFDA)
      </h3>
      <div className="space-y-3">
        {insights.map((item, idx) => (
          <div key={idx} className="text-xs text-amber-800 dark:text-amber-300">
            <p className="font-semibold underline mb-1">{item.openfda?.brand_name?.[0] || 'Clinical Guidance'}</p>
            <p className="line-clamp-3">{item.adverse_reactions?.[0] || 'No specific adverse reactions found in database.'}</p>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-amber-600 mt-3 italic">*Data fetched in real-time from OpenFDA Public API.</p>
    </div>
  );
}
