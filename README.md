# Resume Workshop App

A focused MVP for construction trades pre-apprenticeship students. Sign in, build a profile and work history, paste a job posting, and get a tailored AI-assisted resume and cover letter draft.

Source: Built from the Construction Resume + ChatGPT Student Workshop classroom material.

## What this is

NOT a job board, application tracker, placement CRM, or career hub. Single purpose only:
student signs in → builds truthful profile + work history → pastes a job posting → gets an AI-assisted resume and cover letter draft.

Students must review all output before using. All AI output is a draft — not submission-ready.

## Stack

- Frontend: Vanilla HTML/JS, Cloudflare Pages static hosting
- API: Cloudflare Pages Functions (Workers)
- Database + Auth: Supabase (PostgreSQL + Supabase Auth)
- AI: Anthropic Claude API (configurable via env vars, server-side only)

## Environment Variables

Set in Cloudflare Pages → Settings → Environment Variables. Never commit values.

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anonymous key (safe to expose via /api/config) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role key (server-side only, for account deletion) |
| `AI_API_KEY` | Yes | Anthropic API key — never exposed to browser |
| `AI_MODEL` | No | Model (default: claude-haiku-4-5-20251001) |
| `AI_BASE_URL` | No | API base URL (default: https://api.anthropic.com) |

## Local Development

```bash
npm install -g wrangler
cp .env.example .dev.vars
# Fill in .dev.vars with real values
wrangler pages dev public --compatibility-date=2024-01-01
```

## Database Setup

1. Create a Supabase project
2. Run `schema.sql` in Supabase Dashboard → SQL Editor → New query → paste → Run
3. Enable Google OAuth: Authentication → Providers → Google → enable
4. Add your Cloudflare Pages URL to Authentication → URL Configuration:
   - Site URL: `https://your-project.pages.dev`
   - Redirect URLs: `https://your-project.pages.dev`

## Deploy to Cloudflare Pages

1. Push this branch to GitHub
2. Cloudflare Pages → Create project → connect repo
3. Build settings: Build command blank, Output directory `public`
4. Functions directory auto-detected from `functions/`
5. Set all env vars under Settings → Environment Variables

## Safety Boundaries

- No API keys, tokens, or secrets in browser code, git, or logs
- AI generation is server-side only; key stays in Cloudflare env
- Each student reads/writes only their own data (Supabase RLS)
- All AI output requires student review before use
- Job postings are untrusted input; obvious injection attempts are rejected
- Logs contain only request IDs and HTTP status — no resumes, addresses, phone numbers, or AI prompt content

## Deleting Your Data

`DELETE /api/delete-account` (requires valid auth token) removes all rows across all 5 tables and the auth user record. Manual deletion: Supabase Dashboard → Authentication → Users → select → Delete (cascades automatically).
