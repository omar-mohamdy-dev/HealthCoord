# HealthCoord — User Guide

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Admin Guide](#2-admin-guide)
3. [Clinic User Guide](#3-clinic-user-guide)
4. [Vendor User Guide](#4-vendor-user-guide)
5. [Patient Guide](#5-patient-guide)
6. [Messaging Guide](#6-messaging-guide)
7. [Document Management](#7-document-management)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Getting Started

### Account Registration

1. Navigate to the platform URL and click **Get Started** or **Sign In**
2. Click **Create Account**
3. Select your **Account Type**:
   - **Clinic / Provider** — for healthcare staff creating and managing DME orders
   - **DME Vendor** — for equipment suppliers receiving and fulfilling orders
   - **Patient** — for patients tracking their equipment orders
4. Fill in your name, email, and a strong password
5. Submit — your account will be **Pending Approval**
6. An administrator will review and activate your account
7. You will receive an email notification when your account is approved

### Logging In

1. Enter your email and password
2. If your account has not been approved yet, you will see a message explaining the status
3. After 5 failed login attempts, your account is temporarily locked for 15 minutes

### Navigating the Platform

The dashboard uses a **sidebar navigation** with links to all sections. The **top bar** shows notifications and your profile. The currently active section is highlighted in blue.

---

## 2. Admin Guide

### User Management

**Approving new accounts:**
1. Go to **Settings** → **Pending Approvals** tab
2. Review new user registrations
3. Click **Approve** to activate or **Reject** to deny access
4. Approved users receive an email notification

**Suspending users:**
1. Go to **Users** list
2. Find the user and click their name
3. Use the status dropdown to change to **Suspended** or **Deactivated**

### Managing Clinics

1. Go to **Admin** → **Clinics**
2. Click **+ Add Clinic**
3. Fill in clinic details including NPI, address, and contact info
4. For multi-location clinics, set the **Parent Clinic** field on sub-locations

### Managing Vendors

1. Go to **Admin** → **Vendors**
2. Click **+ Add Vendor**
3. Set service areas (state codes) and specialties

### Audit Logs

The **Audit Logs** page (Admin only) shows a complete record of every action in the system. Use filters to search by:
- User
- Action type (ORDER_CREATED, LOGIN_FAILED, etc.)
- Date range
- Severity level

---

## 3. Clinic User Guide

### Creating a DME Order

1. Navigate to **Orders** → click **+ New Order**
2. **Select Patient** — search by name or MRN, or create a new patient record
3. **Equipment Details:**
   - Equipment type (e.g., WHEELCHAIR, CPAP, WALKER)
   - Full description
   - HCPCS codes (e.g., K0001 for standard wheelchair)
   - ICD-10 diagnosis codes
   - Quantity
   - Urgency (Routine / Urgent / Stat)
4. **Clinical Information:**
   - Prescribing physician name and NPI
   - Clinical notes
5. **Delivery Address** — confirm patient delivery address
6. Click **Submit Order**

The order is created in **Draft** status. To submit it for processing:
- Click **Submit** on the order detail page → status changes to **Submitted**

### Insurance Verification

1. Open the order
2. Go to the **Insurance** tab
3. Click **+ Add Insurance Record**
4. Fill in primary payer details (payer name, policy number, member ID)
5. After submitting, the status shows **Pending**
6. When you receive verification from the payer, click **Verify**:
   - Set status to **Approved** or **Denied**
   - Enter coverage details (deductible met, copay, coinsurance)
   - Add any prior auth numbers
7. If Approved, the order automatically moves to **Insurance Approved**

### Assigning a Vendor

After insurance approval:
1. Open the order
2. Click **Assign Vendor**
3. Select an available vendor from the list (filtered by service area)
4. Click **Assign** → order moves to **Assigned to Vendor**

### Tracking Order Status

The **Order Detail** page shows:
- A **progress bar** showing the current stage
- A **Status History** timeline with timestamps and notes
- Tracking number and carrier when the vendor ships

### Managing Patients

1. Go to **Patients** → **+ New Patient**
2. Fill in demographic information (name, DOB, gender)
3. Add MRN if your clinic uses one
4. Add emergency contact (optional)
5. Patient profiles link to all their orders, insurance records, and documents

---

## 4. Vendor User Guide

### Receiving New Orders

New orders assigned to your vendor appear in your **Dashboard** and the **Orders** list. You will also receive an in-app notification.

An order in **Assigned to Vendor** status requires your action.

### Accepting or Rejecting Orders

1. Open the order
2. Review: patient name, equipment type, delivery address, clinic
3. Click **Accept Order** → status moves to **Vendor Accepted**
   - Or click **Reject** → status moves to **Vendor Rejected** (clinic can reassign)

### Processing and Shipping

1. Once accepted, click **Start Processing** → status: Processing
2. Prepare the equipment
3. When shipped, click **Mark Shipped**:
   - Enter tracking number
   - Select carrier
   - Status moves to **Shipped**

### Confirming Delivery

1. After delivery confirmation, click **Confirm Delivery**
2. Status moves to **Delivered**
3. You can upload a delivery confirmation document at this stage

### Creating Invoices

1. Open a delivered order
2. Click **Create Invoice**
3. Add line items (equipment descriptions, HCPCS codes, quantities, unit prices)
4. Set tax rate and discount if applicable
5. Enter insurance payment amount
6. Review the calculated balance due
7. Click **Save Invoice** (status: Draft)
8. Click **Send Invoice** to notify the clinic

### Inventory Management

1. Go to **Inventory** in your vendor portal
2. View current stock levels and reserved quantities
3. Items flagged as low stock (below reorder point) appear highlighted
4. Update quantities when receiving new stock

---

## 5. Patient Guide

### Viewing Your Orders

Your **Dashboard** shows all active and past orders with current status. Click any order to see:
- Current status and progress
- What equipment is being delivered
- Delivery address and expected date
- Tracking number (once shipped)

### Understanding Order Statuses

| Status | What It Means |
|--------|--------------|
| **Submitted** | Your clinic has submitted the order |
| **Pending Insurance** | Waiting for insurance to verify coverage |
| **Insurance Approved** | Coverage confirmed, vendor being assigned |
| **Processing** | Vendor is preparing your equipment |
| **Shipped** | Equipment is on its way |
| **Delivered** | Equipment has been delivered |
| **On Hold** | Order is paused — contact your clinic |
| **Cancelled** | Order was cancelled — contact your clinic |

### Uploading Documents

1. Go to **Documents**
2. Drag and drop files or click to browse
3. Select the document type (Prescription, Insurance Card, etc.)
4. Your clinic and vendor can then access these documents

### Messaging Your Care Team

1. Go to **Messages**
2. You'll see conversations linked to your orders
3. Type your message and press Enter (or click Send)
4. Your clinic's staff will respond in the same thread

---

## 6. Messaging Guide

### Starting a Conversation

Messages are typically started from an order's detail page:
1. Open an order
2. Click **Send Message** in the quick actions
3. This creates a new message thread linked to that order

### Thread Navigation

Your **Inbox** shows all conversations:
- Unread threads show a blue badge with the count
- Click a thread to open it
- Messages older than a few seconds are marked as **Read** automatically

### Message Security

All messages are stored encrypted. Message content is not accessible to users outside the conversation thread.

---

## 7. Document Management

### Supported File Types

| Type | Extensions | Max Size |
|------|-----------|----------|
| PDF | .pdf | 50 MB |
| Images | .jpg, .jpeg, .png, .webp | 50 MB |
| Word Documents | .doc, .docx | 50 MB |

### Document Types

| Type | When to Use |
|------|------------|
| **Prescription** | Doctor's prescription for equipment |
| **Insurance Card** | Front/back of insurance card |
| **Prior Authorization** | Prior auth approval letter |
| **Delivery Confirmation** | Signed delivery receipt |
| **Clinical Note** | Supporting clinical documentation |
| **Lab Result** | Test results supporting the order |
| **Invoice** | Billing documents |
| **Other** | Any other relevant document |

### Downloading Documents

1. Find the document in the list
2. Click the **Download** icon
3. A secure, time-limited download link is generated
4. The download is logged in the audit trail

---

## 8. Troubleshooting

### "Your account is pending approval"
Your registration was received but an administrator has not yet reviewed it. Wait for an email notification or contact your platform administrator.

### "Account temporarily locked"
You have exceeded 5 failed login attempts. Wait 15 minutes and try again with the correct password. Use **Forgot Password** to reset if needed.

### "Access denied to this order"
You are trying to view an order that doesn't belong to your organization. If you believe this is an error, contact your administrator.

### "Invalid or expired access token"
Your session has expired. You will be automatically redirected to the login page. Sign in again — your work is not lost.

### "Cannot transition from X to Y"
The status change you're attempting is not allowed in the current order state. Review the status flow:
- Orders must go through stages in order
- Cancelled and Delivered orders cannot be changed further
- See the [Order Statuses table](#understanding-order-statuses) for valid transitions

### Documents not uploading
- Check the file type is supported (PDF, image, Word)
- Check the file size is under 50MB
- If using a corporate network, ensure the file upload is not blocked by firewall
- Try a different browser if the issue persists

### Messages not sending
- Check your internet connection
- Refresh the page and try again
- Ensure the recipient ID is valid (the system validates recipient existence)
