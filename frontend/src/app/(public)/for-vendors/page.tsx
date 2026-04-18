import Link from 'next/link';
import { CheckCircle2, ArrowRight, Truck, Package, BarChart3, MessageSquare } from 'lucide-react';

const BENEFITS = [
  'Receive and accept orders directly from connected clinics',
  'Manage fulfillment pipeline with real-time status updates',
  'Add tracking numbers and notify patients automatically',
  'Access clinical and insurance details before accepting',
  'Integrated messaging with clinic staff and patients',
  'Analytics dashboard for volume, fulfillment time, and revenue',
  'Document management for COIs, delivery confirmations, and more',
  'Dedicated onboarding and account support',
];

export default function ForVendorsPage() {
  return (
    <main>
      <section className="bg-gradient-to-br from-purple-50 to-slate-50 border-b border-slate-200 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <span className="badge bg-purple-100 text-purple-700 mb-4">For DME Vendors & Suppliers</span>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3 max-w-3xl text-balance">
            Manage DME fulfillment at scale
          </h1>
          <p className="text-xl text-slate-600 mt-5 max-w-xl leading-relaxed">
            Accept orders from multiple clinics, track fulfillment, and coordinate with patients — all in one integrated platform.
          </p>
          <div className="flex items-center gap-3 mt-8">
            <Link href="/book-demo" className="btn-primary btn-lg">
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/contact" className="btn-secondary btn-lg">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Truck,        label: 'Fulfillment Hub',    desc: 'Centralized order management',       color: 'bg-purple-50 text-purple-600' },
              { icon: Package,      label: 'Shipment Updates',   desc: 'Add tracking, mark delivered',       color: 'bg-blue-50 text-blue-600' },
              { icon: BarChart3,    label: 'Performance Data',   desc: 'Revenue and fulfillment analytics',  color: 'bg-green-50 text-green-600' },
              { icon: MessageSquare,label: 'Clinic Messaging',  desc: 'Direct channel with providers',      color: 'bg-orange-50 text-orange-600' },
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

          <div>
            <h2 className="text-3xl font-bold text-slate-900">A better way to manage your book of business</h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              Stop juggling faxes, phone calls, and spreadsheets. HealthCoord gives your fulfillment team a single, organized interface to manage every order from acceptance to delivery.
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
                Schedule a Demo <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
