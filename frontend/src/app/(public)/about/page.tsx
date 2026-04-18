import Link from 'next/link';
import { Activity, Shield, Heart, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-brand-600" />
          <span className="font-bold text-slate-900">HealthCoord</span>
        </Link>
        <Link href="/login" className="btn-secondary text-sm">Sign in</Link>
      </nav>

      <section className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-4xl font-bold text-slate-900 mb-6">About HealthCoord</h1>
        <p className="text-xl text-slate-600 mb-12 leading-relaxed">
          HealthCoord was built to eliminate the coordination friction that delays patients from getting the medical equipment they need.
        </p>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {[
            { icon: Heart, title: 'Patient First', desc: 'Every feature is designed to get equipment to patients faster and with less confusion.' },
            { icon: Shield, title: 'Security Built In', desc: 'HIPAA-aligned technical safeguards across every layer of the platform.' },
            { icon: Users, title: 'Built for Teams', desc: 'Role-based workflows that make sense for clinics, vendors, and patients alike.' },
          ].map((item) => (
            <div key={item.title} className="text-center">
              <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-6 h-6 text-brand-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{item.title}</h3>
              <p className="text-slate-600 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="prose max-w-none text-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
          <p className="mb-4">
            The process of ordering durable medical equipment is unnecessarily complex. Clinics spend hours on phone calls, faxes, and email chains just to get a wheelchair or CPAP machine to a patient who needs it. Insurance verification alone can take days. Meanwhile, the patient waits.
          </p>
          <p className="mb-4">
            HealthCoord centralizes the entire workflow in one platform — from electronic order creation and insurance verification to vendor fulfillment tracking and patient delivery confirmation. Everyone involved sees the same information in real time.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mb-4 mt-8">Technology</h2>
          <p>
            Built on modern, scalable infrastructure — Next.js frontend, NestJS backend, PostgreSQL database, and AWS S3 storage — HealthCoord is designed to grow with your organization and integrate with your existing systems through our REST API and planned FHIR-compatible integration layer.
          </p>
        </div>

        <div className="mt-12">
          <Link href="/register" className="btn-primary text-base px-6 py-3">
            Get started today
          </Link>
        </div>
      </section>
    </div>
  );
}
