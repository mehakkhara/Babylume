import * as Sentry from '@sentry/react'

// Crash reporting. Off unless VITE_SENTRY_DSN is set, so the dev server and
// local builds never phone home. In prod the DSN comes from a repo secret via
// deploy.yml, the same way the Supabase keys do.
//
// What leaves the device: the error message and stack, which screen was open,
// browser + OS, app version, and an opaque Supabase user id so one parent's
// repeat crashes group together. Never the email, journal text, or photos.

const dsn = import.meta.env.VITE_SENTRY_DSN

export const isErrorReportingConfigured = Boolean(dsn)

// Noise that is not a bug in our code and would only bury real crashes.
const IGNORED = [
  'ResizeObserver loop',             // Chrome layout timing, harmless
  'Failed to fetch',                 // offline / flaky Wi-Fi
  'Load failed',                     // Safari's wording for the same thing
  'NetworkError when attempting',    // Firefox's wording
  'AbortError',                      // a fetch we cancelled on purpose
  'The operation was aborted',
  'Importing a module script failed', // stale PWA cache mid-deploy; reload fixes it
  'Failed to fetch dynamically imported module',
]

// Password-reset and magic-link emails land on a URL whose hash carries a
// short-lived access token. Sentry records the page URL with every event, so
// the hash is dropped before anything is sent.
function stripUrlHash(event) {
  if (event.request?.url) event.request.url = event.request.url.split('#')[0]
  for (const crumb of event.breadcrumbs ?? []) {
    if (typeof crumb.data?.to === 'string') crumb.data.to = crumb.data.to.split('#')[0]
    if (typeof crumb.data?.from === 'string') crumb.data.from = crumb.data.from.split('#')[0]
  }
  return event
}

export function initErrorReporting() {
  if (!dsn) return

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,                       // 'production' or 'development'
    release: import.meta.env.VITE_APP_VERSION || undefined,  // git SHA, set by deploy.yml
    sendDefaultPii: false,                                   // no IP address, no cookies
    tracesSampleRate: 0,                                     // errors only, no performance tracing
    ignoreErrors: IGNORED,
    denyUrls: [/extensions\//i, /^chrome:\/\//i, /^moz-extension:\/\//i],
    beforeSend: stripUrlHash,
  })

  // Lets a one-off test event be sent from prod without a dev console:
  // open https://babylume.app/?report-test=1 once, then check Sentry.
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('report-test')) {
    Sentry.captureMessage('Crash reporting test from ' + window.location.host, 'info')
    const clean = window.location.pathname + window.location.hash
    window.history.replaceState(null, '', clean)
  }
}

// Called whenever the Supabase session changes. Only the opaque user id is
// attached, never the email, so a report can be tied to an account for
// debugging but a reader of the Sentry dashboard cannot tell who it is.
export function setReportingUser(userId) {
  if (!dsn) return
  Sentry.setUser(userId ? { id: userId } : null)
}

// For errors we catch ourselves but still want to know about, e.g. a failed
// journal sync. `context` is a small flat object of extra facts.
export function reportError(error, context) {
  if (!dsn) {
    if (import.meta.env.DEV) console.error('[errorReporting]', error, context)
    return
  }
  Sentry.captureException(error, context ? { extra: context } : undefined)
}
