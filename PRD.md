# Product Requirements Document (PRD) – Academic CRM

## 1. Product Overview
The Academic CRM is a specialized admission management and lead distribution platform for educational consultancy firms and training institutes. It provides complete transparency into student enquiries, university payouts, course fees, installments, and staff operations.

---

## 2. User Roles & Permission Matrix

| Role | Access Scope | Primary Capabilities |
| :--- | :--- | :--- |
| **ADMIN** | Full System Access | Staff management, University catalog & payout configuration, Task creation & delegation, System analytics. |
| **ACADEMIC** | Academic & University Operations | Admissions ledger, Partner university catalogs, Lead status & fee fulfillment tracking. |
| **COUNSELOR** | Lead Management | Adding student enquiries, converting leads to admissions, tracking fee payments, printing payment slips. |
| **STAFF** | Operational Workspace | Viewing assigned tasks, real-time message chat with Admin, status updates. |

---

## 3. Core Functional Modules

### 3.1. Authentication & Security
- Secure HTTP-only JWT authentication with server-side validation.
- Cryptographically verified Edge route proxy protecting dashboards against role tampering.
- Role-based API route guards.

### 3.2. Lead Pipelines
- **Academic Pipeline**: University admissions, installments, commission cut %, and pay slips.
- **Institute Pipeline**: Vocational training centers across branches (Mumbra, Bhiwandi, Andheri).
- Multi-criteria filtering, search, and dynamic Excel (`.xlsx`) export.

### 3.3. Partner Universities Catalog
- Managing university aggregator details, mode of learning, course fee structure, and commission payout rates.
- Restricted editing strictly to administrators.

### 3.4. Team Collaboration & Tasks
- Centralized task board with priority badges, deadlines, and in-drawer messaging for seamless cross-department communication.
