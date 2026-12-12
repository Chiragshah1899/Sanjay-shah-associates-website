# Editing products and articles

You do not need to write code to change a product. Every product is one small file in `content/products/`, and the editor at `/keystatic` fills those files in for you.

## The easy way: the editor

1. Open `https://<site address>/keystatic` (on your own computer during setup: `http://localhost:3000/keystatic` after `npm run dev`).
2. Choose **Products**. Search for the code or name.
3. Change any field and press **Save**.
   - On the live site each save is recorded on GitHub and the site rebuilds itself. The change appears in about two minutes.
   - On your own computer the file changes immediately; refresh the page to see it.

### What each field does

| Field | Shown on the site | Notes |
|---|---|---|
| Name | Page title and catalogue card | Also sets the web address (`/products/<name>`). Changing the name of a live product changes its address, so ask the developer to add a redirect. |
| Code | Large code on the card and page | Exactly as printed: `104`, `106/D`, `TFI-22`. Leave empty if there is none. |
| Sort order | Order in the catalogue | Lower numbers come first. |
| Range | Which family page it appears on | Test fabrics and yarns / Standard test materials / Stained fabrics / Dishwasher plates. |
| Short description | Product page | Only facts you can stand behind. No claims about equivalence to another supplier. |
| Fibre, Construction, State | Catalogue filters and page specs | Use the same wording as other products so the filters group them. |
| Intended uses | Catalogue filter "Used for" | One use per line. |
| Stain type, Base fabric | Stain Library and filters | Stains only. |
| Indian and Asian collection, Developed in-house | Badges and filters | Tick boxes. |
| Standards | "Find by standard" and the product page | Write the standard as it is usually written, e.g. `ISO 105-C06`. Only list a standard you have confirmed the product is used with. |
| Available formats | Product page | Pack sizes and forms. |
| Photo path | Product photo | See "Adding a photo" below. Real photographs only. |
| Illustration colour | Drawn swatch when there is no photo | A colour code like `#D69A12`. |
| Name as printed in old brochure | **Never shown** | Internal note only. |
| Notes to confirm | **Never shown** on the product page | Each note goes into the [CONFIRM WITH OWNER] list. Delete a note once it is answered. |
| Hide from the website | Removes the page | Keeps the record so you can bring it back later. |

### Adding a product

In **Products** press **Add**. Fill in at least Name, Range and Code. Save. A product page, catalogue card, sitemap entry and the CSV product list all appear on the next build.

### Adding a photo

1. On GitHub open the repository, go to `public/photos/` and choose **Add file → Upload files**. Use a lower-case name without spaces, e.g. `tfi-22-curry.jpg`, about 1600 pixels wide.
2. In the editor type `/photos/tfi-22-curry.jpg` into **Photo path** and save.

### Knowledge articles

**Knowledge** holds the articles. Status "Outline" shows the article as a draft outline. Change it to "Published" when the text is final and checked. "Product web address" links an article to products, e.g. `/products/tfi-22`.

## Things the editor does not change

- **Company facts, address, phone numbers, WhatsApp number:** `src/lib/site.ts`.
- **Homepage story text:** `src/components/story/scenes.ts`.
- **Quality certificates:** `content/certificates.json`. The certificates section stays hidden while this list is empty. Add a certificate only after you have the certificate document.

Ask the developer for these, or edit the file on GitHub with the pencil button.

## Enquiries

- Every form is saved to the database **and** emailed to the addresses in `ENQUIRY_TO`.
- To download every enquiry as a spreadsheet, open `/admin` and log in (user `admin`, password set in `ADMIN_PASSWORD`). Then press **Download all as CSV**. It opens in Excel.
- Each enquiry has a reference such as `SSA-261212-D403D2`. The visitor sees the same reference.

## The [CONFIRM WITH OWNER] list

`docs/CONFIRM_WITH_OWNER.md` lists every fact still waiting for an answer. After you edit products, rebuild it with `npm run confirm`. While `NEXT_PUBLIC_SHOW_CONFIRM` is not `0`, the yellow tags show on the site so reviewers can see them. Set it to `0` before launch.

## Settings for the live site (for the developer)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Live address, e.g. `https://www.sanjayshahassociates.com` |
| `DATABASE_URL` | Neon Postgres connection. Without it a local PGlite database in `.data/` is used (development only). |
| `RESEND_API_KEY` *or* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | Email sending. In production one of these is required. |
| `MAIL_FROM` | Sender, on a domain verified with the email provider. |
| `ENQUIRY_TO` | Comma-separated team addresses. Default: karan@ and sanjay@sanjayshahassociates.com. |
| `ADMIN_PASSWORD` | Protects `/admin` and the CSV export. |
| `IP_SALT` | Any long random text. Visitor addresses are stored only as a salted hash. |
| `RATE_LIMIT` | Messages per connection per 10 minutes. Default 6. |
| `CRM_WEBHOOK_URL` | Optional. Zoho Flow (or similar) webhook; each enquiry is posted as JSON. |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Optional privacy-friendly analytics (no cookies). |
| `NEXT_PUBLIC_SHOW_CONFIRM` | `0` hides the [CONFIRM WITH OWNER] tags. |
| `NEXT_PUBLIC_LIST_EDITION` | Edition label printed on the downloadable PDFs, e.g. `December 2026`. |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`, `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` | Turn on the online editor. Keystatic creates these when you connect its GitHub app the first time you open `/keystatic` with the repository set. |
