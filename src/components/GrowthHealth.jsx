import { useEffect, useRef, useState } from 'react'
import { WHO, getPercentile, ordinal, monthsBetween } from '../data/whoStandards'
import { readState, writeState } from '../lib/syncedStore'

const MONTHS25 = Array.from({ length: 25 }, (_, i) => i)
const LB_PER_KG = 2.205
const CM_PER_IN = 2.54

function GrowthChart({ entries, sex, metric, unit }) {
  const W = 320, H = 200
  const PL = 40, PR = 22, PT = 10, PB = 28
  const PW = W - PL - PR
  const PH = H - PT - PB

  const isWeight = metric === 'weight'
  // Everything is plotted in WHO's units (kg, cm). Measurements are stored as
  // pounds and centimetres, so weights convert on the way in; the chosen unit
  // only decides what the axis labels say.
  const yMin = isWeight ? 1.5 : 43
  const yMax = isWeight ? 17 : 97
  const cv = v => v
  const perUnit = isWeight ? (unit === 'kg' ? 1 : 1 / LB_PER_KG) : (unit === 'in' ? CM_PER_IN : 1)

  const data = WHO[metric][sex === 'M' ? 'boys' : 'girls']

  function toX(m) { return PL + (m / 24) * PW }
  function toY(v) { return PT + (1 - (v - yMin) / (yMax - yMin)) * PH }

  function polyPts(arr) {
    return MONTHS25.map(m => `${toX(m).toFixed(1)},${toY(cv(arr[m])).toFixed(1)}`).join(' ')
  }
  function bandPts(upper, lower) {
    const up = MONTHS25.map(m => `${toX(m).toFixed(1)},${toY(cv(upper[m])).toFixed(1)}`)
    const dn = [...MONTHS25].reverse().map(m => `${toX(m).toFixed(1)},${toY(cv(lower[m])).toFixed(1)}`)
    return [...up, ...dn].join(' ')
  }

  const babyPts = entries
    .filter(e => e[metric] != null && e.ageMonths >= 0 && e.ageMonths <= 24)
    .sort((a, b) => a.ageMonths - b.ageMonths)
    .map(e => ({ x: toX(e.ageMonths), y: toY(isWeight ? e.weight / LB_PER_KG : e.height) }))

  // Axis ticks in the chosen unit.
  const yLabels = isWeight
    ? (unit === 'kg' ? [2, 4, 6, 8, 10, 12, 14, 16] : [5, 10, 15, 20, 25, 30, 35])
    : (unit === 'in' ? [18, 22, 26, 30, 34, 38] : [45, 55, 65, 75, 85, 95])
  const xLabels = [0, 6, 12, 18, 24]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      {/* Subtle grid */}
      {yLabels.map(v => (
        <line key={v} x1={PL} y1={toY(v * perUnit).toFixed(1)} x2={W - PR} y2={toY(v * perUnit).toFixed(1)}
          stroke="#f0eeff" strokeWidth="1" />
      ))}

      {/* P3–P97 outer band */}
      <polygon points={bandPts(data.p97, data.p3)} fill="rgba(167,139,250,0.10)" />
      {/* P15–P85 inner band */}
      <polygon points={bandPts(data.p85, data.p15)} fill="rgba(167,139,250,0.13)" />
      {/* P50 median */}
      <polyline points={polyPts(data.p50)} fill="none"
        stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4,3" />

      {/* Percentile labels on right */}
      <text x={W - PR + 3} y={toY(cv(data.p97[24])) + 3} fontSize="7.5" fill="#c4b5fd">97</text>
      <text x={W - PR + 3} y={toY(cv(data.p50[24])) + 3} fontSize="7.5" fill="#c4b5fd">50</text>
      <text x={W - PR + 3} y={toY(cv(data.p3[24]))  + 3} fontSize="7.5" fill="#c4b5fd">3</text>

      {/* Axes */}
      <line x1={PL} y1={PT} x2={PL} y2={H - PB} stroke="#e5e7eb" strokeWidth="1" />
      <line x1={PL} y1={H - PB} x2={W - PR} y2={H - PB} stroke="#e5e7eb" strokeWidth="1" />

      {/* Y labels */}
      {yLabels.map(v => (
        <text key={v} x={PL - 4} y={toY(v * perUnit) + 3.5} textAnchor="end" fontSize="8.5" fill="#9ca3af">
          {v}
        </text>
      ))}

      {/* X labels */}
      {xLabels.map(m => (
        <text key={m} x={toX(m)} y={H - 6} textAnchor="middle" fontSize="8.5" fill="#9ca3af">
          {m}
        </text>
      ))}
      <text x={PL + PW / 2} y={H - 1} textAnchor="middle" fontSize="8" fill="#c4c4d4">months</text>

      {/* Baby line */}
      {babyPts.length > 1 && (
        <polyline
          points={babyPts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
          fill="none" stroke="#10b981" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
        />
      )}

      {/* Baby dots */}
      {babyPts.map((p, i) => (
        <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)}
          r="4" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
      ))}
    </svg>
  )
}

function loadEntries() {
  return readState('growthEntries', [])
}

// Measurements are always stored as decimal pounds and centimetres. The units
// below are only how this device shows them and takes them in, so switching
// never changes a saved number. Kept per device, like other display choices.
const UNITS_KEY = 'growthUnits'
function loadUnits() {
  try {
    const u = JSON.parse(localStorage.getItem(UNITS_KEY) || '{}')
    return { weight: u.weight === 'kg' ? 'kg' : 'lb', length: u.length === 'in' ? 'in' : 'cm' }
  } catch {
    return { weight: 'lb', length: 'cm' }
  }
}
function saveUnits(units) {
  try { localStorage.setItem(UNITS_KEY, JSON.stringify(units)) } catch { /* shown for this visit only */ }
}

// "18 lb 6 oz", the way the clinic says it, or "8.34 kg".
function formatWeight(lbs, unit) {
  if (unit === 'kg') return `${(lbs / LB_PER_KG).toFixed(2)} kg`
  const totalOz = Math.round(lbs * 16)
  const lb = Math.floor(totalOz / 16)
  const oz = totalOz % 16
  return oz ? `${lb} lb ${oz} oz` : `${lb} lb`
}

function formatLength(cm, unit) {
  return unit === 'in' ? `${(cm / CM_PER_IN).toFixed(1)} in` : `${cm} cm`
}

// Two-way switch that sits beside a field label.
function UnitSwitch({ options, value, onChange, label }) {
  return (
    <span role="group" aria-label={label} style={{ display: 'inline-flex', background: '#f3f4f6', borderRadius: '8px', padding: '2px' }}>
      {options.map(o => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value} style={{
          border: 'none', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer',
          background: value === o.value ? '#fff' : 'transparent', color: value === o.value ? '#1e1b4b' : '#9ca3af',
          boxShadow: value === o.value ? '0 1px 4px rgba(100,100,180,0.18)' : 'none',
        }}>
          {o.label}
        </button>
      ))}
    </span>
  )
}

function todayInput() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Health segment of the Growth screen: WHO percentiles, the chart, and the
// measurement log.
//
// Adding a measurement is the first thing on the page: weight, length, Save.
// The date is today unless she changes it. No button to open a form first.
// Each field has a unit switch (lb·oz or kg, cm or in); the tiles, chart and
// history follow whichever is chosen.
//   focusAdd — put the cursor in the weight box on arrival (Overview's shortcut)
export default function GrowthHealth({ profile, onProfileChange, focusAdd = false }) {
  const [entries, setEntries] = useState(loadEntries)
  const [metric, setMetric] = useState('weight')
  const [formDate, setFormDate] = useState(todayInput)
  const [showDate, setShowDate] = useState(false)
  const [units, setUnits] = useState(loadUnits)
  const [formLb, setFormLb] = useState('')
  const [formKg, setFormKg] = useState('')
  const [formOz, setFormOz] = useState('')
  const [formHeight, setFormHeight] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  const lbRef = useRef(null)

  useEffect(() => {
    if (focusAdd) lbRef.current?.focus()
  }, [focusAdd])

  useEffect(() => {
    if (!justSaved) return
    const t = setTimeout(() => setJustSaved(false), 4000)
    return () => clearTimeout(t)
  }, [justSaved])

  const { babyName, dateOfBirth } = profile
  const sex = profile.babySex || null

  const enriched = entries
    .map(e => ({ ...e, ageMonths: monthsBetween(dateOfBirth, e.date) }))
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const latest = enriched[0]

  async function chooseSex(s) {
    try {
      await onProfileChange({ ...profile, babySex: s })
    } catch (err) {
      console.error('Failed to save babySex:', err)
    }
  }

  // Changing a unit clears that field: a half-typed number would mean
  // something else in the new unit.
  function chooseUnit(kind, value) {
    if (units[kind] === value) return
    const next = { ...units, [kind]: value }
    setUnits(next)
    saveUnits(next)
    if (kind === 'weight') { setFormLb(''); setFormOz(''); setFormKg('') } else setFormHeight('')
  }

  // What she has typed, as the numbers that get stored: pounds and
  // centimetres whatever the unit on screen (null = left blank).
  const num = v => (v === '' ? null : parseFloat(v))
  const lb = num(formLb), oz = num(formOz), kg = num(formKg), len = num(formHeight)
  const weight = units.weight === 'kg'
    ? (kg == null ? null : Math.round(kg * LB_PER_KG * 100) / 100)
    : (lb == null && oz == null ? null : Math.round(((lb || 0) + (oz || 0) / 16) * 100) / 100)
  const height = len == null ? null : (units.length === 'in' ? Math.round(len * CM_PER_IN * 10) / 10 : len)
  const formProblem =
    (units.weight === 'lb' && lb != null && !(lb >= 0 && lb <= 70)) ? 'Pounds should be between 0 and 70.'
    : (units.weight === 'lb' && oz != null && !(oz >= 0 && oz < 16)) ? 'Ounces go from 0 to 15.'
    : (units.weight === 'kg' && kg != null && !(kg > 0 && kg <= 32)) ? 'Weight should be between 0 and 32 kg.'
    : (weight != null && !(weight > 0)) ? 'Enter a weight above zero.'
    : (height != null && !(height > 0 && height <= 120)) ? (units.length === 'in' ? 'Length should be between 1 and 47 inches.' : 'Length should be between 1 and 120 cm.')
    : ''
  const canSave = Boolean(formDate) && (weight != null || height != null) && !formProblem

  function saveEntry(e) {
    e?.preventDefault()
    if (!canSave) return
    const next = [...entries, { date: formDate, weight, height }]
    setEntries(next)
    writeState('growthEntries', next)
    setFormLb('')
    setFormOz('')
    setFormKg('')
    setFormHeight('')
    setFormDate(todayInput())
    setShowDate(false)
    setJustSaved(true)
  }

  function deleteEntry(idx) {
    const next = entries.filter((_, i) => {
      const sorted = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date))
      return entries.indexOf(sorted[idx]) !== i
    })
    setEntries(next)
    writeState('growthEntries', next)
  }

  const fieldLabel = { display: 'block', fontSize: '11px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }
  const labelRow = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '6px', minHeight: '22px' }
  const unitTag = { position: 'absolute', right: '11px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', fontWeight: 600, color: '#9ca3af', pointerEvents: 'none' }
  // 16px text keeps iPhones from zooming the page when a box is tapped.
  const FIELD = {
    width: '100%', fontSize: '16px', padding: '11px 12px', boxSizing: 'border-box',
    borderRadius: '12px', border: '1.5px solid #e5e7eb', outline: 'none', fontFamily: 'inherit',
    background: '#faf9ff', color: '#1e1b4b',
  }

  const btnBase = {
    flex: 1, padding: '9px', borderRadius: '10px', border: 'none',
    fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s',
  }

  return (
    <div>

      {/* Sex picker — shown once */}
      {!sex && (
        <div style={{
          background: '#fff', borderRadius: '20px', padding: '24px 20px',
          marginBottom: '14px', boxShadow: '0 4px 20px rgba(100,100,180,0.07)',
          textAlign: 'center',
        }}>
          <p style={{ fontSize: '15px', fontWeight: '600', color: '#1e1b4b', marginBottom: '6px' }}>
            One quick question
          </p>
          <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '20px', lineHeight: 1.6 }}>
            WHO growth charts differ for boys and girls. Is {babyName} a boy or a girl?
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => chooseSex('M')} style={{
              ...btnBase, background: '#ede9fe', color: '#7C6FF7', fontSize: '15px',
            }}>👦 Boy</button>
            <button onClick={() => chooseSex('F')} style={{
              ...btnBase, background: '#fce7f3', color: '#db2777', fontSize: '15px',
            }}>👧 Girl</button>
          </div>
        </div>
      )}

      {sex && (
        <>
          {/* Add a measurement: always open, first on the page. */}
          <form onSubmit={saveEntry} style={{
            background: '#fff', borderRadius: '20px', padding: '16px',
            marginBottom: '14px', boxShadow: '0 4px 20px rgba(100,100,180,0.07)',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
              <p style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#1e1b4b' }}>Add a measurement</p>
              {!showDate && (
                <button type="button" onClick={() => setShowDate(true)} style={{ border: 'none', background: 'none', padding: 0, color: '#7C6FF7', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Today · change date
                </button>
              )}
            </div>

            {enriched.length === 0 && (
              <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#6b7280', lineHeight: 1.5 }}>
                Add {babyName}'s weight or length and we'll place {sex === 'M' ? 'him' : sex === 'F' ? 'her' : 'them'} on the WHO growth chart. Either one is enough.
              </p>
            )}

            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end' }}>
              <div style={{ flex: 3, minWidth: 0 }}>
                <div style={labelRow}>
                  <span style={{ ...fieldLabel, marginBottom: 0 }}>Weight</span>
                  <UnitSwitch label="Weight unit" value={units.weight} onChange={v => chooseUnit('weight', v)} options={[{ value: 'lb', label: 'lb·oz' }, { value: 'kg', label: 'kg' }]} />
                </div>
                {units.weight === 'kg' ? (
                  <label style={{ display: 'block', position: 'relative' }}>
                    <input ref={lbRef} type="number" inputMode="decimal" min="0" max="32" step="0.01" placeholder="0"
                      aria-label="Weight, kilograms" value={formKg} onChange={e => setFormKg(e.target.value)}
                      style={{ ...FIELD, paddingRight: '32px' }} />
                    <span style={unitTag}>kg</span>
                  </label>
                ) : (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <label style={{ flex: 1, minWidth: 0, position: 'relative' }}>
                      <input ref={lbRef} type="number" inputMode="numeric" min="0" max="70" step="1" placeholder="0"
                        aria-label="Weight, pounds" value={formLb} onChange={e => setFormLb(e.target.value)}
                        style={{ ...FIELD, paddingRight: '30px' }} />
                      <span style={unitTag}>lb</span>
                    </label>
                    <label style={{ flex: 1, minWidth: 0, position: 'relative' }}>
                      <input type="number" inputMode="decimal" min="0" max="15.9" step="0.1" placeholder="0"
                        aria-label="Weight, ounces" value={formOz} onChange={e => setFormOz(e.target.value)}
                        style={{ ...FIELD, paddingRight: '30px' }} />
                      <span style={unitTag}>oz</span>
                    </label>
                  </div>
                )}
              </div>
              <div style={{ flex: 2, minWidth: 0 }}>
                <div style={labelRow}>
                  <span style={{ ...fieldLabel, marginBottom: 0 }}>Length</span>
                  <UnitSwitch label="Length unit" value={units.length} onChange={v => chooseUnit('length', v)} options={[{ value: 'cm', label: 'cm' }, { value: 'in', label: 'in' }]} />
                </div>
                <label style={{ display: 'block', position: 'relative' }}>
                  <input type="number" inputMode="decimal" min="0" max={units.length === 'in' ? 47 : 120} step="0.1" placeholder="0"
                    aria-label={units.length === 'in' ? 'Length or height, inches' : 'Length or height, centimetres'} value={formHeight} onChange={e => setFormHeight(e.target.value)}
                    style={{ ...FIELD, paddingRight: '34px' }} />
                  <span style={unitTag}>{units.length}</span>
                </label>
              </div>
            </div>

            {showDate && (
              <label style={{ display: 'block', marginTop: '12px' }}>
                <span style={fieldLabel}>Measured on</span>
                <input type="date" value={formDate} max={todayInput()} onChange={e => setFormDate(e.target.value)} style={FIELD} />
              </label>
            )}

            {formProblem && (
              <p style={{ margin: '10px 0 0', fontSize: '12.5px', color: '#b91c1c' }}>{formProblem}</p>
            )}

            <button type="submit" disabled={!canSave} style={{
              width: '100%', marginTop: '14px', padding: '13px', borderRadius: '14px', border: 'none',
              background: canSave ? 'linear-gradient(135deg, #7C6FF7, #a78bfa)' : '#e5e7eb',
              color: canSave ? '#fff' : '#9ca3af', fontSize: '15px', fontWeight: '600', fontFamily: 'inherit',
              cursor: canSave ? 'pointer' : 'not-allowed',
              boxShadow: canSave ? '0 4px 14px rgba(124,111,247,0.3)' : 'none',
            }}>
              Save
            </button>

            {justSaved && (
              <p role="status" style={{ margin: '10px 0 0', fontSize: '12.5px', fontWeight: 600, color: '#15803d', textAlign: 'center' }}>
                ✓ Saved. It's on the chart below.
              </p>
            )}
          </form>

          {/* Current percentile summary */}
          {latest && (
            <div style={{
              display: 'flex', gap: '10px', marginBottom: '14px',
            }}>
              {latest.weight != null && (
                <div style={{
                  flex: 1, background: '#fff', borderRadius: '18px', padding: '16px 12px',
                  textAlign: 'center', boxShadow: '0 4px 20px rgba(100,100,180,0.07)',
                  borderTop: '3px solid #10b981',
                }}>
                  <div style={{ fontSize: '18px', fontWeight: '800', color: '#1e1b4b' }}>
                    {formatWeight(latest.weight, units.weight)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', marginTop: '2px' }}>
                    {ordinal(getPercentile(latest.ageMonths, latest.weight / LB_PER_KG, sex, 'weight'))} %ile
                  </div>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px' }}>Weight</div>
                </div>
              )}
              {latest.height != null && (
                <div style={{
                  flex: 1, background: '#fff', borderRadius: '18px', padding: '16px 12px',
                  textAlign: 'center', boxShadow: '0 4px 20px rgba(100,100,180,0.07)',
                  borderTop: '3px solid #7C6FF7',
                }}>
                  <div style={{ fontSize: '18px', fontWeight: '800', color: '#1e1b4b' }}>
                    {formatLength(latest.height, units.length)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#7C6FF7', fontWeight: '700', marginTop: '2px' }}>
                    {ordinal(getPercentile(latest.ageMonths, latest.height, sex, 'height'))} %ile
                  </div>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px' }}>Length/Height</div>
                </div>
              )}
              {latest.weight == null && latest.height == null && null}
            </div>
          )}

          {/* Metric toggle */}
          {enriched.length > 0 && (
          <div style={{
            display: 'flex', gap: '6px', background: '#f3f4f6',
            borderRadius: '12px', padding: '3px', marginBottom: '10px',
          }}>
            {['weight', 'height'].map(m => (
              <button key={m} onClick={() => setMetric(m)} style={{
                flex: 1, padding: '8px', borderRadius: '9px', border: 'none',
                background: metric === m ? '#fff' : 'transparent',
                boxShadow: metric === m ? '0 2px 8px rgba(100,100,180,0.12)' : 'none',
                fontSize: '13px', fontWeight: '600',
                color: metric === m ? '#1e1b4b' : '#9ca3af',
                cursor: 'pointer', transition: 'all 0.15s',
              }}>
                {m === 'weight' ? '⚖️ Weight' : '📏 Length/Height'}
              </button>
            ))}
          </div>
          )}

          {/* Chart */}
          {enriched.length > 0 && (
          <div style={{
            background: '#fff', borderRadius: '20px', padding: '16px 12px 8px',
            marginBottom: '14px', boxShadow: '0 4px 20px rgba(100,100,180,0.07)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', paddingLeft: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#1e1b4b' }}>
                {metric === 'weight' ? `Weight (${units.weight === 'kg' ? 'kg' : 'lbs'})` : `Length/Height (${units.length})`}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', color: '#9ca3af' }}>
                  <span style={{ display: 'inline-block', width: 20, height: 2, background: '#c4b5fd', borderRadius: 1 }} /> WHO 50th
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', color: '#9ca3af' }}>
                  <span style={{ display: 'inline-block', width: 8, height: 8, background: '#10b981', borderRadius: '50%' }} /> {babyName}
                </span>
              </div>
            </div>
            <GrowthChart entries={enriched} sex={sex} metric={metric} unit={metric === 'weight' ? units.weight : units.length} />
            <p style={{ fontSize: '10px', color: '#c4c4d4', textAlign: 'center', margin: '6px 0 0', lineHeight: 1.5 }}>
              Shaded bands show WHO 3rd–97th and 15th–85th percentile ranges
            </p>
          </div>
          )}

          {/* Measurement history */}
          {enriched.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <p style={{ margin: '0 0 10px', fontSize: '11px', fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                History
              </p>
              {enriched.map((e, i) => (
                <div key={i} style={{
                  background: '#fff', borderRadius: '14px', padding: '14px 16px',
                  marginBottom: '8px', boxShadow: '0 2px 10px rgba(100,100,180,0.06)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <div>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#9ca3af', fontWeight: '500' }}>
                      {new Date(e.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      {' · '}
                      {Math.round(e.ageMonths)} months old
                    </p>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {e.weight != null && (
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b' }}>
                          ⚖️ {formatWeight(e.weight, units.weight)}
                          <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600', marginLeft: '4px' }}>
                            {ordinal(getPercentile(e.ageMonths, e.weight / LB_PER_KG, sex, 'weight'))}
                          </span>
                        </span>
                      )}
                      {e.height != null && (
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b' }}>
                          📏 {formatLength(e.height, units.length)}
                          <span style={{ fontSize: '11px', color: '#7C6FF7', fontWeight: '600', marginLeft: '4px' }}>
                            {ordinal(getPercentile(e.ageMonths, e.height, sex, 'height'))}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteEntry(i)}
                    style={{ background: 'none', border: 'none', color: '#e5e7eb', fontSize: '16px', cursor: 'pointer', padding: '4px' }}
                  >✕</button>
                </div>
              ))}
            </div>
          )}

          {/* Sex change */}
          <div style={{ textAlign: 'center', paddingBottom: '16px' }}>
            <button onClick={() => chooseSex(null)}
              style={{ background: 'none', border: 'none', color: '#c4c4d4', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>
              Change boy/girl setting
            </button>
          </div>
        </>
      )}

    </div>
  )
}
