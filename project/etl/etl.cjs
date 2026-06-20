/**
 * etl.js — Main ETL pipeline
 * Reads: project/data/Complaint ALL Pelanggan Januari - Mei 2026.xlsx
 * Reads: src/data/customers.json, contracts.json, products.json, account-managers.json
 * Writes (to src/data/):
 *   complaints.json, complaint-customers.json, complaint-services.json,
 *   complaint-segments.json, complaint-technicians.json,
 *   complaint-customer-map.json, customer-monitoring.json
 *
 * Run: node project/etl/etl.js
 */

const ExcelJS = require('exceljs')
const fs      = require('fs')
const path    = require('path')

const { CANONICAL_SEGMENTS, normalizeSegment } = require('./segment-map.cjs')

// ── Paths ────────────────────────────────────────────────────────────────────
const ROOT    = path.resolve(__dirname, '../../')
const SRC     = path.join(ROOT, 'src/data')
const EXCEL   = path.join(ROOT, 'project/data/Complaint ALL Pelanggan Januari - Mei 2026.xlsx')

// ── Reference date (current as of this platform) ─────────────────────────────
const NOW          = new Date('2026-06-17')
const EXPIRY_HORIZON = new Date('2026-09-17')   // 90-day lookahead

// ── Load CRM data ─────────────────────────────────────────────────────────────
const CRM_CUSTOMERS  = JSON.parse(fs.readFileSync(path.join(SRC, 'customers.json'), 'utf8'))
const CRM_CONTRACTS  = JSON.parse(fs.readFileSync(path.join(SRC, 'contracts.json'), 'utf8'))
const CRM_PRODUCTS   = JSON.parse(fs.readFileSync(path.join(SRC, 'products.json'), 'utf8'))
const CRM_AMS        = JSON.parse(fs.readFileSync(path.join(SRC, 'account-managers.json'), 'utf8'))
const MONTHLY_REVS   = JSON.parse(fs.readFileSync(path.join(SRC, 'monthly-revenues.json'), 'utf8'))

// ── Normalisation helpers ─────────────────────────────────────────────────────

function normalizeDowntime(raw) {
  if (!raw || raw === 'None') return null
  const m = String(raw).match(/(\d+):(\d+):(\d+)/)
  if (!m) return null
  return parseInt(m[1]) * 60 + parseInt(m[2])   // integer minutes
}

function parseDateString(raw) {
  if (!raw) return null
  const s = String(raw).trim()
  // Strip any garbage prefix (e.g. "e 2026-01-01..." → "2026-01-01...")
  const clean = s.replace(/^[^0-9]+/, '')
  // Try ISO-ish format first
  const isoMatch = clean.match(/(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2})/)
  if (isoMatch) return isoMatch[1].replace(' ', 'T')
  const dateOnly = clean.match(/(\d{4}-\d{2}-\d{2})/)
  if (dateOnly) return dateOnly[1]
  return null
}

function splitCids(raw) {
  if (!raw) return []
  return String(raw).split(',').map(c => c.trim()).filter(c => c.length > 0)
}

function normalizeFaultType(raw) {
  if (!raw) return 'Unknown'
  const s = String(raw).toLowerCase().trim()
  if (s === 'rfo') return 'RFO'
  if (s === 'incident report') return 'IncidentReport'
  if (s === 'not set') return 'NotSet'
  return 'Unknown'
}

function normalizeActionCategory(raw) {
  if (!raw) return 'unknown'
  const s = String(raw).toLowerCase().trim()
  if (s.includes('no action at pgncom') || s === 'no action') return 'no_action'
  if (/splicing|penyambungan|jumper|link back|resplicing|re-splic/.test(s)) return 'splicing'
  if (/swap core|switchover|reroute|auto.?reroute|autoswitch|switch to another|alternate route/.test(s)) return 'reroute'
  if (/recovery fo|recovery fiber|recovery fibre|fiber failure|fibre failure/.test(s)) return 'fiber_recovery'
  if (/monitoring/.test(s)) return 'monitoring'
  if (/hard restart|restart|reboot/.test(s)) return 'restart'
  if (/patch|jumper/.test(s) && !/splicing/.test(s)) return 'patch_jumper'
  return 'other'
}

function normalizeCableOwner(raw) {
  if (!raw || raw === '-') return 'Unknown'
  const s = String(raw).toUpperCase().trim()
  if (s === 'PGNCOM') return 'PGNCOM'
  if (s === 'PARTNER') return 'PARTNER'
  return 'Unknown'
}

function getServiceCategory(code) {
  if (!code || code === '-') return 'Unknown'
  const c = String(code).toUpperCase()
  if (c.startsWith('DPLC'))              return 'DPLC'
  if (c.startsWith('IPLC'))              return 'IPLC'
  if (c.startsWith('EPLC') || c.startsWith('IEPL')) return 'IEPL'
  if (c.startsWith('IPTR'))              return 'IP Transit'
  if (c.startsWith('ACCS'))              return 'Access'
  if (c.startsWith('EXCH'))             return 'Exchange'
  if (c.startsWith('MIX'))              return 'Mixed'
  if (/^PT(MP|LP|PL)/.test(c))         return 'Wireless'
  if (c.startsWith('VASS'))             return 'Value Added'
  if (c.startsWith('INCT'))             return 'Internet'
  return 'Other'
}

function mapServiceToProduct(code) {
  if (!code || code === '-') return null
  const c = String(code).toUpperCase()
  if (/^(DPLC|IPLC|EPLC|IEPL|IPTR|ACCS|EXCH|MIX|INCT)/.test(c)) return 'prod-siska'
  if (/^PT(MP|LP|PL)/.test(c)) return 'prod-siska'
  if (c.startsWith('VASS')) return 'prod-soraia'
  return null
}

// ── Customer matching ─────────────────────────────────────────────────────────

function normForMatch(name) {
  return String(name)
    .toLowerCase()
    .replace(/\bpt\.?\s+/g, '')
    .replace(/\bcv\.?\s+/g, '')
    .replace(/\(persero\)/g, '')
    .replace(/\btbk\b/g, '')
    .replace(/\bpersero\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const CRM_NORM = CRM_CUSTOMERS.map(c => ({
  ...c,
  _norm: normForMatch(c.name),
}))

// Pre-index customer CIDs (only cust-0073 currently has one)
const CID_TO_CUSTOMER = {}
CRM_CUSTOMERS.forEach(c => {
  if (c.cid) {
    String(c.cid).split(',').map(x => x.trim()).filter(Boolean).forEach(cid => {
      CID_TO_CUSTOMER[cid] = c.id
    })
  }
})

function matchCustomer(complaintName, cids = []) {
  // Priority 1: CID → customers.json
  for (const cid of cids) {
    if (CID_TO_CUSTOMER[cid]) {
      return { customerId: CID_TO_CUSTOMER[cid], confidence: 1.0, method: 'cid' }
    }
  }

  const norm = normForMatch(complaintName)

  // Priority 2a: exact normalized name match
  for (const c of CRM_NORM) {
    if (c._norm === norm) {
      return { customerId: c.id, confidence: 1.0, method: 'exact_name' }
    }
  }

  // Priority 2b: one is a substring of the other (both >5 chars)
  if (norm.length > 5) {
    for (const c of CRM_NORM) {
      if (c._norm.length > 5 && (c._norm.includes(norm) || norm.includes(c._norm))) {
        return { customerId: c.id, confidence: 0.85, method: 'substring' }
      }
    }
  }

  // Priority 2c: word overlap score
  const words = norm.split(' ').filter(w => w.length > 3)
  let bestScore = 0, bestId = null
  for (const c of CRM_NORM) {
    const cWords = c._norm.split(' ').filter(w => w.length > 3)
    const overlap = words.filter(w => cWords.includes(w)).length
    const total   = Math.max(words.length, cWords.length)
    if (total === 0) continue
    const score = overlap / total
    if (score > bestScore) { bestScore = score; bestId = c.id }
  }
  if (bestScore >= 0.55) {
    return { customerId: bestId, confidence: +(bestScore * 0.7).toFixed(2), method: 'word_overlap' }
  }

  return null
}

// ── Contract helpers ──────────────────────────────────────────────────────────

function parseContractEndDate(raw) {
  if (!raw) return null
  const s = String(raw).trim()
  if (/autorenew/i.test(s) || /kontrak baru/i.test(s)) return null
  // ISO date
  const iso = s.match(/\d{4}-\d{2}-\d{2}/)
  if (iso) return new Date(iso[0])
  // DD/MM/YYYY
  const dmy = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (dmy) return new Date(`${dmy[3]}-${dmy[2].padStart(2,'0')}-${dmy[1].padStart(2,'0')}`)
  // Numeric (Excel serial)
  const num = parseInt(s)
  if (!isNaN(num) && num > 40000) {
    const d = new Date((num - 25569) * 86400 * 1000)
    return isNaN(d) ? null : d
  }
  // "31 Desember 2026" etc.
  const months = { januari:0, februari:1, maret:2, april:3, mei:4, juni:5, juli:6, agustus:7, september:8, oktober:9, november:10, desember:11, january:0, february:1, march:2, may:4, june:5, july:6, august:7, october:9, december:11 }
  const parts = s.toLowerCase().split(/\s+/)
  if (parts.length === 3) {
    const mon = months[parts[1]]
    if (mon !== undefined) return new Date(parseInt(parts[2]), mon, parseInt(parts[0]))
  }
  return null
}

// Build per-customer contract summaries from CRM
const CUST_CONTRACT_MAP = {}
CRM_CONTRACTS.forEach(c => {
  if (!CUST_CONTRACT_MAP[c.customerId]) {
    CUST_CONTRACT_MAP[c.customerId] = { contracts: [], productIds: new Set() }
  }
  CUST_CONTRACT_MAP[c.customerId].contracts.push(c)
  CUST_CONTRACT_MAP[c.customerId].productIds.add(c.productId)
})

// Build per-customer 2026 revenue from monthly-revenues
const CUST_REVENUE_MAP = {}
MONTHLY_REVS.forEach(r => {
  if (!CUST_REVENUE_MAP[r.customerId]) CUST_REVENUE_MAP[r.customerId] = 0
  CUST_REVENUE_MAP[r.customerId] += r.revenue
})

// ── Main ETL ─────────────────────────────────────────────────────────────────

async function runETL() {
  console.log('Reading Excel...')
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.readFile(EXCEL)
  const ws = wb.getWorksheet('Sheet1')

  // ── Parse rows ───────────────────────────────────────────────────────────────
  const rawRows = []
  ws.eachRow((row, rn) => {
    if (rn === 1) return
    const v = row.values.slice(1)
    if (!v[0]) return
    rawRows.push({
      ticketId:     parseInt(v[0]) || v[0],
      problem:      v[1] ? String(v[1]).trim() : null,
      contactRef:   v[2] ? String(v[2]).trim() : null,
      assignedTo:   v[3] ? String(v[3]).trim() : null,
      customerName: v[4] ? String(v[4]).trim() : null,
      cidRaw:       v[5] ? String(v[5]).trim() : null,
      serviceCode:  v[6] ? String(v[6]).trim() : null,
      kabelRaw:     v[7] ? String(v[7]).trim() : null,
      openDateRaw:  v[10] ? String(v[10]) : null,
      closeDateRaw: v[11] ? String(v[11]) : null,
      downtimeRaw:  v[12] ? String(v[12]).trim() : null,
      detailProblem:v[13] ? String(v[13]).trim() : null,
      segmentRaw:   v[14] ? String(v[14]).trim() : null,
      rfoRaw:       v[15] ? String(v[15]).trim() : null,
      actionSolve:  v[16] ? String(v[16]).trim() : null,
      submittedBy:  v[17] ? String(v[17]).trim() : null,
      closedBy:     v[18] ? String(v[18]).trim() : null,
    })
  })
  console.log(`  Parsed ${rawRows.length} raw rows`)

  // ── Build customer map first (needed for complaints) ──────────────────────────
  const complaintCustomerNames = [...new Set(rawRows.map(r => r.customerName).filter(Boolean))]
  const customerMatchCache = {}
  complaintCustomerNames.forEach(name => {
    customerMatchCache[name] = matchCustomer(name, [])
  })

  // ── Transform rows → complaints ───────────────────────────────────────────────
  const complaints = rawRows.map((r, i) => {
    const cids          = splitCids(r.cidRaw)
    const match         = matchCustomer(r.customerName, cids)
    const downtimeMins  = normalizeDowntime(r.downtimeRaw)
    const segId         = normalizeSegment(r.segmentRaw)
    const serviceCode   = r.serviceCode && r.serviceCode !== '-' ? r.serviceCode.toUpperCase() : null
    const openDate      = parseDateString(r.openDateRaw)
    const monthMatch    = openDate ? openDate.match(/^\d{4}-(\d{2})/) : null
    const month         = monthMatch ? parseInt(monthMatch[1]) : null

    return {
      id:              `cmpl-${String(i + 1).padStart(5, '0')}`,
      ticketId:        r.ticketId,
      customerId:      match ? match.customerId : null,
      customerName:    r.customerName,
      contactRef:      r.contactRef,
      assignedTo:      r.assignedTo,
      problem:         r.problem,
      detailProblem:   r.detailProblem,
      cids,
      serviceCode,
      serviceCategory: getServiceCategory(serviceCode),
      productId:       mapServiceToProduct(serviceCode),
      cableOwner:      normalizeCableOwner(r.kabelRaw),
      segmentId:       segId,
      segmentRaw:      r.segmentRaw || null,
      faultType:       normalizeFaultType(r.rfoRaw),
      actionSolve:     r.actionSolve,
      actionCategory:  normalizeActionCategory(r.actionSolve),
      submittedBy:     r.submittedBy,
      closedBy:        r.closedBy,
      openDate,
      closeDate:       parseDateString(r.closeDateRaw),
      downtimeMinutes: downtimeMins,
      downtimeHours:   downtimeMins !== null ? +(downtimeMins / 60).toFixed(2) : null,
      downtimeRaw:     r.downtimeRaw && r.downtimeRaw !== 'None' ? r.downtimeRaw : null,
      month,
      year:            2026,
    }
  })

  // ── complaint-services.json ───────────────────────────────────────────────────
  const serviceStatsMap = {}
  complaints.forEach(c => {
    const code = c.serviceCode
    if (!code) return
    if (!serviceStatsMap[code]) serviceStatsMap[code] = {
      code,
      category: c.serviceCategory,
      productId: c.productId,
      ticketCount: 0, totalDowntimeMinutes: 0, downtimeCount: 0,
    }
    serviceStatsMap[code].ticketCount++
    if (c.downtimeMinutes !== null) {
      serviceStatsMap[code].totalDowntimeMinutes += c.downtimeMinutes
      serviceStatsMap[code].downtimeCount++
    }
  })

  const SERVICE_LABELS = {
    DPLC: 'Dedicated Private Leased Circuit',
    IPLC: 'International Private Leased Circuit',
    IEPL: 'International Ethernet Private Line',
    IPTR: 'IP Transit Regular',
    ACCS: 'Access',
    EXCH: 'Exchange',
    MIX:  'Mixed / Managed Service',
    VASS: 'Value Added Service',
    INCT: 'Internet Connect',
    PTMP: 'Point-to-Multipoint (Wireless)',
    PTLP: 'Point-to-Local-Point (Wireless)',
    PTPL: 'Point-to-Plural (Wireless)',
    EPLC: 'Ethernet Private Leased Circuit',
  }

  const complaintServices = Object.values(serviceStatsMap)
    .sort((a, b) => b.ticketCount - a.ticketCount)
    .map(s => {
      const prefix = s.code.replace(/\d+$/, '')
      const avgDt  = s.downtimeCount > 0 ? Math.round(s.totalDowntimeMinutes / s.downtimeCount) : null
      return {
        code:                 s.code,
        name:                 SERVICE_LABELS[prefix] || s.category,
        category:             s.category,
        productId:            s.productId,
        ticketCount:          s.ticketCount,
        totalDowntimeMinutes: s.totalDowntimeMinutes,
        avgDowntimeMinutes:   avgDt,
        hasDowntimeData:      s.downtimeCount > 0,
      }
    })

  // ── complaint-segments.json ───────────────────────────────────────────────────
  const segStatsMap = {}
  complaints.forEach(c => {
    const sid = c.segmentId || 'seg-unknown'
    if (!segStatsMap[sid]) segStatsMap[sid] = {
      ticketCount: 0, totalDowntime: 0, downtimeCount: 0,
      faultTypes: {}, cableOwners: {}, months: {},
    }
    const st = segStatsMap[sid]
    st.ticketCount++
    if (c.downtimeMinutes !== null) {
      st.totalDowntime += c.downtimeMinutes
      st.downtimeCount++
    }
    st.faultTypes[c.faultType] = (st.faultTypes[c.faultType] || 0) + 1
    st.cableOwners[c.cableOwner] = (st.cableOwners[c.cableOwner] || 0) + 1
    if (c.month) st.months[c.month] = (st.months[c.month] || 0) + 1
  })

  // Collect alias sets from raw data
  const segAliasMap = {}
  complaints.forEach(c => {
    if (!c.segmentRaw || !c.segmentId) return
    if (!segAliasMap[c.segmentId]) segAliasMap[c.segmentId] = new Set()
    segAliasMap[c.segmentId].add(c.segmentRaw)
  })

  const complaintSegments = CANONICAL_SEGMENTS.map(seg => {
    const st  = segStatsMap[seg.id] || {}
    const avg = (st.downtimeCount || 0) > 0 ? Math.round(st.totalDowntime / st.downtimeCount) : null
    const aliases = segAliasMap[seg.id] ? [...segAliasMap[seg.id]].sort() : []
    return {
      id:                   seg.id,
      name:                 seg.name,
      region:               seg.region,
      routeType:            seg.routeType,
      ticketCount:          st.ticketCount || 0,
      totalDowntimeMinutes: st.totalDowntime || 0,
      avgDowntimeMinutes:   avg,
      faultTypeBreakdown:   st.faultTypes || {},
      cableOwnerBreakdown:  st.cableOwners || {},
      monthlyBreakdown:     st.months || {},
      aliasCount:           aliases.length,
      aliases,
    }
  }).filter(s => s.ticketCount > 0 || s.id === 'seg-unknown')
    .sort((a, b) => b.ticketCount - a.ticketCount)

  // ── complaint-technicians.json ────────────────────────────────────────────────
  const techMap = {}
  complaints.forEach(c => {
    ;[['submittedBy', c.submittedBy], ['closedBy', c.closedBy]].forEach(([field, name]) => {
      if (!name || name === '-') return
      if (!techMap[name]) techMap[name] = { name, ticketsSubmitted: 0, ticketsClosed: 0, monthlyActivity: {} }
      if (field === 'submittedBy') techMap[name].ticketsSubmitted++
      if (field === 'closedBy')    techMap[name].ticketsClosed++
      if (c.month) {
        if (!techMap[name].monthlyActivity[c.month]) techMap[name].monthlyActivity[c.month] = { submitted: 0, closed: 0 }
        if (field === 'submittedBy') techMap[name].monthlyActivity[c.month].submitted++
        if (field === 'closedBy')    techMap[name].monthlyActivity[c.month].closed++
      }
    })
  })
  const totalTx = complaints.length
  const complaintTechnicians = Object.values(techMap)
    .sort((a, b) => b.ticketsSubmitted - a.ticketsSubmitted)
    .map((t, i) => ({
      id:              `tech-${String(i + 1).padStart(3, '0')}`,
      name:            t.name,
      role:            'NOC Engineer',
      ticketsSubmitted: t.ticketsSubmitted,
      ticketsClosed:   t.ticketsClosed,
      submitterShare:  +((t.ticketsSubmitted / totalTx) * 100).toFixed(1),
      closerShare:     +((t.ticketsClosed / totalTx) * 100).toFixed(1),
      monthlyActivity: t.monthlyActivity,
    }))

  // ── complaint-customers.json ──────────────────────────────────────────────────
  const custStatsMap = {}
  complaints.forEach(c => {
    const key = c.customerName
    if (!key) return
    if (!custStatsMap[key]) custStatsMap[key] = {
      customerName: key, customerId: c.customerId,
      totalTickets: 0, rfoTickets: 0, incidentReports: 0, notSetTickets: 0,
      pgncomTickets: 0, partnerTickets: 0, unknownCableTickets: 0,
      totalDowntime: 0, downtimeCount: 0, maxDowntime: 0,
      serviceCodes: new Set(), cids: new Set(),
      months: {},
      actionCategories: {},
    }
    const st = custStatsMap[key]
    st.totalTickets++
    if (c.faultType === 'RFO')            st.rfoTickets++
    if (c.faultType === 'IncidentReport') st.incidentReports++
    if (c.faultType === 'NotSet')         st.notSetTickets++
    if (c.cableOwner === 'PGNCOM')        st.pgncomTickets++
    if (c.cableOwner === 'PARTNER')       st.partnerTickets++
    if (c.cableOwner === 'Unknown')       st.unknownCableTickets++
    if (c.downtimeMinutes !== null) {
      st.totalDowntime += c.downtimeMinutes
      st.downtimeCount++
      if (c.downtimeMinutes > st.maxDowntime) st.maxDowntime = c.downtimeMinutes
    }
    if (c.serviceCode) st.serviceCodes.add(c.serviceCode)
    c.cids.forEach(cid => st.cids.add(cid))
    if (c.month) st.months[c.month] = (st.months[c.month] || 0) + 1
    if (c.actionCategory) st.actionCategories[c.actionCategory] = (st.actionCategories[c.actionCategory] || 0) + 1
  })

  function classifyComplaint(count) {
    if (count > 30) return 'High'
    if (count >= 10) return 'Medium'
    return 'Low'
  }

  const complaintCustomers = Object.values(custStatsMap)
    .sort((a, b) => b.totalTickets - a.totalTickets)
    .map((st, i) => {
      const avg = st.downtimeCount > 0 ? Math.round(st.totalDowntime / st.downtimeCount) : null
      const rfoRate = st.totalTickets > 0 ? +((st.rfoTickets / st.totalTickets) * 100).toFixed(1) : 0
      return {
        id:                    `ccust-${String(i + 1).padStart(3, '0')}`,
        customerName:          st.customerName,
        customerId:            st.customerId,
        isInCRM:               !!st.customerId,
        totalTickets:          st.totalTickets,
        rfoTickets:            st.rfoTickets,
        incidentReports:       st.incidentReports,
        notSetTickets:         st.notSetTickets,
        rfoRate,
        pgncomCableTickets:    st.pgncomTickets,
        partnerCableTickets:   st.partnerTickets,
        unknownCableTickets:   st.unknownCableTickets,
        totalDowntimeMinutes:  st.totalDowntime,
        avgDowntimeMinutes:    avg,
        maxDowntimeMinutes:    st.maxDowntime,
        serviceCodes:          [...st.serviceCodes].sort(),
        cids:                  [...st.cids].sort(),
        monthlyBreakdown:      st.months,
        actionCategories:      st.actionCategories,
        complaintClass:        classifyComplaint(st.totalTickets),
      }
    })

  // ── complaint-customer-map.json ───────────────────────────────────────────────
  // Re-run matching per unique complaint customer name, with CID context
  const cidsByCustomerName = {}
  complaints.forEach(c => {
    if (!c.customerName) return
    if (!cidsByCustomerName[c.customerName]) cidsByCustomerName[c.customerName] = new Set()
    c.cids.forEach(cid => cidsByCustomerName[c.customerName].add(cid))
  })

  const complaintCustomerMap = complaintCustomers.map((cc, i) => {
    const cids  = [...(cidsByCustomerName[cc.customerName] || [])]
    const match = matchCustomer(cc.customerName, cids)
    const crm   = match ? CRM_CUSTOMERS.find(c => c.id === match.customerId) : null
    return {
      id:                `cmap-${String(i + 1).padStart(3, '0')}`,
      complaintCustomerId: cc.id,
      customerName:      cc.customerName,
      customerId:        match ? match.customerId : null,
      crmCustomerName:   crm ? crm.name : null,
      isInCRM:           !!match,
      confidence:        match ? match.confidence : 0,
      matchMethod:       match ? match.method : 'unmatched',
      cidsInComplaints:  cids,
      totalTickets:      cc.totalTickets,
      complaintClass:    cc.complaintClass,
    }
  }).sort((a, b) => b.totalTickets - a.totalTickets)

  // ── customer-monitoring.json ──────────────────────────────────────────────────

  function classifyDowntime(avgDt, maxDt, total) {
    if (avgDt !== null && (avgDt > 720 || (maxDt && maxDt > 4320))) return 'Critical'
    if (avgDt !== null && (avgDt > 240 || total > 2000))              return 'High'
    if (avgDt !== null && (avgDt > 60))                               return 'Medium'
    return 'Low'
  }

  function isServiceIPLC(codes) {
    return codes.some(c => /^IPLC/i.test(c))
  }

  function isServiceIEPL(codes) {
    return codes.some(c => /^(EPLC|IEPL)/i.test(c))
  }

  function hasExpiringContract(custId) {
    if (!custId) return false
    const contracts = (CUST_CONTRACT_MAP[custId] || {}).contracts || []
    return contracts.some(c => {
      const d = parseContractEndDate(c.endDate)
      return d && d >= NOW && d <= EXPIRY_HORIZON
    })
  }

  function monitoringScore({ complaintClass, downtimeClass, healthScore, isExpiring, rfoRate }) {
    let score = 0
    if (complaintClass === 'High')     score += 30
    else if (complaintClass === 'Medium') score += 15
    else                                  score += 5
    if (downtimeClass === 'Critical')  score += 25
    else if (downtimeClass === 'High') score += 15
    else if (downtimeClass === 'Medium') score += 8
    if (healthScore !== null) score += Math.round((100 - healthScore) * 0.20)
    if (isExpiring)  score += 10
    if (rfoRate > 60) score += 5
    return Math.min(100, Math.round(score))
  }

  function monitoringStatus(score) {
    if (score >= 76) return 'Critical'
    if (score >= 51) return 'Alert'
    if (score >= 26) return 'Watch'
    return 'Green'
  }

  // Build monitoring from all complaint customers
  const ccMap = {}
  complaintCustomers.forEach(cc => { ccMap[cc.customerName] = cc })

  // Collect CRM customers not appearing in complaints (they still get a row with 0 complaints)
  const crmNotInComplaints = CRM_CUSTOMERS.filter(c =>
    !complaintCustomers.some(cc => cc.customerId === c.id)
  )

  const allMonitoringInputs = [
    ...complaintCustomers.map(cc => ({ source: 'complaint', cc })),
    ...crmNotInComplaints.map(c  => ({ source: 'crm_only', crm: c })),
  ]

  const customerMonitoring = allMonitoringInputs.map((inp, idx) => {
    const isComplaint = inp.source === 'complaint'
    const cc    = isComplaint ? inp.cc : null
    const crmId = isComplaint ? cc.customerId : inp.crm.id
    const crm   = crmId ? CRM_CUSTOMERS.find(c => c.id === crmId) : null

    const name = isComplaint ? cc.customerName : inp.crm.name
    const ctrData = crmId ? (CUST_CONTRACT_MAP[crmId] || { contracts: [], productIds: new Set() }) : null

    // Contract summary
    const contracts   = ctrData ? ctrData.contracts : []
    const activeCtrs  = contracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed' || /autorenew/i.test(String(c.endDate || '')))
    const expiringCtrs= contracts.filter(c => {
      const d = parseContractEndDate(c.endDate)
      return d && d >= NOW && d <= EXPIRY_HORIZON
    })
    const productIds  = ctrData ? [...ctrData.productIds] : []

    // Revenue
    const revenue = crmId ? (CUST_REVENUE_MAP[crmId] || 0) : 0
    const mrc     = contracts.reduce((s, c) => s + (c.mrc || 0), 0)

    // Complaint stats
    const complaintCount   = cc ? cc.totalTickets : 0
    const rfoCount         = cc ? cc.rfoTickets : 0
    const irCount          = cc ? cc.incidentReports : 0
    const totalDt          = cc ? cc.totalDowntimeMinutes : 0
    const avgDt            = cc ? cc.avgDowntimeMinutes : null
    const maxDt            = cc ? cc.maxDowntimeMinutes : 0
    const serviceTypes     = cc ? cc.serviceCodes : []
    const monthlyTrend     = cc ? [1,2,3,4,5].map(m => cc.monthlyBreakdown[m] || 0) : [0,0,0,0,0]

    const complaintClass   = cc ? cc.complaintClass : 'Low'
    const downtimeClass    = classifyDowntime(avgDt, maxDt, totalDt)
    const healthScore      = crm ? crm.healthScore : null
    const isExpiring       = hasExpiringContract(crmId)
    const rfoRate          = complaintCount > 0 ? +((rfoCount / complaintCount) * 100).toFixed(1) : 0

    const score  = monitoringScore({ complaintClass, downtimeClass, healthScore, isExpiring, rfoRate })
    const status = monitoringStatus(score)

    return {
      id:                   `mon-${String(idx + 1).padStart(4, '0')}`,
      customerName:         name,
      customerId:           crmId || null,
      isInCRM:              !!crm,

      // CRM dimensions
      accountManagerId:     crm ? crm.accountManagerId : null,
      divisionId:           crm ? crm.divisionId : null,
      areaId:               crm ? crm.areaId : null,
      industryId:           crm ? crm.industryId : null,
      riskLevel:            crm ? crm.riskLevel : null,
      healthScore,

      // Revenue
      totalRevenue2026:     revenue,
      mrcTotal:             mrc,

      // Contracts
      contractCount:        contracts.length,
      activeContractCount:  activeCtrs.length,
      expiringContractCount: expiringCtrs.length,
      productIds,
      productCount:         productIds.length,

      // Complaints
      complaintCount,
      rfoCount,
      incidentReportCount:  irCount,
      totalDowntimeMinutes: totalDt,
      avgDowntimeMinutes:   avgDt,
      maxDowntimeMinutes:   maxDt,
      serviceTypes,
      monthlyComplaintTrend: monthlyTrend,
      faultTypeBreakdown:   {
        RFO:            rfoCount,
        IncidentReport: irCount,
        NotSet:         cc ? cc.notSetTickets : 0,
        Unknown:        cc ? (complaintCount - rfoCount - irCount - (cc.notSetTickets || 0)) : 0,
      },
      cableOwnerBreakdown: {
        PGNCOM:  cc ? cc.pgncomCableTickets : 0,
        PARTNER: cc ? cc.partnerCableTickets : 0,
        Unknown: cc ? cc.unknownCableTickets : 0,
      },

      // Classifications
      complaintClass,
      downtimeClass,

      // Monitoring flags
      isIPLC:              isServiceIPLC(serviceTypes),
      isIEPL:              isServiceIEPL(serviceTypes),
      hasHighComplaint:    complaintCount > 30,
      hasExpiringContract: isExpiring,
      hasHighDowntime:     downtimeClass === 'High' || downtimeClass === 'Critical',

      // Composite score
      monitoringScore:  score,
      monitoringStatus: status,
    }
  }).sort((a, b) => b.monitoringScore - a.monitoringScore || b.complaintCount - a.complaintCount)

  // ── Write output ───────────────────────────────────────────────────────────────
  const write = (filename, data) => {
    const fp = path.join(SRC, filename)
    fs.writeFileSync(fp, JSON.stringify(data, null, 2), 'utf8')
    console.log(`  ✓ ${filename} (${data.length} records)`)
  }

  console.log('\nWriting JSON files...')
  write('complaints.json',           complaints)
  write('complaint-customers.json',  complaintCustomers)
  write('complaint-services.json',   complaintServices)
  write('complaint-segments.json',   complaintSegments)
  write('complaint-technicians.json', complaintTechnicians)
  write('complaint-customer-map.json', complaintCustomerMap)
  write('customer-monitoring.json',  customerMonitoring)

  // Return stats for validation
  return { complaints, complaintCustomers, complaintServices, complaintSegments, complaintTechnicians, complaintCustomerMap, customerMonitoring }
}

module.exports = { runETL }
