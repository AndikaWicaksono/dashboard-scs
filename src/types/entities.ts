// ─── Lookup / Reference Entities ─────────────────────────────────────────────

export type DivisionCode = 'EAM' | 'GSAM' | 'TDS' | 'PTI'

export interface Division {
  id: string
  code: DivisionCode
  name: string
  shortName: string
  entityLabel: string
  lineOfBusiness: LineOfBusiness
  targetSegment: string
}

export type AreaCode = 'HQ' | 'JKT' | 'SUM' | 'KAL' | 'JAW' | 'BAT'

export interface Area {
  id: string
  code: AreaCode
  name: string
  region: string
}

export type IndustryCategory = 'Technology' | 'Energy' | 'Mining' | 'Manufacturing' | 'Finance' | 'Government' | 'Other'

export interface Industry {
  id: string
  code: string
  name: string
  subName: string
  category: IndustryCategory
}

export type BusinessEntityType = 'PGN Group' | 'Pertamina Group' | 'Pihak ke 3'

export type CustomerType = 'Internal' | 'External'

export type LineOfBusiness = 'Connectivity' | 'Professional Services'
