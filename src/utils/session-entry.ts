/**
 * Browser side of the visit-entry capture (#2113). The entry page, referrer host and the entry page's
 * UTMs / click ids (#220) are kept in
 * sessionStorage (cleared when the tab closes) ONLY after the visitor clicks "Accept All"; with no
 * choice yet, or "Necessary only", nothing is stored and links still carry this page's own entry
 * when it is the landing page. The privacy policy (section 9, Optional) says so.
 */
import { parseEntry, resolveEntry, type SessionEntry } from './signup-capture';

const KEY = 'dsp_entry';
const CONSENT_KEY = 'dsp-cookie-consent'; // CookieConsent.astro STORAGE_KEY

function consentGiven(): boolean {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? (JSON.parse(raw) as { consent?: string }).consent === 'all' : false;
  } catch {
    return false;
  }
}

function readStored(): SessionEntry | null {
  try {
    return parseEntry(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function store(entry: SessionEntry): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(entry));
  } catch {
    // storage full or blocked: links still carry this page's entry
  }
}

function clear(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}

let waitingForConsent = false;
let clearsOnReject = false;

/** The visit's entry for this page view, storing it when consent allows. */
export function currentEntry(): SessionEntry | null {
  let stored = readStored();
  if (stored && !consentGiven()) {
    // Only stored after Accept All, so consent was withdrawn since ("Cookie settings" reloads the
    // page without firing cookieConsentRejected): forget it rather than keep sending it.
    clear();
    stored = null;
  }
  const entry = resolveEntry(stored, document.referrer, location.pathname, location.search);
  if (entry && entry !== stored) {
    if (consentGiven()) store(entry);
    else if (!waitingForConsent) {
      waitingForConsent = true;
      window.addEventListener('cookieConsentAccepted', () => store(entry), { once: true });
    }
  }
  if (!clearsOnReject) {
    clearsOnReject = true;
    window.addEventListener('cookieConsentRejected', clear);
  }
  return entry;
}
