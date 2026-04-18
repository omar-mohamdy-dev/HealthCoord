'use client';

import { useState } from 'react';
import { CheckCircle2, Calendar, Clock, Users, ArrowRight } from 'lucide-react';

const HIGHLIGHTS = [
  '30-minute live walkthrough with a product specialist',
  'See the full order workflow from create to delivery',
  'Insurance verification and document management demo',
  'Q&A tailored to your clinic or vendor setup',
  'No commitment required',
];

export default function BookDemoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    organization: '', role: 'clinic', size: '', message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <main className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left */}
          <div>
            <span className="badge bg-brand-100 text-brand-700 mb-4">Book a Demo</span>
            <h1 className="text-4xl font-bold text-slate-900 mt-3">See HealthCoord in action</h1>
            <p className="text-slate-600 mt-4 leading-relaxed">
              Get a personalized 30-minute demo with one of our product specialists. We&apos;ll walk through your specific workflow and answer your questions live.
            </p>

            <ul className="mt-7 space-y-3">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700">{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { icon: Calendar, label: '30-min session' },
                { icon: Clock,    label: 'Flexible scheduling' },
                { icon: Users,    label: 'For teams of all sizes' },
              ].map((item) => (
                <div key={item.label} className="card p-4 text-center">
                  <item.icon className="w-5 h-5 text-brand-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-700">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — form */}
          <div className="card p-7">
            {submitted ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Request received!</h2>
                <p className="text-slate-600 mt-2 text-sm leading-relaxed">
                  Our team will reach out within one business day to schedule your demo.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 mb-5">Request your demo</h2>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field">
                    <label className="label">First Name *</label>
                    <input required className="input" placeholder="Jane" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Last Name *</label>
                    <input required className="input" placeholder="Smith" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
                  </div>
                </div>

                <div className="field">
                  <label className="label">Work Email *</label>
                  <input required type="email" className="input" placeholder="jane@clinic.org" value={form.email} onChange={(e) => set('email', e.target.value)} />
                </div>

                <div className="field">
                  <label className="label">Phone</label>
                  <input type="tel" className="input" placeholder="(555) 000-1234" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>

                <div className="field">
                  <label className="label">Organization *</label>
                  <input required className="input" placeholder="Clinic or vendor name" value={form.organization} onChange={(e) => set('organization', e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field">
                    <label className="label">I am a...</label>
                    <select className="input" value={form.role} onChange={(e) => set('role', e.target.value)}>
                      <option value="clinic">Clinic / Provider</option>
                      <option value="vendor">DME Vendor</option>
                      <option value="admin">Healthcare Admin</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="label">Team Size</label>
                    <select className="input" value={form.size} onChange={(e) => set('size', e.target.value)}>
                      <option value="">Select...</option>
                      <option value="1-10">1–10</option>
                      <option value="11-50">11–50</option>
                      <option value="51-200">51–200</option>
                      <option value="200+">200+</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label className="label">Anything specific you&apos;d like to see?</label>
                  <textarea
                    rows={3}
                    className="input resize-none"
                    placeholder="e.g. wound care ordering, insurance workflow, patient portal..."
                    value={form.message}
                    onChange={(e) => set('message', e.target.value)}
                  />
                </div>

                <button type="submit" className="btn-primary w-full justify-center gap-2">
                  Request Demo <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-xs text-slate-400 text-center">
                  By submitting, you agree to our Privacy Policy. We&apos;ll never share your information.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
