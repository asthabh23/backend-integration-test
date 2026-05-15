# Backend integration implementation — notes

Generated from `excat-backend-detection`'s `backend-integration-report.json` (gigamon.com, scanned 2026-05-14, 18 vendors detected).

This document is the bridge between detection and the changes in this branch. It tells you what was generated, what was skipped, what needs your decision, and which config values to fill in.

## Files changed in this branch

| File | What was added |
|------|----------------|
| `scripts/delayed.js` | 6 vendor `load*()` functions + calls — all consent-gated via `CONSENT_COOKIE_NAME` constant |
| `head.html` | 6 `<link rel="preconnect">` lines for delayed-phase third-party hosts |
| `blocks/lottie-animation/` | Block Party block from `github.com/meejain/lottie-animation` (curated lottie-web SVG renderer; no Web Component / Shadow DOM — works under EDS CSP) |

## Vendors handled

### ✅ Implemented in `scripts/delayed.js` (6)

All gated by `if (!isConsentGiven()) return;` — `CONSENT_COOKIE_NAME` defaults to `OptanonConsent` since the source site uses OneTrust.

| Vendor | Detection ID | Config variable | Detected value | Where to find if blank |
|---|---|---|---|---|
| Qualified | `qualified` | `QUALIFIED_WORKSPACE_ID` | `Mvoa7XXC6MsWBKBx` | Qualified → Settings → Workspace ID |
| Contentsquare | `contentsquare` | `CONTENTSQUARE_PROJECT_ID` | `539f68f644bf5` | Contentsquare → Settings → Tag Manager |
| ZoomInfo | `zoominfo` | `ZOOMINFO_PIXEL_ID` | `670805eb779a605e001bb2ec` | ZoomInfo → WebSights → Pixel ID |
| SalesLoft | `salesloft` | `SALESLOFT_TENANT_ID` | *(not detected)* | SalesLoft Admin → Account Settings → Scout |
| Intentsify | `intentsify` | `INTENTSIFY_ACCOUNT_ID` | *(not detected)* | Intentsify portal → Account → Tracking script |
| 6sense | `6sense` | `SIXSENSE_COMPANY_ID` | *(not detected)* | 6sense portal → Settings → Tracking |

### ✅ Block (lottie-animation)

`blocks/lottie-animation/` was installed from a Block Party match (`vendor.blockParty.matching: true`). Source: `github.com/meejain/lottie-animation`, preview at `main--lottie-animation--meejain.aem.live`.

**Authoring:** insert a `Lottie Animation` block in the document with the Lottie JSON path/URL in the value cell.

```
+-------------------+--------------------------------------------+
| Lottie Animation  | /assets/animations/hero.json               |
+-------------------+--------------------------------------------+
```

### ⏭️ Skipped per `migrationAction`

| Vendor | Why skipped |
|---|---|
| `jquery` (`Remove`) | EDS doesn't ship jQuery. **⚠️ Audit before deletion:** if any inline script in the source content uses `$()`/`jQuery()`, those will break. Grep migrated content for `\$\(` and `jQuery\(`. |
| `twitter` (`Link Only`) | Social share buttons stay as anchor tags. No JS migration needed. |

### ⏸️ Needs your decision (5 vendors → not implemented)

These vendors had `migrationAction: Evaluate*` in the report. Decide whether to retain or remove, then either copy the relevant Step 2c template or skip. None of these have code in this branch yet.

| Vendor | Detection action | Suggested next step |
|---|---|---|
| `adsuite` | `Evaluate / Retain` | If retained → use `delayed-consent-gated` template; ad pixel pattern |
| `cloudflare` | `Evaluate / Remove` | EDS has its own RUM — likely safe to remove Cloudflare Web Analytics |
| `discovered-adsrvr-org` | `Evaluate` | Likely The Trade Desk (adsrvr.org) ad pixel — review with marketing |
| `discovered-google-co-in` | `Evaluate` | Likely a Google service variant — review with marketing |
| `discovered-site-com` | `Evaluate` | Auto-classifier didn't recognise — review the per-batch scanner output to identify |

### ⏭️ Handled by your separate agentic martech workflow (not in this branch)

Per project decision, these are owned by the agentic consent/martech workflow, not this implementation:

- `onetrust` (consent manager — drives `CONSENT_COOKIE_NAME`)
- `adobe-experience-cloud` (Launch + Analytics + Target + AAM)
- `google` (GTM + GA4 + Google Ads)
- `marketo` (Munchkin tracking + Forms 2.0)

**Important:** the consent gate in `delayed.js` reads cookie `OptanonConsent`. If your martech workflow uses a different consent vendor or cookie, update `CONSENT_COOKIE_NAME` at the top of `scripts/delayed.js`.

## Compliance flag — 6sense

Detection observed `firedBeforeConsent: true` AND `firedAfterConsent: true` for 6sense on the source site, meaning 6sense fired regardless of consent state. The implementation in this branch wraps it in `isConsentGiven()` to be safe. Before going live, decide with privacy/legal:

- **Option A (default):** keep the consent gate — 6sense fires only after consent. Aligns with strict GDPR interpretation.
- **Option B:** remove the gate and rely on legitimate-interest basis. Some teams allow 6sense pre-consent.

If choosing B, delete the `if (!isConsentGiven()) return;` line in `load6sense()` and document the legal basis.

## Verification checklist (run after filling in config values)

1. `npm test` — repo's existing tests still pass (no expected impact, but confirm)
2. Local preview (`http://localhost:3000`) — vendor scripts must NOT load (preview env guard)
3. Stage / prod — confirm each vendor in the table above:
   - Network: request to vendor's host fires only AFTER consent is accepted
   - Cookies: vendor's expected cookies appear after consent (e.g. ZoomInfo's `_cfuvid`, 6sense's `6suuid`)
   - Console: no errors mentioning unconfigured IDs
4. Lighthouse — confirm Core Web Vitals not regressed (all integrations are post-LCP delayed)

## Detection report gaps (informational)

The detection report had three known issues that affected this implementation. None are blockers, but they're worth knowing:

- **Page-level dataLayer / windowGlobals attribution** — the JSON's `dataLayerFields[]` and `windowGlobals[]` arrays are identical across every vendor (page-level snapshot, not per-host). Doesn't affect the code in this branch but means we can't trust vendor-specific globals from the JSON alone.
- **Missing GTM container ID** — `google` vendor's `accountIds` had `conversionIds[]` but no `gtmContainerId`. Doesn't affect this branch since GTM is handled by your separate workflow.
- **`discovered-*` vendor ids** — three records in `vendors[]` are auto-classifier failures (`discovered-adsrvr-org` etc.). They should arguably live in `outboundLinks[]`. They produce decision-bucket noise but don't break flow.

These are tracked as detection-side fixes.
