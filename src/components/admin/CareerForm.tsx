'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Briefcase,
  MapPin,
  Clock,
  FileText,
  ListChecks,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';

interface CareerFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export default function CareerForm({ initialData, isEdit = false }: CareerFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    type: initialData?.type || '',
    location: initialData?.location || '',
    timing: initialData?.timing || '',
    summary: initialData?.summary || '',
    description: initialData?.description || '',
    responsibilitiesText: Array.isArray(initialData?.responsibilities)
      ? initialData.responsibilities.join('\n')
      : '',
    requirementsText: Array.isArray(initialData?.requirements)
      ? initialData.requirements.join('\n')
      : '',
    outroText: initialData?.outroText || '',
    order: initialData?.order !== undefined && initialData?.order !== null ? String(initialData.order) : '',
    status: (initialData?.status || 'Published') as 'Published' | 'Draft',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);

    const responsibilities = formData.responsibilitiesText
      .split('\n')
      .map((line: string) => line.trim())
      .filter(Boolean);

    const requirements = formData.requirementsText
      .split('\n')
      .map((line: string) => line.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      type: formData.type.trim() || 'Full Time',
      location: formData.location.trim(),
      timing: formData.timing.trim(),
      summary: formData.summary.trim(),
      description: formData.description.trim(),
      responsibilities,
      requirements,
      outroText: formData.outroText.trim(),
      order: parseInt(formData.order, 10) || 0,
      status: formData.status,
    };

    try {
      const targetId = initialData?.id || initialData?._id;
      const res =
        isEdit && targetId
          ? await api.put(`/careers/${targetId}`, payload)
          : await api.post('/careers', payload);

      if (res?.success) {
        router.push('/admin/careers');
        router.refresh();
      } else {
        setErrorMessage(res?.message || 'Failed to save career position.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/careers"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#18439a]" />
              {isEdit ? 'Edit Job Opening' : 'Create Job Opening'}
            </h1>
            <p className="text-sm text-slate-500">
              {isEdit
                ? 'Update role details, responsibilities, and publishing status.'
                : 'Fill in the role details below. All example text in fields are placeholders only.'}
            </p>
          </div>
        </div>

        <Link
          href="/admin/careers"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors self-start sm:self-auto"
        >
          Cancel
        </Link>
      </div>

      {errorMessage && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Main Form (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText className="h-4 w-4 text-[#18439a]" />
              <h2 className="text-base font-bold text-slate-900">Role Overview</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Senior Real Estate Sales Executive"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Employment Type
                </label>
                <input
                  type="text"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="e.g., Full Time"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Chennai, Tamil Nadu"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/40 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Work Days / Timing
              </label>
              <div className="relative">
                <Clock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={formData.timing}
                  onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                  placeholder="e.g., Monday - Saturday, 9:30 AM - 6:30 PM"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/40 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Short Summary <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="e.g., Lead client site visits, manage plot inquiries, and drive bookings across Chennai residential layouts."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Full Job Description
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g., Describe the team, day-to-day scope, and career growth opportunity for this role..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Responsibilities & Requirements Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ListChecks className="h-4 w-4 text-[#18439a]" />
              <h2 className="text-base font-bold text-slate-900">Responsibilities & Qualifications</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Key Responsibilities <span className="text-slate-400 font-normal normal-case">(one per line)</span>
              </label>
              <textarea
                rows={4}
                value={formData.responsibilitiesText}
                onChange={(e) => setFormData({ ...formData, responsibilitiesText: e.target.value })}
                placeholder="e.g., Conduct guided site visits for prospective plot buyers&#10;Follow up on inbound leads and close unit bookings&#10;Coordinate documentation with the legal and CRM team"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Requirements <span className="text-slate-400 font-normal normal-case">(one per line)</span>
              </label>
              <textarea
                rows={4}
                value={formData.requirementsText}
                onChange={(e) => setFormData({ ...formData, requirementsText: e.target.value })}
                placeholder="e.g., 2+ years experience in real estate or plotted development sales&#10;Fluency in Tamil and English&#10;Own two-wheeler / willingness to travel to project sites"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Closing Callout Note
              </label>
              <input
                type="text"
                value={formData.outroText}
                onChange={(e) => setFormData({ ...formData, outroText: e.target.value })}
                placeholder="e.g., Ready to grow with KPN Promoters? Apply today and our HR team will reach out."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar (1 col) */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5 sticky top-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <CheckCircle2 className="h-4 w-4 text-[#18439a]" />
              <h2 className="text-base font-bold text-slate-900">Publishing Settings</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Status
              </label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value as 'Published' | 'Draft' })
                }
              >
                <SelectTrigger className="w-full h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 focus:border-[#18439a] focus:ring-0">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Published">Published (Visible on Website)</SelectItem>
                  <SelectItem value="Draft">Draft (Hidden)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                placeholder="e.g., 1"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#18439a] focus:outline-none transition-colors"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                Lower numbers appear first on the Careers page.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#18439a] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#123479] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {isEdit ? 'Save Changes' : 'Publish Job Opening'}
              </button>

              <Link
                href="/admin/careers"
                className="w-full inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Back to Careers
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
