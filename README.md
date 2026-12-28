# Apple International School — Website & School Management Portal

A static Next.js App Router frontend hosted on GitHub Pages, backed by Supabase Auth, PostgreSQL, Row-Level Security, Storage and Edge Functions.

## Live routes
- `/` — public school website
- `/about` — school history, mission, vision and leadership messages
- `/wings/montessori` and `/wings/international` — academic pathways
- `/admissions` — multi-step admissions form with private document upload and tracking ID
- `/notices`, `/calendar`, `/gallery`, `/staff`, `/facilities`, `/testimonials`, `/downloads`
- `/fees`, `/careers`, `/contact`
- `/admin` — Owner/Admin CMS and operations workspace
- `/teacher` — subject teacher workspace
- `/accountant` — finance workspace
- `/setup` — allowlisted first-time Owner/Admin account registration

## GitHub Pages deployment
1. In repository **Settings → Pages**, set the source to **GitHub Actions**.
2. In **Settings → Secrets and variables → Actions → Variables**, create:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://vayxmyffbvkmbuttauld.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your Supabase publishable key.
3. The included workflow builds the static export with `NEXT_PUBLIC_BASE_PATH=/edu` and deploys `out/` on every push to `main`.
4. Set Supabase **Authentication → URL Configuration → Site URL** to `https://apple-school.github.io/edu/` and add redirect URL `https://apple-school.github.io/edu/**` (plus `http://localhost:3000/**` for local development).
5. If the repository is private, confirm your GitHub plan supports GitHub Pages for private repositories. A custom domain requires changing the workflow base path and Supabase redirect URL.

Expected default URL: `https://apple-school.github.io/edu/`.

## First administrator setup
The four authorised initial accounts are allowlisted in the database trigger:
- `appleschoolkathmandu@gmail.com` — Owner
- `aim.csn@gmail.com` — Owner
- `sachetchudal@gmail.com` — Owner
- `khatiwada.raaz@gmail.com` — Admin

No user accounts or passwords were created on your behalf. Each authorised person must visit `/setup`, register with their allowlisted email and choose their own password. Confirm the email if Supabase email confirmation is enabled, then sign in at `/admin`.

Owners and Admins can invite staff from **People → Staff accounts**. Admins can invite Admins, Teachers and Accountants but cannot create, edit, or deactivate Owners. Owners can manage all roles. Invitations are delivered by Supabase Auth email.

## Roles and access
- **Owner:** full CMS, role administration, settings and audit log.
- **Admin:** full daily school operations, content, admissions, calendar, staff, finance and academic management; cannot manage Owners.
- **Subject Teacher:** assigned-grade/subject access for student lists, attendance, homework and marks.
- **Accountant:** student billing lookup, invoices, receipts/payments and expenses.
- **Public:** read published content and submit admissions, contact and job applications.

RLS is the authority for access; hiding a UI control is not treated as security.

## Bikram Sambat calendar
The school calendar uses NepDate's BS conversion and stores the Gregorian day as its unique key plus BS year/month/day fields. Published event records and manually scheduled calendar days are displayed together. Owners/Admins can select any date and mark it as a holiday, working day, exam, PTM, sports day, cultural programme or event. No school holiday is automatically declared: the school must confirm and publish its own holiday decisions.

## Supabase implementation
Applied directly to project `vayxmyffbvkmbuttauld`:
- school wings and PG–Apple 10 grades
- CMS, admissions, contacts, events, gallery, downloads, staff, facilities, testimonials and fees
- teacher assignments, attendance, homework, exam results
- accountant invoices, payments and expenses
- calendar days and audit logging
- strict RLS policies and six Storage buckets
- `manage-school-users` and `submit-school-admission` Edge Functions

The public admissions Edge Function validates form data and applies a per-phone submission limit. The staff-management Edge Function requires an authenticated Owner/Admin and enforces role restrictions.

## Branding assets
The supplied logo and banners are not yet uploaded as binary files by the available GitHub/Supabase connection. After initial Owner setup, upload them in **Admin → Website → Site settings & theme** (logo/favicon/seasonal banner) and **Website → Hero slider** (banner slides). Other media can be uploaded in their respective CMS modules. The colour palette is already seeded from the logo:
- Apple red `#C00000`
- Leaf green `#307030`
- Deep burgundy `#600000`

## Local development
- Node.js 22.12+
- `npm install`
- copy `.env.example` to `.env.local`
- `npm run dev`

Do not put Supabase service-role/secret keys in GitHub Pages variables or any `NEXT_PUBLIC_*` variable. The frontend uses only the publishable key and RLS. Supabase Edge Functions use the server-side project secret injected by Supabase.

## Operations that require school-provided values
- Actual fee amounts and add-on prices (enter in **Finance → Fee estimator rates**).
- Official school holidays and event dates (enter in **Calendar** or **Events**).
- Real staff details, social links, prospectus/booklist PDFs, gallery photos and approved testimonials.
