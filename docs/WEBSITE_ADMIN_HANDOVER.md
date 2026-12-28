# Apple International School — Website Admin Handover

## Sign in
1. Open https://apple-school.github.io/edu/
2. Choose **Admin access** and sign in with your own school account.
3. Only users with the **Owner** or **Admin** role can edit public website content and design.

Do not share one administrator password among staff. Create a separate login for each person and assign the lowest role they need.

## Find anything in the dashboard
At the top of the workspace, use **What do you want to edit?** and type an everyday word such as `logo`, `notice`, `photo`, `fee`, `calendar`, `staff` or `gallery`. Select a result to open the correct section. The guide card below the search explains the selected area.

## Change the school logo
1. Sign in with an Owner or Admin account.
2. Open **Website**.
3. Select **Logo, branding & site settings**.
4. Find **School logo**, upload the new image, and save the record.
5. Open the public website and refresh to check the new logo.

## Create staff and accountant logins
1. Open **People → Staff accounts**.
2. Enter the staff member's full name and email address. Add their phone, job title and department if available.
3. Choose the access level:
   - **Teacher** — academic work and assigned teaching tools.
   - **Accountant** — finance and payment records.
   - **Admin** — school management and website editing.
   - **Owner** — only the Owner can assign this role.
4. Select **Send invitation**. The staff member receives an email; opening the invitation link takes them to a **Set your password** screen, then into their dashboard. They must set the password before signing out, otherwise they will need **Forgot password?** on the staff login to get back in. Teacher and Accountant invitees are taken to their own workspace automatically.
5. Review existing accounts in the same section. Deactivate access when a staff member no longer needs it.

Give each person their own account. Do not share the Owner login. Admins cannot create or modify Owner accounts.

## Pop-up menus and Updates
- Website navigation dropdowns and the Updates panel close when you click outside them. Press **Escape** to close navigation dropdowns.
- Clicking **Updates** marks the current list as read and removes its unread number. New notices or events can show a new unread number afterward.
- The read marker is saved in that browser on that device. If staff use a different device or browser, they will have a separate read marker.

## Edit existing website content
Open **Website** in the left workspace menu. Use the website modules to manage:
- Website text & buttons — prepared page headings, descriptions, navigation labels, footer text, button labels and link destinations.
- Logo, branding & site settings — school contact details, school logo, favicon, social links, footer text, colours, fonts, button shape and header style.
- Hero slider — homepage banner images/videos, titles and CTA links.
- Homepage sections — show/hide and edit the existing homepage section data.
- Faculty, facilities, testimonials, notices, events, downloads and gallery — manage the records and media shown by those pages.

Save each record after editing. Public content changes are read from Supabase; normal content edits do not require a GitHub deployment.

## Use the visual page builder
1. Select **Website** in the left menu.
2. Select **Visual page builder** using the button in the top bar or the website module tabs.
3. Select **Home page** or choose **New** to create another page.
4. Add a section: Hero / banner, Text section, Image section, Feature cards, Photo gallery, Call-to-action or Spacer.
5. Drag section cards to reorder them. The up/down arrows are also available for keyboard, touch and precise movement.
6. Select a section to edit its text, image, button destination, colours, alignment and spacing.
7. Use the Desktop and Mobile preview controls before publishing.

### Safe draft and publishing workflow
- **Save draft** stores private edits. If a page is already live, visitors continue seeing the current published version.
- **Publish page** makes the edited version public.
- **View live page** opens the currently published page; the editor canvas previews your unsaved/draft changes.
- **Unpublish page** removes the page from public view. Its saved draft remains in the editor.
- **Delete page** permanently removes a custom page. The Home page cannot be deleted.

For the Home page, leave **Use this design instead of the current homepage sections** unchecked until the new layout is ready. When checked and published, the new block layout replaces the existing homepage sections between the website header and footer. The current header and footer remain in place.

## Create a custom page
1. In the builder, select **New**.
2. Enter a title and a lowercase URL slug using letters, numbers and hyphens (for example, `school-life`).
3. Add and arrange sections, then **Save draft** to keep a private copy.
4. Review the canvas and select **Publish page** when ready.
5. Tick **Show this page in website navigation** before publishing if it should appear under the public **Resources** menu.

Custom pages use this public URL format:
`https://apple-school.github.io/edu/pages/?slug=your-page-slug`

## Photos and media
The builder uploads images to the school's public Gallery storage bucket. The existing Hero slider, Faculty, Facilities and Gallery modules have their own upload controls. Use appropriately compressed JPG, PNG or WebP images, write meaningful alt text, and obtain parent/guardian permission before publishing identifiable student photos.

## Important limits
- The visual builder is a **section/block-based editor**, not a free-form pixel canvas. It supports adding, removing, editing, styling and dragging sections into a new order; it does not let an administrator write arbitrary HTML, JavaScript or CSS or move every element freely.
- The prepared text editor covers common public-facing content. Some fixed form labels, validation messages, calendar controls and parts of the staff/admin interface remain part of the application code.
- Creating new custom pages does not create a new GitHub Pages folder for every slug. They are served through the shared `/pages/?slug=...` route.
- Changing code, adding new block types or changing the underlying page structure still requires a developer and a successful GitHub Pages build.

## Before handing access to staff
- Test an Owner account and a separate Admin account.
- Confirm that a teacher/accountant account cannot access website design tools.
- Test saving a draft on an already-published page and confirm the live page does not change until Publish.
- Test a custom page, navigation visibility and mobile layout.
- Keep the Owner account secure and retain access to the GitHub repository and Supabase project for technical maintenance.


## First-time setup, signing in and forgotten passwords
- The four authorised Owner/Admin email addresses register once at `https://apple-school.github.io/edu/setup/`. If email confirmation is switched on in Supabase, they must open the confirmation email before they can sign in.
- Staff sign in at `https://apple-school.github.io/edu/admin/` (Teachers and Accountants are redirected to their own workspace). Direct links also work: `/teacher/` and `/accountant/`.
- If someone forgets their password, use **Forgot password?** on the staff login. The reset link in the email expires, so if it says the link is invalid or expired, request a new one.
- If a signed-in person sees **Account not set up yet**, their email has no staff profile — invite that exact email address from **People → Staff accounts**.
- If someone sees **Access removed**, their account was deactivated. An Owner/Admin must reactivate them before they can use the dashboard.
- Keep at least two Owners with working logins, and keep the school's GitHub and Supabase accounts under school control, not a personal account. If the only Owner loses their email, recovery is very difficult.

## Admissions, contact and job applications — check the dashboard
- The website does **not** send an email when a family submits an admission inquiry, a contact message or a job application. These appear only in the dashboard (**Admissions** area), so check it regularly — ideally every school day.
- Give families the tracking ID shown after they apply, and ask them to quote it when they phone the office. There is no public tracking lookup page yet.
- Admission documents and CVs are private. Open them from the dashboard record; the viewing link expires after a few minutes.

## Nepali language
- Visitors can switch between English and नेपाली with the language button (top of the homepage, or bottom-right on other pages). The choice is remembered on that device.
- The switch translates the website's built-in labels. Notices, fees, staff details and other content typed into the dashboard stay in the language they were typed in, so publish important notices in both languages if needed.
- If you edit the English wording of a built-in label in **Website text & buttons**, its Nepali translation may stop matching and show in English. Ask a developer to update the translation when you change key labels.
