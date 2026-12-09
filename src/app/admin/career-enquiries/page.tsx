'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Search,
  Trash2,
  Loader2,
  Mail,
  Phone,
  FileText,
  ExternalLink,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import ConfirmModal from '@/components/admin/ConfirmModal';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';

interface CareerEnquiry {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  projectName: string; // Job title
  message: string;
  source: string;
  status: string;
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: 'New', label: 'New', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'Contacted', label: 'Contacted', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'Interested', label: 'Shortlisted', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'Closed', label: 'Closed', badge: 'bg-slate-100 text-slate-600 border-slate-200' },
];

function extractResumeAndNote(message: string): { note: string; resumeUrl: string | null } {
  if (!message) return { note: '', resumeUrl: null };
  const match = message.match(/Resume Link:\s*(https?:\/\/\S+|\/uploads\/\S+)/i);
  const resumeUrl = match ? match[1].trim() : null;
  const note = message.replace(/Resume Link:\s*(https?:\/\/\S+|\/uploads\/\S+)/gi, '').trim();
  return { note, resumeUrl };
}

export default function AdminCareerEnquiriesPage() {
  const [applications, setApplications] = useState<CareerEnquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/enquiries?limit=200');
      if (res?.success && Array.isArray(res.data)) {
        const careerOnly = res.data.filter((e: any) =>
          (e.source || '').toLowerCase().includes('career')
        );
        setApplications(careerOnly);
      }
    } catch (err) {
      console.warn('Failed to load career applications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.projectName || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, search, statusFilter]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await api.put(`/enquiries/${id}`, { status: newStatus });
      if (res?.success) {
        setApplications((prev) =>
          prev.map((a) => ((a._id || a.id) === id ? { ...a, status: newStatus } : a))
        );
      }
    } catch (err) {
      console.error('Failed to update application status:', err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/enquiries/${deleteTarget.id}`);
      if (res?.success) {
        setApplications((prev) =>
          prev.filter((a) => (a._id || a.id) !== deleteTarget.id)
        );
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error('Failed to delete application:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const newCount = applications.filter((a) => a.status === 'New').length;
  const shortlistedCount = applications.filter((a) => a.status === 'Interested').length;

  return (
    <div className="w-full space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#18439a]">
              <UserCheck className="h-5 w-5" />
            </div>
            Career Enquiries
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review job applications, cover notes, and uploaded resumes submitted from the Careers page.
          </p>
        </div>

        <Link
          href="/admin/careers"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <Briefcase className="h-4 w-4 text-[#18439a]" />
          Manage Job Openings
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Applications
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{applications.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">New</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{newCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Shortlisted
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{shortlistedCount}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by candidate name, email, phone, or role..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none"
          />
        </div>

        <div className="w-full sm:w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full h-9 rounded-xl border-slate-200 bg-white text-xs font-semibold">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Applications List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="h-8 w-8 animate-spin text-[#18439a]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 px-4">
          <UserCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900">
            {applications.length === 0 ? 'No career applications yet' : 'No matching applications'}
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {applications.length === 0
              ? 'Applications submitted from the Careers page will appear here along with uploaded resumes.'
              : 'Try adjusting your search or status filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const id = app._id || app.id;
            const { note, resumeUrl } = extractResumeAndNote(app.message);
            const statusMeta =
              STATUS_OPTIONS.find((s) => s.value === app.status) || STATUS_OPTIONS[0];

            return (
              <div
                key={id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Candidate & Role Details */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badge}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-3 py-0.5 text-xs font-semibold text-[#18439a]">
                        <Briefcase className="h-3 w-3" />
                        {app.projectName || 'General Application'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(app.createdAt).toLocaleDateString('en-GB')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">{app.name}</h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                      {app.email && (
                        <a
                          href={`mailto:${app.email}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#18439a] transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {app.email}
                        </a>
                      )}
                      {app.phone && (
                        <a
                          href={`tel:${app.phone}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#18439a] transition-colors"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {app.phone}
                        </a>
                      )}
                    </div>

                    {note && (
                      <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-sm text-slate-700 leading-relaxed">
                        {note}
                      </div>
                    )}
                  </div>

                  {/* Right: Actions (Resume, Status, Delete) */}
                  <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-center lg:items-end gap-2.5 shrink-0">
                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#18439a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123479] transition-colors shadow-2xs"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Resume
                        <ExternalLink className="h-3 w-3 opacity-80" />
                      </a>
                    )}

                    <div className="flex items-center gap-2">
                      <Select
                        value={app.status || 'New'}
                        onValueChange={(val) => handleStatusChange(id, val)}
                      >
                        <SelectTrigger className="w-36 h-9 rounded-xl border-slate-200 bg-white text-xs font-semibold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id,
                            title: `${app.name} (${app.projectName || 'Career Application'})`,
                          })
                        }
                        title="Delete application"
                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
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
        title="Delete Career Application"
        message={`Are you sure you want to delete the application from "${deleteTarget?.title}"?`}
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}
