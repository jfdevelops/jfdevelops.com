# JF Develops

This pnpm workspace contains two TanStack Start apps deployed as Cloudflare Workers.

| App | Production | Local command |
| --- | --- | --- |
| `apps/site` | jfdevelops.com | `pnpm dev` |
| `apps/docs` | docs.jfdevelops.com | `pnpm dev:docs` |

Use the Node version in `.nvmrc` and run `pnpm install --frozen-lockfile` from the workspace root. Run `pnpm test`, `pnpm typecheck`, and `pnpm build` to check both apps. Builds regenerate each app’s TanStack route tree.

The consulting site reads Vite environment variables from the repository root. Set `VITE_CONVEX_URL` for your local Convex deployment. Convex CLI commands run in `apps/site`. Keep the Convex deployment selection in `apps/site/.env.local`, or pass it through the process environment. Run `pnpm convex:dev` from the workspace root and use [the environment example](.env.example) for its email settings.

The docs app prepares local snapshots on startup. Use `pnpm docs:snapshot` to refresh them manually or set `VITE_DOCS_SNAPSHOT_ORIGIN` to a loopback snapshot server when starting the docs app. See [the docs architecture](docs/site-docs.md) for the publishing workflow.

The deployment workflow deploys Convex and both Workers after changes reach `main`. The docs Worker owns the Cloudflare custom domain `docs.jfdevelops.com` and reads the existing `jfdevelops-docs` R2 bucket. The consulting Worker permanently redirects old documentation and asset links to the docs Worker.
