# chaisot-web

Bun and Waku application for chaisot.com. It includes localized pages, email
verification, PostgreSQL session/delivery state, Valkey counters and pub/sub,
and OpenTelemetry instrumentation.

## Local development

Use Bun 1.4.3 and PostgreSQL 18. The local tmux configuration starts PostgreSQL
on `5432` and Valkey on `6379`. The application environment is loaded from
`.envrc`; the npm read token must also be available for the private `@infra`
packages.

```sh
bun install --frozen-lockfile
bun run db:push
bun run dev
```

The background video is required at `public/videos/loop.mp4` and is served as
`/videos/loop.mp4`.

## Verification

```sh
bun test --isolate
bun run lint
bun run typecheck
bun run format:check
bun run build
bun run test:e2e
```

The browser e2e suite expects the local PostgreSQL and Valkey services. CI runs
unit tests, lint, typecheck, formatting, and image builds.

## Schema

Drizzle's schema is `src/lib/db/schema.ts`. Use `bun run db:generate` to create
SQL migrations and `bun run db:migrate` to apply them. Existing environments
that were created with `db:push` must be reconciled before migration history is
introduced.

## Environments

- `develop` builds commit-SHA images and updates `values.stage.yaml`. Argo CD
  deploys that branch to stage at `https://stage.chaisot.com`.
- `main` creates semver images and tags and updates `values.prod.yaml` for the
  production Argo CD application.

Stage uses one application replica and Mailpit through the shared ESP double.
The application remains mesh-only. The stage relay accepts signed MailPace,
Maileroo, and Resend webhooks at `https://infra.chaisot.com/webhooks/<esp>`;
no other relay or application paths are public. Production relay resources
remain disabled until their release gate.
