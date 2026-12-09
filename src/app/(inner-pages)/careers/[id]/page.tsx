'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import InnerPageHero from '@/components/sections/InnerPageHero';
import {
  getCareerById,
  getCareers,
  submitEnquiry,
  uploadCareerResume,
  type CareerItem,
} from '@/lib/cmsClient';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Loader2,
  Upload,
  FileText,
  X,
  Briefcase,
} from 'lucide-react';

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CareerDetailPage({ params }: JobDetailPageProps) {
  const { id } = use(params);
  const [job, setJob] = useState<CareerItem | null>(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      let found = await getCareerById(id);
      if (!found) {
        const list = await getCareers();
        found = list.find((c) => (c.id || c._id) === id) || null;
      }
      if (active) {
        setJob(found);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    if (!file) {
      setResumeFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Resume file must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    setResumeFile(file);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    setErrorMsg('');

    try {
      let resumeUrl = '';
      if (resumeFile) {
        const uploadRes = await uploadCareerResume(resumeFile);
        if (!uploadRes.success || !uploadRes.url) {
          setErrorMsg(uploadRes.message || 'Could not upload resume. Please try again.');
          setSubmitting(false);
          return;
        }
        resumeUrl = uploadRes.url;
      }

      const combinedMessage = [
        formData.message.trim() || `Applied for ${job.title}`,
        resumeUrl ? `\n\nResume Link: ${resumeUrl}` : '',
      ]
        .filter(Boolean)
        .join('');

      const res = await submitEnquiry({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        projectName: job.title,
        message: combinedMessage,
        source: 'Careers Page',
      });

      if (res.success) {
        setSubmitted(true);
        setFormData({ name: '', email: '', phone: '', message: '' });
        setResumeFile(null);
      } else {
        setErrorMsg(res.message || 'Could not submit application. Please try again.');
      }
    } catch {
      setErrorMsg('Network error while submitting application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-900">
      <Navbar />
      <InnerPageHero
        breadcrumbAtTop={true}
        bannerMode={true}
        title={job?.title || 'Career Opportunity'}
        breadcrumb={`Home / Careers / ${job?.title || 'Job Details'}`}
        image="/banner_images/Modern Office Careers Banner.png"
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:border-[#29247c] hover:text-[#29247c] transition-colors shadow-2xs"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to All Openings
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 bg-white rounded-[32px] border border-slate-100 shadow-xs">
              <Loader2 className="h-8 w-8 animate-spin text-[#29247c]" />
            </div>
          ) : !job ? (
            <div className="bg-white rounded-[32px] border border-slate-100 p-10 text-center shadow-xs space-y-4">
              <Briefcase className="h-12 w-12 text-slate-300 mx-auto" />
              <h2 className="text-2xl font-extrabold text-[#1a1442]">Position Not Found</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                This opening may have been closed or removed. Browse our other open roles on the Careers page.
              </p>
              <Link
                href="/careers"
                className="inline-flex items-center gap-2 rounded-full bg-[#29247c] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1e1a5e]"
              >
                View Open Positions
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Full Job Details */}
              <div className="lg:col-span-7 bg-white rounded-[32px] border border-slate-100 p-6 sm:p-10 shadow-xs space-y-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
                      <Calendar className="h-3.5 w-3.5 text-[#f12131]" />
                      {job.type === 'FULL TIME' ? 'Full Time' : job.type}
                    </span>
                    {job.timing && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-[#f12131]" />
                        {job.timing}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-[#f12131]" />
                      {job.location}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1a1442]">
                    {job.title}
                  </h1>
                  <p className="text-base font-medium leading-relaxed text-slate-600">
                    {job.summary}
                  </p>
                </div>

                <hr className="border-t border-slate-100" />

                {job.description && (
                  <div className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#29247c]">
                      Job Description
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-600 whitespace-pre-line">
                      {job.description}
                    </p>
                  </div>
                )}

                {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#29247c]">
                      Key Responsibilities
                    </h2>
                    <ul className="space-y-2.5 text-sm sm:text-base text-slate-600">
                      {job.responsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 rounded-[2px] bg-[#29247c] shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(job.requirements) && job.requirements.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#29247c]">
                      Requirements
                    </h2>
                    <ul className="space-y-2.5 text-sm sm:text-base text-slate-600">
                      {job.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 rounded-[2px] bg-[#29247c] shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.outroText && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5">
                    <p className="text-sm sm:text-base font-bold text-[#29247c]">
                      {job.outroText}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Application Form + Resume Upload */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-[32px] border border-slate-100 p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
                  <h2 className="text-2xl font-extrabold text-[#1a1442]">Apply for this Position</h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Submit your details and resume below. Our HR team will review your profile.
                  </p>

                  {submitted ? (
                    <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3 text-emerald-900">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold text-sm">Application Submitted!</p>
                        <p className="text-xs text-emerald-700 leading-relaxed">
                          Thank you for applying for <strong>{job.title}</strong>. Our team will reach out to you soon.
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubmitted(false)}
                          className="mt-2 text-xs font-bold text-emerald-800 underline cursor-pointer"
                        >
                          Submit another application
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleApplySubmit} className="mt-6 space-y-4">
                      {errorMsg && (
                        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                          {errorMsg}
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:bg-white focus:border-[#29247c] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:bg-white focus:border-[#29247c] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:bg-white focus:border-[#29247c] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Upload Resume (PDF, DOC, DOCX — Max 5MB)
                        </label>
                        {resumeFile ? (
                          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="h-4 w-4 text-[#29247c] shrink-0" />
                              <span className="font-semibold text-slate-800 truncate">
                                {resumeFile.name}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setResumeFile(null)}
                              className="p-1 rounded-full text-slate-500 hover:text-red-600 hover:bg-white cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-4 text-center cursor-pointer hover:border-[#29247c] hover:bg-slate-50 transition-colors">
                            <Upload className="h-5 w-5 text-slate-400 mb-1" />
                            <span className="text-xs font-semibold text-slate-700">
                              Click to attach your resume
                            </span>
                            <span className="text-[11px] text-slate-400 mt-0.5">
                              PDF, DOC, or DOCX up to 5MB
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Experience / Cover Note
                        </label>
                        <textarea
                          rows={3}
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          placeholder="Briefly share your experience, current role, or notice period..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:bg-white focus:border-[#29247c] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#f12131] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#d61a28] transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        {submitting ? 'Submitting Application...' : 'Submit Application'}
                      </button>

                      <a
                        href={`mailto:kpnsalesteam@gmail.com?subject=Application for position: ${encodeURIComponent(job.title)}`}
                        className="block text-center text-xs font-semibold text-slate-500 hover:text-[#29247c] transition-colors pt-1"
                      >
                        Or email resume directly to kpnsalesteam@gmail.com
                      </a>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
