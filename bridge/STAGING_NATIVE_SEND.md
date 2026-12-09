# Character Native Send — HTTPS staging candidate

Date: 2026-12-09. Image Studio v0.7.4.2 reports effective Test Lab origin https://fa641990471272beda922a167a7d369f.perchance.org; handshake, origin/source validation and correlated contribution response verified by Image owner. This is the only default remote Image origin authorized in this development adapter. Nominal perchance.org and the old synthetic Bridge Lab origin are not trusted. Do not copy the staging allowlist to production.

Shared runtime files bridge.mjs, transport.mjs, validation.mjs, integration.mjs are unmodified copies of Bridge eef772a5ef393e9b9750715df0d458620021b926, previously desktop synthetic validated. Card Protocol 1.1 at Image and Character Card 1.0/native schema 0.2.0 remain unchanged. The real sender still uses makeCard(state).character from index.html, not a fixture or reconstructed prompt. Send remains explicit and requires workspace readiness. The responder installs its listener before editor.available, using the validated launch ID; absent launch ID supports manual Connect. session.close optional negotiation; no auto retry. Unknown outcome requires reconciliation.

## Joint test not yet deployed

Character HTTPS staging URL is still unassigned. Do not publish this candidate at the stable GitHub Pages origin unless separately reviewed storage isolation is implemented; paths share personal library storage. Prefer a separate HTTPS origin, disposable browser profile, disposable character. Image must configure its exact Character peer origin/URL and launch with parentOrigin=https://fa641990471272beda922a167a7d369f.perchance.org and bridgeLaunchId using the pinned helper. No production changes. No personal data in URL. Keep manual Card export for oversized references.

Node tests: node --test tests/*.test.mjs. The existing Phase 01 simulation and staging bootstrap tests use mocked window endpoints; real browser and native Image commit/Save EXT remain to be verified. No claim of live applied transfer.
