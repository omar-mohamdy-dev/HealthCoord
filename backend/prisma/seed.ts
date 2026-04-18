import {
  PrismaClient,
  UserRole,
  UserStatus,
  OrderStatus,
  ShipmentStatus,
  SupportRequestStatus,
  SupportRequestPriority,
  NotificationType,
} from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Admin User ───────────────────────────────────────
  const adminPass = await argon2.hash('Admin123!');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@healthcoord.dev' },
    update: {},
    create: {
      email: 'admin@healthcoord.dev',
      passwordHash: adminPass,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      firstName: 'System',
      lastName: 'Administrator',
      emailVerified: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // ─── Clinic ───────────────────────────────────────────
  const clinic = await prisma.clinic.upsert({
    where: { npi: '1234567890' },
    update: {},
    create: {
      name: 'Sunrise Medical Center',
      npi: '1234567890',
      taxId: '12-3456789',
      address: '123 Healthcare Blvd',
      city: 'Austin',
      state: 'TX',
      zipCode: '78701',
      phone: '(512) 555-0100',
      fax: '(512) 555-0101',
      email: 'admin@sunrisemedical.com',
      website: 'https://sunrisemedical.com',
    },
  });
  console.log('✅ Clinic created:', clinic.name);

  // ─── Clinic User ──────────────────────────────────────
  const clinicPass = await argon2.hash('Clinic123!');
  const clinicUser = await prisma.user.upsert({
    where: { email: 'clinic@healthcoord.dev' },
    update: {},
    create: {
      email: 'clinic@healthcoord.dev',
      passwordHash: clinicPass,
      role: UserRole.CLINIC_USER,
      status: UserStatus.ACTIVE,
      firstName: 'Dr. Sarah',
      lastName: 'Johnson',
      phone: '(512) 555-0102',
      emailVerified: true,
      clinicUser: {
        create: {
          clinicId: clinic.id,
          title: 'Attending Physician',
          department: 'Internal Medicine',
          isAdmin: true,
        },
      },
    },
  });
  console.log('✅ Clinic user created:', clinicUser.email);

  // ─── Vendor ───────────────────────────────────────────
  const vendor = await prisma.vendor.upsert({
    where: { npi: '0987654321' },
    update: {},
    create: {
      name: 'MedEquip Pro',
      npi: '0987654321',
      taxId: '98-7654321',
      address: '456 Supply Chain Ave',
      city: 'Houston',
      state: 'TX',
      zipCode: '77001',
      phone: '(713) 555-0200',
      email: 'operations@medequippro.com',
      website: 'https://medequippro.com',
      serviceAreas: ['TX', 'LA', 'OK'],
      specialties: ['Mobility Equipment', 'Respiratory', 'Wound Care'],
    },
  });
  console.log('✅ Vendor created:', vendor.name);

  // ─── Vendor User ──────────────────────────────────────
  const vendorPass = await argon2.hash('Vendor123!');
  const vendorUser = await prisma.user.upsert({
    where: { email: 'vendor@healthcoord.dev' },
    update: {},
    create: {
      email: 'vendor@healthcoord.dev',
      passwordHash: vendorPass,
      role: UserRole.VENDOR_USER,
      status: UserStatus.ACTIVE,
      firstName: 'Mike',
      lastName: 'Torres',
      phone: '(713) 555-0201',
      emailVerified: true,
      vendorUser: {
        create: {
          vendorId: vendor.id,
          title: 'Operations Manager',
          isAdmin: true,
        },
      },
    },
  });
  console.log('✅ Vendor user created:', vendorUser.email);

  // ─── Patient 1 ────────────────────────────────────────
  const patient = await prisma.patient.upsert({
    where: { mrn: 'MRN-001234' },
    update: {},
    create: {
      clinicId: clinic.id,
      firstName: 'Jane',
      lastName: 'Doe',
      dateOfBirth: new Date('1975-06-15'),
      gender: 'Female',
      phone: '(512) 555-0300',
      email: 'patient@healthcoord.dev',
      address: '789 Patient Lane',
      city: 'Austin',
      state: 'TX',
      zipCode: '78702',
      mrn: 'MRN-001234',
    },
  });

  const patientPass = await argon2.hash('Patient123!');
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@healthcoord.dev' },
    update: {},
    create: {
      email: 'patient@healthcoord.dev',
      passwordHash: patientPass,
      role: UserRole.PATIENT,
      status: UserStatus.ACTIVE,
      firstName: 'Jane',
      lastName: 'Doe',
      phone: '(512) 555-0300',
      emailVerified: true,
    },
  });
  await prisma.patient.update({
    where: { id: patient.id },
    data: { userId: patientUser.id },
  });
  console.log('✅ Patient 1 created:', patient.firstName, patient.lastName);

  // ─── Patient 2 ────────────────────────────────────────
  const patient2 = await prisma.patient.upsert({
    where: { mrn: 'MRN-001235' },
    update: {},
    create: {
      clinicId: clinic.id,
      firstName: 'Robert',
      lastName: 'Martinez',
      dateOfBirth: new Date('1958-03-22'),
      gender: 'Male',
      phone: '(512) 555-0400',
      email: 'rmartinez@example.com',
      address: '1502 Oak Creek Drive',
      city: 'Austin',
      state: 'TX',
      zipCode: '78745',
      mrn: 'MRN-001235',
    },
  });
  console.log('✅ Patient 2 created:', patient2.firstName, patient2.lastName);

  // ─── Patient 3 ────────────────────────────────────────
  const patient3 = await prisma.patient.upsert({
    where: { mrn: 'MRN-001236' },
    update: {},
    create: {
      clinicId: clinic.id,
      firstName: 'Linda',
      lastName: 'Chen',
      dateOfBirth: new Date('1982-11-08'),
      gender: 'Female',
      phone: '(512) 555-0500',
      email: 'lchen@example.com',
      address: '304 Riverside Blvd',
      city: 'Austin',
      state: 'TX',
      zipCode: '78704',
      mrn: 'MRN-001236',
    },
  });
  console.log('✅ Patient 3 created:', patient3.firstName, patient3.lastName);

  // ─── Insurance Records ────────────────────────────────
  await prisma.insuranceRecord.create({
    data: {
      patientId: patient.id,
      primaryPayerName: 'Blue Cross Blue Shield',
      primaryPayerId: 'BCBS-TX',
      primaryPolicyNumber: 'POL-789456',
      primaryGroupNumber: 'GRP-112233',
      primaryMemberId: 'MBR-456789',
      primaryHolderName: 'Jane Doe',
      primaryHolderDOB: new Date('1975-06-15'),
      primaryEffectiveDate: new Date('2024-01-01'),
      status: 'APPROVED',
      deductible: 1500,
      deductibleMet: 750,
      outOfPocketMax: 5000,
      outOfPocketMet: 1200,
      copay: 30,
      coinsurance: 20,
    },
  });

  await prisma.insuranceRecord.create({
    data: {
      patientId: patient2.id,
      primaryPayerName: 'Aetna',
      primaryPayerId: 'AETNA-001',
      primaryPolicyNumber: 'POL-334455',
      primaryGroupNumber: 'GRP-667788',
      primaryMemberId: 'MBR-998877',
      primaryHolderName: 'Robert Martinez',
      primaryHolderDOB: new Date('1958-03-22'),
      primaryEffectiveDate: new Date('2024-01-01'),
      status: 'APPROVED',
      deductible: 2500,
      deductibleMet: 2500,
      outOfPocketMax: 7500,
      outOfPocketMet: 3100,
      copay: 50,
      coinsurance: 20,
    },
  });

  await prisma.insuranceRecord.create({
    data: {
      patientId: patient3.id,
      primaryPayerName: 'UnitedHealthcare',
      primaryPayerId: 'UHC-001',
      primaryPolicyNumber: 'POL-556677',
      primaryGroupNumber: 'GRP-889900',
      primaryMemberId: 'MBR-112233',
      primaryHolderName: 'Linda Chen',
      primaryHolderDOB: new Date('1982-11-08'),
      primaryEffectiveDate: new Date('2024-03-01'),
      status: 'PENDING',
      deductible: 1000,
      deductibleMet: 0,
      outOfPocketMax: 4000,
      outOfPocketMet: 0,
      copay: 25,
      coinsurance: 10,
    },
  });
  console.log('✅ Insurance records created');

  // ─── Helper: create order + status history ────────────
  async function createOrder(
    orderNumber: string,
    patientId: string,
    vendorId: string | null,
    statusChain: { status: OrderStatus; notes: string; daysAgo: number }[],
    fields: Record<string, any>,
  ) {
    const finalStatus = statusChain[statusChain.length - 1].status;
    const order = await prisma.order.create({
      data: {
        orderNumber,
        status: finalStatus,
        clinicId: clinic.id,
        vendorId: vendorId ?? undefined,
        patientId,
        createdByUserId: clinicUser.id,
        ...fields,
      } as any,
    });

    for (const entry of statusChain) {
      const ts = new Date();
      ts.setDate(ts.getDate() - entry.daysAgo);
      await prisma.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: entry.status,
          changedById: clinicUser.id,
          notes: entry.notes,
          createdAt: ts,
        },
      });
    }
    return order;
  }

  // ─── Order 1: VENDOR_ACCEPTED (in-progress) ──────────
  const order1 = await createOrder(
    'ORD-2026-001',
    patient.id,
    vendor.id,
    [
      { status: OrderStatus.DRAFT,             notes: 'Order created',                              daysAgo: 12 },
      { status: OrderStatus.SUBMITTED,         notes: 'Submitted for processing',                   daysAgo: 11 },
      { status: OrderStatus.PENDING_INSURANCE, notes: 'Awaiting BCBS verification',                 daysAgo: 10 },
      { status: OrderStatus.INSURANCE_APPROVED,notes: 'BCBS approved — 80% coverage confirmed',     daysAgo: 8  },
      { status: OrderStatus.ASSIGNED_TO_VENDOR,notes: 'Assigned to MedEquip Pro',                   daysAgo: 7  },
      { status: OrderStatus.VENDOR_ACCEPTED,   notes: 'MedEquip Pro accepted the order',            daysAgo: 6  },
    ],
    {
      equipmentType: 'WHEELCHAIR',
      equipmentDescription: 'Standard Manual Wheelchair — 18" Seat Width',
      hcpcsCodes: ['K0001'],
      diagnosisCodes: ['M54.5', 'G82.50'],
      quantity: 1,
      isRental: false,
      urgency: 'STANDARD',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '789 Patient Lane',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78702',
      estimatedCost: 450.00,
      insuranceCoveredAmt: 360.00,
      patientResponsibility: 90.00,
      clinicalNotes: 'Patient requires wheelchair due to limited mobility following hip replacement surgery.',
    },
  );
  console.log('✅ Order 1 created:', order1.orderNumber);

  // ─── Order 2: SHIPPED (with shipment + events) ────────
  const order2 = await createOrder(
    'ORD-2026-002',
    patient2.id,
    vendor.id,
    [
      { status: OrderStatus.DRAFT,             notes: 'Order created',                              daysAgo: 20 },
      { status: OrderStatus.SUBMITTED,         notes: 'Submitted for processing',                   daysAgo: 19 },
      { status: OrderStatus.PENDING_INSURANCE, notes: 'Awaiting Aetna verification',                daysAgo: 18 },
      { status: OrderStatus.INSURANCE_APPROVED,notes: 'Aetna approved — deductible met, 100%',      daysAgo: 15 },
      { status: OrderStatus.ASSIGNED_TO_VENDOR,notes: 'Assigned to MedEquip Pro',                   daysAgo: 14 },
      { status: OrderStatus.VENDOR_ACCEPTED,   notes: 'Vendor accepted',                            daysAgo: 13 },
      { status: OrderStatus.PROCESSING,        notes: 'Picking and packing items',                  daysAgo: 10 },
      { status: OrderStatus.SHIPPED,           notes: 'Shipped via FedEx — tracking #794644792798', daysAgo: 5  },
    ],
    {
      equipmentType: 'CPAP',
      equipmentDescription: 'ResMed AirSense 11 AutoSet CPAP Machine with Humidifier',
      hcpcsCodes: ['E0601'],
      diagnosisCodes: ['G47.33'],
      quantity: 1,
      isRental: true,
      urgency: 'URGENT',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '1502 Oak Creek Drive',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78745',
      estimatedCost: 1800.00,
      insuranceCoveredAmt: 1800.00,
      patientResponsibility: 0,
      clinicalNotes: 'Diagnosed with moderate OSA (AHI 22). CPAP prescribed at 8–12 cmH2O.',
    },
  );

  // Shipment for order 2
  const shipment2 = await prisma.shipment.create({
    data: {
      orderId: order2.id,
      carrier: 'FedEx',
      trackingNumber: '794644792798',
      status: ShipmentStatus.IN_TRANSIT,
      estimatedDelivery: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d; })(),
      labelUrl: 'https://example.com/labels/794644792798.pdf',
      weight: 8.5,
      dimensions: '18" × 14" × 10"',
      events: [
        {
          status: 'Label Created',
          location: 'Houston, TX',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 5); return d.toISOString(); })(),
          description: 'Shipping label created by sender',
        },
        {
          status: 'Picked Up',
          location: 'Houston, TX — FedEx Facility',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 4); d.setHours(14, 22); return d.toISOString(); })(),
          description: 'Package picked up from MedEquip Pro',
        },
        {
          status: 'In Transit',
          location: 'DFW Sort Facility, TX',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 3); d.setHours(3, 45); return d.toISOString(); })(),
          description: 'Package arrived at FedEx sort facility',
        },
        {
          status: 'In Transit',
          location: 'Austin, TX — FedEx Facility',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 1); d.setHours(8, 10); return d.toISOString(); })(),
          description: 'Package arrived at destination facility',
        },
      ],
    },
  });
  console.log('✅ Order 2 + shipment created:', order2.orderNumber, '— tracking', shipment2.trackingNumber);

  // ─── Order 3: DELIVERED (with completed shipment) ─────
  const order3 = await createOrder(
    'ORD-2026-003',
    patient3.id,
    vendor.id,
    [
      { status: OrderStatus.DRAFT,             notes: 'Order created',                          daysAgo: 35 },
      { status: OrderStatus.SUBMITTED,         notes: 'Submitted for processing',               daysAgo: 34 },
      { status: OrderStatus.PENDING_INSURANCE, notes: 'Awaiting UHC verification',              daysAgo: 33 },
      { status: OrderStatus.INSURANCE_APPROVED,notes: 'UHC approved — 90% coverage',            daysAgo: 30 },
      { status: OrderStatus.ASSIGNED_TO_VENDOR,notes: 'Assigned to MedEquip Pro',               daysAgo: 29 },
      { status: OrderStatus.VENDOR_ACCEPTED,   notes: 'Vendor accepted',                        daysAgo: 28 },
      { status: OrderStatus.PROCESSING,        notes: 'Preparing wound care kit',               daysAgo: 26 },
      { status: OrderStatus.SHIPPED,           notes: 'Shipped via UPS — tracking #1Z999AA10123456784', daysAgo: 21 },
      { status: OrderStatus.DELIVERED,         notes: 'Delivered and signed for by patient',    daysAgo: 18 },
    ],
    {
      equipmentType: 'WOUND_CARE',
      equipmentDescription: 'Monthly Wound Care Supply Kit — Foam Dressings, Irrigation, Gauze',
      hcpcsCodes: ['A6196', 'A6209', 'A6216'],
      diagnosisCodes: ['L89.313', 'E11.621'],
      quantity: 1,
      isRental: false,
      urgency: 'STANDARD',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '304 Riverside Blvd',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78704',
      estimatedCost: 320.00,
      insuranceCoveredAmt: 288.00,
      patientResponsibility: 32.00,
      clinicalNotes: 'Stage 3 pressure ulcer, right heel. Weekly dressing changes. Diabetic patient — elevated infection risk.',
    },
  );

  const deliveredAt = new Date();
  deliveredAt.setDate(deliveredAt.getDate() - 18);

  await prisma.shipment.create({
    data: {
      orderId: order3.id,
      carrier: 'UPS',
      trackingNumber: '1Z999AA10123456784',
      status: ShipmentStatus.DELIVERED,
      estimatedDelivery: (() => { const d = new Date(); d.setDate(d.getDate() - 19); return d; })(),
      deliveredAt,
      weight: 4.2,
      dimensions: '14" × 10" × 6"',
      events: [
        {
          status: 'Label Created',
          location: 'Houston, TX',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 21); return d.toISOString(); })(),
          description: 'Shipping label generated',
        },
        {
          status: 'Picked Up',
          location: 'Houston, TX — UPS Store',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 21); d.setHours(16, 30); return d.toISOString(); })(),
          description: 'Package picked up',
        },
        {
          status: 'In Transit',
          location: 'Austin, TX — UPS Distribution Center',
          timestamp: (() => { const d = new Date(); d.setDate(d.getDate() - 19); d.setHours(6, 0); return d.toISOString(); })(),
          description: 'Out for delivery',
        },
        {
          status: 'Delivered',
          location: 'Austin, TX 78704',
          timestamp: deliveredAt.toISOString(),
          description: 'Delivered — left at front door',
        },
      ],
    },
  });
  console.log('✅ Order 3 + shipment created:', order3.orderNumber, '— delivered');

  // ─── Order 4: PENDING_INSURANCE ────────────────────────
  const order4 = await createOrder(
    'ORD-2026-004',
    patient.id,
    null,
    [
      { status: OrderStatus.DRAFT,             notes: 'Order created',                  daysAgo: 3 },
      { status: OrderStatus.SUBMITTED,         notes: 'Submitted for processing',       daysAgo: 2 },
      { status: OrderStatus.PENDING_INSURANCE, notes: 'Waiting for BCBS auth response', daysAgo: 1 },
    ],
    {
      equipmentType: 'WALKER',
      equipmentDescription: '4-Wheel Rollator Walker with Seat — Standard Height',
      hcpcsCodes: ['E0143'],
      diagnosisCodes: ['M16.11', 'Z96.641'],
      quantity: 1,
      isRental: false,
      urgency: 'URGENT',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '789 Patient Lane',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78702',
      estimatedCost: 165.00,
      clinicalNotes: 'Post-op hip replacement. Patient needs walker for safe ambulation.',
    },
  );
  console.log('✅ Order 4 created:', order4.orderNumber, '— pending insurance');

  // ─── Order 5: INSURANCE_DENIED ────────────────────────
  const order5 = await createOrder(
    'ORD-2026-005',
    patient2.id,
    null,
    [
      { status: OrderStatus.DRAFT,              notes: 'Order created',                                 daysAgo: 18 },
      { status: OrderStatus.SUBMITTED,          notes: 'Submitted for processing',                      daysAgo: 17 },
      { status: OrderStatus.PENDING_INSURANCE,  notes: 'Awaiting Aetna prior auth',                    daysAgo: 16 },
      { status: OrderStatus.INSURANCE_DENIED,   notes: 'Denied — medical necessity not established. Appeal in progress.', daysAgo: 10 },
    ],
    {
      equipmentType: 'POWER_WHEELCHAIR',
      equipmentDescription: 'Power Wheelchair — Mid-Wheel Drive, 300 lb capacity',
      hcpcsCodes: ['K0823'],
      diagnosisCodes: ['G35', 'G82.50'],
      quantity: 1,
      isRental: false,
      urgency: 'STANDARD',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '1502 Oak Creek Drive',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78745',
      estimatedCost: 3800.00,
      clinicalNotes: 'MS patient with bilateral lower extremity weakness. Cannot propel manual wheelchair.',
    },
  );
  console.log('✅ Order 5 created:', order5.orderNumber, '— insurance denied');

  // ─── Order 6: DRAFT ───────────────────────────────────
  const order6 = await createOrder(
    'ORD-2026-006',
    patient3.id,
    null,
    [
      { status: OrderStatus.DRAFT, notes: 'Order saved as draft', daysAgo: 0 },
    ],
    {
      equipmentType: 'OXYGEN',
      equipmentDescription: 'Home Oxygen Concentrator — 5 LPM',
      hcpcsCodes: ['E1390'],
      diagnosisCodes: ['J44.1'],
      quantity: 1,
      isRental: true,
      urgency: 'STAT',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '304 Riverside Blvd',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78704',
      estimatedCost: 240.00,
      clinicalNotes: 'COPD exacerbation. SpO2 88% on room air. Requires supplemental O2.',
    },
  );
  console.log('✅ Order 6 created:', order6.orderNumber, '— draft');

  // ─── Order 7: PROCESSING ──────────────────────────────
  const order7 = await createOrder(
    'ORD-2026-007',
    patient.id,
    vendor.id,
    [
      { status: OrderStatus.DRAFT,             notes: 'Order created',                  daysAgo: 14 },
      { status: OrderStatus.SUBMITTED,         notes: 'Submitted',                      daysAgo: 13 },
      { status: OrderStatus.PENDING_INSURANCE, notes: 'Awaiting BCBS auth',             daysAgo: 12 },
      { status: OrderStatus.INSURANCE_APPROVED,notes: 'Approved — 80% coverage',        daysAgo: 9  },
      { status: OrderStatus.ASSIGNED_TO_VENDOR,notes: 'Assigned to MedEquip Pro',       daysAgo: 8  },
      { status: OrderStatus.VENDOR_ACCEPTED,   notes: 'Vendor accepted',                daysAgo: 7  },
      { status: OrderStatus.PROCESSING,        notes: 'Assembling monthly supply kit',  daysAgo: 2  },
    ],
    {
      equipmentType: 'WOUND_CARE',
      equipmentDescription: 'Monthly Wound Care Refill — Foam Dressings 4×4 (30 ct), Alginate Rope (5 ct)',
      hcpcsCodes: ['A6209', 'A6199'],
      diagnosisCodes: ['L89.313', 'E11.621'],
      quantity: 1,
      isRental: false,
      urgency: 'STANDARD',
      prescribingPhysician: 'Dr. Sarah Johnson',
      prescribingNPI: '1234567890',
      deliveryAddress: '789 Patient Lane',
      deliveryCity: 'Austin',
      deliveryState: 'TX',
      deliveryZip: '78702',
      estimatedCost: 185.00,
      insuranceCoveredAmt: 148.00,
      patientResponsibility: 37.00,
      clinicalNotes: 'Monthly wound care supply refill for established patient. Wound showing 40% closure.',
    },
  );
  console.log('✅ Order 7 created:', order7.orderNumber, '— processing');

  // ─── Inventory Items ──────────────────────────────────
  const inventoryItems = [
    {
      name: 'Standard Manual Wheelchair 18"',
      hcpcsCode: 'K0001',
      category: 'Mobility Equipment',
      manufacturer: 'Invacare',
      model: 'Tracer EX2',
      quantityOnHand: 15,
      unitCost: 225.00,
      retailPrice: 450.00,
    },
    {
      name: 'Rollator Walker 4-Wheel',
      hcpcsCode: 'E0143',
      category: 'Mobility Equipment',
      manufacturer: 'Drive Medical',
      model: 'Nitro Euro Style',
      quantityOnHand: 28,
      unitCost: 85.00,
      retailPrice: 165.00,
    },
    {
      name: 'Portable Oxygen Concentrator 5 LPM',
      hcpcsCode: 'E1390',
      category: 'Respiratory',
      manufacturer: 'Inogen',
      model: 'G5',
      quantityOnHand: 8,
      unitCost: 1200.00,
      retailPrice: 2400.00,
    },
    {
      name: 'CPAP Machine with Humidifier',
      hcpcsCode: 'E0601',
      category: 'Respiratory',
      manufacturer: 'ResMed',
      model: 'AirSense 11 AutoSet',
      quantityOnHand: 12,
      unitCost: 650.00,
      retailPrice: 1800.00,
    },
    {
      name: 'Foam Dressing 4×4 (box of 10)',
      hcpcsCode: 'A6209',
      category: 'Wound Care',
      manufacturer: 'Mölnlycke',
      model: 'Mepilex Border',
      quantityOnHand: 200,
      unitCost: 18.00,
      retailPrice: 42.00,
    },
    {
      name: 'Alginate Rope Dressing 12" (5 ct)',
      hcpcsCode: 'A6199',
      category: 'Wound Care',
      manufacturer: 'ConvaTec',
      model: 'AQUACEL Rope',
      quantityOnHand: 85,
      unitCost: 22.00,
      retailPrice: 55.00,
    },
    {
      name: 'Power Wheelchair Mid-Wheel Drive',
      hcpcsCode: 'K0823',
      category: 'Mobility Equipment',
      manufacturer: 'Permobil',
      model: 'M3 Corpus',
      quantityOnHand: 3,
      unitCost: 2100.00,
      retailPrice: 3800.00,
    },
  ];

  for (const item of inventoryItems) {
    await prisma.inventoryItem.create({
      data: { vendorId: vendor.id, ...item },
    });
  }
  console.log('✅ Inventory items created (7)');

  // ─── Support Requests ─────────────────────────────────
  const supportRequests = [
    {
      userId: clinicUser.id,
      subject: 'Order ORD-2026-005 insurance denial appeal — need assistance',
      body: 'The power wheelchair order for Robert Martinez was denied by Aetna citing lack of medical necessity. We have clinical notes from neurology confirming MS with bilateral lower extremity weakness. Can you help us submit the appeal documentation?',
      status: SupportRequestStatus.IN_PROGRESS,
      priority: SupportRequestPriority.HIGH,
      category: 'Insurance Appeal',
      assignedToId: admin.id,
      metadata: { orderId: order5.id },
    },
    {
      userId: clinicUser.id,
      subject: 'Unable to upload CMN document — file upload fails silently',
      body: 'When I try to upload a PDF Certificate of Medical Necessity on the order detail page, the upload progress bar completes but the file never appears in the documents section. I have tried multiple PDFs under 10MB. Using Chrome on macOS.',
      status: SupportRequestStatus.OPEN,
      priority: SupportRequestPriority.NORMAL,
      category: 'Technical Issue',
      assignedToId: null,
      metadata: {},
    },
    {
      userId: patientUser.id,
      subject: 'Where is my CPAP machine? Tracking shows "In Transit" for 4 days',
      body: 'My order ORD-2026-002 shows shipped but the tracking has not updated in 4 days. I need the machine urgently as I cannot sleep without it. Please help.',
      status: SupportRequestStatus.OPEN,
      priority: SupportRequestPriority.HIGH,
      category: 'Shipment',
      assignedToId: null,
      metadata: { orderId: order2.id },
    },
    {
      userId: clinicUser.id,
      subject: 'Request to add second vendor for respiratory equipment',
      body: 'We would like to onboard AirCare Supply as a preferred vendor for respiratory equipment. They have ACHC accreditation and serve the Austin area. Can you initiate the credentialing process?',
      status: SupportRequestStatus.WAITING_ON_CUSTOMER,
      priority: SupportRequestPriority.NORMAL,
      category: 'Account',
      assignedToId: admin.id,
      metadata: {},
    },
    {
      userId: clinicUser.id,
      subject: 'Billing question — invoice INV-2026-00042 discrepancy',
      body: 'The invoice for order ORD-2026-003 shows a patient responsibility of $32.00 but our EOB from UHC shows 10% coinsurance on $320 = $32.00, which matches. However, the patient was billed $45.00 by the vendor directly. Please clarify.',
      status: SupportRequestStatus.RESOLVED,
      priority: SupportRequestPriority.NORMAL,
      category: 'Billing',
      assignedToId: admin.id,
      resolvedAt: (() => { const d = new Date(); d.setDate(d.getDate() - 5); return d; })(),
      resolutionNote: 'Confirmed the $45 charge was an error on the vendor side. MedEquip Pro has issued a $13 refund to the patient. Invoice corrected.',
      metadata: { orderId: order3.id },
    },
    {
      userId: clinicUser.id,
      subject: 'STAT oxygen order — patient being discharged today',
      body: 'Patient Linda Chen (MRN-001236) is being discharged this afternoon and requires a home oxygen concentrator immediately. Order ORD-2026-006 is in draft. Can you expedite processing and vendor assignment?',
      status: SupportRequestStatus.RESOLVED,
      priority: SupportRequestPriority.CRITICAL,
      category: 'Order Escalation',
      assignedToId: admin.id,
      resolvedAt: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d; })(),
      resolutionNote: 'Escalated to MedEquip Pro ops team. Same-day delivery arranged. Patient received O2 equipment at 4:30 PM.',
      metadata: { orderId: order6.id },
    },
  ];

  for (const sr of supportRequests) {
    const { metadata, resolvedAt, resolutionNote, assignedToId, ...rest } = sr;
    await prisma.supportRequest.create({
      data: {
        ...rest,
        assignedToId: assignedToId ?? undefined,
        resolvedAt: resolvedAt ?? undefined,
        resolutionNote: resolutionNote ?? undefined,
        attachments: [],
        metadata: metadata as any,
      },
    });
  }
  console.log('✅ Support requests created (6)');

  // ─── Notifications ────────────────────────────────────
  const notifications = [
    {
      userId: clinicUser.id,
      type: 'ORDER_STATUS_CHANGE',
      title: 'Order shipped',
      body: 'Order ORD-2026-002 for Robert Martinez has been shipped. Tracking: 794644792798',
      isRead: false,
      metadata: { orderId: order2.id },
    },
    {
      userId: clinicUser.id,
      type: 'INSURANCE_UPDATE',
      title: 'Insurance denied',
      body: 'Aetna denied coverage for order ORD-2026-005. Reason: medical necessity not established.',
      isRead: false,
      metadata: { orderId: order5.id },
    },
    {
      userId: clinicUser.id,
      type: 'DELIVERY_UPDATE',
      title: 'Order delivered',
      body: 'Order ORD-2026-003 for Linda Chen was delivered successfully.',
      isRead: true,
      metadata: { orderId: order3.id },
    },
    {
      userId: vendorUser.id,
      type: 'ORDER_STATUS_CHANGE',
      title: 'New order assigned',
      body: 'Order ORD-2026-001 has been assigned to MedEquip Pro for fulfillment.',
      isRead: false,
      metadata: { orderId: order1.id },
    },
    {
      userId: vendorUser.id,
      type: 'ORDER_STATUS_CHANGE',
      title: 'New order assigned',
      body: 'Order ORD-2026-007 has been assigned to MedEquip Pro for fulfillment.',
      isRead: false,
      metadata: { orderId: order7.id },
    },
    {
      userId: patientUser.id,
      type: 'DELIVERY_UPDATE',
      title: 'Your equipment is on its way',
      body: 'Your CPAP machine has shipped and is expected in 2 days. Tracking: 794644792798',
      isRead: false,
      metadata: { orderId: order2.id },
    },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({
      data: {
        userId: notif.userId,
        type: notif.type as NotificationType,
        title: notif.title,
        body: notif.body,
        isRead: notif.isRead,
        metadata: notif.metadata as any,
      },
    });
  }
  console.log('✅ Notifications created (6)');

  // ─── Audit Log Entry ──────────────────────────────────
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'DATABASE_SEEDED',
      resourceType: 'SYSTEM',
      severity: 'INFO',
      metadata: { environment: process.env.NODE_ENV, timestamp: new Date().toISOString() },
    },
  });

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Test Accounts:');
  console.log('  Admin:   admin@healthcoord.dev   / Admin123!');
  console.log('  Clinic:  clinic@healthcoord.dev  / Clinic123!');
  console.log('  Vendor:  vendor@healthcoord.dev  / Vendor123!');
  console.log('  Patient: patient@healthcoord.dev / Patient123!');
  console.log('\n📦 Orders seeded:');
  console.log('  ORD-2026-001 — VENDOR_ACCEPTED   (Jane Doe / Wheelchair)');
  console.log('  ORD-2026-002 — SHIPPED           (Robert Martinez / CPAP) + shipment');
  console.log('  ORD-2026-003 — DELIVERED         (Linda Chen / Wound Care) + shipment');
  console.log('  ORD-2026-004 — PENDING_INSURANCE (Jane Doe / Walker)');
  console.log('  ORD-2026-005 — INSURANCE_DENIED  (Robert Martinez / Power Chair)');
  console.log('  ORD-2026-006 — DRAFT             (Linda Chen / Oxygen)');
  console.log('  ORD-2026-007 — PROCESSING        (Jane Doe / Wound Care refill)');
  console.log('\n🚚 Shipments seeded: 2 (ORD-2026-002 in-transit, ORD-2026-003 delivered)');
  console.log('🎫 Support requests seeded: 6 (2 open, 1 in-progress, 1 waiting, 2 resolved)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
