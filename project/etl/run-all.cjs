#!/usr/bin/env node
/**
 * run-all.js — ETL orchestrator
 *
 * Usage:
 *   node project/etl/run-all.js
 *
 * Runs the full pipeline in order:
 *   1. ETL (read Excel → normalize → write JSON files)
 *   2. Validate (read generated files → write validation report)
 *
 * Output files (all written to src/data/):
 *   complaints.json
 *   complaint-customers.json
 *   complaint-services.json
 *   complaint-segments.json
 *   complaint-technicians.json
 *   complaint-customer-map.json
 *   customer-monitoring.json
 *   etl-validation-report.json
 */

const { runETL }   = require('./etl.cjs')
const { validate } = require('./validate.cjs')

async function main() {
  const start = Date.now()
  console.log('='.repeat(60))
  console.log('SCS CRM Analytics — Complaint Data ETL Pipeline')
  console.log('='.repeat(60))

  // ── Step 1: ETL ───────────────────────────────────────────────────────────────
  console.log('\n[1/2] Running ETL...')
  await runETL()

  // ── Step 2: Validate ─────────────────────────────────────────────────────────
  console.log('\n[2/2] Running validation...')
  const report = validate()

  // ── Summary ───────────────────────────────────────────────────────────────────
  console.log('\n' + '='.repeat(60))
  console.log('PIPELINE COMPLETE')
  console.log('='.repeat(60))
  console.log(`Duration: ${((Date.now() - start) / 1000).toFixed(1)}s`)
  console.log('\nFile summary:')
  Object.entries(report.fileSummary).forEach(([f, n]) => {
    console.log(`  ${f.padEnd(34)} ${n} records`)
  })
  console.log('\nKey metrics:')
  console.log(`  Total complaint tickets:    ${report.complaints.totalRecords}`)
  console.log(`  Unique customers:           ${report.customerMatching.totalUniqueComplaintCustomers}`)
  console.log(`  Matched to CRM:             ${report.customerMatching.matchedToCRM} / ${report.customerMatching.totalUniqueComplaintCustomers}`)
  console.log(`  Total downtime:             ${report.complaints.totalDowntimeHours} hours`)
  console.log(`  Avg downtime per ticket:    ${report.complaints.avgDowntime} minutes`)
  console.log(`  Segment norm rate:          ${report.segmentNormalization.normalizationRate}%`)
  console.log(`  Monitoring Critical/Alert:  ${report.monitoring.statusBreakdown.Critical} / ${report.monitoring.statusBreakdown.Alert} customers`)

  if (report.warnings.length > 0) {
    console.log('\n⚠  Warnings:')
    report.warnings.forEach(w => console.log('   ' + w))
  } else {
    console.log('\n✓  No data quality warnings')
  }

  console.log('\nAll files written to src/data/')
}

main().catch(err => {
  console.error('\n✗ Pipeline failed:', err.message)
  console.error(err.stack)
  process.exit(1)
})
