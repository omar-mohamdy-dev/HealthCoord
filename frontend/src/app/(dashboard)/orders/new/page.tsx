'use client';

import {
  useState, useEffect, useCallback, useRef,
} from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, Search, X, Check, Plus, Trash2, Send, Save,
  Shield, Stethoscope, Package, Heart, AlertCircle, ChevronDown,
  User, MapPin, FileText, Activity, Loader2, Upload,
  ClipboardCheck, Pill, Pen, Eye, Building2, Phone, Calendar,
} from 'lucide-react';
import { ordersApi, patientsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { cn, formatDate } from '@/lib/utils';
import { FileUpload, type UploadedFile } from '@/components/ui/file-upload';
import { toast } from 'sonner';

// ─── Constants ────────────────────────────────────────────────────────────────
const DRAFT_KEY = 'hc_order_draft_v3';

const STEPS = [
  { id: 1, label: 'Documents',   short: 'Docs',    icon: Upload,         desc: 'Attach supporting files' },
  { id: 2, label: 'Patient',     short: 'Patient',  icon: User,           desc: 'Patient demographics' },
  { id: 3, label: 'Shipping',    short: 'Ship',     icon: MapPin,         desc: 'Delivery address' },
  { id: 4, label: 'Insurance',   short: 'Ins.',     icon: Shield,         desc: 'Payer & authorization' },
  { id: 5, label: 'Category',    short: 'Cat.',     icon: Package,        desc: 'Equipment type' },
  { id: 6, label: 'Clinical',    short: 'Clinical', icon: Stethoscope,    desc: 'ICD-10 & clinical notes' },
  { id: 7, label: 'Supplies',    short: 'Supplies', icon: Pill,           desc: 'Dressings & HCPCS' },
  { id: 8, label: 'Additional',  short: 'Add-ons',  icon: ClipboardCheck, desc: 'Accessories & notes' },
  { id: 9, label: 'Provider',    short: 'Provider', icon: Pen,            desc: 'Signing physician' },
  { id: 10, label: 'Review',     short: 'Review',   icon: Eye,            desc: 'Confirm & submit' },
] as const;

type StepId = (typeof STEPS)[number]['id'];

const EQUIPMENT_CATEGORIES = [
  { id: 'wound_care',   label: 'Wound Care',          icon: Heart,    color: 'text-rose-500',   bg: 'bg-rose-50',    border: 'border-rose-200'   },
  { id: 'respiratory',  label: 'Respiratory',          icon: Activity, color: 'text-sky-500',    bg: 'bg-sky-50',     border: 'border-sky-200'    },
  { id: 'mobility',     label: 'Mobility / Orthotic',  icon: Package,  color: 'text-violet-500', bg: 'bg-violet-50',  border: 'border-violet-200' },
  { id: 'infusion',     label: 'Infusion Therapy',     icon: Heart,    color: 'text-amber-500',  bg: 'bg-amber-50',   border: 'border-amber-200'  },
  { id: 'diabetic',     label: 'Diabetic Supplies',    icon: Package,  color: 'text-green-500',  bg: 'bg-green-50',   border: 'border-green-200'  },
  { id: 'ostomy',       label: 'Ostomy Supplies',      icon: Package,  color: 'text-blue-500',   bg: 'bg-blue-50',    border: 'border-blue-200'   },
];

const COMMON_PAYERS = [
  'Medicare', 'Medicaid', 'Blue Cross Blue Shield', 'Aetna', 'Cigna',
  'UnitedHealthcare', 'Humana', 'Anthem', 'Kaiser Permanente', 'Tricare',
  'WellCare', 'Molina Healthcare', 'Centene', 'AmeriHealth', 'Other',
];

const ICD_CODES = [
  { value: 'L89.90',  label: 'L89.90 — Pressure ulcer, unspecified' },
  { value: 'L97.909', label: 'L97.909 — Non-pressure chronic ulcer, lower limb' },
  { value: 'E11.621', label: 'E11.621 — T2DM with foot ulcer' },
  { value: 'I73.9',   label: 'I73.9 — Peripheral vascular disease' },
  { value: 'L89.154', label: 'L89.154 — Pressure ulcer of sacral region, stage 4' },
  { value: 'T14.1',   label: 'T14.1 — Open wound, unspecified body region' },
  { value: 'Z87.39',  label: 'Z87.39 — Personal history of musculoskeletal disorders' },
  { value: 'L89.623', label: 'L89.623 — Pressure ulcer of left heel, stage 3' },
  { value: 'E11.40',  label: 'E11.40 — T2DM with diabetic neuropathy, unspecified' },
  { value: 'I83.90',  label: 'I83.90 — Varicose veins of unspecified lower extremity' },
];

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY',
];

const URGENCY_OPTIONS = [
  { val: 'ROUTINE', label: 'Routine', color: 'blue',  desc: 'Standard delivery',  bg: 'bg-blue-50',   border: 'border-blue-400',  text: 'text-blue-800'  },
  { val: 'URGENT',  label: 'Urgent',  color: 'amber', desc: 'Within 48 hours',    bg: 'bg-amber-50',  border: 'border-amber-400', text: 'text-amber-800' },
  { val: 'STAT',    label: 'STAT',    color: 'red',   desc: 'Same-day priority',  bg: 'bg-red-50',    border: 'border-red-400',   text: 'text-red-800'   },
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────
interface SupplyItem {
  description: string;
  hcpcsCode:   string;
  quantity:    string;
  size:        string;
}

interface OrderDraft {
  // Step 1
  files:           UploadedFile[];
  // Step 2
  patientId:       string;
  patientClinicId: string;
  patientSearch:   string;
  // Step 3
  shipAddress1:    string;
  shipAddress2:    string;
  shipCity:        string;
  shipState:       string;
  shipZip:         string;
  // Step 4
  payerName:       string;
  payerOther:      string;
  policyNumber:    string;
  memberId:        string;
  groupNumber:     string;
  priorAuth:       boolean;
  priorAuthNumber: string;
  // Step 5
  category:        string;
  // Step 6
  diagnosisCodes:  string[];
  woundDetails:    string;
  urgency:         string;
  // Step 7
  supplies:        SupplyItem[];
  // Step 8
  addons:          string;
  notes:           string;
  // Step 9
  physicianName:   string;
  physicianNpi:    string;
  physicianPhone:  string;
}

const EMPTY_DRAFT: OrderDraft = {
  files: [], patientId: '', patientClinicId: '', patientSearch: '',
  shipAddress1: '', shipAddress2: '', shipCity: '', shipState: '', shipZip: '',
  payerName: '', payerOther: '', policyNumber: '', memberId: '', groupNumber: '',
  priorAuth: false, priorAuthNumber: '',
  category: '',
  diagnosisCodes: [], woundDetails: '', urgency: 'ROUTINE',
  supplies: [{ description: '', hcpcsCode: '', quantity: '1', size: '' }],
  addons: '', notes: '',
  physicianName: '', physicianNpi: '', physicianPhone: '',
};

// ─── Field helpers ────────────────────────────────────────────────────────────
const inputCls = (err?: string) => cn(
  'w-full h-11 px-3.5 rounded-lg border bg-white text-sm text-slate-900 placeholder:text-slate-400',
  'transition-all duration-150 focus:outline-none focus:ring-2',
  err
    ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400'
    : 'border-slate-200 hover:border-slate-300 focus:ring-brand-500/25 focus:border-brand-400',
);

const Label = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <label className="block text-sm font-medium text-slate-700 mb-1.5">
    {children}{required && <span className="text-red-400 ml-1">*</span>}
  </label>
);

const FieldError = ({ msg }: { msg?: string }) =>
  msg ? (
    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
      <AlertCircle className="w-3 h-3 flex-shrink-0" />{msg}
    </p>
  ) : null;

// ─── Step progress bar ────────────────────────────────────────────────────────
function StepProgress({ current, completed }: { current: StepId; completed: Set<number> }) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto scrollbar-none px-1">
      {STEPS.map((step, idx) => {
        const isActive    = step.id === current;
        const isDone      = completed.has(step.id) && step.id !== current;
        const isLast      = idx === STEPS.length - 1;
        const StepIcon    = step.icon;

        return (
          <div key={step.id} className={cn('flex items-center', !isLast && 'flex-1 min-w-0')}>
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 text-xs font-bold',
                isDone    ? 'bg-brand-600 border-brand-600 text-white shadow-[0_0_0_3px_rgba(37,99,235,0.12)]'  : '',
                isActive  ? 'bg-white border-brand-500 text-brand-600 shadow-[0_0_0_3px_rgba(37,99,235,0.15)]' : '',
                !isDone && !isActive ? 'bg-white border-slate-200 text-slate-400' : '',
              )}>
                {isDone ? <Check className="w-3.5 h-3.5" /> : <StepIcon className="w-3.5 h-3.5" />}
              </div>
              <span className={cn(
                'text-[10px] font-semibold whitespace-nowrap hidden sm:block',
                isActive  ? 'text-brand-600' : isDone ? 'text-slate-500' : 'text-slate-300',
              )}>
                {step.short}
              </span>
            </div>
            {!isLast && (
              <div className={cn(
                'h-0.5 flex-1 mx-1.5 mb-4 rounded-full transition-all duration-500',
                isDone || (completed.has(step.id) && !isActive) ? 'bg-brand-400' : 'bg-slate-150',
              )} style={{ backgroundColor: isDone ? '#3b82f6' : '#e2e8f0' }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Step wrapper ─────────────────────────────────────────────────────────────
function StepCard({ title, desc, icon: Icon, children }: {
  title: string; desc: string; icon: React.ElementType; children: React.ReactNode;
}) {
  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-brand-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── Review row ───────────────────────────────────────────────────────────────
function ReviewRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-slate-50 last:border-0 gap-4">
      <span className="text-xs font-medium text-slate-400 flex-shrink-0">{label}</span>
      <span className="text-sm text-slate-900 text-right font-medium">{value || <span className="text-slate-300 italic">Not provided</span>}</span>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function NewOrderPage() {
  const router = useRouter();
  const user   = useAuthStore((s) => s.user);

  const [draft, setDraft] = useState<OrderDraft>(() => {
    if (typeof window === 'undefined') return EMPTY_DRAFT;
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      return saved ? { ...EMPTY_DRAFT, ...JSON.parse(saved) } : EMPTY_DRAFT;
    } catch { return EMPTY_DRAFT; }
  });

  const [currentStep, setCurrentStep] = useState<StepId>(1);
  const [completed,   setCompleted]   = useState<Set<number>>(new Set());
  const [errors,      setErrors]      = useState<Partial<Record<string, string>>>({});
  const [savedAt,     setSavedAt]     = useState<Date | null>(null);
  const [savePulse,   setSavePulse]   = useState(false);

  const set = useCallback(<K extends keyof OrderDraft>(key: K, val: OrderDraft[K]) => {
    setDraft(prev => ({ ...prev, [key]: val }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  }, []);

  // Autosave
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setSavedAt(new Date());
        setSavePulse(true);
        setTimeout(() => setSavePulse(false), 1200);
      } catch {}
    }, 800);
    return () => clearTimeout(t);
  }, [draft]);

  // Patient search
  const { data: patientsData, isFetching: searchingPatients } = useQuery({
    queryKey: ['patients-search', draft.patientSearch],
    queryFn:  () => patientsApi.list({ search: draft.patientSearch, limit: 10 }),
    enabled:  draft.patientSearch.length >= 2 && !draft.patientId,
  });
  const patientResults  = patientsData?.data?.data || [];
  const selectedPatient = patientResults.find((p: any) => p.id === draft.patientId) as any;
  const clinicId = draft.patientClinicId || user?.clinicUser?.clinic?.id || '';

  // Step validation
  const validateStep = (step: StepId): boolean => {
    const e: Record<string, string> = {};
    if (step === 2) {
      if (!draft.patientId) e.patientId = 'Select a patient to continue';
    }
    if (step === 3) {
      if (!draft.shipAddress1) e.shipAddress1 = 'Street address is required';
      if (!draft.shipCity)     e.shipCity     = 'City is required';
      if (!draft.shipState)    e.shipState    = 'State is required';
      if (!draft.shipZip)      e.shipZip      = 'ZIP code is required';
    }
    if (step === 4) {
      if (!draft.payerName)    e.payerName    = 'Primary payer is required';
      if (!draft.policyNumber) e.policyNumber = 'Policy number is required';
      if (!draft.memberId)     e.memberId     = 'Member ID is required';
    }
    if (step === 9) {
      if (!draft.physicianName) e.physicianName = 'Physician name is required';
      if (!draft.physicianNpi)  e.physicianNpi  = 'NPI number is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!validateStep(currentStep)) return;
    setCompleted(prev => new Set([...prev, currentStep]));
    setCurrentStep(prev => Math.min(10, prev + 1) as StepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setCurrentStep(prev => Math.max(1, prev - 1) as StepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (step: StepId) => {
    if (step < currentStep || completed.has(step - 1) || step === 1) {
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Supply helpers
  const updateSupply = (idx: number, key: keyof SupplyItem, val: string) => {
    const updated = [...draft.supplies];
    updated[idx] = { ...updated[idx], [key]: key === 'hcpcsCode' ? val.toUpperCase() : val };
    set('supplies', updated);
  };
  const addSupply    = () => set('supplies', [...draft.supplies, { description: '', hcpcsCode: '', quantity: '1', size: '' }]);
  const removeSupply = (idx: number) => {
    if (draft.supplies.length > 1) set('supplies', draft.supplies.filter((_, i) => i !== idx));
  };

  // Submit
  const submitOrder = useMutation({
    mutationFn: () => ordersApi.create({
      patientId:            draft.patientId,
      clinicId,
      equipmentType:        EQUIPMENT_CATEGORIES.find(c => c.id === draft.category)?.label || draft.category || 'General',
      equipmentDescription: draft.supplies.map(s => `${s.description} (${s.hcpcsCode}) x${s.quantity}${s.size ? ` [${s.size}]` : ''}`).join('; '),
      hcpcsCodes:           draft.supplies.map(s => s.hcpcsCode).filter(Boolean),
      quantity:             draft.supplies.reduce((a, s) => a + Number(s.quantity || 1), 0),
      urgency:              draft.urgency,
      physicianName:        draft.physicianName,
      diagnosisCodes:       draft.diagnosisCodes,
      clinicalNotes:        draft.woundDetails,
      notes:                [draft.addons, draft.notes].filter(Boolean).join('\n\n'),
      deliveryAddress:      `${draft.shipAddress1}${draft.shipAddress2 ? ' ' + draft.shipAddress2 : ''}, ${draft.shipCity}, ${draft.shipState} ${draft.shipZip}`,
    }),
    onSuccess: (res) => {
      localStorage.removeItem(DRAFT_KEY);
      toast.success('Order submitted successfully!');
      router.push(`/orders/${res.data?.id || ''}`);
    },
    onError: () => toast.error('Failed to submit order. Please try again.'),
  });

  const currentStepInfo = STEPS.find(s => s.id === currentStep)!;
  const StepIconComponent = currentStepInfo.icon;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 h-12 border-b border-slate-50">
            <Link href="/orders" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Orders
            </Link>
            <span className="text-slate-200">/</span>
            <span className="text-sm font-semibold text-slate-800">New Order</span>
            <div className="ml-auto flex items-center gap-2">
              {savedAt && (
                <span className={cn(
                  'flex items-center gap-1 text-xs transition-colors duration-500',
                  savePulse ? 'text-green-600' : 'text-slate-400',
                )}>
                  <Check className="w-3 h-3" />
                  <span className="hidden sm:inline">Draft saved</span>
                </span>
              )}
              <span className="text-xs font-medium text-slate-400 tabular-nums bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                {currentStep}/10
              </span>
            </div>
          </div>
          {/* Progress */}
          <div className="py-3">
            <StepProgress current={currentStep} completed={completed} />
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-28">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">

          {/* ═════════════════════════════════════════════
              STEP 1 — Documents
          ═════════════════════════════════════════════ */}
          {currentStep === 1 && (
            <StepCard title="Upload Supporting Documents" desc="Attach physician orders, clinical notes, insurance cards, and CMN forms" icon={Upload}>
              <FileUpload
                label="Supporting files"
                hint="Physician orders, clinical notes, insurance cards, CMN forms · PDF, JPG, PNG · Max 25MB each"
                multiple
                onFilesChange={(files) => set('files', files)}
              />
              {draft.files.length > 0 && (
                <div className="mt-4 p-3.5 bg-green-50 border border-green-100 rounded-xl flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <p className="text-sm text-green-800 font-medium">{draft.files.length} file{draft.files.length !== 1 ? 's' : ''} attached</p>
                </div>
              )}
              <div className="mt-5 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <p className="text-xs text-blue-700 leading-relaxed">
                  <strong>Documents are optional at this step</strong> — you can continue and upload files later from the order detail page. However, providing documents upfront speeds up insurance verification.
                </p>
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 2 — Patient
          ═════════════════════════════════════════════ */}
          {currentStep === 2 && (
            <StepCard title="Select Patient" desc="Search for the patient this order is for" icon={User}>
              <div className="space-y-1.5">
                <Label required>Patient</Label>
                <div className={cn(
                  'flex items-center gap-2.5 h-11 px-3.5 rounded-lg border bg-white transition-all duration-150',
                  'focus-within:ring-2 focus-within:ring-brand-500/25 focus-within:border-brand-400',
                  errors.patientId
                    ? 'border-red-300 ring-2 ring-red-400/20'
                    : 'border-slate-200 hover:border-slate-300',
                )}>
                  <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search by name or MRN..."
                    className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
                    value={draft.patientSearch}
                    onChange={(e) => {
                      set('patientSearch', e.target.value);
                      if (!e.target.value) set('patientId', '');
                    }}
                  />
                  {searchingPatients && <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin" />}
                  {draft.patientSearch && !searchingPatients && (
                    <button onClick={() => { set('patientSearch', ''); set('patientId', ''); }} className="text-slate-400 hover:text-slate-600 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <FieldError msg={errors.patientId} />
                <p className="text-xs text-slate-400">
                  Type at least 2 characters to search ·{' '}
                  <Link href="/patients/new" className="text-brand-600 hover:text-brand-700 font-medium">Add new patient</Link>
                </p>

                {/* Search results */}
                {patientResults.length > 0 && !draft.patientId && (
                  <div className="mt-1 border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    {patientResults.map((p: any, idx: number) => (
                      <button
                        key={p.id}
                        onClick={() => { set('patientId', p.id); set('patientSearch', `${p.firstName} ${p.lastName}`); set('patientClinicId', p.clinic?.id || ''); }}
                        className={cn(
                          'flex items-center gap-3 w-full px-4 py-3 text-left transition-colors',
                          'hover:bg-slate-50',
                          idx < patientResults.length - 1 && 'border-b border-slate-50',
                        )}
                      >
                        <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
                          {p.firstName[0]}{p.lastName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{p.firstName} {p.lastName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {p.mrn && `MRN ${p.mrn}`}
                            {p.dateOfBirth && ` · DOB ${formatDate(p.dateOfBirth, 'MM/dd/yyyy')}`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Selected patient card */}
                {draft.patientId && (
                  <div className="mt-4 flex items-center gap-3 p-4 bg-brand-50 border border-brand-100 rounded-xl">
                    <div className="w-11 h-11 rounded-full bg-brand-200 flex items-center justify-center text-brand-700 font-bold flex-shrink-0">
                      {draft.patientSearch.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{draft.patientSearch}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Patient selected and ready</p>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-100 border border-brand-200 px-2.5 py-1 rounded-full flex-shrink-0">
                      <Check className="w-3 h-3" /> Selected
                    </span>
                  </div>
                )}
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 3 — Shipping
          ═════════════════════════════════════════════ */}
          {currentStep === 3 && (
            <StepCard title="Shipping Information" desc="Where should the equipment be delivered?" icon={MapPin}>
              <div className="space-y-4">
                <div>
                  <Label required>Street Address</Label>
                  <input className={inputCls(errors.shipAddress1)} placeholder="123 Main Street" value={draft.shipAddress1} onChange={(e) => set('shipAddress1', e.target.value)} />
                  <FieldError msg={errors.shipAddress1} />
                </div>

                <div>
                  <Label>Apt / Suite / Unit</Label>
                  <input className={inputCls()} placeholder="Apt 4B (optional)" value={draft.shipAddress2} onChange={(e) => set('shipAddress2', e.target.value)} />
                </div>

                <div className="grid grid-cols-6 gap-4">
                  <div className="col-span-3">
                    <Label required>City</Label>
                    <input className={inputCls(errors.shipCity)} placeholder="Miami" value={draft.shipCity} onChange={(e) => set('shipCity', e.target.value)} />
                    <FieldError msg={errors.shipCity} />
                  </div>
                  <div className="col-span-1">
                    <Label required>State</Label>
                    <div className="relative">
                      <select
                        className={cn(inputCls(errors.shipState), 'appearance-none pr-8 cursor-pointer')}
                        value={draft.shipState}
                        onChange={(e) => set('shipState', e.target.value)}
                      >
                        <option value="">—</option>
                        {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <FieldError msg={errors.shipState} />
                  </div>
                  <div className="col-span-2">
                    <Label required>ZIP</Label>
                    <input className={inputCls(errors.shipZip)} placeholder="33101" maxLength={5} value={draft.shipZip} onChange={(e) => set('shipZip', e.target.value)} />
                    <FieldError msg={errors.shipZip} />
                  </div>
                </div>

                {draft.shipAddress1 && draft.shipCity && draft.shipState && draft.shipZip && (
                  <div className="p-3.5 bg-green-50 border border-green-100 rounded-xl flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-900">
                        {draft.shipAddress1}{draft.shipAddress2 ? `, ${draft.shipAddress2}` : ''}
                      </p>
                      <p className="text-xs text-green-700 mt-0.5">{draft.shipCity}, {draft.shipState} {draft.shipZip}</p>
                    </div>
                  </div>
                )}
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 4 — Insurance
          ═════════════════════════════════════════════ */}
          {currentStep === 4 && (
            <StepCard title="Insurance & Payer Information" desc="Primary payer details and authorization status" icon={Shield}>
              <div className="space-y-4">
                <div>
                  <Label required>Primary Payer</Label>
                  <div className="relative">
                    <select
                      className={cn(inputCls(errors.payerName), 'appearance-none cursor-pointer pr-9')}
                      value={draft.payerName}
                      onChange={(e) => set('payerName', e.target.value)}
                    >
                      <option value="">Select payer...</option>
                      {COMMON_PAYERS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                  <FieldError msg={errors.payerName} />
                </div>

                {draft.payerName === 'Other' && (
                  <div>
                    <Label required>Payer Name</Label>
                    <input className={inputCls()} placeholder="Enter payer name" value={draft.payerOther} onChange={(e) => set('payerOther', e.target.value)} />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label required>Policy Number</Label>
                    <input className={inputCls(errors.policyNumber)} placeholder="POL-123456" value={draft.policyNumber} onChange={(e) => set('policyNumber', e.target.value)} />
                    <FieldError msg={errors.policyNumber} />
                  </div>
                  <div>
                    <Label required>Member ID</Label>
                    <input className={inputCls(errors.memberId)} placeholder="MBR-789012" value={draft.memberId} onChange={(e) => set('memberId', e.target.value)} />
                    <FieldError msg={errors.memberId} />
                  </div>
                </div>

                <div>
                  <Label>Group Number</Label>
                  <input className={inputCls()} placeholder="GRP-000001 (optional)" value={draft.groupNumber} onChange={(e) => set('groupNumber', e.target.value)} />
                </div>

                <label className={cn(
                  'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all select-none',
                  draft.priorAuth
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300',
                )}>
                  <input
                    type="checkbox"
                    checked={draft.priorAuth}
                    onChange={(e) => set('priorAuth', e.target.checked)}
                    className="w-4 h-4 accent-brand-600 cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Prior Authorization Required</p>
                    <p className="text-xs text-slate-500 mt-0.5">Check this if pre-authorization must be obtained before processing</p>
                  </div>
                  {draft.priorAuth && (
                    <span className="ml-auto text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full flex-shrink-0">Required</span>
                  )}
                </label>

                {draft.priorAuth && (
                  <div className="animate-fade-in">
                    <Label>Prior Auth Number</Label>
                    <input className={inputCls()} placeholder="PA-000000" value={draft.priorAuthNumber} onChange={(e) => set('priorAuthNumber', e.target.value)} />
                    <p className="text-xs text-slate-400 mt-1.5">Leave blank if auth is still pending</p>
                  </div>
                )}
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 5 — Category
          ═════════════════════════════════════════════ */}
          {currentStep === 5 && (
            <StepCard title="Equipment Category" desc="Select the primary category of supplies being ordered" icon={Package}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {EQUIPMENT_CATEGORIES.map((cat) => {
                  const isSelected = draft.category === cat.id;
                  const CatIcon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => set('category', cat.id === draft.category ? '' : cat.id)}
                      className={cn(
                        'relative flex flex-col items-start gap-3 p-4 rounded-xl border-2 text-left transition-all duration-150',
                        isSelected
                          ? `${cat.bg} ${cat.border}`
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                      )}
                    >
                      <div className={cn(
                        'w-9 h-9 rounded-lg flex items-center justify-center',
                        isSelected ? cat.bg : 'bg-slate-100',
                      )}>
                        <CatIcon className={cn('w-4.5 h-4.5', isSelected ? cat.color : 'text-slate-400')} style={{ width: 18, height: 18 }} />
                      </div>
                      <span className={cn(
                        'text-sm font-semibold leading-tight',
                        isSelected ? 'text-slate-900' : 'text-slate-700',
                      )}>
                        {cat.label}
                      </span>
                      {isSelected && (
                        <span className="absolute top-3 right-3 w-5 h-5 bg-brand-600 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 mt-4">Category selection is optional but helps with routing and processing.</p>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 6 — Clinical
          ═════════════════════════════════════════════ */}
          {currentStep === 6 && (
            <StepCard title="Clinical Information" desc="ICD-10 diagnosis codes, wound details, and urgency level" icon={Stethoscope}>
              <div className="space-y-6">
                {/* ICD-10 codes */}
                <div>
                  <Label>Diagnosis / ICD-10 Codes</Label>
                  {draft.diagnosisCodes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {draft.diagnosisCodes.map((code) => (
                        <span key={code} className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-mono px-3 py-1.5 rounded-lg">
                          {code}
                          <button type="button" onClick={() => set('diagnosisCodes', draft.diagnosisCodes.filter(c => c !== code))} className="hover:text-indigo-600 transition-colors">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="relative">
                    <select
                      className={cn(inputCls(), 'appearance-none cursor-pointer pr-9')}
                      value=""
                      onChange={(e) => {
                        if (e.target.value && !draft.diagnosisCodes.includes(e.target.value)) {
                          set('diagnosisCodes', [...draft.diagnosisCodes, e.target.value]);
                        }
                      }}
                    >
                      <option value="">Add ICD-10 code...</option>
                      {ICD_CODES.filter(c => !draft.diagnosisCodes.includes(c.value)).map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                </div>

                {/* Wound / clinical notes */}
                <div>
                  <Label>Wound / Clinical Notes</Label>
                  <textarea
                    className={cn(inputCls(), 'h-auto py-3 resize-none leading-relaxed')}
                    rows={5}
                    placeholder="Describe wound location, size, stage, current treatment, relevant clinical history, and any other pertinent details..."
                    value={draft.woundDetails}
                    onChange={(e) => set('woundDetails', e.target.value)}
                  />
                  <p className="text-xs text-slate-400 mt-1.5">Detailed clinical notes help speed up insurance verification.</p>
                </div>

                {/* Urgency */}
                <div>
                  <Label>Urgency Level</Label>
                  <div className="grid grid-cols-3 gap-3 mt-1">
                    {URGENCY_OPTIONS.map(({ val, label, desc, bg, border, text }) => {
                      const isSelected = draft.urgency === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => set('urgency', val)}
                          className={cn(
                            'flex flex-col items-center py-4 px-3 rounded-xl border-2 text-center transition-all duration-150',
                            isSelected ? `${bg} ${border}` : 'bg-white border-slate-200 hover:border-slate-300',
                          )}
                        >
                          <span className={cn('text-base font-bold leading-none', isSelected ? text : 'text-slate-700')}>{label}</span>
                          <span className={cn('text-xs mt-2 leading-none', isSelected ? 'opacity-70' : 'text-slate-400')}>{desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 7 — Supplies
          ═════════════════════════════════════════════ */}
          {currentStep === 7 && (
            <StepCard title="Dressings & Supplies" desc="Add all ordered dressings, supplies, and equipment items" icon={Pill}>
              <div className="space-y-3">
                {draft.supplies.map((item, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40">
                    <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Item {idx + 1}</span>
                      {draft.supplies.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSupply(idx)}
                          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />Remove
                        </button>
                      )}
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">Description</label>
                        <input
                          className={inputCls()}
                          placeholder="e.g. Foam dressing, non-adhesive"
                          value={item.description}
                          onChange={(e) => updateSupply(idx, 'description', e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1.5">HCPCS Code</label>
                          <input
                            className={cn(inputCls(), 'font-mono tracking-wider uppercase')}
                            placeholder="A6216"
                            value={item.hcpcsCode}
                            onChange={(e) => updateSupply(idx, 'hcpcsCode', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1.5">Size / Spec</label>
                          <input
                            className={inputCls()}
                            placeholder="4×4 in"
                            value={item.size}
                            onChange={(e) => updateSupply(idx, 'size', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1.5">Qty</label>
                          <input
                            type="number" min={1}
                            className={inputCls()}
                            value={item.quantity}
                            onChange={(e) => updateSupply(idx, 'quantity', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSupply}
                  className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-slate-200 text-sm font-medium text-slate-500 hover:text-slate-700 hover:border-brand-300 hover:bg-brand-50/30 transition-all"
                >
                  <Plus className="w-4 h-4" />Add another item
                </button>
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 8 — Additional
          ═════════════════════════════════════════════ */}
          {currentStep === 8 && (
            <StepCard title="Additional Products & Notes" desc="Optional accessories, special instructions, and internal notes" icon={ClipboardCheck}>
              <div className="space-y-5">
                <div>
                  <Label>Additional Products / Accessories</Label>
                  <textarea
                    className={cn(inputCls(), 'h-auto py-3 resize-none leading-relaxed')}
                    rows={3}
                    placeholder="Compression stockings, adhesive remover, patient education materials..."
                    value={draft.addons}
                    onChange={(e) => set('addons', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Special Instructions</Label>
                  <textarea
                    className={cn(inputCls(), 'h-auto py-3 resize-none leading-relaxed')}
                    rows={4}
                    placeholder="Delivery preferences, patient notes, fragile handling instructions, internal comments for the fulfillment team..."
                    value={draft.notes}
                    onChange={(e) => set('notes', e.target.value)}
                  />
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-xs text-slate-500 leading-relaxed">Notes are visible to admin and vendor users. Do not include sensitive patient health information in these fields.</p>
                </div>
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 9 — Provider
          ═════════════════════════════════════════════ */}
          {currentStep === 9 && (
            <StepCard title="Signing Provider" desc="Physician information for order authorization" icon={Pen}>
              <div className="space-y-5">
                <div>
                  <Label required>Signing Physician Name</Label>
                  <input
                    className={inputCls(errors.physicianName)}
                    placeholder="Dr. Jane Smith, MD"
                    value={draft.physicianName}
                    onChange={(e) => set('physicianName', e.target.value)}
                  />
                  <FieldError msg={errors.physicianName} />
                </div>

                <div>
                  <Label required>NPI Number</Label>
                  <input
                    className={cn(inputCls(errors.physicianNpi), 'font-mono tracking-widest')}
                    placeholder="1234567890"
                    maxLength={10}
                    value={draft.physicianNpi}
                    onChange={(e) => set('physicianNpi', e.target.value.replace(/\D/g, ''))}
                  />
                  <FieldError msg={errors.physicianNpi} />
                  <p className="text-xs text-slate-400 mt-1.5">10-digit National Provider Identifier</p>
                </div>

                <div>
                  <Label>Physician Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      className={cn(inputCls(), 'pl-9')}
                      placeholder="(305) 555-0100"
                      value={draft.physicianPhone}
                      onChange={(e) => set('physicianPhone', e.target.value)}
                    />
                  </div>
                </div>

                <div className="p-4 bg-brand-50 border border-brand-100 rounded-xl flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-brand-700 leading-relaxed">
                    The signing physician must hold an active NPI and be licensed in the patient's state. Orders require a valid physician authorization before insurance submission.
                  </p>
                </div>
              </div>
            </StepCard>
          )}

          {/* ═════════════════════════════════════════════
              STEP 10 — Review & Submit
          ═════════════════════════════════════════════ */}
          {currentStep === 10 && (
            <StepCard title="Review & Submit" desc="Confirm your order details before submitting" icon={Eye}>
              <div className="space-y-5">
                {/* Summary sections */}
                <div className="space-y-3">

                  {/* Patient */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Patient</h4>
                      </div>
                      <button onClick={() => goToStep(2)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    <ReviewRow label="Patient" value={draft.patientSearch || undefined} />
                  </div>

                  {/* Shipping */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Shipping</h4>
                      </div>
                      <button onClick={() => goToStep(3)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    <ReviewRow label="Address" value={draft.shipAddress1 ? `${draft.shipAddress1}${draft.shipAddress2 ? ', ' + draft.shipAddress2 : ''}` : undefined} />
                    <ReviewRow label="City / State / ZIP" value={draft.shipCity ? `${draft.shipCity}, ${draft.shipState} ${draft.shipZip}` : undefined} />
                  </div>

                  {/* Insurance */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Insurance</h4>
                      </div>
                      <button onClick={() => goToStep(4)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    <ReviewRow label="Payer" value={draft.payerName === 'Other' ? draft.payerOther : draft.payerName} />
                    <ReviewRow label="Policy #" value={draft.policyNumber || undefined} />
                    <ReviewRow label="Member ID" value={draft.memberId || undefined} />
                    <ReviewRow label="Prior Auth" value={draft.priorAuth ? (draft.priorAuthNumber || 'Required (pending)') : 'Not required'} />
                  </div>

                  {/* Clinical */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Clinical</h4>
                      </div>
                      <button onClick={() => goToStep(6)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    <ReviewRow label="Category" value={EQUIPMENT_CATEGORIES.find(c => c.id === draft.category)?.label} />
                    <ReviewRow label="ICD-10 Codes" value={draft.diagnosisCodes.length > 0 ? draft.diagnosisCodes.join(', ') : undefined} />
                    <ReviewRow label="Urgency" value={draft.urgency} />
                  </div>

                  {/* Supplies */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Supplies</h4>
                      </div>
                      <button onClick={() => goToStep(7)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    {draft.supplies.filter(s => s.description).map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between py-2 border-b border-slate-50 last:border-0 gap-4">
                        <span className="text-xs text-slate-500 flex-shrink-0">Item {idx + 1}</span>
                        <span className="text-sm text-slate-900 text-right font-medium">
                          {item.description}{item.hcpcsCode ? ` (${item.hcpcsCode})` : ''}{item.size ? ` [${item.size}]` : ''} × {item.quantity}
                        </span>
                      </div>
                    ))}
                    {draft.supplies.filter(s => s.description).length === 0 && (
                      <p className="text-xs text-slate-400 italic">No supplies added</p>
                    )}
                  </div>

                  {/* Provider */}
                  <div className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Pen className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Signing Provider</h4>
                      </div>
                      <button onClick={() => goToStep(9)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                    </div>
                    <ReviewRow label="Physician" value={draft.physicianName || undefined} />
                    <ReviewRow label="NPI" value={draft.physicianNpi || undefined} />
                  </div>

                  {/* Files */}
                  {draft.files.length > 0 && (
                    <div className="card p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <h4 className="text-sm font-semibold text-slate-800">Attached Files ({draft.files.length})</h4>
                      </div>
                      <div className="space-y-1.5">
                        {draft.files.map((f, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                            <FileText className="w-3 h-3 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{f.file.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Submission note */}
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    By submitting this order, you confirm that all information is accurate and complete. The order will be processed and submitted to insurance for verification. You will receive notifications at each status change.
                  </p>
                </div>
              </div>
            </StepCard>
          )}
        </div>
      </div>

      {/* ── Bottom action bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-slate-200 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={goBack}
                className="flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
            ) : (
              <Link
                href="/orders"
                className="flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Cancel</span>
              </Link>
            )}

            {savedAt && (
              <span className={cn(
                'hidden sm:flex items-center gap-1.5 text-xs transition-colors duration-500',
                savePulse ? 'text-green-600' : 'text-slate-400',
              )}>
                <Save className="w-3.5 h-3.5" />
                Draft saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium">
              Step {currentStep} of 10
            </span>

            {currentStep < 10 ? (
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-2 px-5 h-9 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { if (validateStep(9)) submitOrder.mutate(); }}
                disabled={submitOrder.isPending}
                className={cn(
                  'flex items-center gap-2 px-6 h-9 rounded-lg text-sm font-semibold text-white transition-all',
                  submitOrder.isPending
                    ? 'bg-brand-400 cursor-not-allowed'
                    : 'bg-brand-600 hover:bg-brand-700 shadow-sm hover:shadow-md active:scale-[0.98]',
                )}
              >
                {submitOrder.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" />Submitting...</>
                ) : (
                  <><Send className="w-4 h-4" />Submit Order</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
