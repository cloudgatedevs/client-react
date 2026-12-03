# App SDK and template rollout

The source is ready for three experience types: Business Workspace (`react-template`),
Customer App (`customer-app`, mobile web/PWA) and Website (`website`). Templates are
optional. Shops, LMS and RSVP are app use cases, not additional catalog types.

## Architecture

- `@cloudgatedevs/cloudgate-client`: dependency-free HTTP, IdP auth and WebSockets.
- `@cloudgatedevs/cloudgate-app@0.1.0`: shared native platform APIs and optional React
  owner controls. No widget library, business shell, router or global theme dependency.
- `@cloudgatedevs/cloudgate-client-react@0.3.0`: business back office and widgets,
  with per-app feature selection. Only the Widget Library menu item is removed;
  the gallery route, permissions, exports and documentation remain.

The canonical platform source lives in this repository under `src/platform`. The
standalone [App SDK repository](https://github.com/cloudgatedevs/client-react-app)
includes a versioned, hash-verified snapshot, so it builds without a sibling checkout.
Use its `npm run sync:platform -- --source ../client-react` command to import committed
platform changes; do not edit the snapshot or copy platform code into templates. The lightweight root needs no React;
its optional React controls load the linking/builder/agents panel on demand. Public
visitors see no owner bar. `/backoffice` signs in the owner and returns to the public
site with controls only when explicit owner grants are present.

## Publish in dependency order

These are release steps, not actions performed by committing this change:

1. Deploy Cloudgate server and developer-build runtime support for both approved SDK
   package identities. SDK version checks, grants, release plans and integrity checks
   must select the package actually used by the app.
2. Build/test this business SDK repository with `npm run build` and `npm test`.
   In `client-react-app`, run `npm ci`, `npm run build`, `npm test` and `npm run typecheck`.
   Run `npm pack` in each repository and test the tarballs in the three template folders.
   Run a type check against both package exports if their declarations change.
3. Publish the tested lightweight package from the `client-react-app` repository,
   then the business package from this repository. Core 0.8.0 is unchanged. Verify npm metadata and
   integrity before relying on fresh registry installs.
4. Regenerate/verify template lockfiles from npm and compare against the tested
   tarball integrities. Run all template builds and browser checks. Deploy optional
   demo sites before setting `demoUrl`; do not present an old deployment as the new
   template. Commit screenshots captured from the actual templates.
5. Push the template repository, then deploy the hub and Launcher presentation
   changes and roll out the three MCP plugin versions. Catalog screenshot URLs only
   become available after the template assets are pushed. Live catalog discovery is
   authoritative even while plugin guidance knows about the new types.
6. Smoke-test a sandbox owner with developer/agents grants and a linked Cloudgate
   account: create each type, hosted login return, builder open/close, agent chat,
   workflow calls and release review. Verify visitors and customer-only accounts
   never receive owner tools. Check a real PWA install on a mobile device.

Local browser checks use intercepted API responses and test-only identities; they
do not establish that production credentials, grants or deployment configuration
are ready. No package publication or live deployment is performed by these changes.

## Business modules and compatibility

`CloudgateBackoffice features={{ payments: false, wallet: false, messaging: false }}`
filters module navigation and routes. The complete flags are analytics, logs,
payments, people, messaging, media, branding, settings, notifications and wallet.
Omitted flags remain enabled for existing SDK consumers. The new Business Workspace
template opts into people, media, branding and notifications through
`VITE_WORKSPACE_MODULES`; owners add modules as their product needs them.

Disabling UI modules is not an authorization boundary. Keep server-side checks.
The lightweight templates own their design and public routes; business appearance
settings do not silently impose styles or login gates on them. Protect customer data
through the app's route/session logic and the backend. Service-worker caching is
limited to public static assets and a generic offline page, never API/account data.

## Local artifacts and repeatable testing

Normal template builds resolve npm packages; `dev:sdk` aliases `client-react` for
Business Workspace or `client-react-app` for the two lightweight templates, only
for SDK development. All three templates use Tailwind CSS with separate theme configuration. Before publication install local `npm pack` tarballs,
then restore registry dependency ranges and lock URLs using the exact packed
integrities. Do not commit local `file:` paths, node_modules, dist or credentials.
The lightweight package has its own version; publishing it does not require a new
core version. Roll back an app through normal release review, not by changing the
global catalog or overwriting existing app source.
