'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  Briefcase,
  Plus,
  Edit,
  Trash2,
  Loader2,
  MapPin,
  Clock,
  CheckCircle2,
  FileText,
  Search,
  ExternalLink,
  ListChecks,
} from 'lucide-react';
import ConfirmModal from '@/components/admin/ConfirmModal';

interface CareerItem {
  id: string;
  _id?: string;
  title: string;
  type: string;
  location: string;
  timing: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  outroText?: string;
  order: number;
  status: 'Draft' | 'Published';
  createdAt?: string;
}

export default function AdminCareersPage() {
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft'>('All');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCareers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/careers?all=true');
      if (res?.success) {
        setCareers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch careers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  const filteredCareers = useMemo(() => {
    return careers.filter((job) => {
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.type.toLowerCase().includes(q) ||
        job.summary.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [careers, search, statusFilter]);

  const publishedCount = careers.filter((c) => c.status === 'Published').length;
  const draftCount = careers.filter((c) => c.status === 'Draft').length;

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/careers/${deleteTarget.id}`);
      if (res?.success) {
        setCareers((prev) => prev.filter((c) => (c.id || c._id) !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error('Failed to delete career:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#18439a]">
              <Briefcase className="h-5 w-5" />
            </div>
            Careers Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage open positions for the public Careers page. Candidate applications appear in{' '}
            <Link href="/admin/career-enquiries" className="text-[#18439a] font-semibold hover:underline">
              Career Enquiries
            </Link>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/careers"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <ExternalLink className="h-4 w-4 text-slate-400" />
            View Live
          </Link>
          <Link
            href="/admin/careers/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#18439a] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#123479] transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Job Opening
          </Link>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Openings</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{careers.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Published</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{publishedCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Drafts</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{draftCount}</p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title, location, or type..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          {(['All', 'Published', 'Draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="h-8 w-8 animate-spin text-[#18439a]" />
        </div>
      ) : filteredCareers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 px-4">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900">
            {careers.length === 0 ? 'No job openings yet' : 'No matching job openings'}
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {careers.length === 0
              ? 'Create your first job opening on a dedicated page so candidates can view details and apply directly.'
              : 'Try adjusting your search query or status filter.'}
          </p>
          {careers.length === 0 && (
            <Link
              href="/admin/careers/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#18439a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123479]"
            >
              <Plus className="h-4 w-4" />
              Add First Job Opening
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCareers.map((job) => {
            const id = job.id || job._id || '';
            return (
              <div
                key={id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-slate-300 hover:shadow-sm transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            job.status === 'Published'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {job.status === 'Published' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <FileText className="h-3 w-3" />
                          )}
                          {job.status}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#18439a] border border-blue-100">
                          {job.type}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">Order #{job.order}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">{job.title}</h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        href={`/admin/careers/${id}/edit`}
                        title="Edit job opening"
                        className="p-2 rounded-lg text-slate-500 hover:text-[#18439a] hover:bg-blue-50 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id, title: job.title })}
                        title="Delete job opening"
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{job.summary}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-1">
                    {job.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {job.location}
                      </span>
                    )}
                    {job.timing && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {job.timing}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <ListChecks className="h-3.5 w-3.5 text-slate-400" />
                    {job.responsibilities?.length || 0} responsibilities • {job.requirements?.length || 0} requirements
                  </span>
                  <Link
                    href={`/admin/careers/${id}/edit`}
                    className="font-semibold text-[#18439a] hover:underline"
                  >
                    Edit Role →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Job Opening"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will remove it from the Careers page.`}
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}
