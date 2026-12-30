// What the address bar said at the moment the app opened.
//
// Links in Supabase emails (reset password, confirm sign-up) bring people back
// with the outcome in the URL hash: `#access_token=...&type=recovery` when it
// worked, `#error=access_denied&error_code=otp_expired&...` when the link was
// old or already used. The Supabase client reads that hash and then wipes it,
// so anything that looks later finds nothing. This module is imported by
// supabase.js ahead of creating the client, so it always gets the first look.
//
// Two things went missing without it:
// 1. "I arrived from a reset link" did not survive a page reload. The app
//    reloads itself once when a new version has been deployed (pwaUpdate.js),
//    and that reload landed the parent in the app, signed in, with no
//    "choose a new password" screen. The note below is kept for the tab's
//    lifetime instead, until they save a password or dismiss the screen.
// 2. An expired link dropped the parent on the sign-in screen with no word of
//    explanation.

const RECOVERY_KEY = 'babylume:password-recovery'

const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : ''
const params = new URLSearchParams(hash)

function readFlag() {
  try { return window.sessionStorage.getItem(RECOVERY_KEY) === '1' } catch { return false }
}

// Remember that this tab is part-way through a password reset.
export function markRecoveryPending() {
  try { window.sessionStorage.setItem(RECOVERY_KEY, '1') } catch { /* private mode: lasts until reload only */ }
}

export function clearRecoveryPending() {
  try { window.sessionStorage.removeItem(RECOVERY_KEY) } catch { /* nothing stored */ }
}

const landedFromRecoveryLink = params.get('type') === 'recovery' && !params.get('error')
if (landedFromRecoveryLink) markRecoveryPending()

export function isRecoveryPending() {
  return landedFromRecoveryLink || readFlag()
}

// A plain-English reason when an email link did not work, or '' when the app
// was opened normally. Read once by the sign-in screen.
function describeLinkError() {
  if (!params.get('error') && !params.get('error_code')) return ''
  if (params.get('error_code') === 'otp_expired') {
    return 'That email link has expired or was already used. Enter your email and tap "Forgot password?" to get a fresh one.'
  }
  return 'That email link did not work. Enter your email and tap "Forgot password?" to get a fresh one.'
}

export const linkError = describeLinkError()

// Take the error out of the address bar once it has been shown, so a reload
// or a bookmark does not bring the message back.
export function clearLinkErrorFromUrl() {
  if (!linkError || typeof window === 'undefined') return
  try { window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search) } catch { /* ignore */ }
}
