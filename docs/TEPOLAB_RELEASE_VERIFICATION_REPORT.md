# TepoLab Phase 7: Preview deployment and release verification

**Verdict: READY WITH LIMITATIONS.** The local production build passed. Hosted verification is blocked until an authorised Cloudflare operator confirms the deployment target and runs the existing preview workflow. No branch was pushed and no preview or production deployment was initiated.

| Release evidence | Result |
| --- | --- |
| Cloudflare preview URL | Not available; no preview was deployed |
| Deployed commit SHA | None. The local SHA below is the base, not a TepoLab deployment |
| Hosted route, scenarios, navigation, contact and responsive checks | Not run |
| Hosted desktop and mobile screenshots | Not captured; local screenshots from Phase 6 are not hosted evidence |

## Repository and build verification

- Current branch: `tepolab`, at `02152dedc7cf519494afe2b8a14eacaf0a1e520b`. TepoLab implementation, tests, and reports are uncommitted. The attached technical plan was already an untracked file. There were no staged changes. `git diff --check` passed.
- A read-only remote check showed the Git default branch is `main` (`8c2b4b0429422db4eff19901fdf0f2cda5c6159b`) and that there is no remote `tepolab` branch. The current base matches `origin/phase2_agent_ops`. Relative to `origin/main`, it includes four existing AOB/deployment commits (`e6fda65`, `395ba01`, `a20ea1d`, `02152de`). The TepoLab work does not change AOB implementation, the contact page, environment files or hosting config. Compare the candidate with the **actual deployed production SHA** before release; do not assume those four commits are already in production.
- `wrangler.jsonc` declares `dist` and SPA fallback under `assets`. There is no tracked GitHub deployment workflow or Pages redirect file. The repository alone does not establish whether the Cloudflare dashboard target is Pages or Workers, which Git branch is production, or which preview branches are allowed. The dashboard redirected to sign-in; project settings and remote build variables were not accessible.
- The shell mock variable was unset, but Vite's normal production environment included it from the ignored `.env.local`. No env files were edited. `npm exec tsc -- -b` passed; a local Vite programmatic production build used the repository config with `.env` loading disabled **after** importing the effective Vite inputs other than `VITE_AOB_DASHBOARD_MOCK`. A resolved-config check confirmed production mode, the mock variable absent, and the existing BFF and contact inputs unchanged. This verifies the local artifact only; the Cloudflare preview build must be checked separately.
- `npm run test:e2e -- e2e/tepolab.spec.ts e2e/demo.spec.ts --workers=2`: **26 passed** against that local build in desktop Chromium and Pixel 7 emulation. This covers public direct navigation and refresh, all scenario metrics and reports, keyboard selection, product cards, navigation, CTA routing and console checks. It also covers the existing email/demo, data protection and legacy redirects. The production AOB adapter reached its signed-out gate and the login redirect targeted the expected return path using intercepted responses; no hosted BFF or Auth0 session was used.

## Manual preview deployment

1. Sign in to Cloudflare and open **Workers & Pages**. Identify the existing project by its association with `marcheagents.com`, not by a guessed project name. Record the current production deployment ID/SHA and URL. Verify the connected repo and project type. The steps below apply to **Git-integrated Pages**. If the project is Workers or Direct Upload, stop and have its owner identify the existing non-production workflow; do not create a replacement project or run an unqualified `wrangler deploy`.
2. In the Pages project, open **Settings > Build > Branch control**. Read the actual production branch, automatic deployment setting and the preview mode (all non-production, none, or custom includes/excludes). Check that `tepolab` is not production and is explicitly permitted by the effective preview rules. If not, use an existing permitted branch **only** after confirming it is not production and is authorised for this candidate; if none exists, stop. Do not change branch controls to make this release work.
3. Inspect **Settings > Build** and **Settings > Variables and Secrets** for the **Preview** environment. Verify the repository root, existing Node/build settings, `npm run build`, published directory `dist`, and the existing SPA fallback. Confirm the preview build does not define `VITE_AOB_DASHBOARD_MOCK` through project variables, build scripts or loaded `.env*` files. Preserve the existing environment-specific AOB BFF and Web3Forms inputs. Do not copy ignored local env files or print values.
4. Review the working tree and compare the candidate with the deployed production baseline. If the four inherited commits are not already deployed, stop for scope review before treating this as a TepoLab-only release. From `tepolab`, stage only the intended preview files and review the staged diff. Example PowerShell commands (omit the technical-plan attachment unless separately approved):

   ```powershell
   git --no-pager status --short --branch
   git add -- README.md src\app\router.tsx src\components\platform\PlatformHeader.tsx src\pages\LandingPage.tsx src\features\tepolab e2e\tepolab.spec.ts docs\TEPOLAB_PRESENTATION_IMPLEMENTATION_REPORT.md docs\TEPOLAB_RELEASE_VERIFICATION_REPORT.md
   git --no-pager diff --cached --check
   git --no-pager diff --cached --stat
   git commit -m "Add TepoLab product preview" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
   git --no-pager rev-parse HEAD
   ```

5. Only if step 2 confirmed **`tepolab`** as an authorised preview branch, push with `git push origin HEAD:refs/heads/tepolab`. If using a different preapproved preview ref, replace the destination only after verifying that exact ref. Do not force push or merge any PR. In the Pages project's **Deployments** tab, confirm **Preview**, the intended branch, the commit SHA, and a successful build. Copy the immutable deployment URL shown for that build, append `/tepolab`, and record both URLs and the full SHA here. Confirm the production deployment ID did not change.

## Hosted acceptance checklist

- Open the immutable preview URL with `/tepolab` directly in a fresh browser session, then refresh; expect HTTP 200 and the TepoLab heading both times. Respect any existing Cloudflare Access policy; the product itself requires no application login. Check the browser console and asset loading.
- Verify the baseline `84% / 3.4 s / $0.038`. Use pointer and keyboard to switch through:

  | Scenario | Candidate success / p95 latency / estimated USD per task | Expected differences |
  | --- | --- | --- |
  | Prompt | `92% / 2.8 s / $0.032` | `+8 pp / -18% / -16%` |
  | Model | `96% / 4.6 s / $0.071` | `+12 pp / +35% / +87%` |
  | Tool schema | `76% / 4.1 s / $0.046` | `-8 pp / +21% / +21%` |

  Confirm config, ChangeSet, bars and report change together. Check that the three reports distinguish outcomes from hypotheses and recommend complex multi-tool validation, hybrid model routing, and a backwards-compatible schema experiment respectively.
- Check the homepage product cards, desktop and mobile menus, both in-page CTAs, and that **Request Early Access** opens `/contact`. Confirm the email alternative includes the TepoLab subject. Do not submit a real form unless separately authorised.
- Visit `/features`, `/features/email-support/demo`, `/features/email-support/data-protection`, `/demo`, `/app/features/email-support`, and `/app/agent-ops`. Confirm the dashboard does not display a simulator banner. On an already allowed origin, check the signed-out gate and login hand-off, and have an invited tester confirm the authorised view if permitted. Do not start a live run as part of this smoke test.
- Capture full-page desktop (e.g. 1440 px wide) and mobile (e.g. Pixel 7 emulation) screenshots from the same immutable URL. Capture the lab with Model Change selected if recording an additional screenshot. Verify no horizontal overflow; record the URL, SHA, viewport and actual check results with the screenshots. Do not include private dashboard or login content.

## Remaining limitations

- **Auth0/BFF:** A `pages.dev` preview origin may not be allowed by the BFF or login return policy. A failure there is not proof of a production regression. Record the limitation and use an already authorised origin for live sign-in verification; do not change Auth0 or BFF configuration.
- **Web3Forms:** Local testing exercised navigation, not delivery. The build preserves the contact input state; the hosted key and any origin restrictions were not verified. If an approved end-to-end test is needed, use the existing contact smoke-test procedure and verify receipt separately.
- **SEO:** The product title, canonical, description and social metadata are set client-side; non-JavaScript crawlers may still see the shared homepage HTML. Check the rendered canonical for `https://marcheagents.com/tepolab`, and inspect the preview indexing policy (Pages previews normally send `X-Robots-Tag: noindex`). No hosting or SEO config was changed.

## Production and rollback (approval required)

After hosted acceptance and explicit production approval, compare the released tree with the accepted preview and promote the reviewed changes through the confirmed production branch and existing protected release workflow. Preserve BFF and contact configuration, verify the production mock variable is unset, record the resulting SHA and deployment ID, and smoke-test the public TepoLab route and the existing homepage, contact, demo and AOB sign-in paths.

For a Pages regression, open **Workers & Pages > [project] > Deployments > All deployments**, select the recorded last known-good **production** deployment's action menu, then **Rollback to this deployment** and confirm under the normal incident approval process. Preview deployments are not rollback targets. If the prior deployment is unavailable, revert the release through the protected branch and redeploy. Verify health again after rollback; no backend/data rollback is needed for the TepoLab changes.

References: [Pages branch deployment controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/), [Pages preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/), and [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/).
