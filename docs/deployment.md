# Deploying Equalis-Rainbow

This guide takes an empty Cloudflare account to a running site. It is written for
someone who has not deployed to Cloudflare Pages before; every command is spelled
out, and the placeholders in `wrangler.jsonc` are explained where they appear.

The whole thing takes about twenty minutes, most of it waiting for resources.

The D1 database and the KV namespace already exist for this deployment, and their
ids are filled in in `wrangler.jsonc`. Steps 1 and 3 below are only needed if you
are setting up a separate instance, for example for a fork.

## What you will create

| Resource               | Binding | Why                                                  |
| ---------------------- | ------- | ---------------------------------------------------- |
| D1 database            | `DB`    | Posts, comments, hugs, reports and accounts           |
| R2 bucket              | `MEDIA` | Uploaded images                                       |
| KV namespace           | `KV`    | The one-minute cache for the home feed                |
| Pages project          | —       | Runs the Nuxt server and serves the built assets      |

## 0. Prerequisites

- Node.js 22.22.3 or newer (`node --version`).
- A Cloudflare account, logged in locally:

  ```bash
  npx wrangler login
  ```

- The dependencies installed:

  ```bash
  npm install
  ```

## 1. Create the D1 database

```bash
npx wrangler d1 create equalis-rainbow-db
```

The command prints a block like this:

```
[[d1_databases]]
binding = "DB"
database_name = "equalis-rainbow-db"
database_id = "1a2b3c4d-5e6f-7890-abcd-ef1234567890"
```

Copy the `database_id` into the `d1_databases` entry in `wrangler.jsonc`.

## 2. Create the R2 bucket

```bash
npx wrangler r2 bucket create equalis-rainbow-media
```

The bucket stays private. Images are streamed through the Worker, which is what
lets the site stop serving an image when its post is hidden, so there is nothing to
configure here beyond the name already present in `wrangler.jsonc`.

If R2 is not enabled on your account, open the R2 page in the dashboard once and
accept the terms; the CLI will then work.

## 3. Create the KV namespace

```bash
npx wrangler kv namespace create equalis-rainbow-cache
```

Copy the `id` it prints into the `kv_namespaces` entry in `wrangler.jsonc`.

The cache is optional: if the binding is missing the site still works, it just
reads the feed from D1 every time.

## 4. Apply the database migrations

Migrations are plain SQL in `migrations/`, generated from `db/schema.ts`.

Apply them to the remote database:

```bash
npm run db:migrate:remote
```

Wrangler asks for confirmation because the database is remote. Answer yes. The
output lists each migration with a tick next to it.

For local development the same migrations run against the on-disk database:

```bash
npm run db:migrate:local
```

## 5. Set the secrets

Two values are needed at runtime. They are not stored in the repository.

```bash
# A long random string that signs session cookies.
npx wrangler pages secret put BETTER_AUTH_SECRET --project-name equalis-rainbow

# The public origin of the site, used to validate auth requests.
npx wrangler pages secret put BETTER_AUTH_URL --project-name equalis-rainbow
```

`BETTER_AUTH_SECRET` should be at least 32 random bytes:

```bash
openssl rand -base64 32
```

`BETTER_AUTH_URL` is the full origin, with no trailing slash, for example
`https://rainbow.example.org`. It must match the domain people actually visit,
because it is what Better Auth compares requests against. The same value appears in
`wrangler.jsonc` under `vars`; update it there too so a fresh clone is consistent.

### Rotating the secret

Changing `BETTER_AUTH_SECRET` signs everyone out, which is the point of rotating it.
Nothing else needs to change.

## 6. Deploy

```bash
npm run deploy
```

This builds the site and uploads `dist/` to Cloudflare Pages. The first deploy
creates the project if it does not exist yet.

Afterwards, open the Pages project in the dashboard and add your domain under
**Custom domains**. Cloudflare provisions the certificate.

If the deploy fails with `Project not found`, create the project once explicitly:

```bash
npx wrangler pages project create equalis-rainbow --production-branch main
```

## 7. Check that it works

The site exposes one endpoint that proves the bindings are wired:

```bash
curl https://your-domain.example/api/health
```

It answers with the state of each binding:

```json
{
  "ok": true,
  "checks": { "db": "ok", "kv": "ok", "media": "ok" }
}
```

If a check fails, the corresponding step above did not take effect — usually a
placeholder ID left in `wrangler.jsonc`, or a secret set on a different project
name.

## Deploying from GitHub instead

The included workflow `.github/workflows/ci.yml` runs lint, typecheck, tests and a
build on every push and pull request. It does not deploy.

To deploy from CI, add a `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to the
repository secrets and add a step that runs:

```bash
npm run deploy
```

Cloudflare's own Git integration is an alternative: connect the repository in the
dashboard, set the build command to `npm run build` and the output directory to
`dist`.

## Troubleshooting

**`D1_ERROR: no such table: post`**
The migrations were not applied to the remote database. Run
`npm run db:migrate:remote` and redeploy.

**Auth requests fail with `Invalid origin`**
`BETTER_AUTH_URL` does not match the domain in the address bar. It has to include
the scheme and match exactly, including any subdomain.

**Images upload but do not display**
The `MEDIA` binding is missing or the bucket has a different name. Compare
`wrangler.jsonc` with `npx wrangler r2 bucket list`.

**The feed never updates**
The KV cache holds the first page for a minute. Publishing a post clears it; if you
changed data by hand, delete the `feed:*` keys or wait out the TTL.

**`No migrations present`**
Run the command from the repository root, where `migrations/` lives.

## Costs

At community scale this runs comfortably inside Cloudflare's free plan: D1 allows
5 million reads a day, R2 includes 10 GB of storage with no egress fee, and KV
allows 100,000 reads a day. The feed cache exists mainly to keep D1 usage far below
those numbers.
