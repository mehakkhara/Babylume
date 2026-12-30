// Books and toys for the baby's age. First this month's two picks, one toy
// and one book, which change every month; then three more kinds of toy and
// three more board books for the wider age band. Each has a line on why it
// suits right now and a link that searches a shop for it. One tap from
// Today's "This month" card.
//
// Toys are kinds, never brands, and the shop link is a search, so nothing on
// the results page has been checked by us; the safety notes are on the page
// for that reason. See src/data/ageSuggestions.js for where the picks come
// from and how links are built.
import { getBabyAgeInMonths, formatBabyAge } from '../data/tips'
import { suggestionsForAge, featuredForAge, toyLink, bookLink, hasAffiliateLinks, TOY_SOURCE, SAFETY_SOURCE, SAFETY_NOTES } from '../data/ageSuggestions'
import { sourceLabel } from '../lib/disclaimer'
import { personalize } from '../lib/pronouns'
import { Screen, Card, IconTile, Pill } from '../components/ui'
import { color, type } from '../theme'

// A pick: icon, name, why, and the shop link. The link is a real anchor so it
// can be long-pressed, copied, or opened in the browser of her choice.
function Pick({ emoji, hue, title, byline, why, href, linkLabel, last }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 0 2px', borderBottom: last ? 'none' : `1px solid ${color.hairline}` }}>
      <IconTile emoji={emoji} hue={hue} size={40} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={type.bodyStrong}>{title}</p>
        {byline && <p style={{ ...type.small, color: color.muted, marginTop: '1px' }}>{byline}</p>}
        <p style={{ ...type.body, fontSize: '13px', lineHeight: 1.45, marginTop: '2px' }}>{why}</p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', color: color.primaryDeep, fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}
        >
          {linkLabel} ›
        </a>
      </div>
    </div>
  )
}

const sectionLabel = { ...type.label, margin: '18px 4px 8px' }

export default function PicksScreen({ profile, onBack }) {
  const ageInMonths = getBabyAgeInMonths(profile.dateOfBirth)
  const picks = suggestionsForAge(ageInMonths)
  const featured = featuredForAge(ageInMonths)
  const babyName = (profile.babyName || '').trim() || 'your baby'

  return (
    <Screen onBack={onBack} detail>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <p style={type.kicker}>This month</p>
        <Pill>{formatBabyAge(profile.dateOfBirth)}</Pill>
      </div>
      <h1 style={{ ...type.h1, fontSize: '28px', marginBottom: '6px' }}>Books and toys</h1>
      <p style={{ ...type.body, marginBottom: '4px' }}>
        {personalize(picks.intro, profile)} Here is what suits {babyName} now.
      </p>

      {hasAffiliateLinks && (
        <p style={{ fontSize: '12px', lineHeight: 1.5, color: color.warn, background: color.warnBg, border: `1px solid ${color.warnBorder}`, borderRadius: '12px', padding: '10px 12px', margin: '12px 0 0' }}>
          Babylume may earn a small commission if you buy through these links. It never changes what we pick.
        </p>
      )}

      <p style={sectionLabel}>This month's picks</p>
      <Card padding="4px 14px" style={{ background: color.tintLight, border: `1px solid ${color.tint}` }}>
        <Pick
          emoji={featured.toy.emoji} hue={featured.toy.hue}
          title={featured.toy.name}
          why={personalize(featured.toy.why, profile)}
          href={toyLink(featured.toy)}
          linkLabel={`Find ${featured.toy.find}`}
        />
        <Pick
          emoji="📖" hue="lavender"
          title={featured.book.title}
          byline={featured.book.author}
          why={featured.book.why}
          href={bookLink(featured.book)}
          linkLabel="Find this book"
          last
        />
      </Card>

      <p style={sectionLabel}>More toys for {picks.label}</p>
      <Card padding="4px 14px">
        {picks.toys.map((toy, i) => (
          <Pick
            key={toy.name}
            emoji={toy.emoji} hue={toy.hue}
            title={toy.name}
            why={personalize(toy.why, profile)}
            href={toyLink(toy)}
            linkLabel={`Find ${toy.find}`}
            last={i === picks.toys.length - 1}
          />
        ))}
      </Card>
      <p style={{ ...type.small, margin: '8px 4px 0', color: color.muted }}>
        Kinds of toy, not brands. {sourceLabel(TOY_SOURCE)}.
      </p>

      <p style={sectionLabel}>More books for {picks.label}</p>
      <Card padding="4px 14px">
        {picks.books.map((book, i) => (
          <Pick
            key={book.title}
            emoji="📖" hue="lavender"
            title={book.title}
            byline={book.author}
            why={book.why}
            href={bookLink(book)}
            linkLabel="Find this book"
            last={i === picks.books.length - 1}
          />
        ))}
      </Card>
      <p style={{ ...type.small, margin: '8px 4px 0', color: color.muted }}>
        The titles are our own picks of well-loved board books. Your library will have most of them.
      </p>

      <Card padding="14px 16px" style={{ marginTop: '18px', background: color.warnBg, boxShadow: 'none', border: `1px solid ${color.warnBorder}` }}>
        <p style={{ ...type.bodyStrong, fontSize: '14px', color: color.warn }}>Before you buy</p>
        <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
          {SAFETY_NOTES.map(note => (
            <li key={note} style={{ ...type.body, fontSize: '13px', lineHeight: 1.5, color: color.text }}>{personalize(note, profile)}</li>
          ))}
        </ul>
        <p style={{ ...type.small, marginTop: '8px', color: color.muted }}>
          The links open a shop search, so check each result yourself. {sourceLabel(SAFETY_SOURCE)}.
        </p>
      </Card>

      <p style={{ ...type.small, textAlign: 'center', marginTop: '22px', color: color.muted }}>
        Suggestions, not a shopping list. {babyName} needs very little, and household things often do the same job.
      </p>
    </Screen>
  )
}
