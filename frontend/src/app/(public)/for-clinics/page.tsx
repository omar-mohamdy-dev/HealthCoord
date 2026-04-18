import Link from 'next/link';
import { CheckCircle2, ArrowRight, ClipboardList, Shield, FileText, Zap } from 'lucide-react';

const BENEFITS = [
  'Submit DME orders in minutes with a guided 10-step wizard',
  'Track insurance verification and prior auth in real time',
  'Automatically notify patients when orders ship',
  'Upload CMNs, physician orders, and clinical notes securely',
  'Full audit trail for every order — compliance-ready',
  'Role-based access for all clinic staff',
  'Analytics to track order volumes and fulfillment rates',
  'Dedicated account rep and priority support',
];

export default function ForClinicsPage() {
  return (
    <main>
      <section className="bg-gradient-to-br from-blue-50 to-slate-50 border-b border-slate-200 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <span className="badge bg-blue-100 text-blue-700 mb-4">For Clinics & Providers</span>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3 max-w-3xl text-balance">
            DME ordering built for busy clinical teams
          </h1>
          <p className="text-xl text-slate-600 mt-5 max-w-xl leading-relaxed">
            Reduce admin burden, eliminate fax-and-call workflows, and get patients their equipment faster — with every step tracked and auditable.
          </p>
          <div className="flex items-center gap-3 mt-8">
            <Link href="/book-demo" className="btn-primary btn-lg">
              See It In Action <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Everything your team needs to coordinate care</h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              HealthCoord replaces disjointed fax and phone workflows with a single, structured platform that keeps every stakeholder in sync.
            </p>
            <ul className="mt-6 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700">{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/book-demo" className="btn-primary gap-2">
                Request a Demo <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: ClipboardList, label: 'Guided Order Wizard',   desc: '10-step process with autosave draft',  color: 'bg-blue-50 text-blue-600' },
              { icon: Shield,        label: 'Insurance Tracking',    desc: 'Real-time verification status',        color: 'bg-green-50 text-green-600' },
              { icon: FileText,      label: 'Secure Documents',      desc: 'Upload, organize, and share files',    color: 'bg-orange-50 text-orange-600' },
              { icon: Zap,          label: 'Fast Fulfillment',      desc: 'Average 3-day order-to-ship',         color: 'bg-purple-50 text-purple-600' },
            ].map((item) => (
              <div key={item.label} className="card p-5">
                <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center mb-3`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900">{item.label}</h4>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
