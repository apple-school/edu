# Apple International School — Web Platform

Next.js App Router + TypeScript + Tailwind CSS + Supabase.

## Wings
- Apple Montessori: PlayGroup, Nursery, LKG, UKG, Apple 1
- Apple International: Apple 2–Apple 10

## Quick start
1. Use Node.js 20.9+.
2. Copy `.env.example` to `.env.local` and fill in the public Supabase URL and publishable key.
3. Install dependencies with `npm install`.
4. Run `npm run dev`.

## Environment
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: browser-safe publishable key.
- `SUPABASE_SECRET_KEY`: optional server-only secret key; never expose to the browser.

Never commit `.env.local`, credentials, or service-role/secret keys.

## Database
Migrations are in `supabase/migrations`. The initial schema and storage policies have been applied to the connected Supabase project. Seed data is applied separately.

## Branding assets
Source assets supplied in the project setup:
- `public/branding/apple-logo.webp`
- `public/branding/welcome-banner.webp`
- `public/branding/eca-structures.webp`

Upload these to the Supabase `branding` and `banners` buckets before enabling the live hero slider. The repository connector cannot upload binary attachments; use the Supabase Storage dashboard or CLI.

## Roles
The database trigger assigns roles by the four allowlisted email addresses when each account is created. Existing auth accounts must be checked and their profile role reconciled by a project owner. Do not create accounts or set passwords on behalf of users.

## Deployment
Recommended: Vercel. Import this repository, set the environment variables above, and deploy. GitHub Pages is not suitable for the full dynamic portal because it requires server-side routes and Supabase-authenticated server operations.

## Phase 1 scope
Foundation, theme tokens, wing/grade data model, CMS schema, storage buckets, and public homepage shell. Admissions workflows, CMS CRUD screens, calendar, gallery, and role administration are subsequent implementation phases.
