import Link from 'next/link';
import {
  ClipboardList, Shield, Truck, MessageSquare, BarChart3, FileText,
  Users, Building2, CheckCircle2, ArrowRight, Zap, Lock, Globe,
} from 'lucide-react';

const FEATURES = [
  {
    icon: ClipboardList,
    title: 'Order Management',
    desc: '13-state order lifecycle from draft to delivery. Multi-step wizard makes complex orders simple.',
    color: 'text-blue-600', bg: 'bg-blue-50',
  },
  {
    icon: Shield,
    title: 'Insurance Verification',
    desc: 'Track payer verification, prior auth status, and claim outcomes — all in one place.',
    color: 'text-green-600', bg: 'bg-green-50',
  },
  {
    icon: Truck,
    title: 'Shipment Tracking',
    desc: 'Real-time carrier integration gives patients and clinics live delivery visibility.',
    color: 'text-orange-600', bg: 'bg-orange-50',
  },
  {
    icon: MessageSquare,
    title: 'Secure Messaging',
    desc: 'HIPAA-aligned messaging between clinics, vendors, and patients — no email needed.',
    color: 'text-purple-600', bg: 'bg-purple-50',
  },
  {
    icon: FileText,
    title: 'Document Management',
    desc: 'AES-256 encrypted storage for orders, CMNs, insurance cards, and clinical notes.',
    color: 'text-red-600', bg: 'bg-red-50',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reporting',
    desc: 'Track order volumes, processing times, payer mix, and vendor performance.',
    color: 'text-teal-600', bg: 'bg-teal-50',
  },
  {
    icon: Users,
    title: 'Multi-Role Access',
    desc: 'Admin, Clinic, Vendor, and Patient portals — each with tailored views and permissions.',
    color: 'text-indigo-600', bg: 'bg-indigo-50',
  },
  {
    icon: Lock,
    title: 'HIPAA-Aligned Security',
    desc: 'End-to-end encryption, audit logging, MFA support, and role-based access control.',
    color: 'text-slate-700', bg: 'bg-slate-100',
  },
  {
    icon: Globe,
    title: 'API-First Architecture',
    desc: 'REST API with Swagger docs. Integrate with EHRs, billing systems, and third-party tools.',
    color: 'text-cyan-600', bg: 'bg-cyan-50',
  },
];

export default function SolutionsPage() {
  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-200 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="badge bg-brand-100 text-brand-700 mb-4">Platform Solutions</span>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3 text-balance">
            Everything your DME workflow needs
          </h1>
          <p className="text-xl text-slate-600 mt-5 max-w-2xl mx-auto leading-relaxed text-balance">
            HealthCoord connects clinics, vendors, and patients in a single coordinated platform — from initial order to final delivery.
          </p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <Link href="/book-demo" className="btn-primary btn-lg">
              Book a Demo <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="btn-secondary btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-slate-900">Built for every stakeholder</h2>
          <p className="text-slate-600 mt-3 max-w-xl mx-auto">Nine core capabilities designed to eliminate friction across the entire DME supply chain.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="card-hover p-6 group">
              <div className={`w-11 h-11 ${f.bg} rounded-xl flex items-center justify-center mb-4`}>
                <f.icon className={`w-5 h-5 ${f.color}`} />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="bg-brand-600 py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white">Ready to streamline your DME operations?</h2>
          <p className="text-brand-200 mt-3 text-lg">Join hundreds of clinics and vendors on HealthCoord.</p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <Link href="/book-demo" className="px-6 py-3 bg-white text-brand-700 font-semibold rounded-xl hover:bg-brand-50 transition-colors">
              Book a Demo
            </Link>
            <Link href="/contact" className="px-6 py-3 border border-brand-400 text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
