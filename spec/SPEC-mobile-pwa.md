# Spec: mobile-pwa — V1

## Objective
Mobile-responsive PWA (Progressive Web App) for CRM reps in the field: offline-capable view of deals, accounts, contacts, tasks, and actions. Not a native app — a responsive web app with service worker caching. Depends on portal-shared (shell) and existing CRM data.

## Tech Stack
- TypeScript, Vite (existing frontend tooling if any; otherwise plain HTML/JS)
- Service worker for offline caching
- Responsive design (mobile-first CSS)
- Reuses existing API endpoints (auth required)

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
apps/client/mobile-pwa/                                    # new frontend directory
  index.html                                               # PWA shell
  manifest.json                                            # PWA manifest
  sw.js                                                    # service worker
  app.js                                                   # SPA logic
  css/                                                     # mobile-first styles
spec/SPEC-mobile-pwa.md                                    # this file
```

## Code Style
- SPA with fetch to existing `/api/v1/*` endpoints (bearer token auth)
- Service worker caches API responses and shell for offline use
- IndexedDB for offline writes (queued until reconnect)
- Mobile-first CSS; touch-friendly targets; bottom nav
- Reuses existing API; no new server endpoints required

Example:
```js
// sw.js — cache shell + API responses
const CACHE_NAME = "crm-mobile-v1";
self.addEventListener("fetch", (event) => {
  // serve from cache if offline, update cache if online
});
```

## Testing Strategy
- Vitest (for any shared JS logic)
- Manual: PWA loads on mobile; offline mode shows cached data; online syncs queued writes
- Lighthouse PWA score audit
- API auth: requests without token → 401

## Boundaries
- **Always:** Mobile-first responsive design; offline caching of shell + recent data; auth required for API
- **Ask first:** Native push notifications; camera/barcode scanning; biometric auth
- **Never:** Store credentials in localStorage; allow offline writes without queue/sync

## Success Criteria
1. PWA loads on mobile with responsive layout
2. Service worker caches shell; app works offline for cached data
3. Deals/accounts/contacts list viewable on mobile
4. Actions (follow-up, update stage) queued offline, synced online
5. Lighthouse PWA score ≥ 80
6. All existing tests pass

## Out of Scope (Deferred)
- Native iOS/Android app (separate initiative)
- Push notifications
- Camera/barcode scanning
- Biometric login

## Open Questions (resolved)
Mobile PWA reuses existing server API; no new backend endpoints required. Frontend lives in `apps/client/mobile-pwa/`.