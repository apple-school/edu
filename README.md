# Apple International School — Web Platform

## Hosting

This project is configured as a static Next.js export for **GitHub Pages**. Supabase provides authentication, Postgres, RLS, Storage and Edge Functions.

### GitHub Pages setup
1. In the GitHub repository, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**.
2. Open **Settings → Secrets and variables → Actions → Variables**.
3. Add these repository variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://vayxmyffbvkmbuttauld.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your Supabase publishable key (safe for browser use; RLS is the security boundary).
4. The workflow builds with `NEXT_PUBLIC_BASE_PATH=/edu` and deploys the `out/` directory.
5. Every push to `main` triggers a deployment.

The public site URL will be `https://apple-school.github.io/edu/` unless you configure a custom domain and adjust the workflow base path.

## Local development
- Node.js 22 recommended.
- `npm install`
- Copy `.env.example` to `.env.local`
- `npm run dev`

## School portals
- `/admin`: Owner and Admin CMS and school operations.
- `/teacher`: Subject teacher workspace.
- `/accountant`: Accounts workspace.
- Public admission, contact, notice, fee estimator, careers and BS calendar pages.

All operational permissions are enforced by Supabase Auth and RLS. Do not add a secret/service-role key to GitHub Pages: static-site environment variables are public after build.

## Supabase
The database schema and policies have been applied to project `vayxmyffbvkmbuttauld`. The `manage-school-users` Edge Function sends staff invitations and sets roles securely. The school calendar stores Gregorian dates as the canonical key and BS year/month/day fields for school records.

## Branding
Brand colours extracted from the supplied logo: apple red `#C00000`, leaf green `#307030`, deep burgundy `#600000`. The logo and two supplied banners still need binary upload to the repository / Supabase Storage; the connector used for this session can commit text files but cannot transfer the image bytes into GitHub or Storage.

## Important deployment note
GitHub Pages is static hosting. Supabase Edge Functions handle privileged account invitations, while ordinary app operations use the publishable key and RLS. Do not put private credentials in frontend code.
