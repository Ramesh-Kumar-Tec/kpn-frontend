'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, ArrowLeft } from 'lucide-react';
import CareerForm from '@/components/admin/CareerForm';
import { api } from '@/lib/api';
import { useBreadcrumbs } from '@/lib/breadcrumbContext';

interface EditCareerPageProps {
  params: Promise<{ id: string }>;
}

export default function EditCareerPage({ params }: EditCareerPageProps) {
  const { id } = use(params);
  const { setEntityTitle } = useBreadcrumbs?.() || { setEntityTitle: () => {} };

  const [career, setCareer] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCareer() {
      try {
        const res = await api.get(`/careers/${id}`);
        if (res?.success && res.data) {
          setCareer(res.data);
          if (res.data.title && setEntityTitle) {
            setEntityTitle(id, res.data.title);
          }
          return;
        }
      } catch {
        // Fallback to list query if single endpoint isn't deployed yet
        try {
          const listRes = await api.get('/careers?all=true');
          if (listRes?.success && Array.isArray(listRes.data)) {
            const found = listRes.data.find((c: any) => (c.id || c._id) === id);
            if (found) {
              setCareer(found);
              if (found.title && setEntityTitle) {
                setEntityTitle(id, found.title);
              }
              return;
            }
          }
        } catch {
          // handled below
        }
        setError('Career opening not found.');
      } finally {
        setIsLoading(false);
      }
    }
    loadCareer();
  }, [id, setEntityTitle]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-[#18439a]" />
      </div>
    );
  }

  if (error || !career) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Job Opening Not Found</h2>
        <p className="text-sm text-slate-500">{error || 'Unable to load the requested career opening.'}</p>
        <Link
          href="/admin/careers"
          className="inline-flex items-center gap-2 rounded-xl bg-[#18439a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123479]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Careers
        </Link>
      </div>
    );
  }

  return <CareerForm initialData={career} isEdit={true} />;
}
