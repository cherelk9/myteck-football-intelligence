# Next.js application and CI/CD

## Application

The public web/PWA foundation uses Next.js App Router, React and TypeScript. The same responsive interface is intended for mobile Safari installation and desktop browsers.

## CI pipeline

The Web CI workflow runs on relevant web changes and pull requests. It uses Node 20, npm's lockfile-based clean installation, linting, TypeScript validation and a production build. Concurrency cancels superseded runs to avoid wasting runner minutes.

## Continuous deployment

Production deployment is intentionally not wired to an unverified hosting target yet. The repository must first select and validate a free Next.js-compatible host and its build/runtime constraints. Do not publish credentials in repository variables or source files. Add provider secrets only after the owner explicitly connects and authorizes that hosting account.

## Local run

```bash
npm install
npm run dev
```

Open the local development URL printed by Next.js. For production validation:

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Performance principles

- Keep the landing/dashboard server-rendered by default.
- Add client components only for interactive filters and controls.
- Fetch public precomputed snapshots rather than issuing one database query per widget.
- Use cache headers and stale-while-revalidate for public snapshots.
- Keep heavy Python model training outside the Next.js request lifecycle.
- Do not load large historical datasets into browser bundles.
