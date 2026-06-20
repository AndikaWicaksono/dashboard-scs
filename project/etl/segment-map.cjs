/**
 * segment-map.js
 * Canonical segment definitions and normalization logic.
 * All segment aliases from the complaint data are mapped here.
 */

const CANONICAL_SEGMENTS = [
  { id: 'seg-bojonegara-labuhan',       name: 'Bojonegara – Labuhan Maringgai',         region: 'Sumatera Selatan', routeType: 'backbone'      },
  { id: 'seg-labuhan-bandarlampung',    name: 'Labuhan Maringgai – Bandar Lampung',      region: 'Lampung',          routeType: 'backbone'      },
  { id: 'seg-grissik-pagardewa',        name: 'Grissik – Pagardewa',                     region: 'Sumatera Selatan', routeType: 'backbone'      },
  { id: 'seg-ketapang-bojonegara',      name: 'Ketapang – Bojonegara',                   region: 'Banten',           routeType: 'backbone'      },
  { id: 'seg-jakarta-bojonegara',       name: 'Jakarta – Bojonegara',                    region: 'Banten',           routeType: 'backbone'      },
  { id: 'seg-bojonegara-cikande',       name: 'Bojonegara – Cikande',                    region: 'Banten',           routeType: 'backbone'      },
  { id: 'seg-bojonegara-anyer',         name: 'Bojonegara – Anyer',                      region: 'Banten',           routeType: 'lastmile'      },
  { id: 'seg-ketapang-cyber',           name: 'Ketapang / Bitung – Cyber / Serpong',     region: 'Jakarta',          routeType: 'metro'         },
  { id: 'seg-bitung-serpong',           name: 'Bitung – Serpong / Cikande',              region: 'Tangerang',        routeType: 'metro'         },
  { id: 'seg-cyber-serpong',            name: 'Cyber – Serpong',                         region: 'Jakarta',          routeType: 'metro'         },
  { id: 'seg-jakarta-metro',            name: 'Jakarta Metro (IDC / Ancol / CBD)',        region: 'Jakarta',          routeType: 'metro'         },
  { id: 'seg-jakarta-singapore',        name: 'Jakarta – Singapore',                     region: 'International',    routeType: 'international' },
  { id: 'seg-jakarta-palembang',        name: 'Jakarta – Palembang',                     region: 'Sumatera Selatan', routeType: 'backbone'      },
  { id: 'seg-palembang-pagardewa',      name: 'Palembang – Pagardewa',                   region: 'Sumatera Selatan', routeType: 'backbone'      },
  { id: 'seg-palembang-local',          name: 'Palembang (Local)',                       region: 'Palembang',        routeType: 'lastmile'      },
  { id: 'seg-bandarlampung-kalianda',   name: 'Bandar Lampung – Kalianda',               region: 'Lampung',          routeType: 'lastmile'      },
  { id: 'seg-bandarlampung-local',      name: 'Bandar Lampung (Local)',                  region: 'Lampung',          routeType: 'lastmile'      },
  { id: 'seg-cilegon-merak',            name: 'Cilegon – Merak',                         region: 'Banten',           routeType: 'lastmile'      },
  { id: 'seg-cikande-rangkas',          name: 'Cikande – Rangkasbitung',                 region: 'Banten',           routeType: 'backbone'      },
  { id: 'seg-jasinga-rangkas',          name: 'Jasinga – Rangkasbitung',                 region: 'Banten',           routeType: 'backbone'      },
  { id: 'seg-karawang',                 name: 'Karawang',                                region: 'Jawa Barat',       routeType: 'lastmile'      },
  { id: 'seg-bandung-cibatu',           name: 'Bandung – Cibatu',                        region: 'Jawa Barat',       routeType: 'backbone'      },
  { id: 'seg-surabaya',                 name: 'Surabaya (Local)',                        region: 'Jawa Timur',       routeType: 'lastmile'      },
  { id: 'seg-batam-gsw-btc',            name: 'Batam GSW – Batam Center',               region: 'Batam',            routeType: 'metro'         },
  { id: 'seg-batam-btc-tanjungpinggir', name: 'Batam BTC – Tanjung Pinggir',            region: 'Batam',            routeType: 'metro'         },
  { id: 'seg-batam-local',              name: 'Batam (Local)',                           region: 'Batam',            routeType: 'metro'         },
  { id: 'seg-batam-jambi',              name: 'Batam – Jambi',                           region: 'Riau / Jambi',     routeType: 'backbone'      },
  { id: 'seg-batam-medan',              name: 'Batam – Medan',                           region: 'Sumatera Utara',   routeType: 'backbone'      },
  { id: 'seg-batam-aceh',              name: 'Batam – Aceh',                            region: 'Sumatera',         routeType: 'backbone'      },
  { id: 'seg-medan-singapore',          name: 'Medan – Singapore',                       region: 'International',    routeType: 'international' },
  { id: 'seg-medan-equinix',            name: 'Medan – Equinix',                         region: 'Sumatera Utara',   routeType: 'international' },
  { id: 'seg-medan-aceh',              name: 'Medan – Aceh',                            region: 'Sumatera Utara',   routeType: 'backbone'      },
  { id: 'seg-riau-local',              name: 'Riau (Duri / Dumai / Siak / Perawang)',   region: 'Riau',             routeType: 'lastmile'      },
  { id: 'seg-riau-kuantan',            name: 'Riau – Kuantan (Malaysia)',               region: 'Riau / Malaysia',  routeType: 'international' },
  { id: 'seg-batupayung-pabelokan',    name: 'Batupayung – Pabelokan',                  region: 'Riau',             routeType: 'lastmile'      },
  { id: 'seg-jambi-local',             name: 'Jambi (Local)',                           region: 'Jambi',            routeType: 'lastmile'      },
  { id: 'seg-kotabaru',                name: 'Kotabaru – Tempino',                      region: 'Kalimantan / Jambi', routeType: 'backbone'   },
  { id: 'seg-aceh-kutacane',           name: 'Aceh – Kutacane / Blangkejeren',          region: 'Aceh',             routeType: 'backbone'      },
  { id: 'seg-pakis-mentigi',           name: 'Pakis – Mentigi',                         region: 'Bangka / Kalimantan', routeType: 'backbone'   },
  { id: 'seg-lastmile',                name: 'Last Mile (Generic)',                      region: 'Various',          routeType: 'lastmile'      },
  { id: 'seg-unknown',                 name: 'Unknown / Other',                         region: 'Unknown',          routeType: 'unknown'       },
]

// Keywords that indicate this is NOT a segment (it's an action or comment)
const ACTION_LEAKAGE_PATTERNS = [
  /^recovery\s+fo/i,
  /^recovery\s+fiber/i,
  /^link\s+back\s+to/i,
  /^auto\s*reroute/i,
  /^reroute/i,
  /^kabel\s+(lastmile|akses)/i,
  /^test$/i,
]

/**
 * Maps a raw Segmen value to a canonical segment ID.
 * Returns null for empty/dash/action-leaked values.
 * Returns 'seg-unknown' for values that appear to be segments but can't be classified.
 */
function normalizeSegment(raw) {
  if (!raw || raw === '-' || raw === 'None') return null

  const s = raw.toLowerCase().trim()
  if (!s) return null

  // Reject values that are actually actions leaked into the Segmen column
  for (const pat of ACTION_LEAKAGE_PATTERNS) {
    if (pat.test(s)) return null
  }

  const has = (...kws) => kws.every(kw => s.includes(kw))
  const any = (...kws) => kws.some(kw => s.includes(kw))

  // ── Bojonegara – Labuhan Maringgai (most frequent, check first) ─────────────
  if (any('bojonegara') && any('labuhan', 'labuan') && any('maringgai')) return 'seg-bojonegara-labuhan'
  if (s === 'blp - lbm') return 'seg-labuhan-bandarlampung'

  // ── Labuhan Maringgai – Bandar Lampung ──────────────────────────────────────
  if ((any('labuhan', 'labuan') && any('maringgai')) && any('bandar lampung', 'bandarlampung', 'lampung'))
    return 'seg-labuhan-bandarlampung'
  if (any('bandar lampung', 'bandarlampung') && any('labuhan', 'labuan'))
    return 'seg-labuhan-bandarlampung'

  // ── Grissik – Pagardewa ─────────────────────────────────────────────────────
  if (any('grissik', 'pagardewa', 'terbangi besar')) return 'seg-grissik-pagardewa'

  // ── Ketapang – Bojonegara (check before generic ketapang) ───────────────────
  if (any('ketapang') && any('bojonegara')) return 'seg-ketapang-bojonegara'

  // ── Jakarta – Bojonegara ────────────────────────────────────────────────────
  if ((any('jakarta', 'jkt') || s === 'bojonegara - jakarta') && any('bojonegara'))
    return 'seg-jakarta-bojonegara'

  // ── Bojonegara – Cikande ────────────────────────────────────────────────────
  if (any('bojonegara') && any('cikande')) return 'seg-bojonegara-cikande'

  // ── Bojonegara – Anyer ──────────────────────────────────────────────────────
  if (any('bojonegara') && any('anyer')) return 'seg-bojonegara-anyer'

  // ── generic bojonegara alone → assume Jakarta–Bojonegara backbone ────────────
  if (s === 'bojonegara' || s.trim() === 'bjn - ckd') return 'seg-jakarta-bojonegara'

  // ── Ketapang / Bitung / Cyber – the West Java metro cluster ─────────────────
  if (any('ketapang') && any('bitung', 'cikupa', 'cyber', 'serpong')) return 'seg-ketapang-cyber'
  if (any('cyber') && any('ketapang')) return 'seg-ketapang-cyber'
  if (any('kppti') && any('cyber')) return 'seg-ketapang-cyber'

  // ── Bitung – Serpong / Cikande ───────────────────────────────────────────────
  if (any('bitung') && any('cikande', 'serpong', 'cikupa', 'astra tol', 'mitsuba')) return 'seg-bitung-serpong'

  // ── Cyber – Serpong ─────────────────────────────────────────────────────────
  if (any('cyber') && any('serpong')) return 'seg-cyber-serpong'

  // ── Jakarta Metro (last-mile/inner city) ─────────────────────────────────────
  if (any('idc duren', 'mangkuluhur', 'kebon jeruk', 'thamrin', 'wisma', 'ancol',
          'kalideres', 'pademangan', 'kppti', 'pekayon', 'pop apt melati', 'orf muara karang'))
    return 'seg-jakarta-metro'

  // ── Jakarta – Singapore ─────────────────────────────────────────────────────
  if ((any('jakarta', 'jkt') || any('apjii jkt')) && any('singapore', 'equinix sg')) return 'seg-jakarta-singapore'
  if (any('cyber') && any('equinix') && any('sg', 'singapore')) return 'seg-jakarta-singapore'

  // ── Jakarta – Palembang ─────────────────────────────────────────────────────
  if ((any('jakarta', 'jkt')) && any('palembang')) return 'seg-jakarta-palembang'

  // ── Palembang – Pagardewa ───────────────────────────────────────────────────
  if (any('palembang') && any('pagardewa')) return 'seg-palembang-pagardewa'

  // ── Palembang local ──────────────────────────────────────────────────────────
  if (any('palembang') && any('tugumulyo', 'kayulabu', 'neucentrix', 'lastmile')) return 'seg-palembang-local'

  // ── Bandar Lampung – Kalianda ────────────────────────────────────────────────
  if (any('bandar lampung', 'bandarlampung', 'kalianda') && any('kalianda', 'bandar')) return 'seg-bandarlampung-kalianda'

  // ── Bandar Lampung local / lastmile ──────────────────────────────────────────
  if (any('bandar lampung', 'bandarlampung') && any('lastmile', 'pringsewu', 'langkapura')) return 'seg-bandarlampung-local'

  // ── generic "bandar lampung" or "lampung" standalone → assume backbone route ─
  if (any('bandar lampung', 'bandarlampung') || s === 'lampung') return 'seg-labuhan-bandarlampung'

  // ── Cilegon – Merak ──────────────────────────────────────────────────────────
  if (any('cilegon', 'merak', 'pulomerak')) return 'seg-cilegon-merak'

  // ── Cikande – Rangkas ────────────────────────────────────────────────────────
  if (any('cikande') && any('rangkas')) return 'seg-cikande-rangkas'
  if (any('jasinga') && any('cikande')) return 'seg-cikande-rangkas'

  // ── Jasinga – Rangkas ────────────────────────────────────────────────────────
  if (any('jasinga', 'rangkas')) return 'seg-jasinga-rangkas'

  // ── Karawang ─────────────────────────────────────────────────────────────────
  if (any('karawang')) return 'seg-karawang'

  // ── Bandung – Cibatu ────────────────────────────────────────────────────────
  if (any('bandung') && any('cibatu', 'pegaden', 'terisi')) return 'seg-bandung-cibatu'
  if (s === 'bandung') return 'seg-bandung-cibatu'

  // ── Surabaya ──────────────────────────────────────────────────────────────────
  if (any('surabaya', 'mcs surabaya', 'apt melati')) return 'seg-surabaya'

  // ── Batam GSW – Batam Center ─────────────────────────────────────────────────
  if ((any('gsw', 'global switch')) && any('btc', 'batam center', 'batam centre', 'panaran')) return 'seg-batam-gsw-btc'
  if (s === 'gsw-btc.' || s === 'btc-gsw' || s === 'gsw - batam center' || s === 'batam center -  global switch') return 'seg-batam-gsw-btc'

  // ── Batam BTC – Tanjung Pinggir ──────────────────────────────────────────────
  if ((any('btc', 'batam center', 'batam centre')) && any('tanjung pinggir', 'nagoya', 'panaran')) return 'seg-batam-btc-tanjungpinggir'
  if (any('tanjung pinggir') && any('neucentrix', 'nagoya')) return 'seg-batam-btc-tanjungpinggir'

  // ── Batam – Jambi ────────────────────────────────────────────────────────────
  if (any('batam') && any('jambi')) return 'seg-batam-jambi'

  // ── Batam – Medan ────────────────────────────────────────────────────────────
  if (any('batam') && any('medan')) return 'seg-batam-medan'

  // ── Batam – Aceh ─────────────────────────────────────────────────────────────
  if (any('batam') && any('aceh')) return 'seg-batam-aceh'
  if (any('kutacane') && any('omni dc batam')) return 'seg-batam-aceh'

  // ── Batam local ──────────────────────────────────────────────────────────────
  if (any('batam', 'kepri mall', 'muka kuning', 'nagoya', 'sungailiat', 'kuala tungkal', 'simpang kepri', 'tanjung pinggir', 'panaran')) return 'seg-batam-local'

  // ── Medan – Singapore ────────────────────────────────────────────────────────
  if (any('medan') && any('singapore')) return 'seg-medan-singapore'
  if (any('aceh') && any('singapore', 'omni dc')) return 'seg-medan-singapore'

  // ── Medan – Equinix ──────────────────────────────────────────────────────────
  if (any('medan') && any('equinix')) return 'seg-medan-equinix'

  // ── Medan – Aceh (regional backbone) ─────────────────────────────────────────
  if (any('medan', 'nix medan', 'neucentrix medan') && any('aceh', 'gayo', 'langsa', 'luaeng bata', 'dusun tiga')) return 'seg-medan-aceh'
  if (any('blangkejeren', 'kutacane', 'gumpang') && !any('batam')) return 'seg-aceh-kutacane'
  if (any('medan') && any('aceh', 'timur')) return 'seg-medan-aceh'

  // ── Riau local ────────────────────────────────────────────────────────────────
  if (any('duri', 'dumai', 'siak', 'perawang')) return 'seg-riau-local'

  // ── Riau – Kuantan (Malaysia) ────────────────────────────────────────────────
  if (any('kuantan', 'peranap', 'singingi')) return 'seg-riau-kuantan'

  // ── Batupayung – Pabelokan ───────────────────────────────────────────────────
  if (any('batupayung', 'pabelokan')) return 'seg-batupayung-pabelokan'

  // ── Jambi local ──────────────────────────────────────────────────────────────
  if (any('jambi') && any('kerinci', 'mestong', 'kota baru', 'kotabaru', 'batang', 'tempino', 'innercity')) return 'seg-jambi-local'

  // ── Kotabaru ─────────────────────────────────────────────────────────────────
  if (any('kotabaru', 'kota baru') && !any('jambi')) return 'seg-kotabaru'

  // ── Aceh – Kutacane / Blangkejeren ───────────────────────────────────────────
  if (any('aceh', 'kutacane', 'blangkejeren', 'gayo lues')) return 'seg-aceh-kutacane'

  // ── Pakis – Mentigi ──────────────────────────────────────────────────────────
  if (any('pakis', 'mentigi')) return 'seg-pakis-mentigi'

  // ── Generic last-mile ────────────────────────────────────────────────────────
  if (any('lastmile', 'last mile', 'kabel lastmile', 'kabel last mile', 'kabel akses')) return 'seg-lastmile'
  if (any('pop siak', 'pop duri', 'pop sukadana', 'pop kotabaru', 'pop cikande', 'pop pekayon')) return 'seg-lastmile'
  if (any('end user', 'lastmile', 'last mile')) return 'seg-lastmile'

  // ── Muara ──────────────────────────────────────────────────────────────────
  if (any('muara labuh', 'muara karang')) return 'seg-lastmile'

  // ── Singapore alone (without Jakarta/Medan pairing) ──────────────────────────
  if (s.includes('singapore') && any('kuantan')) return 'seg-riau-kuantan'

  return 'seg-unknown'
}

module.exports = { CANONICAL_SEGMENTS, normalizeSegment }
