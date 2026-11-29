# Equalis-Rainbow

A small, multilingual community for people who have faced discrimination — and for
anyone who wants to stand with them.

People come here to write down what happened, to read that they are not the only
one, and to leave a hug or a reply for someone else. Nobody has to give an email
address to be part of it: you can enter with one click as an anonymous identity,
write, and only later decide whether to keep that identity as a permanent account.

The site is built around one sentence:

> Fewer is not wrong. Prejudice is.

## What it does

- **Post a story, a question or a resource.** Long-form text, in the language you
  write it in, with an optional title.
- **Choose the language of each post.** Readers can filter the feed by language, so
  a story written in Cantonese is not buried under everything else.
- **Attach up to four images.** Photos are re-encoded in the browser and stripped of
  their metadata on the server, so the place and time a picture was taken never
  reach the database.
- **Hug a post.** A single tap says "I read this and I am with you". Tapping again
  takes it back.
- **Comment.** Short replies, because telling someone they are not alone is often
  all that is needed.
- **Report content privately.** Reports go to moderation only. A moderator can hide
  a post and later restore it, because a report is a claim, not a verdict.
- **Leave whenever you want.** Deleting an account removes the posts, comments,
  hugs, reports and uploaded images together.

## Languages

The interface is available in seven locales:

| Code    | Language              |
| ------- | --------------------- |
| `zh-cn` | 简体中文 (default)     |
| `zh-hk` | 香港繁體              |
| `zh-tw` | 臺灣正體              |
| `yue`   | 粵語                  |
| `pt-BR` | Português (Brasil)    |
| `jp`    | 日本語                |
| `en-US` | English               |

Post content is not translated. Instead every post declares the language it was
written in, and the feed can be filtered by that declaration.

## How it is built

- [Nuxt 4](https://nuxt.com) with server-side rendering, deployed to Cloudflare
  Pages.
- [Cloudflare D1](https://developers.cloudflare.com/d1/) for data,
  [R2](https://developers.cloudflare.com/r2/) for images, and
  [KV](https://developers.cloudflare.com/kv/) for the short-lived feed cache.
- [Better Auth](https://better-auth.com) for anonymous identities, email and
  password accounts, and sessions.
- [Drizzle ORM](https://orm.drizzle.team) with generated SQL migrations.
- [Tailwind CSS v4](https://tailwindcss.com) for styling, with a small set of
  design tokens: warm paper, black ink, one red accent and a rainbow arc.
- [@nuxtjs/i18n](https://i18n.nuxtjs.org) for the seven locales.

## Running it locally

You need Node.js 22.22.3 or newer, and a Cloudflare account only when you want to
deploy.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

The site is then at <http://localhost:3000>. Local D1, R2 and KV are emulated on
disk under `.wrangler/`, so no Cloudflare credentials are needed for development.

`.dev.vars` holds the secrets for local development. The example file contains a
placeholder secret; replace it with any long random string. It is git-ignored.

### Useful commands

| Command                    | What it does                                     |
| -------------------------- | ------------------------------------------------ |
| `npm run dev`              | Start the development server                     |
| `npm run build`            | Build for Cloudflare Pages into `dist/`          |
| `npm run preview`          | Preview the production build locally             |
| `npm run lint`             | Run ESLint                                       |
| `npm run typecheck`        | Type-check the app and the server                |
| `npm test`                 | Run the unit tests                               |
| `npm run db:generate`      | Generate a migration after changing the schema   |
| `npm run db:migrate:local` | Apply migrations to the local database           |
| `npm run db:migrate:remote`| Apply migrations to the deployed database        |
| `npm run deploy`           | Build and deploy to Cloudflare Pages             |

## Deploying

Everything needed to create the Cloudflare resources, fill in the IDs and set the
secrets is in [docs/deployment.md](docs/deployment.md). The short version is that
`wrangler.jsonc` contains three placeholders that must be replaced with your own
resource IDs before the first deploy.

## Privacy and safety

These are design decisions, not settings:

- **No IP addresses are stored.** Sessions are tracked by cookie only.
- **Anonymous means anonymous.** A person who enters anonymously is shown as an
  anonymous peer; the generated placeholder address never leaves the server.
- **Images are stripped of metadata.** JPEG Exif, PNG text chunks and WebP Exif
  chunks are removed on the server, in addition to the browser re-encode.
- **Reports are private.** The moderation queue never exposes who reported what.
- **Deletion is real.** Deleting an account removes the content and the images,
  not just the login.

If you are in danger right now, this site is not a crisis service. The help page
(`app/pages/support.vue`) lists emergency numbers first.

## Contributing

Contributions are welcome — code, translations, and corrections to the wording all
count. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

[AGPL-3.0](LICENSE). If you run a modified version of this site for others, you
have to share your changes too.
