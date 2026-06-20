/**
 * validate.js — Post-ETL data validation and report generator
 * Reads all generated JSON files and produces etl-validation-report.json
 *
 * Run: node project/etl/validate.js
 * Or called automatically by run-all.js
 */

const fs   = require('fs')
const path = require('path')

const SRC = path.resolve(__dirname, '../../src/data')

function load(filename) {
  return JSON.parse(fs.readFileSync(path.join(SRC, filename), 'utf8'))
}

function pct(n, total) {
  return total > 0 ? +((n / total) * 100).toFixed(1) : 0
}

function validate() {
  const complaints       = load('complaints.json')
  const ccusts           = load('complaint-customers.json')
  const services         = load('complaint-services.json')
  const segments         = load('complaint-segments.json')
  const technicians      = load('complaint-technicians.json')
  const customerMap      = load('complaint-customer-map.json')
  const monitoring       = load('customer-monitoring.json')

  const total = complaints.length
  const now   = new Date().toISOString()

  // ── complaints.json checks ────────────────────────────────────────────────────
  const cmpl = {
    totalRecords:        total,
    nullCustomerName:    complaints.filter(c => !c.customerName).length,
    nullServiceCode:     complaints.filter(c => !c.serviceCode).length,
    nullSegmentId:       complaints.filter(c => !c.segmentId).length,
    unknownSegment:      complaints.filter(c => c.segmentId === 'seg-unknown').length,
    nullDowntime:        complaints.filter(c => c.downtimeMinutes === null).length,
    hasDowntime:         complaints.filter(c => c.downtimeMinutes !== null).length,
    nullCids:            complaints.filter(c => c.cids.length === 0).length,
    linkedToCRM:         complaints.filter(c => c.customerId !== null).length,
    faultTypes:          { RFO: 0, IncidentReport: 0, NotSet: 0, Unknown: 0 },
    actionCategories:    {},
    cableOwners:         { PGNCOM: 0, PARTNER: 0, Unknown: 0 },
    serviceCategories:   {},
    monthlyDistribution: {},
    maxDowntime:         0,
    avgDowntime:         0,
    totalDowntimeHours:  0,
  }
  let dtSum = 0, dtCount = 0
  complaints.forEach(c => {
    if (c.faultType)      cmpl.faultTypes[c.faultType] = (cmpl.faultTypes[c.faultType] || 0) + 1
    if (c.actionCategory) cmpl.actionCategories[c.actionCategory] = (cmpl.actionCategories[c.actionCategory] || 0) + 1
    if (c.cableOwner)     cmpl.cableOwners[c.cableOwner] = (cmpl.cableOwners[c.cableOwner] || 0) + 1
    if (c.serviceCategory) cmpl.serviceCategories[c.serviceCategory] = (cmpl.serviceCategories[c.serviceCategory] || 0) + 1
    if (c.month)          cmpl.monthlyDistribution[c.month] = (cmpl.monthlyDistribution[c.month] || 0) + 1
    if (c.downtimeMinutes !== null) {
      dtSum  += c.downtimeMinutes
      dtCount++
      if (c.downtimeMinutes > cmpl.maxDowntime) cmpl.maxDowntime = c.downtimeMinutes
    }
  })
  cmpl.avgDowntime       = dtCount > 0 ? Math.round(dtSum / dtCount) : 0
  cmpl.totalDowntimeHours = Math.round(dtSum / 60)

  // Downtime bucket distribution
  cmpl.downtimeBuckets = {
    '<1h':   complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes < 60).length,
    '1-4h':  complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes >= 60 && c.downtimeMinutes < 240).length,
    '4-8h':  complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes >= 240 && c.downtimeMinutes < 480).length,
    '8-24h': complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes >= 480 && c.downtimeMinutes < 1440).length,
    '1-3d':  complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes >= 1440 && c.downtimeMinutes < 4320).length,
    '>3d':   complaints.filter(c => c.downtimeMinutes !== null && c.downtimeMinutes >= 4320).length,
  }

  // Top 10 longest incidents
  cmpl.top10LongestIncidents = complaints
    .filter(c => c.downtimeMinutes !== null)
    .sort((a, b) => b.downtimeMinutes - a.downtimeMinutes)
    .slice(0, 10)
    .map(c => ({
      id: c.id, ticketId: c.ticketId, customerName: c.customerName,
      downtimeMinutes: c.downtimeMinutes, downtimeHours: c.downtimeHours,
      serviceCode: c.serviceCode, faultType: c.faultType, openDate: c.openDate,
    }))

  // ── customer matching summary ─────────────────────────────────────────────────
  const matchStats = {
    totalUniqueComplaintCustomers: customerMap.length,
    matchedToCRM:                  customerMap.filter(m => m.isInCRM).length,
    unmatchedFromCRM:              customerMap.filter(m => !m.isInCRM).length,
    matchMethods: {},
    highConfidence:  customerMap.filter(m => m.confidence >= 0.9).length,
    medConfidence:   customerMap.filter(m => m.confidence >= 0.6 && m.confidence < 0.9).length,
    lowConfidence:   customerMap.filter(m => m.confidence > 0 && m.confidence < 0.6).length,
    unmatched:       customerMap.filter(m => m.confidence === 0).length,
    ticketsLinkedToCRM:   complaints.filter(c => c.customerId).length,
    ticketsUnlinkedToCRM: complaints.filter(c => !c.customerId).length,
  }
  customerMap.forEach(m => {
    matchStats.matchMethods[m.matchMethod] = (matchStats.matchMethods[m.matchMethod] || 0) + 1
  })

  // ── segment classification quality ────────────────────────────────────────────
  const segQuality = {
    totalWithSegmentData:   complaints.filter(c => c.segmentRaw).length,
    totalNullSegment:       complaints.filter(c => !c.segmentRaw).length,
    successfullyNormalized: complaints.filter(c => c.segmentId && c.segmentId !== 'seg-unknown').length,
    unknownSegments:        complaints.filter(c => c.segmentId === 'seg-unknown').length,
    nullSegmentId:          complaints.filter(c => !c.segmentId).length,
    canonicalSegmentsUsed:  segments.filter(s => s.ticketCount > 0).length,
  }
  segQuality.normalizationRate = pct(segQuality.successfullyNormalized, segQuality.totalWithSegmentData)

  // ── monitoring dataset summary ────────────────────────────────────────────────
  const monStats = {
    totalCustomers:          monitoring.length,
    inCRM:                   monitoring.filter(m => m.isInCRM).length,
    notInCRM:                monitoring.filter(m => !m.isInCRM).length,
    statusBreakdown: {
      Critical: monitoring.filter(m => m.monitoringStatus === 'Critical').length,
      Alert:    monitoring.filter(m => m.monitoringStatus === 'Alert').length,
      Watch:    monitoring.filter(m => m.monitoringStatus === 'Watch').length,
      Green:    monitoring.filter(m => m.monitoringStatus === 'Green').length,
    },
    complaintClassBreakdown: {
      High:   monitoring.filter(m => m.complaintClass === 'High').length,
      Medium: monitoring.filter(m => m.complaintClass === 'Medium').length,
      Low:    monitoring.filter(m => m.complaintClass === 'Low').length,
    },
    downtimeClassBreakdown: {
      Critical: monitoring.filter(m => m.downtimeClass === 'Critical').length,
      High:     monitoring.filter(m => m.downtimeClass === 'High').length,
      Medium:   monitoring.filter(m => m.downtimeClass === 'Medium').length,
      Low:      monitoring.filter(m => m.downtimeClass === 'Low').length,
    },
    flaggedIPLC:             monitoring.filter(m => m.isIPLC).length,
    flaggedIEPL:             monitoring.filter(m => m.isIEPL).length,
    flaggedHighComplaint:    monitoring.filter(m => m.hasHighComplaint).length,
    flaggedExpiringContract: monitoring.filter(m => m.hasExpiringContract).length,
    flaggedHighDowntime:     monitoring.filter(m => m.hasHighDowntime).length,
    topByMonitoringScore:    monitoring.slice(0, 15).map(m => ({
      customerName: m.customerName, monitoringScore: m.monitoringScore,
      monitoringStatus: m.monitoringStatus, complaintCount: m.complaintCount,
      downtimeClass: m.downtimeClass, isInCRM: m.isInCRM,
    })),
  }

  // ── data quality warnings ─────────────────────────────────────────────────────
  const warnings = []
  if (pct(cmpl.nullServiceCode, total) > 10)
    warnings.push(`HIGH NULL RATE: serviceCode null in ${pct(cmpl.nullServiceCode, total)}% of complaints`)
  if (pct(cmpl.unknownSegment, total) > 20)
    warnings.push(`SEGMENT QUALITY: ${pct(cmpl.unknownSegment, total)}% still classified as seg-unknown — consider adding more alias rules`)
  if (matchStats.unmatchedFromCRM > 80)
    warnings.push(`CUSTOMER LINKAGE: ${matchStats.unmatchedFromCRM} complaint customers not found in CRM — consider manual mapping additions`)
  if (cmpl.maxDowntime > 50000)
    warnings.push(`OUTLIER DOWNTIME: max single downtime is ${Math.round(cmpl.maxDowntime / 60)}h — verify data quality`)
  if (cmpl.faultTypes.Unknown > 0.3 * total)
    warnings.push(`HIGH UNKNOWN FAULT TYPE: ${pct(cmpl.faultTypes.Unknown, total)}% of tickets have null/unknown RFO classification`)

  // ── assemble report ───────────────────────────────────────────────────────────
  const report = {
    generatedAt:    now,
    sourceFile:     'Complaint ALL Pelanggan Januari - Mei 2026.xlsx',
    referenceDate:  '2026-06-17',
    dataRange:      'January 2026 – May 2026',
    fileSummary: {
      'complaints.json':             complaints.length,
      'complaint-customers.json':    ccusts.length,
      'complaint-services.json':     services.length,
      'complaint-segments.json':     segments.filter(s => s.ticketCount > 0).length,
      'complaint-technicians.json':  technicians.length,
      'complaint-customer-map.json': customerMap.length,
      'customer-monitoring.json':    monitoring.length,
    },
    complaints:         cmpl,
    customerMatching:   matchStats,
    segmentNormalization: segQuality,
    monitoring:         monStats,
    warnings,
    topComplaintCustomers: ccusts.slice(0, 20).map(c => ({
      customerName: c.customerName, isInCRM: c.isInCRM,
      totalTickets: c.totalTickets, complaintClass: c.complaintClass,
      rfoRate: c.rfoRate, totalDowntimeMinutes: c.totalDowntimeMinutes,
      avgDowntimeMinutes: c.avgDowntimeMinutes,
    })),
    serviceCodeDistribution: services.slice(0, 15).map(s => ({
      code: s.code, category: s.category, ticketCount: s.ticketCount,
      avgDowntimeMinutes: s.avgDowntimeMinutes,
    })),
    topSegmentsByTickets: segments.slice(0, 15).map(s => ({
      id: s.id, name: s.name, region: s.region,
      ticketCount: s.ticketCount, avgDowntimeMinutes: s.avgDowntimeMinutes,
    })),
  }

  const outPath = path.join(SRC, 'etl-validation-report.json')
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8')
  console.log(`  ✓ etl-validation-report.json`)

  return report
}

module.exports = { validate }
