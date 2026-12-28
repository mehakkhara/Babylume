import * as Sentry from '@sentry/react'
import { color } from '../theme'
import { isErrorReportingConfigured } from '../lib/errorReporting'

// The last line of defence: when a render throws anywhere in the tree, React
// would otherwise unmount everything and the parent sees a blank page. This
// shows a calm message and a reload button instead, and sends the crash to
// Sentry when reporting is configured (a no-op otherwise, so dev is unaffected).

function Fallback({ resetError }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ maxWidth: 360, width: '100%', background: '#fff', borderRadius: 24, padding: '28px 24px', textAlign: 'center', boxShadow: '0 4px 24px rgba(100,100,180,0.08)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }} aria-hidden>💜</div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: color.text, margin: '0 0 8px' }}>Something went wrong</h1>
        <p style={{ fontSize: 14, color: color.muted, lineHeight: 1.6, margin: '0 0 20px' }}>
          Your journal and photos are safe. Reloading usually fixes this
          {isErrorReportingConfigured ? ', and we have been told so we can look into it.' : '.'}
        </p>
        <button
          onClick={() => { resetError(); window.location.replace(window.location.pathname) }}
          style={{ width: '100%', padding: '14px 18px', borderRadius: 14, border: 'none', background: color.primary, color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
        >
          Reload Babylume
        </button>
      </div>
    </div>
  )
}

// Dev-only: open http://localhost:5173/?crash-test=1 to see the fallback screen.
// import.meta.env.DEV is false in the production build, so this is stripped out.
function DevCrashTest() {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('crash-test')) {
    throw new Error('Crash test (dev only)')
  }
  return null
}

export default function ErrorBoundary({ children }) {
  return (
    <Sentry.ErrorBoundary fallback={Fallback}>
      <DevCrashTest />
      {children}
    </Sentry.ErrorBoundary>
  )
}
