// add delayed functionality here

import { loadScript } from './aem.js';

// ─── Consent gate ─────────────────────────────────────────────────────────────
// Cookie name written by the site's consent manager. Source site uses OneTrust
// (`OptanonConsent`); update this constant if your consent vendor differs or if
// your agentic consent workflow uses a different signal.
const CONSENT_COOKIE_NAME = 'OptanonConsent';

const isConsentGiven = () => document.cookie.includes(`${CONSENT_COOKIE_NAME}=`);

const isPreviewEnv = () => {
  const { hostname } = window.location;
  return hostname.includes('localhost')
    || hostname.includes('.aem.page')
    || hostname.includes('.aem.live');
};

// ─── Qualified — Conversational Sales / Chatbot ───────────────────────────────
// Detection: vendor.id=qualified, hosts=[app.qualified.com, ...], workspaceId=Mvoa7XXC6MsWBKBx
const QUALIFIED_WORKSPACE_ID = '';

function loadQualified() {
  if (!QUALIFIED_WORKSPACE_ID) {
    // eslint-disable-next-line no-console
    console.warn('Qualified: QUALIFIED_WORKSPACE_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return;

  loadScript(`https://app.qualified.com/w/1/${QUALIFIED_WORKSPACE_ID}/qualified.js`, { async: true });
}

loadQualified();

// ─── Contentsquare — Digital Experience Analytics ─────────────────────────────
// Detection: vendor.id=contentsquare, hosts=[c.az.contentsquare.net, ...], projectId=539f68f644bf5
const CONTENTSQUARE_PROJECT_ID = '';

function loadContentsquare() {
  if (!CONTENTSQUARE_PROJECT_ID) {
    // eslint-disable-next-line no-console
    console.warn('Contentsquare: CONTENTSQUARE_PROJECT_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return;

  loadScript(`https://t.contentsquare.net/uxa/${CONTENTSQUARE_PROJECT_ID}.js`, { async: true });
}

loadContentsquare();

// ─── ZoomInfo — B2B Visitor Identification ────────────────────────────────────
// Detection: vendor.id=zoominfo, hosts=[js.zi-scripts.com, ws.zoominfo.com], pixelId=670805eb779a605e001bb2ec
const ZOOMINFO_PIXEL_ID = '';

function loadZoomInfo() {
  if (!ZOOMINFO_PIXEL_ID) {
    // eslint-disable-next-line no-console
    console.warn('ZoomInfo: ZOOMINFO_PIXEL_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return;

  // ZoomInfo WebSights bootstrap (zi-scripts.com loader pulls config from ws.zoominfo.com)
  window.__zi = { pixelId: ZOOMINFO_PIXEL_ID };
  loadScript('https://js.zi-scripts.com/zi-tag.js', { async: true });
}

loadZoomInfo();

// ─── SalesLoft — Sales Engagement Tracking ────────────────────────────────────
// Detection: vendor.id=salesloft, hosts=[scout-cdn.salesloft.com, scout.salesloft.com], no IDs detected
// TODO: fill in SALESLOFT_TENANT_ID — find in SalesLoft Admin → Account Settings → Scout
const SALESLOFT_TENANT_ID = '';

function loadSalesLoft() {
  if (!SALESLOFT_TENANT_ID) {
    // eslint-disable-next-line no-console
    console.warn('SalesLoft: SALESLOFT_TENANT_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return;

  loadScript('https://scout-cdn.salesloft.com/sl.js', {
    async: true,
    'data-tenant-id': SALESLOFT_TENANT_ID,
  });
}

loadSalesLoft();

// ─── Intentsify — Intent Data Collection ──────────────────────────────────────
// Detection: vendor.id=intentsify, hosts=[tracking.intentsify.io], no IDs detected
// TODO: fill in INTENTSIFY_ACCOUNT_ID — find in Intentsify portal → Account → Tracking script
const INTENTSIFY_ACCOUNT_ID = '';

function loadIntentsify() {
  if (!INTENTSIFY_ACCOUNT_ID) {
    // eslint-disable-next-line no-console
    console.warn('Intentsify: INTENTSIFY_ACCOUNT_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return;

  loadScript(`https://tracking.intentsify.io/tracker/${INTENTSIFY_ACCOUNT_ID}.js`, { async: true });
}

loadIntentsify();

// ─── 6sense — ABM / Intent Data Platform ──────────────────────────────────────
// Detection: vendor.id=6sense, hosts=[b.6sc.co, c.6sc.co, epsilon.6sense.com, ...], cookie=6suuid
// ⚠️ COMPLIANCE FLAG: detection observed firedBeforeConsent=true AND firedAfterConsent=true on the
//    source site — 6sense fires BEFORE consent is granted. The implementation here gates it via
//    isConsentGiven() to be safe; review with privacy/legal before going live and align with your
//    privacy programme (some teams allow 6sense to fire pre-consent under "legitimate interest").
// TODO: fill in SIXSENSE_COMPANY_ID — find in 6sense portal → Settings → Tracking
const SIXSENSE_COMPANY_ID = '';

function load6sense() {
  if (!SIXSENSE_COMPANY_ID) {
    // eslint-disable-next-line no-console
    console.warn('6sense: SIXSENSE_COMPANY_ID is not configured — skipping.');
    return;
  }
  if (isPreviewEnv()) return;
  if (!isConsentGiven()) return; // see compliance flag above — original site fired pre-consent

  loadScript('https://j.6sc.co/6si.min.js', {
    async: true,
    'data-company': SIXSENSE_COMPANY_ID,
  });
}

load6sense();
