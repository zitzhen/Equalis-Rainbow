# Contributing to Equalis-Rainbow

Thank you for being here. This project exists for people who have been treated
badly for who they are, and the way we work on it should feel like the place we are
trying to build.

## Ways to help

You do not have to write code to make this better.

- **Translations and wording.** The site speaks seven locales, and every one of them
  was written by a person, not a machine. If a phrase sounds stiff or wrong, that is
  a bug.
- **Accessibility.** Keyboard navigation, screen readers, contrast, text size — all
  of it matters more than usual for a site people visit when they are upset.
- **Bug reports.** Say what you did, what happened, and what you expected. A
  screenshot helps.
- **Code.** Features, tests, and refactors that make the code easier to trust.
- **Safety review.** If you see a way this site could expose someone who came here
  for help, tell us before anything else.

## Before you start

For anything larger than a typo, open an issue first. It is easier to agree on a
direction before the work exists than to change it afterwards. For a security or
privacy problem, please do not open a public issue — see [Reporting a safety
problem](#reporting-a-safety-problem).

## Setting up

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

The development server runs at <http://localhost:3000>. Local D1, R2 and KV are
emulated on disk, so no Cloudflare account is needed.

Node.js 22.22.3 or newer is required; `.nvmrc` pins the version we use.

## The checks

Every change has to pass the same four commands the CI runs:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run build` is not optional: it is what catches a broken Cloudflare preset or
an i18n key that only fails at build time.

## How the code is arranged

| Path              | What lives there                                                    |
| ----------------- | ------------------------------------------------------------------- |
| `app/pages`       | One file per route. Server rendering is the default.                |
| `app/components`  | Components named after what they show, not where they are used.     |
| `app/composables` | Shared state; `useSession` is the one most components need.         |
| `i18n/lang`       | One JSON file per locale.                                           |
| `server/api`      | HTTP handlers. The file path is the route.                          |
| `server/utils`    | Database access, validation, rate limiting and small helpers.       |
| `shared`          | Types and pure functions used by both the browser and the server.   |
| `db`              | The Drizzle schema; `migrations/` holds the generated SQL.          |

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/), one purpose per
commit:

```
feat: add support reactions
fix: keep the language filter when paging
docs: explain how to rotate the auth secret
```

Write the subject in the imperative mood, and use the body to explain *why* the
change is needed. "Fix bug" tells the next person nothing.

## Changing the database

1. Edit `db/schema.ts`.
2. Run `npm run db:generate` to produce a new file in `migrations/`.
3. Run `npm run db:migrate:local` to apply it locally.
4. Commit the schema change and the generated migration together.

Never edit a migration that has already been applied. Add a new one instead.

## Translations

Each locale is a JSON file in `i18n/lang/`. Every file has the same keys; if you add
a key, add it to all seven. When a translation is uncertain, it is better to leave a
comment in the pull request than to guess silently.

The `jp` locale uses the code `jp` in URLs, with `ja` as the BCP-47 language tag, so
that existing links keep working. Other locales use their BCP-47 tag as the code
(for example `en-US`). Adding a locale touches three places: a JSON file in
`i18n/lang/`, an entry in the `locales` list in `nuxt.config.ts`, and its date and
number formats in `i18n/i18n.config.ts`. If the locale should also be offered as a
*post* language, add it to `CONTENT_LANGUAGES` and `LANGUAGE_LABELS` in
`shared/languages.ts`.

## Design

The visual language comes from an anti-discrimination campaign poster: warm paper,
heavy black type, one red accent, a rainbow arc, and a lot of white space. Please
keep new screens in that language instead of introducing a second one. The tokens
are defined once in `app/assets/css/main.css`.

Two rules that come from the subject matter:

- Nothing that identifies a person may be shown unless they chose to show it.
- A message that tells someone they are wrong is never the right tone, in the
  interface or in a code review.

## Reporting a safety problem

If you find a way this site could expose someone — a metadata leak, an
authorization mistake, a way to read a hidden post — please report it privately
through the repository's security advisory page rather than in a public issue. We
will confirm receipt as quickly as we can and credit you if you would like.

## Code of conduct

Be kind. Assume the person you are replying to has had a harder week than you know.
Harassment, dismissiveness and "just asking questions" about someone's identity are
not welcome here, in issues or in reviews.

A full code of conduct will be published separately; until then, the sentence above
is the standard we hold each other to.

## License

By contributing you agree that your work is released under the
[AGPL-3.0](LICENSE), the same license as the project.
