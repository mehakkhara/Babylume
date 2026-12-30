import { useEffect, useMemo, useRef, useState } from 'react'
import { addEntry, updateEntry } from '../data/journalStore'
import { saveMediaEntries } from '../lib/journalSave'
import { startersForDay } from '../data/journalPrompts'
import { dayIndex } from '../lib/dailyTip'
import { personalize } from '../lib/pronouns'
import { Card, IconTile } from './ui'
import { color, gradient, type } from '../theme'

// Line icons in the app's purple, the same drawing style as the tab bar.
const iconProps = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: color.primary, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

function CameraIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.4-2h6.2l1.4 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  )
}

// Two stacked photos: "pick from the ones you already have".
function PhotosIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="7" width="14" height="13" rx="2.5" />
      <path d="M7 4h11.5A2.5 2.5 0 0 1 21 6.500V16" />
      <circle cx="7.6" cy="11.6" r="1.3" />
      <path d="M3.5 18l4-3.6 3 2.6 2.6-2.2L17 18" />
    </svg>
  )
}

// Today's moment: the journal in ten seconds, without leaving Today.
//
//   Tap the camera  → the phone's camera opens, the shot is saved on return.
//   Tap the library → pick one or several, they are saved on return.
//   Type a line     → Enter (or the arrow) saves it.
//
// A photo and a line can come in either order: a line typed before the photo
// becomes its note; a line typed just after is added to the photo that was
// just saved. Nothing asks for a date, a crop or a confirmation. Photos keep
// the date they were taken and get the automatic crop, and all of it can be
// changed later from the Journal.
//
// Under the line sits a row of sentence starters ("Today we…", "Mia loved…").
// A tap drops the words into the line so she only has to finish it. They are
// openers rather than questions, so none of them can be the wrong one to ask.
// The link in the corner leads to this
// month's photo hunt, for the days she wants an idea of what to capture.
//   onSaved()       — after anything is stored (Today refreshes its photo/streak)
//   onOpenPhotoHunt() — open this month's photo hunt
//   onOpenJournal() — "View" on the saved line
//   today           — Today's day key; a new day reorders the starters
export default function QuickMoment({ profile, onSaved, onOpenPhotoHunt, onOpenJournal, today }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // The moment just saved here: { ids, url, count, hasNote }. While it has no
  // note, the next line typed is attached to it rather than saved separately.
  const [last, setLast] = useState(null)

  const babyName = (profile?.babyName || '').trim() || 'your baby'
  // "Mia's journal", or plain "Journal" before the baby has a name.
  const journalTitle = (profile?.babyName || '').trim() ? `${profile.babyName.trim()}'s journal` : 'Journal'
  const inputRef = useRef(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `today` reorders at midnight
  const starters = useMemo(() => startersForDay(dayIndex()).map(s => personalize(s, profile)), [today, profile])
  // The starter she last tapped in: swapped out if she taps another before
  // writing anything of her own, left alone once she has.
  const lastStarter = useRef('')

  // Focus first, inside the tap, so phones raise the keyboard.
  function startWith(starter) {
    inputRef.current?.focus()
    if (!text.trim() || text === lastStarter.current) {
      setText(starter)
      lastStarter.current = starter
    }
  }

  const awaitingNote = Boolean(last && !last.hasNote)

  useEffect(() => {
    if (!last?.url) return
    return () => URL.revokeObjectURL(last.url)
  }, [last?.url])

  function explain(err) {
    console.error('Quick moment save failed', err)
    setError(err?.name === 'QuotaExceededError'
      ? "There's no room left on this device for another memory. Try deleting an older video."
      : 'Could not save that. Please try again.')
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length || busy) return
    setBusy(true)
    setError('')
    try {
      const note = text.trim()
      const saved = await saveMediaEntries(files, note)
      const photo = saved.find(s => !s.isVideo)
      setText('')
      setLast({
        ids: saved.map(s => s.id),
        url: photo ? URL.createObjectURL(photo.blob) : null,
        count: saved.length,
        hasNote: Boolean(note),
      })
      onSaved?.()
    } catch (err) {
      explain(err)
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const note = text.trim()
    if (!note || busy) return
    setBusy(true)
    setError('')
    try {
      if (awaitingNote) {
        for (const id of last.ids) await updateEntry(id, { note })
        setLast({ ...last, hasNote: true })
      } else {
        const id = await addEntry({ note, photoBlob: null, photoType: null, createdAt: Date.now() })
        setLast({ ids: [id], url: null, count: 1, hasNote: true })
      }
      setText('')
      onSaved?.()
    } catch (err) {
      explain(err)
    } finally {
      setBusy(false)
    }
  }

  const iconBtn = {
    width: '44px', height: '44px', borderRadius: '14px', flex: '0 0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: color.tint, fontSize: '20px', lineHeight: 1,
    cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.55 : 1,
  }
  const hiddenInput = { position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }
  const canSend = Boolean(text.trim()) && !busy

  return (
    <Card padding="14px" style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <IconTile emoji="📔" hue="peach" size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ ...type.bodyStrong, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{journalTitle}</p>
          <p style={{ ...type.small, marginTop: '2px' }}>Add a photo, a line, or both</p>
        </div>
        <button
          type="button"
          onClick={onOpenPhotoHunt}
          style={{ border: 'none', background: 'none', padding: '6px 0 6px 6px', color: color.primary, fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
        >
          Photo Hunt ›
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
        <label htmlFor="quick-moment-camera" aria-label="Take a photo" style={iconBtn}><CameraIcon /></label>
        <label htmlFor="quick-moment-library" aria-label="Choose from your photos" style={iconBtn}><PhotosIcon /></label>
        <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            disabled={busy}
            enterKeyHint="send"
            aria-label={awaitingNote ? 'Add a line to this photo' : `A line about ${babyName} today`}
            placeholder={awaitingNote ? 'Add a line…' : 'Write a line…'}
            style={{
              // 16px keeps iPhones from zooming the page when the field is tapped.
              width: '100%', height: '44px', padding: '0 46px 0 14px', boxSizing: 'border-box',
              borderRadius: '14px', border: `1.5px solid ${awaitingNote ? color.lavender : color.hairline}`,
              background: color.sheet, color: color.ink, fontSize: '16px', fontFamily: 'inherit', outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Save this line"
            style={{
              position: 'absolute', right: '5px', top: '5px', width: '34px', height: '34px',
              borderRadius: '11px', border: 'none', color: '#fff', fontSize: '16px', lineHeight: 1,
              background: canSend ? gradient.primary : '#e5e7eb',
              cursor: canSend ? 'pointer' : 'default', fontFamily: 'inherit',
            }}
          >
            ↑
          </button>
        </div>
        {/* capture="environment" opens the rear camera directly on phones
            (desktop ignores it and shows the normal picker). */}
        <input id="quick-moment-camera" type="file" accept="image/*" capture="environment" disabled={busy} onChange={handleFiles} style={hiddenInput} />
        <input id="quick-moment-library" type="file" accept="image/*,video/*" multiple disabled={busy} onChange={handleFiles} style={hiddenInput} />
      </form>

      {/* Sentence starters: tap one to begin the line with it. Scrolls sideways. */}
      <div
        aria-label="Ways to start"
        style={{ display: 'flex', gap: '6px', overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', margin: '10px -14px 0', padding: '0 14px' }}
      >
        {starters.map(starter => (
          <button
            key={starter}
            type="button"
            onClick={() => startWith(starter)}
            disabled={busy}
            style={{
              flex: '0 0 auto', padding: '7px 12px', borderRadius: '999px', border: 'none',
              background: '#f1f2f5', color: '#4b5563', cursor: 'pointer',
              fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap',
            }}
          >
            {starter.trim().replace(/:$/, '')}…
          </button>
        ))}
      </div>

      {busy && <p style={{ ...type.small, marginTop: '10px' }}>Saving…</p>}

      {!busy && last && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', animation: 'fadeIn 0.22s ease' }}>
          {last.url && <img src={last.url} alt="" style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover', flex: '0 0 auto' }} />}
          <p style={{ ...type.small, flex: 1, minWidth: 0, color: color.success, fontWeight: 600 }}>
            ✓ {last.count > 1 ? `${last.count} moments saved` : 'Saved to your journal'}
            {awaitingNote && <span style={{ color: color.faint, fontWeight: 400 }}> · add a line if you like</span>}
          </p>
          <button
            type="button"
            onClick={onOpenJournal}
            style={{ border: 'none', background: 'none', padding: 0, color: color.primary, fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
          >
            View →
          </button>
        </div>
      )}

      {error && (
        <p style={{ margin: '10px 0 0', fontSize: '12.5px', color: color.danger, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '8px 10px' }}>
          {error}
        </p>
      )}
    </Card>
  )
}
