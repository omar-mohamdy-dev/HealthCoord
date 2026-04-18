'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Activity, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-brand-600" />
          <span className="font-bold text-slate-900">HealthCoord</span>
        </Link>
        <Link href="/login" className="btn-secondary text-sm">Sign in</Link>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Talk to our team</h1>
            <p className="text-slate-600 mb-8">
              Whether you&apos;re looking to get started, need a demo, or have questions about our HIPAA-aligned platform, we&apos;re here to help.
            </p>
            <div className="space-y-4">
              {[
                { icon: Mail, label: 'Email', value: 'hello@healthcoord.com' },
                { icon: Phone, label: 'Phone', value: '(512) 555-0100' },
                { icon: MapPin, label: 'Address', value: 'Austin, TX' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 text-slate-700">
                  <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-brand-600" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">{item.label}</div>
                    <div className="text-sm font-medium">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-8">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">Message sent!</h3>
                <p className="text-slate-600">We&apos;ll be in touch within 1 business day.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Send us a message</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">First name</label>
                    <input className="input" placeholder="Sarah" required />
                  </div>
                  <div>
                    <label className="label">Last name</label>
                    <input className="input" placeholder="Johnson" required />
                  </div>
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" placeholder="sarah@clinic.com" required />
                </div>
                <div>
                  <label className="label">Organization</label>
                  <input className="input" placeholder="Sunrise Medical Center" />
                </div>
                <div>
                  <label className="label">I am a...</label>
                  <select className="input">
                    <option>Clinic / Provider</option>
                    <option>DME Vendor</option>
                    <option>Patient</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Message</label>
                  <textarea className="input" rows={4} placeholder="Tell us what you're looking for..." required />
                </div>
                <button type="submit" className="btn-primary w-full justify-center py-2.5">
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
