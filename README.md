# Pets4Luv website and CMS

A Payload CMS + Next.js website based on the approved Pets4Luv desktop and mobile mockups. Local development uses SQLite and local uploads; the protected staging site uses Turso and private Vercel Blob storage. All seeded animal records and policy examples are fictional demonstration content.

## Run locally

Use Node **24.24.0** (see `.nvmrc`) and npm. This checkout also has an ignored project-local Node runtime; the wrapper below selects it without changing your system Node.

```sh
./scripts/local.sh setup
./scripts/local.sh seed
./scripts/local.sh dev
```

Open http://localhost:3000 for the website and http://localhost:3000/admin for Payload. The server binds to loopback only. Create your first administrator in Payload's setup screen; no shared administrator password is seeded.

On a fresh checkout with supported Node installed, run `npm ci`, then `npm run setup`, `npm run seed`, and `npm run dev`. Setup creates a random secret in the ignored `.env`; seed preserves existing records. Keep the original secret when moving an existing database.

## Releases

Test locally, push to `staging`, and review the protected Preview deployment. After approval, promote that same commit to Production with the Ignored Build Step override. Follow the [release workflow](docs/release-workflow.md) for the dashboard steps, the CLI option, and live verification.

## Protected staging site

The Git branch `staging` builds the protected [Vercel staging site](https://pets4luv-git-staging-pat-s-cats.vercel.app/). Production releases are created by promoting the approved build and use a separate database and photo store.

Enable Vercel Authentication and system environment variables. Add a separate `PAYLOAD_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `BLOB_READ_WRITE_TOKEN` for a **private** Vercel Blob store, and `AI_ENABLED=false` to the Preview environment. Leave `NEXT_PUBLIC_SERVER_URL` unset so Payload uses the current staging hostname.

Initialize an empty staging database from a clean checkout using an environment file stored outside the checkout with the staging credentials. This command uses the committed fictional fixtures and demo images.

```sh
NODE_ENV=development TURSO_PUSH_SCHEMA=true node --env-file=/absolute/path/to/staging.env --import tsx scripts/seed.ts
```

Keep `TURSO_PUSH_SCHEMA` unset on Vercel. The hosted app blocks first-user registration, including staging. To initialize staff on a fresh database, start the loopback-only dev server from the clean checkout with the target credentials set locally, open `http://localhost:3000/admin`, create the first administrator and stop that server. Keep Vercel deployment flags out of the local setup environment. Approved public photos use the private Blob store. Staff can review all uploads. Visitors can read files referenced by published animals and pages. A signed animal preview grants file access only for that draft until the link expires or the draft changes. Retired intake and article endpoints are not registered. Browser uploads on Vercel are limited to 4 MiB per file.

The build runs `prepare:cms` to prepare the shared settings, homepage, and menu storage. It preserves published content, drafts, revisions, and intentionally removed links. A guarded one-time cleanup moves any remaining adoption/volunteering articles into Pages and removes the retired intake/article tables and unused fields. It refuses to discard nonempty intake records or unmigrated articles. It preserves active editor locks and archived page revisions. Local `predev` runs this upgrade before Payload synchronizes the development schema.

Public pages, including Applications, read shared CMS settings on each request. Metadata and page rendering share request-scoped lookups without caching across visitors.

Builds do not create demo animals, upload fixture photos, or change animal colors. Those actions belong to the explicit `seed` command.

## Production security checklist

- Keep deployment protection enabled until the launch checks pass. Use independent production credentials for Payload, Turso, and private Blob storage. Use a reviewed schema and real rescue content. Never run the demo seed against production. Set `SITE_URL` to the public HTTPS origin without a trailing slash.
- Provision the first administrator through the local setup above before exposing the site. Test sign-in, editor permissions, draft preview, and publishing with a nonpublic fixture on staging. Keep `TURSO_PUSH_SCHEMA` unset and use the normal build to prepare the shared authentication limit table.
- Configure `CMS_SMTP_HOST`, `CMS_SMTP_USER`, `CMS_SMTP_PASSWORD`, `CMS_EMAIL_FROM`, and optionally `CMS_SMTP_PORT` (587 with STARTTLS or 465 with implicit TLS). Use a verified sender and a dedicated credential. Until configured, hosted recovery reports that email is unavailable. Verify message delivery, the reset URL origin, and a successful reset with a test account.
- Vercel sign-in and password recovery share 20 requests per IP per minute across instances. Payload also locks an account for ten minutes after five failed logins and limits password reset emails to one per minute. Review Vercel firewall metrics and any additional edge rules before cutover.
- Leave `CATMINISTRATOR_CMS_KEY` unset in Production. The production deployment rejects the bot API and shared review links.
- Verify restoration of the hosted database and private photos to separate storage before DNS changes. Keep the secret, data and uploads out of Git. The local backup command covers local SQLite and uploads only.

## Catministrator Telegram pilot

Create a bot with [Telegram’s BotFather](https://t.me/BotFather) using `/newbot`. In Terminal, run `./scripts/local.sh catministrator:setup` and enter the bot token at the hidden prompt. The setup stores it in the Git-ignored `.env.catministrator` file.

With the local CMS set up, run `./scripts/local.sh catministrator` in a separate Terminal tab and keep it running to receive messages. Send `/start` in a private chat with the bot to get your numeric Telegram user ID. A Payload administrator can open your account under **Settings → Users**, enter the ID in **Telegram ID**, and save. Clearing the field and saving revokes access. Each Telegram ID can be linked to a single account.

Describe your change in Telegram using everyday language. For example, “Set Fig’s summary to Sweet and playful” drafts a profile edit, and “Feature Fig first, then Frida and Bandit” drafts the homepage list. Open the draft in the CMS to review and publish it.

Once API funding is confirmed, set `AI_GATEWAY_API_KEY`, `CATMINISTRATOR_AI_REQUEST_LIMIT`, and `AI_ENABLED=true` in `.env.catministrator` and restart the worker. The Gateway uses `openai/gpt-6-luna` at medium effort. After verifying the Telegram account belongs to a CMS editor or administrator, the worker sends the message and any supported images together to the model. You can send an album with both gallery photos and an intake sheet, then review the proposed draft in Telegram. The request cap counts model calls across local restarts. A direct OpenAI pilot uses `OPENAI_API_KEY` and `CATMINISTRATOR_OPENAI_MODEL` when the Gateway key is unset.

Say “Set the first featured animal to Tiny” to change just the lead. Featured drafts can be reviewed in the homepage layout and published from the original Telegram reply. The signed preview and approval expire after 30 minutes, and publishing checks the current CMS role, draft version, and animal eligibility.

To test another Gateway model for one worker session, start it with `CATMINISTRATOR_GATEWAY_MODEL=openai/gpt-6.1-terra ./scripts/local.sh catministrator`. The worker logs the selected model at startup.

To connect the polling worker to staging, set `CATMINISTRATOR_CMS_ORIGIN` to its HTTPS origin and put the same randomly generated `CATMINISTRATOR_CMS_KEY` in the ignored worker settings and in the Preview variable scoped to the staging branch. On a protected deployment, configure `CATMINISTRATOR_VERCEL_BYPASS` in the worker settings for server-to-server access. Link the approved user's Telegram ID in the hosted CMS. Staging visitors authenticate with Vercel.

## Search and social sharing

Staging and local development use `noindex`. At public launch, set `SITE_URL` to the site's final HTTPS origin in the production environment. This enables canonical URLs and the sitemap on production builds. Vercel previews keep `noindex` and omit sitemap entries.

Public pages supply Open Graph and large-image X cards. Animal profiles share their first approved photo when available, and other pages use the default image at `public/images/pets4luv-share-slogan.jpg`. Homepage structured data uses the published social profiles and contact information in **Settings → Website settings**.

## Content editing

The sidebar and dashboard start with Animals, Homepage, Pages, and Settings. The sidebar’s Help section follows Settings and includes the Telegram bot guide. Users is under Settings alongside Website settings and Main menu. Animal editing places required fields before optional details. Weight is optional, accepts decimals, and appears on the animal’s public profile only when entered. Rescue intake ID and Internal notes remain available; unused age-reference and energy-level fields are removed.

- **Settings → Main menu:** add, remove, and drag links into the order you want. Select a published page, a built-in page (Home, Adopt, or Forms and applications), or enter a custom address. Choose Submenu to group links. Edit or hide the highlighted Donate button separately. Check **Also show in the footer** to keep its label and destination consistent with the main menu. Save a draft and use Preview before publishing; published changes appear without a code change or redeploy. Unpublished or deleted pages are hidden from public menus. Longer menus use the compact navigation when they no longer fit.
- **Settings → Website settings:** edit the shared address, email, phone, social profiles, adoption directories, and donation links. Save a draft to preview, then publish to update the website. Existing contact references in page text also follow these settings. Leave optional URLs blank to hide those links; TikTok starts blank. In new rich text, shared values can be inserted as {{address}}, {{emailAddress}}, {{phone}}, or any of the other settings field names.

- **Animal profile gallery:** swipe photos on touchscreens, use the themed arrows or arrow keys, or tap a thumbnail. The thumbnail strip scrolls horizontally within the main photo’s width.
- **Animals:** browse photo cards, search profiles, or filter Cats and Dogs. Cards show availability, publication state, photo count, and published homepage features. Click a card to edit in the side drawer or choose **Add an animal**. The Details, Photos, Story, Friendly with, and Editor notes tabs keep profile fields organized. Upload approved public photos in Photos and drag rows to choose the main image. Save a draft to keep changes private; publish to update the website. Adoption status is separate from draft/publication state. Marking an animal Pending or Adopted removes it from available-animal searches and homepage highlights. The dashboard shows featured animals first, followed by the most recently updated profiles in a compact, horizontally scrollable strip with small thumbnails and status labels. The full Animals gallery fits five photo cards across on desktop and uses fewer columns as the available space narrows.
- **Homepage → Intro:** edit the foundation heading and rich-text introduction, including the donation link. Save a draft and use the authenticated preview before publishing.
- **Homepage → Featured animals:** edit the introduction and feature up to three available animals. Drag the handles to reorder them. With a keyboard, focus a handle, press Space, use the arrow keys, then press Space to drop. The first available animal gets the large homepage photo. Use the authenticated preview before publishing.
- **Pages:** open a page directly from this sidebar group, or use **New page** to add one. Existing page links use the same labels as the public menu. Edit the body with the rich-text toolbar and save a draft before publishing. Internal links follow the destination’s published slug and disappear when the destination is unpublished or deleted. Adoption and volunteering keep their `/info/adoption` and `/info/volunteering` addresses; a published page with slug `donate` appears at `/donate`. Publish a new page first, then add it under **Settings → Main menu**. Removing a menu link does not delete the page.
- **Website content only:** manage animal profiles directly in Animals. The rescue uses a separate operational system; this CMS has no intake-processing workflow.
- **Staff:** the administrator can create an editor account for the content manager. Editors can maintain content but cannot assign administrative roles.

Use **unknown** for unassessed compatibility. Public compatibility filters match explicit yes assessments, never unknown or conditional values.

Donate, Contact, and About are local pages. The Donate page lists the rescue’s Zeffy, PayPal, and Venmo links and its mailing address. The providers handle online donations. Contact details can be added through Payload when available. `./scripts/local.sh seed:pages` creates only missing starter pages and preserves existing drafts and published content.

Public content must not send visitors to the former rescue website. Known legacy links in rich text are rewritten to their matching local pages; unrecognized legacy destinations render as ordinary text. This rule also applies to future CMS edits.

## AI remains disabled

The chat endpoint returns an unavailable response. The public homepage offers animal filters and links to adoption resources. No OpenAI SDK or API key is needed for this build. An environment flag alone must not turn on paid requests.

Credit eligibility, balance, expiry, and billing behavior have **not** been verified. Enabling live visitor/admin AI is a later implementation step after verification and an agreed spending allowance. The manual CMS and gallery work independently of AI.

## Verification

```sh
./scripts/local.sh typecheck
./scripts/local.sh test:backend
./scripts/local.sh test:site
./scripts/local.sh build
```

Staging uses schema synchronization during initial seeding. Follow the production security checklist before launch. Do not expose this demo as a live adoption system with fictional fixtures.

Use an isolated database and upload directory for integration tests and browser QA. The backend tests discard inherited hosted credentials, create temporary local databases, and clean up their connections. Keep test credentials and local QA artifacts out of Git.

## Backup and restore

Stop the app before copying its database and uploads together:

```sh
./scripts/local.sh backup -- --confirm-stopped
./scripts/local.sh restore -- backups/BACKUP_NAME /absolute/path/to/a-new-restore-directory
```

Restore verifies SQLite integrity and writes into a new directory; it does not overwrite the working application. Backups include the database and uploaded files. Preserve `.env` securely and separately; it is intentionally excluded from backups and Git.

## Project layout

- `src/app/(site)` — public homepage, gallery, animal profiles and information pages.
- `src/app/(payload)` — CMS administration, REST API and authenticated preview routes.
- `src/collections`, `src/globals` — content schema and permissions.
- `src/lib/content.ts` — public data projection and shared search queries.
- `public/images` — local demo imagery and original Pets4Luv logo.
- `data`, `uploads`, `backups` — local runtime data, excluded from Git.
- `design/homepage-mockups` — design exploration and approved references.

Approved desktop: `12-editorial-hybrid-refined-v6.png`. Approved mobile: `15-mobile-search-refined-v7-final.png` and `16-mobile-highlights-refined-v7.png`.

Demo animal images were created with the built-in image-generation tool; prompts are recorded in `design/implementation-assets-prompts.json`. The site logo at `public/images/logo.png` is the approved white-outline variation of the original pets4luv.org logo, optimized to 400 × 400 pixels for the header. The original logo is retained at `design/homepage-mockups/pets4luv-logo-original.png`. The animal images are illustrative and must not be represented as real available animals.
