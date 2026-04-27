# MVP Plan: ACG Gas Utility Mobile App Demo

## Description
A Flutter Web demo showcasing UAE PASS authentication, bilingual EN/AR billing dashboard with RTL support, and service request tracking for a gas utility customer self-service app.

## Tech Stack
- **frontend**: Flutter (Dart) — compiled to Flutter Web
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Flutter integration tests

## Features
1. UAE PASS authentication simulation — branded login screen with UAE PASS SSO button, fallback username/password, and account linking flow by Gas Account ID
2. Bilingual dashboard with live EN/AR toggle and full RTL layout switch — account summary, current balance, last reading, and announcement carousel
3. Billing & Consumption — paginated statement history, bar chart of monthly consumption, and simulated PDF invoice download
4. Service Request portal — category-driven complaint/inquiry submission form with file attachment stub and real-time status badge (Open / In Progress / Resolved)
5. Simulated payment flow — bill selection, Apple Pay / card entry mockup, instant confirmation screen with receipt number

## Pages
- Login (UAE PASS)
- Home Dashboard
- Billing & Statements
- Make Payment
- Service Requests
- Request Detail

## API Endpoints
- POST /api/auth/uaepass/simulate
- POST /api/auth/login
- GET /api/account
- GET /api/billing/statements
- GET /api/billing/statements/:id
- GET /api/billing/statements/:id/pdf
- POST /api/payments
- GET /api/payments/:id/receipt
- GET /api/service-requests
- POST /api/service-requests
- GET /api/service-requests/:id
- GET /api/content/announcements

## Data Models
### Customer
Fields: id, uaePassId, nameEn, nameAr, email, mobile, gasAccountId, preferredLanguage, createdAt

### BillingStatement
Fields: id, customerId, periodLabel, consumptionM3, amountAED, dueDate, status, pdfPath, createdAt

### Payment
Fields: id, customerId, statementId, amountAED, method, status, receiptNumber, createdAt

### ServiceRequest
Fields: id, customerId, category, descriptionEn, status, attachmentPath, createdAt, updatedAt

### Announcement
Fields: id, titleEn, titleAr, bodyEn, bodyAr, publishedAt
