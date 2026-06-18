# SCS CRM Analytics — Data Architecture

**Source:** Laporan Penjualan EAM dan GSAM Periode Mei 2026.xlsx  
**Extracted:** 2026-06-17 | **Report Period:** January – May 2026

---

## 1. Source Data Overview

| Sheet | Rows | Description |
|---|---|---|
| MONTHLY REPORT EAM | 100 | Connectivity contracts, External/Telco customers |
| MONTHLY REPORT GSAM | 68 | Professional Services contracts, Internal PGN/Pertamina |
| WIN LOST OPPORTUNITY EAM | 8 | Pipeline wins/losses for EAM team (May 2026) |
| WIN LOST OPPORTUNITY GSAM | 9 | Pipeline wins/losses for GSAM team (May 2026) |
| TDS 2025-2026 | 16 | Internal Telemedia accounts (2025 data) |
| PTI 2026 | 29 | Pertamina Group internal accounts (2026) |
| LEGEND | — | Column definitions and business entity classification |

---

## 2. Entity Relationship Diagram (ERD)

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│  Division   │       │     Area     │       │  Industry   │
│─────────────│       │──────────────│       │─────────────│
│ id (PK)     │       │ id (PK)      │       │ id (PK)     │
│ code        │       │ code         │       │ code        │
│ name        │       │ name         │       │ name        │
│ shortName   │       │ region       │       │ category    │
│ LOB         │       └──────┬───────┘       └──────┬──────┘
└──────┬──────┘              │                      │
       │                     │ areaId               │ industryId
       │ divisionId          │                      │
       │         ┌───────────▼──────────────────────▼──────┐
       │         │                 Customer                  │
       │         │──────────────────────────────────────────│
       └────────►│ id (PK)          name                    │
                 │ divisionId (FK)  normalizedName           │
                 │ areaId (FK)      businessEntityType       │
                 │ industryId (FK)  customerType             │
                 │ accountManagerId (FK)                     │
                 │ accountNumber    cid      subDivision      │
                 │ ── Computed ──────────────────────────── │
                 │ totalRevenue2026 contractCount            │
                 │ activeContractCount healthScore riskLevel │
                 └───────────────────┬──────────────────────┘
                                     │ customerId (1:N)
                     ┌───────────────▼───────────────────────┐
                     │               Contract                 │
                     │───────────────────────────────────────│
                     │ id (PK)          customerId (FK)       │
                     │ divisionId (FK)  productId (FK)        │
                     │ accountManagerId (FK)                  │
                     │ projectName      contractNumber        │
                     │ startDate        endDate               │
                     │ contractValue    mrc     otc           │
                     │ installation     bastDate  psTermin    │
                     │ status           notes                 │
                     │ healthScore (derived)                  │
                     │ total2026        carryOver2027         │
                     │ ── capacity (embedded object) ─────── │
                     │   iplcMbps  dplcMbps  iptrMbps        │
                     │   pgasSixMbps  ieplMbps  deplMbps     │
                     │   totalCapacityMbps  pricePerMbps     │
                     └────────────────┬──────────────────────┘
                                      │ contractId (1:N)
              ┌───────────────────────▼──────────────────────┐
              │              MonthlyRevenue                   │
              │──────────────────────────────────────────────│
              │ id (PK)        contractId (FK)                │
              │ customerId (FK)  divisionId (FK)              │
              │ productId (FK)   accountManagerId (FK)        │
              │ year    month    revenue                       │
              └──────────────────────────────────────────────┘

   ┌────────────────────┐     ┌──────────────────────────────┐
   │  AccountManager    │     │           Product             │
   │────────────────────│     │──────────────────────────────│
   │ id (PK)            │     │ id (PK)   code  name          │
   │ code  name  fullName│     │ lineOfBusiness  category      │
   │ divisionId (FK)    │     │ subProducts[]  description    │
   │ area               │     │ ── Computed ─────────────────│
   │ ── Computed ───────│     │ totalRevenue2026              │
   │ totalRevenue2026   │     │ contractCount                 │
   │ contractCount      │     │ activeCustomerCount           │
   │ customerCount      │     └──────────────────────────────┘
   │ winCount           │
   └────────────────────┘

   ┌────────────────────────────────────────────────────────┐
   │                     Opportunity                         │
   │────────────────────────────────────────────────────────│
   │ id (PK)   divisionId (FK)   customerName               │
   │ lineOfBusiness    productId (FK)                        │
   │ capacityMbps      status (Win / Lost / Open)            │
   │ lostReason        competitor    competitorPrice         │
   │ description       mrc   otc    totalRevenue             │
   │ period            notes                                 │
   └────────────────────────────────────────────────────────┘

   ┌────────────────────────────────────────────────────────┐
   │                   CrossSellTarget                       │
   │────────────────────────────────────────────────────────│
   │ id (PK)   customerId (FK)   customerName               │
   │ currentProductIds[]   recommendedProductIds[]          │
   │ opportunity    estimatedMRCUplift   priority            │
   │ accountManagerId (FK)                                   │
   └────────────────────────────────────────────────────────┘
```

---

## 3. Normalized Data Model

### 3.1 Dimension Tables (Reference / Lookup)

| Entity | Records | Key Fields |
|---|---|---|
| `divisions` | 4 | EAM, GSAM, TDS, PTI |
| `areas` | 6 | HQ, JKT, SUM, KAL, JAW, BAT |
| `industries` | 9 | Telco, Energy, NAP/ISP, Mining, Oil & Gas, Manufacturing, Finance, Government, Other |
| `products` | 6 | SISKA, SINTA, AMBER, GITA, SORAIA, SINATRA |
| `account-managers` | 12 | EGA, HABIB, IVAN, JUANGGA (EAM); CLARAS, KHAIRUNNISA, JUNITA, HARYOSO, ARGYA, RASYID, KELVIN, ERDIKA (GSAM) |

### 3.2 Fact Tables

| Entity | Records | Notes |
|---|---|---|
| `customers` | 73 | 46 EAM + 26 GSAM + 1 PTI unique clients |
| `contracts` | 192 | One customer can have multiple project contracts |
| `monthly-revenues` | 846 | Time-series; each row = 1 contract × 1 month |
| `monthly-summary` | 12 | Pre-aggregated by month for trend charts |
| `opportunities` | 11 | Win/Lost pipeline, May 2026 period |
| `cross-sell` | 61 | Derived cross-sell recommendations |

---

## 4. Business Domain Concepts

### 4.1 SCS Divisions

| Code | Full Name | Customer Type | Primary Product | Focus |
|---|---|---|---|---|
| **EAM** | SCS HO Corporate Non Pertamina | External | SISKA | Connectivity: IPLC, DPLC, IPTR for ISPs and Telcos |
| **GSAM** | SCS HO Corporate Pertamina | Internal | SINTA / AMBER / GITA | Pro Services for PGN & Pertamina Group entities |
| **TDS** | Telemedia Dinamika Sarana | Internal | SISKA | Internal PGNCOM Gasnet network billing |
| **PTI** | Pertamina Group Internal | Internal | SISKA | Pertamina subsidiaries connectivity |

### 4.2 Product Catalog

| Code | Name | LOB | Sub-Products | Unit |
|---|---|---|---|---|
| **SISKA** | Sistem Komunikasi | Connectivity | IPLC, DPLC, IPTR, PGas-SIX, IEPL, DEPL | Mbps |
| **SINTA** | Sistem Infrastruktur TI | Professional Services | Server/Network Lease, Managed Print, UPS | Contract |
| **AMBER** | Cybersecurity Services | Professional Services | SOC, Pentest, SIEM, Cyber Operations | Contract |
| **GITA** | HR & Attendance Platform | Professional Services | Attendance Online, HR Analytics | User/Year |
| **SORAIA** | Professional Services | Professional Services | IT Consulting, System Integration | Contract |
| **SINATRA** | Managed Services | Professional Services | Network Management, IT Operations | Contract |

### 4.3 Connectivity Sub-Products (SISKA)

| Code | Meaning | Capacity Field |
|---|---|---|
| IPLC | International Private Leased Circuit | `iplcMbps` |
| DPLC | Domestic Private Leased Circuit | `dplcMbps` |
| IPTR | IP Transit Reguler | `iptrMbps` |
| PGas-SIX | PGAS Internet Exchange | `pgasSixMbps` |
| IEPL | International Ethernet Private Line | `ieplMbps` |
| DEPL | Domestic Ethernet Private Line | `deplMbps` |

### 4.4 Contract Status Lifecycle

```
[New/Pending] ──► [Active] ──► [Autorenewed]  (open-ended, no expiry)
                     │
                     ├──► [Expiring]  (within 90 days)
                     │
                     ├──► [Expired]   (past end date, not renewed)
                     │
                     └──► [Terminated]  (deaktivasi / customer-initiated)
```

### 4.5 Revenue Charging Model

| Component | Field | Description |
|---|---|---|
| **MRC** | `mrc` | Monthly Recurring Charge — billed every month |
| **OTC** | `otc` | One-Time Charge — billed at activation |
| **Installation** | `installation` | Physical installation fee |
| **Total 2026** | `total2026` | Sum of all monthly MRC rows in 2026 |
| **Carry Over** | `carryOver2027` | Revenue already contracted but billing in 2027 |

---

## 5. Key Metrics (from May 2026 Report)

| Metric | Value |
|---|---|
| Total Customers | 73 |
| Total Contracts | 192 |
| Active + Autorenewed | 171 (89%) |
| Terminated | 8 (4%) |
| YTD Revenue (Jan–May 2026) | Rp 202.7 Billion |
| Monthly MRC (Total Active) | ~Rp 40.5B / month |
| Top Customer | PGAS International — Rp 67.5B |
| Win Rate (May 2026 Pipeline) | 73% (8 Win / 3 Lost) |
| Cross-Sell Targets | 61 customers |

### Revenue by Division (YTD Jan–May 2026)

| Division | Revenue | Share |
|---|---|---|
| EAM (External Telco) | ~Rp 44.2B | 21.8% |
| GSAM (Internal Pertamina) | ~Rp 131.0B | 64.6% |
| PTI (Pertamina Internal PTI) | ~Rp 27.5B | 13.6% |

### Top 5 Customers by Revenue

| # | Customer | Division | Revenue (YTD) |
|---|---|---|---|
| 1 | PGAS International | PTI | Rp 67.5B |
| 2 | Pertamina Persero | GSAM | Rp 47.9B |
| 3 | PGN – IOGM | GSAM | Rp 23.1B |
| 4 | Supra Primatama Nusantara | EAM | Rp 9.7B |
| 5 | Eka Mas Republik | EAM | Rp 9.1B |

---

## 6. TypeScript Type System

```
src/types/
├── entities.ts         Division, Area, Industry, enums (BusinessEntityType, CustomerType, LineOfBusiness)
├── product.ts          Product, ProductCode, ProductCategory
├── accountManager.ts   AccountManager
├── customer.ts         Customer, RiskLevel
├── contract.ts         Contract, ContractCapacity, ContractStatus
├── revenue.ts          MonthlyRevenue, MonthlySummary, RevenueByDimension
├── opportunity.ts      Opportunity, CrossSellTarget, OpportunityStatus, CrossSellPriority
├── analytics.ts        KpiMetric, DashboardKpis, ChartDataPoint, FilterOption, DataFilters,
│                       RevenueTrendPoint, ContractStatusSummary, RiskSummary, ProductRevenueMix,
│                       CustomerAnalyticsSummary, RevenueAnalyticsSummary,
│                       ContractAnalyticsSummary, AccountManagerSummary
└── index.ts            Barrel re-export of all types above
```

---

## 7. Data Folder Structure

```
src/data/
├── index.ts                  ← Single import point + all query functions
├── divisions.json            ← 4 records
├── areas.json                ← 6 records
├── industries.json           ← 9 records
├── products.json             ← 6 records (with computed aggregates)
├── account-managers.json     ← 12 records (with computed aggregates)
├── customers.json            ← 73 records (with computed aggregates)
├── contracts.json            ← 192 records
├── monthly-revenues.json     ← 846 revenue entries (contractId × month)
├── monthly-summary.json      ← 12 pre-aggregated monthly totals
├── opportunities.json        ← 11 win/loss pipeline entries
├── cross-sell.json           ← 61 cross-sell recommendations
└── mockData.ts               ← Phase 1 legacy mock data (kept for Phase 1 pages)
```

---

## 8. Query API (`src/data/index.ts`)

### Lookups
```typescript
getCustomerById(id)       // → Customer | undefined
getContractById(id)       // → Contract | undefined
getProductById(id)        // → Product | undefined
getAMById(id)             // → AccountManager | undefined
customerName(id)          // → display name string
productName(id)           // → display name string
amName(id)                // → display name string
```

### Contract Queries
```typescript
getContractsByCustomer(customerId)        // → Contract[]
getActiveContracts()                      // → Contract[] (Active + Autorenewed)
getExpiringContracts(withinDays = 90)     // → Contract[]
getContractsByProduct(productId)          // → Contract[]
getContractsByAM(amId)                    // → Contract[]
```

### Revenue Queries
```typescript
getRevenueTrend(year?)                    // → RevenueTrendPoint[] for chart
getTotalRevenue(year?)                    // → number (YTD actual)
getRevenueByDimension(dimension, year?)   // → RevenueByDimension[] sorted by revenue
  // dimension: 'product' | 'division' | 'industry' | 'area' | 'accountManager'
```

### Analytics Summaries
```typescript
filterCustomers(filters)         // → Customer[] with multi-field filter
getRiskSummary()                 // → RiskSummary[] (by risk level)
getContractStatusSummary()       // → ContractStatusSummary[]
getProductRevenueMix()           // → ProductRevenueMix[] for pie chart
getAMSummaries()                 // → AccountManagerSummary[] sorted by revenue
computeDashboardKpis()           // → all KPI numbers for executive dashboard
```

---

## 9. Dashboard Module → Data Mapping

| Dashboard Module | Primary Data | Key Queries |
|---|---|---|
| **Executive Dashboard** | All entities | `computeDashboardKpis()`, `getRevenueTrend()`, `getProductRevenueMix()` |
| **Customer Analytics** | `customers`, `industries`, `areas` | `filterCustomers()`, `getRiskSummary()`, `getRevenueByDimension('industry')` |
| **Revenue Analytics** | `monthly-revenues`, `monthly-summary` | `getRevenueTrend()`, `getRevenueByDimension(*)` |
| **Contract Analytics** | `contracts` | `getContractStatusSummary()`, `getExpiringContracts()`, `getActiveContracts()` |
| **Customer Risk** | `customers`, `contracts` | `getRiskSummary()`, `filterCustomers({ riskLevel })` |
| **Product Analytics** | `products`, `contracts` | `getContractsByProduct()`, `getProductRevenueMix()` |
| **Cross Selling** | `cross-sell`, `customers` | Direct: `crossSellTargets` |
| **Account Manager** | `account-managers`, `opportunities` | `getAMSummaries()`, `getContractsByAM()` |

---

## 10. Design Decisions

1. **Denormalized computed aggregates** — `customers.totalRevenue2026`, `products.contractCount`, etc. are pre-computed at extraction time. No runtime aggregation needed for simple KPIs; faster chart rendering.

2. **Monthly revenues as fact table** — The original Excel had Jan–Dec as wide columns. These are normalized to one row per (contract × month) enabling any aggregation (by customer, product, AM, area) without repeated joins.

3. **`isActual` flag on trend data** — `getRevenueTrend()` sets `isActual: false` for months beyond the report period (Jun–Dec 2026). Charts can render these as dashed/projected lines.

4. **Embedded `capacity` object** — Capacity data (IPLC/DPLC/IPTR breakdowns) stays embedded in the `Contract` document rather than a separate table. It's always fetched together with the contract and never queried independently.

5. **`BusinessEntityType` as string union** — Kept as `'PGN Group' | 'Pertamina Group' | 'Pihak ke 3'` (not a FK) because this is a classification dimension, not a managed entity with its own attributes.

6. **Cross-sell derived at build time** — `cross-sell.json` is computed by the extraction script. No runtime logic needed in the dashboard; just display and filter the pre-scored targets.
