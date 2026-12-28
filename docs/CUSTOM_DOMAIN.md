# Custom Domain Guide — Apple International School Website

How to move the school website from `https://apple-school.github.io/edu/`
to a proper domain such as `www.appleinternationalschool.edu.np`
(or any domain the school owns), while it stays hosted free on
GitHub Pages. No hosting change is needed — only DNS records, two
GitHub settings, and three small code/config values listed below.

> Times: DNS changes can take from a few minutes up to 24–48 hours to
> spread worldwide. Do this on a quiet day, not during admissions rush,
> and keep the old address working until the new one is verified.

---

## 1. Choose And Register The Domain

- Pick a short, easy-to-spell name, e.g. `appleinternationalschool.edu.np`
  (`.edu.np` domains are registered through Mercantile / register.com.np
  and need school registration documents) or a `.com` from any registrar.
- Register it in the **school's name**, with an email inbox the school
  controls (not a personal account), and turn on auto-renew.
- Decide the main address: `www.example.com` (recommended — easier DNS)
  with the bare `example.com` redirecting to it, or the other way round.
  GitHub Pages supports either; the steps below cover both.

## 2. Add DNS Records At The Registrar

In the registrar's DNS panel for the domain, add:

**For `www` (subdomain) — one CNAME record:**

| Type  | Host / Name | Value                    |
|-------|-------------|--------------------------|
| CNAME | `www`       | `apple-school.github.io` |

**For the bare domain (apex) — four A records and, optionally, four AAAA records:**

| Type | Host / Name | Value             |
|------|-------------|-------------------|
| A    | `@`         | `185.199.108.153` |
| A    | `@`         | `185.199.109.153` |
| A    | `@`         | `185.199.110.153` |
| A    | `@`         | `185.199.111.153` |
| AAAA | `@`         | `2606:50c0:8000::153` |
| AAAA | `@`         | `2606:50c0:8001::153` |
| AAAA | `@`         | `2606:50c0:8002::153` |
| AAAA | `@`         | `2606:50c0:8003::153` |

Notes:

- These are GitHub Pages' published addresses — re-check them in
  GitHub's "Managing a custom domain for your GitHub Pages site"
  documentation before saving, in case GitHub ever changes them.
- Delete any old A/AAAA/CNAME records for `@` or `www` that point
  somewhere else (registrars often add parking records).
- **Do not touch MX, SPF, DKIM or other TXT records** — those run the
  school's email. Only the website records above change.
- Leave TTL at the default (or set 3600) while setting up.

## 3. Tell GitHub Pages About The Domain

1. Open the repository on GitHub: `apple-school/edu` →
   **Settings → Pages**.
2. Under **Custom domain**, type the main address
   (e.g. `www.appleinternationalschool.edu.np`) and click **Save**.
   Because this site deploys with GitHub Actions, GitHub stores the
   domain in the Pages settings; a `CNAME` file in the repo is not
   required (adding `public/CNAME` containing just the domain is
   harmless and makes the setting visible in code).
3. Wait for the DNS check to turn green ("DNS check successful").
   If it complains, wait and re-save — propagation can be slow.
4. Tick **Enforce HTTPS** as soon as it becomes available (GitHub
   issues a free Let's Encrypt certificate automatically; this can
   take up to an hour after DNS verifies). Never leave the site on
   plain HTTP — the admissions and login forms need HTTPS.
5. Optional but recommended: verify the domain under the GitHub
   organisation **Settings → Pages → Verified domains** (adds a TXT
   record) so nobody else can claim the domain on GitHub Pages.

Once this is done, `https://apple-school.github.io/edu/` automatically
redirects to the custom domain.

## 4. Remove The `/edu` Base Path (Code Changes)

Today the site is built for a sub-path: the deploy workflow sets
`NEXT_PUBLIC_BASE_PATH=/edu`, so every link and asset is prefixed
with `/edu`. On a custom domain the site lives at the root, so:

1. **`.github/workflows/deploy.yml`** — change
   `NEXT_PUBLIC_BASE_PATH: /edu` to `NEXT_PUBLIC_BASE_PATH: ""`
   (or delete the line). The build reads this env var in
   `next.config.ts` and `src/lib/paths.ts`; nothing else hard-codes
   the prefix. *(This workflow file needs a maintainer with
   workflows permission to edit.)*
2. **Hard-coded site URLs** — update these three spots to the new
   domain so search engines, social previews and the sitemap point
   at the right place:
   - `src/app/layout.tsx` — `siteUrl`
   - `src/app/sitemap.ts` — `base`
   - `src/app/robots.ts` — the `sitemap:` URL
3. Redeploy (push, or run the workflow manually) and check the
   homepage, `/admissions/`, `/hostel/`, `/parent-corner/` and
   `/track-admission/` load with working images and links.

## 5. Update Supabase And Edge Functions

The backend keeps working, but two allow-lists mention the old origin:

1. **Supabase Dashboard → Authentication → URL Configuration**
   - Site URL: `https://www.<new-domain>`
   - Redirect URLs: add `https://www.<new-domain>/**`
     (keep the old `https://apple-school.github.io/edu/**` during
     the changeover, then remove it). This keeps staff invitation,
     password-reset and set-password links working.
2. **Edge functions** — `submit-school-admission`,
   `notify-school-message` and `track-admission` each check the
   request `Origin` against an `allowed` list containing
   `https://apple-school.github.io`. Add `https://www.<new-domain>`
   (and the bare domain if used) to that list in each function and
   redeploy them, e.g. `supabase functions deploy track-admission`.
   Until this is done, form submissions from the new domain will be
   refused with "Origin not allowed".

## 6. Verify Everything

- [ ] `https://www.<new-domain>` loads the homepage with logo/banner.
- [ ] The bare domain and the old `apple-school.github.io/edu/`
      address both redirect to the main address.
- [ ] Padlock shows in the browser (HTTPS enforced, no warnings).
- [ ] Admissions form submits and returns a Tracking ID.
- [ ] `/track-admission/` finds that application.
- [ ] Contact form submits; office notification email arrives.
- [ ] Staff can sign in; password-reset email link opens the site.
- [ ] `https://www.<new-domain>/sitemap.xml` lists new-domain URLs.
- [ ] Update the website link on the Facebook Page
      (`facebook.com/ourappleourpride`), Google profile, letterheads
      and any printed material.

Handy checks from a terminal:

```bash
dig +short www.<new-domain>        # should show apple-school.github.io + IPs
dig +short <new-domain>            # should show the four 185.199.x.153 addresses
curl -I https://www.<new-domain>   # should return HTTP/2 200
```

## 7. Rollback (If Something Goes Wrong)

Nothing here is destructive: remove the custom domain in
**Settings → Pages**, restore `NEXT_PUBLIC_BASE_PATH: /edu` in the
workflow, redeploy, and the site is back at
`https://apple-school.github.io/edu/` within minutes. DNS records can
be left in place or deleted at the registrar.

## Costs And Ownership Checklist

- Domain renewal is the only recurring cost (GitHub Pages + HTTPS
  stay free). Put the renewal date in the school calendar.
- Keep registrar, GitHub organisation and Supabase logins under
  school-owned accounts with two-factor authentication, and record
  who holds them in the admin handover notes.
