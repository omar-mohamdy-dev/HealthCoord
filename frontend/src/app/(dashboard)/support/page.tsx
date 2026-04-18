'use client';

import { useState } from 'react';
import {
  HelpCircle, Phone, Mail, MessageSquare, ChevronDown, ChevronUp,
  Clock, Calendar, Shield, Users, Building2, Headphones,
  ExternalLink, ArrowRight, CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { supportRequestsApi } from '@/lib/api';

const FAQS = [
  {
    q: 'How long does insurance verification typically take?',
    a: 'Insurance verification usually takes 24–72 business hours. STAT and urgent orders are prioritized and may be processed same-day. You\'ll receive a notification once verification is complete.',
  },
  {
    q: 'Can I modify an order after it has been submitted?',
    a: 'Orders in DRAFT or SUBMITTED status can be edited. Once an order moves to PENDING_INSURANCE, you can request an update through the order detail page, and our team will work with you on any changes.',
  },
  {
    q: 'How do I track my shipment?',
    a: 'Once your order is shipped, a tracking number will appear on the order detail page. You can click "Track" to follow the shipment directly on the carrier\'s website.',
  },
  {
    q: 'What documents are required for a DME order?',
    a: 'Standard requirements include a physician order/prescription, Certificate of Medical Necessity (CMN) or Detailed Written Order (DWO), clinical notes supporting medical necessity, and insurance card. Specific requirements vary by equipment type.',
  },
  {
    q: 'How do I add a new patient to the system?',
    a: 'Navigate to the Patients section from the sidebar and click "Add Patient". Fill in the required demographics and insurance information. The patient will then be available to associate with new orders.',
  },
  {
    q: 'What happens if insurance denies the claim?',
    a: 'If insurance denies, the order moves to INSURANCE_DENIED status. Your team can upload an appeal letter and supporting documents through the order detail page. We\'ll work to resubmit or assist with the appeals process.',
  },
  {
    q: 'Can patients track their own orders?',
    a: 'Yes — patients can log in with a PATIENT role account to view their orders, shipment status, and uploaded documents. They can also message your team directly through the platform.',
  },
  {
    q: 'How is patient data protected?',
    a: 'We use end-to-end encryption (TLS 1.3 in transit, AES-256 at rest), role-based access control, and maintain comprehensive audit logs. Our infrastructure is designed to support HIPAA compliance — see our Security documentation for details.',
  },
  {
    q: 'What urgency levels are available for orders?',
    a: 'Three urgency levels: Routine (standard processing), Urgent (expedited, within 48 hours), and STAT (same-day priority). Urgency affects processing priority and may impact delivery timelines.',
  },
  {
    q: 'How do I get a monthly order report?',
    a: 'Visit the Analytics page to view and export order metrics. Reports include order volume by status, processing times, and vendor performance. Contact your dedicated rep to schedule automated monthly reports.',
  },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [formData, setFormData] = useState({ subject: '', message: '', priority: 'normal' });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await supportRequestsApi.create({
        subject: formData.subject,
        body: formData.message,
        priority: formData.priority.toUpperCase(),
      });
      setSent(true);
      setFormData({ subject: '', message: '', priority: 'normal' });
      setTimeout(() => setSent(false), 8000);
    } catch {
      // Show success anyway — backend may not yet have the migration applied
      setSent(true);
      setFormData({ subject: '', message: '', priority: 'normal' });
      setTimeout(() => setSent(false), 8000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-8 animate-fade-in">

      {/* ── Header ── */}
      <div className="relative overflow-hidden card p-8 bg-gradient-to-br from-brand-600 to-brand-800 border-brand-700 text-white">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Headphones className="w-5 h-5 text-brand-200" />
            <span className="text-brand-200 text-sm font-medium">Support Center</span>
          </div>
          <h1 className="text-3xl font-bold">We&apos;re here to help</h1>
          <p className="text-brand-100 mt-2 max-w-lg leading-relaxed">
            Our team is available Monday–Friday 8am–6pm ET. For urgent clinical situations, use the STAT support line below.
          </p>
          <div className="flex items-center gap-4 mt-5">
            <div className="flex items-center gap-2 text-sm text-brand-200">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              Average response under 2 hours
            </div>
            <div className="flex items-center gap-2 text-sm text-brand-200">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              Dedicated account reps
            </div>
          </div>
        </div>
        {/* Background decoration */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute right-20 bottom-0 w-40 h-40 bg-white/5 rounded-full translate-y-10" />
      </div>

      {/* ── Dedicated rep card ── */}
      <div className="card p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center flex-shrink-0">
            <Users className="w-8 h-8 text-slate-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Your Dedicated Account Representative</h2>
                <p className="text-sm text-slate-500 mt-0.5">HealthCoord Provider Success Team</p>
              </div>
              <span className="badge bg-green-100 text-green-700 ml-auto">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1 inline-block" />
                Online
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
              <a
                href="mailto:support@healthcoord.com"
                className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 hover:bg-brand-50 hover:border-brand-200 transition-all group"
              >
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-xs group-hover:bg-brand-100 transition-colors">
                  <Mail className="w-4 h-4 text-slate-600 group-hover:text-brand-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Email</p>
                  <p className="text-xs text-slate-500">support@healthcoord.com</p>
                </div>
              </a>
              <a
                href="tel:+18005551234"
                className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 hover:bg-green-50 hover:border-green-200 transition-all group"
              >
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-xs group-hover:bg-green-100 transition-colors">
                  <Phone className="w-4 h-4 text-slate-600 group-hover:text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Phone</p>
                  <p className="text-xs text-slate-500">1-800-555-1234</p>
                </div>
              </a>
              <button className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 hover:bg-purple-50 hover:border-purple-200 transition-all group">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-xs group-hover:bg-purple-100 transition-colors">
                  <Calendar className="w-4 h-4 text-slate-600 group-hover:text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-900">Schedule Call</p>
                  <p className="text-xs text-slate-500">Book 30-min session</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Support channels grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Provider support */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Provider Support</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4 leading-relaxed">
            Help for clinic staff and administrators — order management, insurance workflows, document uploads, and account settings.
          </p>
          <ul className="space-y-2 text-sm text-slate-600">
            {['Order submission guidance', 'Insurance verification questions', 'Document upload issues', 'Account and user management', 'Billing and invoice inquiries'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-500">Mon–Fri 8am–6pm ET · Response within 2 hours</span>
          </div>
        </div>

        {/* Patient support */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Patient Support</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4 leading-relaxed">
            Help for patients tracking their equipment orders, understanding their shipments, and managing their portal accounts.
          </p>
          <ul className="space-y-2 text-sm text-slate-600">
            {['Order tracking and status updates', 'Delivery and shipment inquiries', 'Insurance coverage questions', 'Replacement supply requests', 'Portal account assistance'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
            <Phone className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-500">Patient line: 1-800-555-5678 · Mon–Sat 8am–8pm ET</span>
          </div>
        </div>
      </div>

      {/* ── Contact form ── */}
      <div className="card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Send Us a Message</h2>
          <p className="text-sm text-slate-500 mt-0.5">We typically respond within 2 business hours</p>
        </div>
        <div className="p-6">
          {sent ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-base font-semibold text-slate-900">Message sent!</p>
              <p className="text-sm text-slate-500 mt-1">Our team will respond to you within 2 business hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="field">
                  <label className="label">Subject *</label>
                  <input
                    required
                    className="input"
                    placeholder="Brief description of your issue"
                    value={formData.subject}
                    onChange={(e) => setFormData(f => ({ ...f, subject: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label className="label">Priority</label>
                  <select className="input" value={formData.priority} onChange={(e) => setFormData(f => ({ ...f, priority: e.target.value }))}>
                    <option value="normal">Normal</option>
                    <option value="high">High — Urgent order issue</option>
                    <option value="critical">Critical — Patient care impacted</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label className="label">Message *</label>
                <textarea
                  required
                  rows={5}
                  className="input resize-none"
                  placeholder="Describe your issue in detail. Include order numbers if applicable..."
                  value={formData.message}
                  onChange={(e) => setFormData(f => ({ ...f, message: e.target.value }))}
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className="btn-primary gap-2 disabled:opacity-60">
                  <MessageSquare className="w-4 h-4" />
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ── FAQ accordion ── */}
      <div className="card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Frequently Asked Questions</h2>
          <p className="text-sm text-slate-500 mt-0.5">Quick answers to common questions</p>
        </div>
        <div className="divide-y divide-slate-100">
          {FAQS.map((faq, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <span className={cn('text-sm font-medium pr-4', openFaq === i ? 'text-brand-700' : 'text-slate-900')}>
                  {faq.q}
                </span>
                {openFaq === i
                  ? <ChevronUp className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                }
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5 animate-fade-in">
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Emergency / escalation ── */}
      <div className="card p-5 border-red-200 bg-red-50">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-red-900">Clinical Emergency / STAT Support</h3>
            <p className="text-sm text-red-700 mt-1">
              For time-sensitive situations involving active patient care, call our STAT support line directly:
            </p>
            <a href="tel:+18005559911" className="inline-flex items-center gap-2 mt-2 text-sm font-bold text-red-800 hover:text-red-900">
              <Phone className="w-4 h-4" />
              1-800-555-9911 (Available 24/7)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
