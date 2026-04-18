export type UserRole = 'ADMIN' | 'CLINIC_USER' | 'VENDOR_USER' | 'PATIENT';
export type UserStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

export type OrderStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'PENDING_INSURANCE'
  | 'INSURANCE_APPROVED'
  | 'INSURANCE_DENIED'
  | 'ASSIGNED_TO_VENDOR'
  | 'VENDOR_ACCEPTED'
  | 'VENDOR_REJECTED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'ON_HOLD';

export type InsuranceStatus =
  | 'PENDING'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'DENIED'
  | 'REQUIRES_ADDITIONAL_INFO'
  | 'EXPIRED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  avatarUrl?: string;
  timezone: string;
  emailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  clinicUser?: { clinic: { id: string; name: string }; title?: string; isAdmin: boolean };
  vendorUser?: { vendor: { id: string; name: string }; title?: string; isAdmin: boolean };
}

export interface Clinic {
  id: string;
  name: string;
  npi?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  isActive: boolean;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  mrn?: string;
  isActive: boolean;
  clinic: { id: string; name: string };
  _count?: { orders: number; insuranceRecords: number };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  equipmentType: string;
  equipmentDescription: string;
  hcpcsCodes: string[];
  quantity: number;
  urgency: string;
  estimatedCost?: number;
  actualCost?: number;
  insuranceCovered?: number;
  patientResponsibility?: number;
  trackingNumber?: string;
  carrierName?: string;
  scheduledDelivery?: string;
  deliveredAt?: string;
  deliveryAddress?: string;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; firstName: string; lastName: string; mrn?: string };
  clinic: { id: string; name: string; npi?: string };
  vendor?: { id: string; name: string };
  statusHistory?: OrderStatusHistory[];
  documents?: Document[];
  invoice?: Invoice;
  insuranceRecord?: InsuranceRecord;
}

export interface OrderStatusHistory {
  id: string;
  status: OrderStatus;
  changedById: string;
  notes?: string;
  createdAt: string;
}

export interface InsuranceRecord {
  id: string;
  patientId: string;
  orderId?: string;
  primaryPayerName: string;
  primaryPolicyNumber: string;
  primaryMemberId: string;
  status: InsuranceStatus;
  verifiedAt?: string;
  deductible?: number;
  deductibleMet?: number;
  copay?: number;
  coinsurance?: number;
  priorAuthRequired: boolean;
  priorAuthNumber?: string;
  createdAt: string;
}

export interface Document {
  id: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  documentType: string;
  title?: string;
  tags: string[];
  isEncrypted?: boolean;
  createdAt: string;
  uploadedBy: { firstName: string; lastName: string };
}

export interface Message {
  id: string;
  threadId: string;
  content: string;
  createdAt: string;
  sender: { id: string; firstName: string; lastName: string; role: UserRole; avatarUrl?: string };
  recipients: Array<{ recipientId: string; status: string; recipient: { id: string; firstName: string; lastName: string } }>;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  status: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  balanceDue: number;
  dueDate?: string;
  paidAt?: string;
  issuedAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}
