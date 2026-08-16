# Resume Workshop App — MVP Test Report

Acceptance tests from the Wire build directive. Tests marked PASS-CODE are verified by code/schema inspection. Tests marked NEEDS-LIVE require a deployed Supabase + Cloudflare environment.

## Test Results

| # | Acceptance Test | Evidence | Status |
|---|---|---|---|
| 1 | User cannot access another user's data | RLS `FOR ALL USING (auth.uid() = user_id)` on all 5 tables in `schema.sql` | PASS-CODE |
| 2 | User can sign in and create profile | Google OAuth via `supabase.auth.signInWithOAuth`, profile upsert via `PUT /api/profile` | NEEDS-LIVE |
| 3 | User can add 3+ work history entries | `POST /api/work-history`, no per-user cap enforced | NEEDS-LIVE |
| 4 | Career summary builds from saved entries | `Build from Work History` button assembles text from `/profile` + `/work-history`; saved via `POST /api/career-summary` | NEEDS-LIVE |
| 5 | User can paste a job posting and generate resume + cover letter | `POST /api/generate` fetches 4 tables, calls Anthropic API server-side, returns 4 parsed sections | NEEDS-LIVE |
| 6 | Generated resume does not invent experience or certifications | Prompt HARD RULES: "Use ONLY information the student provided. Never invent..." in `generate.js` | PASS-CODE |
| 7 | Missing details appear in checklist, not fabricated | Prompt instructs `[NEEDS STUDENT CONFIRMATION]` for gaps + MISSING INFO CHECKLIST section output | PASS-CODE |
| 8 | API key is server-side only | `AI_API_KEY` used only in `generate.js` (Worker). `/api/config` returns only `SUPABASE_URL` + `SUPABASE_ANON_KEY`. No key reaches browser. | PASS-CODE |
| 9 | RLS verified | All 5 tables: `ENABLE ROW LEVEL SECURITY` + `FOR ALL` policy. SQL reviewed. Live RLS cross-user test: NEEDS-LIVE | PASS-CODE / NEEDS-LIVE |
| 10 | No build step, no TypeScript | Vanilla HTML/JS + CF Pages Functions. No bundler, no types. JS syntax reviewed. | PASS-CODE |
| 11 | Mobile responsive | `@media (max-width: 760px)` in `styles.css`: sidebar goes horizontal, grid collapses, reduced padding | PASS-CODE |

## Notes

**Live test protocol (NEEDS-LIVE items):**
- Set up Supabase project, run `schema.sql`, enable Google OAuth, connect Cloudflare Pages
- For RLS test: sign in as User A, save a profile; sign in as User B, call `GET /api/profile` — must return null
- For AI test: set `AI_API_KEY` env var in Cloudflare Pages, generate with a real job posting

**Revision 2 fixes (per Codex review-response):**
1. `.gitignore` — added Python/Flutter/mobile/binary ignores alongside Cloudflare ones
2. `profile.js` — changed first-time upsert from `PUT ?id=eq.{id}` (silently no-ops on missing row) to `POST` with `Prefer: resolution=merge-duplicates` (correct PostgREST upsert)
3. `generate.js` — added `saveR.ok` check; on save failure returns content + `save_warning` instead of claiming saved; frontend shows the warning to the student
4. `delete-account.js` — rewritten to fail closed: sequential per-table deletes, each checked before continuing; auth user only deleted after all application data confirmed deleted

**Known deviation from base spec:**
- Repo `main` branch contains GitHub Copilot auto-generated Flutter/Python content (pre-existing, not from this build). This PR only adds files to `feature/mvp-scaffold`. Codex to decide on main cleanup.

**Database tests:**
- Per project rules, database behavior is not mocked. Tests requiring live Supabase are explicitly marked NEEDS-LIVE.

**Security:**
- No secrets in code, git, or logs
- Job posting injection check in `job-targets.js`
- Prompt sandboxing instruction in `generate.js` (rule 7)
- Account deletion is gated behind `SUPABASE_SERVICE_ROLE_KEY` presence check
