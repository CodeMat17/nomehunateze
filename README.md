# Nomeh Unateze

The website of Nomeh Unateze, with a content dashboard at `/dashboard`.

- **Next.js 16** (App Router): public pages are statically rendered and refreshed hourly, or immediately when content is saved in the dashboard.
- **Convex**: database, authorization, and the content API.
- **Better Auth** (running on Convex): email + password sign-in for staff. There is no public sign-up: administrators create accounts.
- **Cloudinary**: photo uploads, storage, and on-the-fly resizing / AVIF / WebP delivery.

## Setup

```bash
yarn install
npx convex dev            # links a Convex project and writes .env.local; keep it running
```

Then set the server-side variables on the Convex deployment:

```bash
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set SITE_URL http://localhost:3000
npx convex env set ADMIN_EMAILS you@example.com
npx convex env set CLOUDINARY_CLOUD_NAME <cloud name>
npx convex env set CLOUDINARY_API_KEY <api key>
npx convex env set CLOUDINARY_API_SECRET <api secret>
```

Import the original site content (only fills empty tables, so it is safe to re-run):

```bash
npx convex run seed:init
```

Start the site:

```bash
yarn dev
```

Create the super-admin account (prints a temporary password; change it from **Account** after signing in):

```bash
npx convex run accounts:bootstrap
# Lost the password? Reissue it:
npx convex run accounts:bootstrap '{"reset": true}'
```

Then sign in at `/sign-in`.

See [.env.example](.env.example) for the full list of variables.

## Dashboard

| Section | What it manages |
| --- | --- |
| Overview | Counts, recent activity, site-health checklist |
| Pages | Every page's headline, copy, hero image and SEO title/description |
| Journal | Blog posts with a rich-text editor, drafts, publish dates, featured post |
| Villages | The four villages, their sub-villages, colours and images |
| Collections | Timeline, culture, land features, facts, market days, borders… |
| Media library | Cloudinary uploads, alt text and photo credits (feeds `/credits`) |
| Site settings *(admin)* | Name, tagline, default SEO, sharing image, socials, announcement bar |
| Team & access *(admin)* | Create accounts (temporary password), reset passwords, change roles, remove access |
| Account | Change your own password |

- **Super-admin** (emails in `ADMIN_EMAILS`): everything, including adding and removing admins. Cannot be demoted or removed from the dashboard.
- **Admin**: content, settings, and editor accounts.
- **Editor**: content only.

In titles, wrap a word in `*asterisks*` to set it in the bronze italic accent.

## Deploying (Netlify)

1. In the Convex dashboard, create a **production deploy key** and add it to Netlify as `CONVEX_DEPLOY_KEY`.
2. Add `NEXT_PUBLIC_SITE_URL=https://your-domain` in Netlify.
3. Set the Convex variables above on the **production** deployment (`npx convex env set --prod …`), with `SITE_URL` set to the live domain.
4. The build command in `netlify.toml` (`npx convex deploy --cmd 'yarn build'`) deploys the Convex functions, then builds the site.
5. Run `npx convex run --prod seed:init` and `npx convex run --prod accounts:bootstrap` once.
