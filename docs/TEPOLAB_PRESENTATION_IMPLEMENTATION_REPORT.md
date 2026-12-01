# TepoLab Product Presentation: implementation and release

## Repository findings

- Implemented on the existing `tepolab` branch using the attached v1.0 technical plan, which was also located in `docs`.
- React 19, TypeScript, Vite, Tailwind CSS and Lucide make up the existing frontend stack. React Router's `createBrowserRouter` uses a shared `App` layout with `PlatformHeader`, a main outlet and the site footer. Homepage `FeatureCard` components are tied to the agent catalog; the two product links are separate from that catalog.
- `/app/agent-ops` is a lazy-loaded AOB dashboard. Production uses the existing BFF session hook and `AobAuthGate`; development or an explicitly mock-enabled test build uses the simulator. The Agent OPS Demo intro and public email/data-protection demos are separate routes. All existing route targets and auth code are unchanged.
- `/contact` is the existing Web3Forms contact flow; the site advertises `info@marcheagents.com`. The TepoLab CTA uses the contact route, plus a direct email option with a prefilled subject. TepoLab does not collect requests itself.
- `npm run build` type-checks and builds static assets to `dist`. Vitest covers unit/component logic and Playwright runs against Vite preview in desktop Chromium and Pixel 7 emulation. `wrangler.jsonc` declares `dist` and SPA fallback for Cloudflare static assets. No Pages CI workflow is checked into this repository; dashboard-side build, preview, and branch policies were not inspected.

## Implementation and files

| File                                         | Change                                                                                             |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/app/router.tsx`                         | Public, lazy-loaded `/tepolab` route alongside the existing routes                                 |
| `src/components/platform/PlatformHeader.tsx` | TepoLab entry in each menu; tablet widths use the existing collapsible menu                        |
| `src/pages/LandingPage.tsx`                  | Complementary AOB and TepoLab product cards; existing agent content retained                       |
| `src/features/tepolab/TepoLabPage.tsx`       | Six presentation sections, lifecycle loop, CTAs and route metadata                                 |
| `src/features/tepolab/ExperimentLab.tsx`     | Native radio group, change/config panels, paired metric bars and scripted Evaluation Agent reports |
| `src/features/tepolab/experiments.ts`        | Local typed fixtures, baseline, formatting and calculated deltas/chart widths                      |
| `src/features/tepolab/tepolab.css`           | Scoped dark/violet styling, responsive layouts, visible focus and reduced-motion behavior          |
| `src/features/tepolab/experiments.test.ts`   | Fixture isolation, exact metric changes, direction and comparison scale tests                      |
| `e2e/tepolab.spec.ts`                        | Public browser, navigation, keyboard, CTA, scenario and auth-boundary regression tests             |
| `README.md`, this report                     | Public route and release documentation                                                             |

The page reuses the site's layout, platform navigation, contact page, typography, slate palette and icon library. The workspace holds only the selected scenario in React state; configuration, bars and report all render from that selection. Success is compared in percentage points; latency and USD estimates use relative differences, rounded to the nearest percent. Bars share fixed scales per metric across all scenarios, and readable values and direction labels convey the same information without colour. The report separates illustrative outcomes from hypothetical causes and the proposed next experiment. Planned product capabilities are explicitly marked. No new dependencies, environment variables, network calls or backend resources are needed for the preview itself.

## Verification

| Command or check                                                                          | Actual result                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm test`                                                                                | 73 passed across 12 Vitest files                                                                                                                                                                                                                                                                                         |
| `npm run lint`                                                                            | Exit 0; one existing fast-refresh warning in the unchanged AOB auth gate                                                                                                                                                                                                                                                 |
| `npm run build` (without `VITE_AOB_DASHBOARD_MOCK`)                                       | Passed; final `dist` is the production build. Lazy TepoLab assets are 5.29 kB JS and 2.73 kB CSS gzipped                                                                                                                                                                                                                 |
| `npm run test:e2e -- e2e/tepolab.spec.ts e2e/demo.spec.ts --workers=2` (production build) | 26 passed on desktop and mobile, including public direct load/reload, CTA focus and navigation, scenario switching, report consistency, and the AOB signed-out gate/login redirect using intercepted responses                                                                                                           |
| `npm run test:e2e -- --workers=2` (mock-enabled build)                                    | 29 passed, 3 skipped. Two login-gate tests require the production adapter and passed above. The existing mobile AOB run test was skipped by its setup guard in this pass; its isolated rerun (`npm run test:e2e -- --project=mobile --grep 'starting a run' --workers=1`) passed. The production build was then restored |
| Local Chromium layout inspection                                                          | No horizontal overflow at 320, 412, 768 or 1,440 CSS pixels. No browser errors during the production direct-route and CTA tests                                                                                                                                                                                          |

Screenshots from the local production build are in the session artifacts: `tepolab-desktop.png`, `tepolab-mobile.png`, `tepolab-lab-desktop.png` and `tepolab-lab-mobile.png`.

## Deployment and rollback

1. Review the `tepolab` changes. Use the existing Cloudflare Pages project and a permitted non-production preview branch after confirming its branch rules. Keep the existing Node/toolchain settings; install from the lockfile with `npm ci`, build with `npm run build`, and publish `dist` at the site root with SPA fallback enabled. Do not ship the mock-enabled AOB test build.
2. No TepoLab configuration is needed. Preserve the existing `VITE_AOB_BFF_ORIGIN` and `VITE_WEB3FORMS_ACCESS_KEY` settings and make sure `VITE_AOB_DASHBOARD_MOCK` is unset for the release. Do not change BFF, Auth0, OCI, ingress, or DNS settings.
3. Before production approval, open `/tepolab` directly on the preview deployment and refresh; verify all scenarios, both homepage cards, mobile navigation, the existing AOB login entry, and the contact path. Confirm delivery separately through the approved contact smoke-test process if required.
4. After approval, release via the project's normal production workflow. Smoke-test `https://marcheagents.com/tepolab` and the existing MarcheAgents/AOB entry points. No publication has been initiated.
5. If a regression appears, use the Pages project's rollback to the last known-good production deployment, or revert this change via the normal protected-branch process and redeploy. Verify homepage, contact, public demos and AOB sign-in afterward. No data migration or backend rollback is needed.

## Known limitations and outstanding checks

- No live experiments or evaluations run. All results, IDs, estimated costs and reports are illustrative. No live traces are shown.
- Title, description, canonical and Open Graph tags are route-specific after JavaScript runs. Crawlers that do not execute JavaScript receive the existing shared SPA HTML and may show the homepage metadata. There is no tracked sitemap to extend.
- Real Auth0 sign-in and Web3Forms delivery are not exercised by local tests. No Cloudflare preview or production deployment was initiated; hosted direct-route behavior and project settings still need the authorized preview smoke test.

**Readiness: READY WITH LIMITATIONS.** No local release blocker was found. Hosted verification and production approval are outstanding.

upload to new branch
