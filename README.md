# @cloudgatedevs/cloudgate-client-react

The full Cloudgate React SDK: shared back office, native platform clients, widgets, appearance,
authentication and developer tools. The API, auth and WebSocket primitives are provided by
`@cloudgatedevs/cloudgate-client`, a dependency of this package. For Angular, Vue or an app that only needs
API/auth/WebSocket helpers, install that smaller package directly.

## SDK choices and focused templates

This repository maintains the business SDK. The lightweight
[`@cloudgatedevs/cloudgate-app`](https://github.com/cloudgatedevs/client-react-app) package
has its own repository, build and release process. It shares
the native platform clients and supports owner sign-in, agents and AI building without
a business layout, widget library, router or global theme. Use it for Customer App and
Website templates, or custom source. The dependency-free core client remains separate.

Business Workspace uses this repository's existing React SDK. Its `CloudgateBackoffice`
accepts a `features` map to enable only needed modules; omitted flags keep legacy defaults.
Only the Widget Library menu option is removed. Widget exports, gallery routes and docs
remain. See [release and compatibility notes](docs/template-rollout.md).

## Install and migrate

```sh
npm install @cloudgatedevs/cloudgate-client-react
```

React 18/19, React DOM, React Router 6, Lucide React and Radix Dialog are peer dependencies.
All former full-SDK entry points keep their suffix under the new package name:

| Previous import | New import |
| --- | --- |
| `@cloudgatedevs/cloudgate-client` (platform client) | `@cloudgatedevs/cloudgate-client-react` |
| `@cloudgatedevs/cloudgate-client/react` | `@cloudgatedevs/cloudgate-client-react/react` |
| `@cloudgatedevs/cloudgate-client/react/styles.css` | `@cloudgatedevs/cloudgate-client-react/react/styles.css` |
| `@cloudgatedevs/cloudgate-client/react/widgets` | `@cloudgatedevs/cloudgate-client-react/react/widgets` |
| `@cloudgatedevs/cloudgate-client/platform` | `@cloudgatedevs/cloudgate-client-react/platform` |
| `@cloudgatedevs/cloudgate-client/tailwind` | `@cloudgatedevs/cloudgate-client-react/tailwind` |
| `@cloudgatedevs/cloudgate-client/widgets/catalog` | `@cloudgatedevs/cloudgate-client-react/widgets/catalog` |
| `@cloudgatedevs/cloudgate-client/widgets/manifest` | `@cloudgatedevs/cloudgate-client-react/widgets/manifest` |

The sidebar footer shows this React SDK's package version. App versions remain in app metadata.

Signed-in users can connect their own eZAR wallet and view its balance with the `UserWallet`
component or `client.wallet` APIs. Use `UserMenu` in a public header for the signed-in profile menu, wallet balance and logout; `CloudgateBackoffice` supplies authenticated `/account/profile` and `/account/wallet` pages when a public website is configured. See [App user wallets](docs/user-wallet.md) for the SMS/PIN
flow, environment scoping, and backend deployment requirements.

Branding settings also control the page title, description, favicon and Open Graph/Twitter
link preview metadata. An empty description falls back to the tagline. The logo is used
for shared links, falling back to the browser icon; favicons prefer the browser icon.
Cloudgate's publisher writes the same metadata into the initial HTML and refreshes it
when branding is saved. This server support is required for link crawlers that do not
run JavaScript; retain the template's `data-app-brand` favicon marker in `index.html`.

## React widget library

Reusable tables, charts, cards, controls and animated dialogs are available from
`@cloudgatedevs/cloudgate-client-react/react/widgets`. Import the shared React stylesheet
once. Widgets inherit your app's appearance and work without back-office providers.

The back-office **Widget library** page includes interactive examples, API notes
and recipes. `DataTable` supports remote lazy loading, debounced search, filters,
sorting, pagination, load-more/infinite scrolling, selection and column visibility.
Build agents can read the same version-matched catalogue through the packaged
read-only MCP server or offline CLI. See [the widget guide](docs/widgets.md).

## Native platform and React back office

```jsx
import { createCloudgatePlatform } from '@cloudgatedevs/cloudgate-client-react';
import { CloudgateBackoffice } from '@cloudgatedevs/cloudgate-client-react/react';
import { BrowserRouter, Route } from 'react-router-dom';
// Import app Tailwind utilities before shared styles to preserve responsive utility order.
import './index.css';
import '@cloudgatedevs/cloudgate-client-react/react/styles.css';

const client = createCloudgatePlatform({
  idpBaseUrl: 'https://hub.cloudgate.dev',
  apiUrl: 'https://api.cloudgate.dev',
  tenancyName: 'acme',
  webAppId: 'your-web-app-guid', // local fallback; published site metadata wins
  environment: 'sbx',
});

function App() {
  return <BrowserRouter>
    <CloudgateBackoffice client={client} metadata={{ name: 'My app', version: '1.0.0' }}>
      <Route path="/orders" element={<MyOrders />} />
    </CloudgateBackoffice>
  </BrowserRouter>;
}
```

Install React, React DOM, React Router 6, Lucide React and Radix Dialog to use this entry.
`CloudgateBackoffice` includes auth/admin guards, responsive navigation, profile, account linking,
user management, notifications, analytics, appearance, media, SMTP, Wallet status and optional logs.
Pass `navigation` for your app's own routes. App modules appear first; shared Cloudgate controls
live in a separate, initially collapsed **Administration** tree at the bottom of the menu.
Links accept `to`, `label`, optional `icon`, `group` (a section caption), `end`, and `keywords`.
Expandable modules accept a stable `id`, `label`, optional `icon` / `defaultExpanded`, and `children`:

```jsx
const navigation = [
  { to: '/', label: 'Dashboard', end: true },
  { id: 'sales', label: 'Sales', defaultExpanded: true, children: [
    { to: '/orders', label: 'Orders', keywords: ['purchases'] },
    { id: 'reports', label: 'Reports', children: [
      { to: '/sales/monthly', label: 'Monthly sales' },
    ] },
  ] },
];
// <CloudgateBackoffice client={client} navigation={navigation} fallback="/">…</CloudgateBackoffice>
```

Keep IDs unique among siblings and stable when labels change. Groups are disclosure buttons,
not routes; put an overview link inside a group when needed. Existing flat navigation remains
supported. Search includes nested pages, module names and keywords, reveals matching branches,
and leaves expansion preferences unchanged. Deep links open their ancestors automatically.
Administration groups default to collapsed except for the active page's ancestors. Manual
expansion lasts until navigating to another page. App module expansion and desktop sidebar
visibility are saved in this browser per API, tenant, app, environment and user. Storage is optional.
The desktop shell uses a 232px sidebar, 48px header
and dense tables; the mobile drawer keeps larger touch targets and keyboard focus management.
About and Profile remain in the sidebar footer. Navigation visibility never replaces route or
server authorization; applications must enforce their own module permissions.
Pass `fallback="/"` when the app provides a dashboard at `/`; the default is `/profile`.
Use `CloudgateProvider` and exported hooks/components to compose a different shell.
The template owns configuration, metadata, navigation and domain pages. Shared features update
through this package. The framework-independent helper package remains available separately for apps that do not use this UI.

The framework-independent API also works without the shared React UI:

```js
await client.initialize();
await client.profile.get();
await client.users.list({ skip: 0, take: 25 });
await client.appearance.get();
await client.notifications.list({ unreadOnly: true });
await client.payments.status();
await client.payments.list({ environment: 'sbx', skip: 0, take: 25 });
await client.accountLink.get();
await client.registration.get();
```

`client.files`, `smtp`, `analytics` and `logs` share the same bearer transport.
It serializes rotating refresh requests, retries a 401 once, omits cookies, refuses redirects
and supports abort/timeout options. Platform clients bind the configured tenant; query parameters
cannot change it. Published `cg-analytics.json` / injected metadata chooses the web app and environment.
Back-office entry requires `backoffice.access`; page and action permissions are checked separately.
Role names do not grant access. The server checks the current stored grants on every request.
Set `projectPath` to a controller path to restrict the developer workspace to that controller,
or explicitly use `*` to discover, build and edit across all accessible controllers. An empty
value cannot open developer mode. The Logs client also accepts `*` (and retains its legacy
empty-value default), and the server applies tenant, controller and environment
access checks. Logs and analytics visitor-call details require `backoffice.logs.view`. No default controller is
created or invoked. Admin/user/appearance/payment routes never use HMAC secrets.

The Logs search matches controller/action paths, user emails, exact call/session/user IDs,
HTTP methods, status codes and country codes. It combines with the selected period, outcome,
action and minimum duration, and searches on the server before counting and paging. Requests
start after a short typing pause; clearing search returns to the first page. Deploy the matching
Cloudgate backend and SDK together to enable search. No database migration is required.

### Payments

Use the exported `PayWithEzarButton` on an order page to pay an existing invoice from the signed-in user's voucher wallet without hosted checkout. Pass the `paymentId` created by your trusted backend; the button handles wallet connection, SMS/PIN unlock, payment review, PIN authorization, status recovery and a receipt. See [the wallet payment integration guide](docs/user-wallet.md#paying-a-tenant-invoice-from-the-wallet). The sandbox **Test payment** page also includes this flow.

**Administration → Payments** includes **Overview**, **All payments** and **Test payment**. These SDK pages use `/cloudgate/payments`, `/cloudgate/payments/list` and `/cloudgate/payments/test` beneath your `basePath`, independently of your application's payment pages. Their permission keys are unchanged.

The former `/payments` URLs redirect to the SDK pages only when the application does not declare routes or navigation in that namespace. Apps can therefore keep their own `/payments` pages. Other built-in SDK routes are reserved: `CloudgateBackoffice` rejects conflicting application routes/navigation with a descriptive error, rather than silently choosing a page and a different active menu item. Sidebar groups are visual organization and do not create URL prefixes.
History is scoped to the authenticated tenant and selected environment, with status filters
and pagination. Test payment creates a sandbox checkout only, including when the app runs
in production. Amounts are entered in currency units and sent as integer minor units.
The native IdP Admin APIs recheck the user's current role permissions and tenant; no ABP account link
or workflow is required. Configure providers and payouts in the Cloudgate hub.

The overview and test page show the connected wallet's 16-digit account number (with copy),
mobile number, wallet type, owner details and network. This requires the matching Cloudgate
server update. An unavailable upstream wallet is shown as unavailable, without inventing an account number.
Payment history and new test checkouts show invoice numbers and the invoice's original receiving
account. Click an invoice to view details, refresh its recorded status or open checkout in a new tab.
`client.payments.get({ paymentId, environment })` reads a tenant- and environment-scoped payment
and requires payment-history permission. Refresh reads recorded status; provider webhooks confirm payments.
HTTPS checkout links remain supported. Local HTTP OpenPay links are allowed only for sandbox
payments when both the app and checkout use a loopback host. Production checkouts require HTTPS.

### Creating and inviting app users

The shared Users view includes profile photos (with initials fallback), email verification,
role/status, contact details, identity number, address, metadata and joined/last-sign-in dates.
The row action menu supports keyboard navigation, stays outside table overflow and preserves
confirmation dialogs and administrator protections. The IdP Admin user projection supplies the
additional fields without account secrets; rebuild/restart the backend to load them. No migration
is required. Missing fields from older servers display as unknown or empty.

**Administration → People & access → Users → Add user** creates an IdP user and emails
an invitation to the current app. The server resolves the app's name and published URL
from its web app ID, preferring an active custom domain. Public invitations use this server-selected
destination. Publish the app and allow its URL in IdP redirect settings first.

For a sandbox app running on localhost, the SDK sends its current origin as `developmentAppUrl`.
A Cloudgate server running in `Development` accepts only loopback/`.localhost` HTTP(S) origins
and can invite users before the app is published. The form and new-user email identify this as a
local development invitation: open it on the computer running the app. The protected invitation
retains that origin through acceptance. Production servers continue to use the published URL;
they never use this local override. Tenant ownership and the app role’s invitation permission are still required.

New users choose their own password through a single-use invitation that expires after three
days. Accepting confirms their email and sends them to sign in to the invited app. Invitations
use the tenant's existing IdP email template and SMTP configuration. Accounts and roles remain
tenant-wide; inviting someone does not create a separate app-specific role or access grant.

If email delivery fails, the form keeps the created user and offers **Retry invitation**.
**Send app invite** in the user actions can resend an invitation without replacing an existing
account's password or role. All administration requests use the current IdP bearer and applicable back-office grants.
Deploy the backend invitation endpoints and the Hub's `/idp/:tenancyName/accept-invite` page
together. No new database migration is required beyond the existing IdP account-security schema.

```js
await client.users.invitationApp(); // trusted app name and destination shown in the form
await client.users.invite({ email: 'person@example.com', name: 'Jane', surname: 'Doe' });
await client.users.resendInvite(userId);
```

The lower-level `users.create` API remains available for existing integrations that explicitly
supply a password; the back office uses `users.invite` instead.

### Profile pictures

Open **My account → Profile → Change profile picture** to choose a photo
with Uppy, including the camera picker, then reposition and zoom the circular crop.
Only **Save photo** uploads the cropped 512px JPEG. Cancellation leaves the saved photo
unchanged. Removal asks for confirmation and restores the initials fallback.
The header, account dropdown and Profile page update together after saving.

`client.profile.uploadPicture(blob)` and `client.profile.removePicture()` use the native
IdP `profile/picture` endpoint for the signed-in user. No ABP link is required.
The server validates and normalizes image data; supported input types are PNG, JPEG,
WebP and GIF, up to 5 MB. Uppy and the crop editor load when the picture editor opens.

### Persistent Cloudgate account link

Profile opens the hub approval page in a popup, with a same-window fallback. The originating
IdP session starts and completes a five-minute opaque request; the hub authenticates and
explicitly approves the ABP user. Both users must be active in the same tenant. No ABP bearer
token is returned to or stored by the app. The relationship is stored on `IdpUser`, so it survives
IdP sign-outs. Detaching also invalidates outstanding approvals. Multiple app profiles may point
to the same Cloudgate account; each profile requires a verified relationship. The authenticated
ABP-to-IdP builder/launcher mapping also establishes this link when creating or reusing an unlinked
IdP user, without an additional popup. A link to a different ABP user is never replaced.
The profile displays the linked account's picture, with initials as a fallback. **Cancel linking**
revokes a pending request so a new one can be opened. Successful popup approvals close
automatically; the full-page redirect flow retains a return link.

Backend migration `AddIdpCloudgateAccountLink` and the hub `/account-link` route must be deployed
before this feature is available. Register custom app return URLs in the tenant's IdP settings.
The link is an optional identity association. All current back-office controls use the signed-in
IdP user and its back-office permissions; linking, detaching or ABP permissions do not change that access.
The back office never requests, stores or uses an ABP bearer token to perform these actions.

### Self-registration settings

Open **Administration → People & access → Settings** to enable or disable **Allow self-registration**.
This reads and updates the existing tenant-wide `App.Idp.AllowSelfRegistration` setting, shared by
all apps and environments. It does not change reCAPTCHA secrets, return URLs, token lifetimes or
existing users. Administrators can still create accounts when public self-registration is disabled.

The current IdP user must be active in the authenticated tenant and have the registration view/edit permission. The server rechecks the current database account and grants on reads and writes; no ABP link is required.
Successful saves audit the IdP actor and old/new values. The ABP audit user column stays null to avoid
attributing an IdP action to an unrelated ABP account. The UI disables editing if settings cannot load.

```js
const settings = await client.registration.get(); // { allowSelfRegistration: false, scope: 'tenant' }
await client.registration.update({ allowSelfRegistration: true });
```

Deploy the backend registration endpoints before using this screen. Account linking is optional.

**Prompt for email verification** is a second tenant-wide setting on this screen, off by default.
When enabled, the shared layout shows an email verification reminder above every signed-in page
for users whose current profile reports `isEmailConfirmed: false`. It does not block access.
The reminder supports resending, delivery errors and a 60-second cooldown, and refreshes verification
status on window focus, while visible, or through **I've verified my email**.

The backend persists `App.Idp.PromptForEmailVerification`. Its value is returned on the user's own
profile; it does not require a linked ABP account. `client.profile.resendVerification()` posts to
the self-service `profile/resend-verification` endpoint, which selects the recipient from the IdP
session and uses the tenant's standard verification email/template. Custom apps can render the
exported `EmailVerificationPrompt` inside `CloudgateProvider` and `AuthProvider`.

```js
await client.registration.update({ allowSelfRegistration: false, promptForEmailVerification: true });
await client.profile.resendVerification();
```

Rebuild/restart the updated backend before enabling the prompt. No database migration is required.
Older servers keep the new toggle disabled; older clients that omit it preserve the saved policy.

### App-user email template

Open **Administration → Messaging → Email template** to enable a custom layout, edit its HTML,
insert merge fields, preview a sample password reset, or restore the default draft. Save explicitly;
disabling the layout preserves its HTML. The preview is sandboxed, uses sample data, and sends no email.

The setting applies to every app in the tenant, in sandbox and production. It wraps password resets,
verification, invitations and send-email messages. SMTP credentials and Cloudgate team emails are
unaffected. The SDK uses dedicated GET/PUT `/api/idp/{tenancyName}/admin/email-template` endpoints and
the existing `App.Idp.Email.TemplateEnabled` / `App.Idp.Email.TemplateHtml` settings.

```js
const template = await client.emailTemplate.get(); // { templateEnabled, templateHtml, scope: 'tenant' }
await client.emailTemplate.update({ templateEnabled: true, templateHtml: '<h1>${title}</h1>${body}' });
```

The current email-template view/edit permission is checked on every read and write, as for Registration.
Deploy the updated backend endpoints first; account linking is optional. HTML is limited to
262,144 characters; enabled templates require the exact `${body}` token. `EMAIL_TEMPLATE_FIELDS`,
`EMAIL_TEMPLATE_MAX_LENGTH` and `validateEmailTemplate` are available from the platform entry point.
Writes audit the IdP actor with HTML hashes instead of template content, without attributing the
change to an ABP user.

### Live notification connections

`client.notifications.connect({ onChange, onStatus, onAgents })` obtains a fresh,
single-use ticket from the authenticated `notifications/socket-ticket` API for each
connection. The normal IdP transport refreshes expired access tokens before retrying
the ticket request. Reusable access tokens are never sent in WebSocket URLs.

Connections are marked connected after the server's `ready` frame. Failed connections
back off with jitter, respect the ticket API's rate-limit retry delay, and stop retrying
when authentication is refused after refresh or the endpoint is unavailable. A new
connection should be started after signing in again. Unmounting cancels pending ticket
requests and closes the socket.

Direct users of `connectNotificationSocket` must replace the former `getAccessToken`
callback with `getSocketTicket({ environment, signal })`, returning the ticket API's
`{ ticket, expiresInSeconds }` response. Prefer `client.notifications.connect`, which
handles the tenant route, environment, authentication, and refresh automatically.
Existing apps must update the SDK and rebuild to replace the old token-in-URL protocol.

### Create app notifications

Open **Administration → Messaging → App notifications** (`/app-notifications`), or choose
**Manage app notifications** from the personal inbox. Select Sandbox or Production, create a notification,
choose one app user or all current users, then review the message and audience before sending.
Supported styles are Info, Success, Warning and Danger. Optional action links accept local app paths
or HTTP(S) URLs. Messages are plain text. Sent history includes recipient counts and filtered read receipts.

Recipient lookup starts only when the search input is focused. The dropdown searches on the server
after a 250 ms typing pause and requests 10 users per page. Changing search, closing the dropdown or
switching to all users cancels pending lookups. Arrow keys and Enter select a recipient; Escape closes
the dropdown first. Loading failures can be retried without losing the notification draft.

```js
await client.notificationAdmin.send({
  environment: 'sbx', allUsers: false, userId: 123,
  title: 'Report ready', body: 'Your report is available.', style: 'success',
  actionUrl: '/reports', actionLabel: 'View report',
});
const history = await client.notificationAdmin.history({ environment: 'sbx', skip: 0, take: 25 });
const receipts = await client.notificationAdmin.recipients({ environment: 'sbx', id: history.items[0].id, isRead: true });
```

The SDK uses the existing native IdP `admin/notifications/send`, `history` and `recipients` APIs and
the app-user search API. These require the relevant current back-office permissions; they do not require an ABP link.
No workflow or additional SDK package is involved. Sending requires an explicit environment;
history defaults to the deployed app's environment when omitted. The personal inbox stays in its
own app environment regardless of the administration selector. Broadcast recipients are snapshotted
when sent and are tenant-wide, not restricted to a single app. Later signups do not inherit old broadcasts.

The UI blocks repeated submission while sending, keeps failed drafts and does not automatically retry
a failed send. After a timeout or uncertain response, check sent history before sending again to avoid
duplicates. Titles are limited to 160 characters, bodies to 4,000, URLs to 2,048 and labels to 80.
`validateNotification` and `NOTIFICATION_STYLES` are exported from the platform entry point.
These calls use the app's IdP bearer and never request or store an ABP bearer token.

### Local SDK development without publishing

In the blank template, run `npm run dev:sdk`. It reads the sibling SDK checkout directly and
Vite watches JS, JSX and CSS edits. There is no package publishing, Git push, `npm link`, or
SDK build step. For another location, use `npm run dev:sdk -- --sdk "D:/repos/GitHub/client-react"`.
Normal `npm run dev` / builds still use the installed package. Shared dependency deduplication
keeps React hooks on one React instance. Changes to SDK configuration may require restarting Vite.

### Package validation

`npm test`, `npm run build`, then `npm pack` produces a portable package with lazy React chunks,
compiled CSS, core source and declarations. `prepack` builds the UI. Core-only consumers need
no React packages. Test a release tarball in the template with `npm install ./vendor/<file>.tgz`.
Keep the SDK version and template lockfile updated together before publishing a template release.

## Existing workflow gateway client

The following signing examples are for trusted servers. Native platform clients above use bearer authentication.

Every request carries three headers, exactly as the gateway expects:

| Header | Value |
| --- | --- |
| `X-Api-Key` | your API key |
| `X-Timestamp` | Unix milliseconds |
| `X-Authentication-Signature` | HMAC-SHA512 hex of `timestamp + VERB + path + body` |

`path` includes the query string, and the signature is computed with
Web Crypto — available natively in browsers and Node 18+.

## Install

```bash
npm install @cloudgatedevs/cloudgate-client-react
```

## Quick start

```js
import { createCloudgateClient } from "@cloudgatedevs/cloudgate-client-react";

const cloudgate = createCloudgateClient({
  baseUrl: "https://acme.api.cloudgate.dev", // gateway origin only
  environment: "prod",                       // prod | sbx — becomes {baseUrl}/{environment}
  basePath: "api",                           // controller/project path, set once
  apiKey: "your-api-key",
  apiSecret: "your-api-secret",
});

// Request paths are just the route — env + basePath are prepended for you:
// GET https://acme.api.cloudgate.dev/prod/api/explorer/stats
const stats = await cloudgate.get("/explorer/stats");
const page = await cloudgate.get("/payments/tickets", {
  params: { skip: 0, take: 25, status: "pending" },
});

// POST https://acme.api.cloudgate.dev/prod/api/contact
const created = await cloudgate.post("/contact", {
  name: "Jane Doe",
  email: "jane@company.com",
  message: "Hello!",
});
```

### Browser applications

Native platform features use `createCloudgatePlatform` with IdP bearer authentication (below).
Keep signing credentials on a server. `VITE_` values are public browser bundle contents,
even when their `.env` file is ignored by Git. Custom signed workflow calls should pass
through your application's server; they do not belong in the generic back office.

### In Node (scripts, servers, cron jobs)

```js
import { createCloudgateClient } from "@cloudgatedevs/cloudgate-client-react";

const cloudgate = createCloudgateClient({
  baseUrl: process.env.CLOUDGATE_API_URL,
  environment: process.env.CLOUDGATE_ENVIRONMENT,
  apiKey: process.env.CLOUDGATE_API_KEY,
  apiSecret: process.env.CLOUDGATE_API_SECRET,
});

const rows = await cloudgate.get("/api/reports/daily", { params: { date: "2026-07-12" } });
```

## API

### `createCloudgateClient(options) → client`

| Option | Type | Notes |
| --- | --- | --- |
| `baseUrl` | `string` (required) | Gateway origin, e.g. `https://acme.cloudgate.dev` or `http://acme.localhost:44301`. |
| `environment` | `string` | Environment segment (`prod`, `sbx`, …) appended to the origin. Omit to use `baseUrl` as-is. |
| `basePath` | `string` | **Optional** convenience prefix appended after the environment — usually a controller/project path, e.g. `api`. Set it to pin one controller and then call bare routes (`/contact`). **Omit it** (the default) to keep the client general: pass the full path per call, controller included. Never a limit — just a shortcut. |

### One client, any controller (default)

Only `environment` shapes the URL automatically (the `/prod` or `/sbx`
segment). Leave `basePath` unset and pass the full path — controller and
route — on each call, so a single client reaches everything:

```js
const cg = createCloudgateClient({
  baseUrl: "https://acme.api.cloudgate.dev",
  environment: "prod",
  apiKey, apiSecret,
});

await cg.post("/api/contact", body);      // → …/prod/api/contact
await cg.get("/crm/leads", { params });   // → …/prod/crm/leads
await cg.get("/some-project/widgets");    // → …/prod/some-project/widgets
```

Set `basePath: "api"` only if you specifically want to pin one controller and
then call `cg.post("/contact")`.
| `apiKey` | `string` | Omit both key and secret to send unsigned requests. |
| `apiSecret` | `string` | Used for HMAC-SHA512 signing. |
| `timeoutMs` | `number` | Default per-request timeout (default `30000`). |
| `fetch` | `typeof fetch` | Custom fetch implementation (tests, polyfills). |
| `headers` | `object` | Extra headers sent on every request. |

### Client methods

```ts
client.get(path, opts?)            // GET
client.post(path, body?, opts?)    // POST (JSON body)
client.put(path, body?, opts?)     // PUT
client.patch(path, body?, opts?)   // PATCH
client.delete(path, opts?)         // DELETE
client.request(path, opts?)        // anything else
client.signingEnabled              // boolean
client.baseUrl                     // normalised base URL
```

`opts`: `{ params, headers, timeoutMs, raw }` — see `index.d.ts` for full types.

### Responses

Cloudgate sometimes returns workflow results as JSON **strings** (even
double-encoded), and some gateways wrap payloads in `{ result: ... }` or
`{ data: ... }`. The client normalises all of that — you get the actual value.
Pass `{ raw: true }` to skip envelope unwrapping.

### Errors

Non-2xx responses, timeouts and network failures throw a `CloudgateError`:

```js
import { CloudgateError } from "@cloudgatedevs/cloudgate-client-react";

try {
  await cloudgate.post("/contact", form);
} catch (err) {
  if (err instanceof CloudgateError) {
    console.error(err.status, err.body, err.url);
  }
}
```

## WebSockets (live workflow events)

Cloudgate workflows can push to WebSocket channels (`wss://{host}/ws/{env}/{channel}`).
`createCloudgateWebSockets` supports Basic credentials, an IdP app-user token,
or anonymous access, and reconnects automatically with exponential backoff.
One manager uses one authentication method for all its channels.

**IdP is the default.** In a browser, the SDK finds the session created by
`createCloudgatePlatform` or `createCloudgateAuth` for the same API/gateway origin.
It refreshes the token on connection/reconnection and closes the stream on logout.
Existing calls that pass only `baseUrl`, `environment`, or old Basic credentials now
use the signed-in IdP user; username/password values are ignored unless Basic is
explicitly selected. Enable **IdP User Authentication** on the Cloudgate channel.

```js
const sockets = createCloudgateWebSockets({
  baseUrl: import.meta.env.VITE_CLOUDGATE_API_URL,
  environment: import.meta.env.VITE_CLOUDGATE_API_ENV,
});
```

The platform client already registers its configured `gatewayUrl`. If you create
the auth helper directly and the gateway differs from `idpApiUrl`, pass
`gatewayUrl` to `createCloudgateAuth` too. The SDK does not send an automatically
discovered token to an unrelated origin. With custom auth, multiple sessions on
the same gateway, or Node/SSR, pass `auth: yourAuthManager` or an `accessToken`
callback explicitly. Node never uses a process-wide default user.

| App connection | Client configuration | WebSocket setting in Cloudgate |
| --- | --- | --- |
| App without user login, using channel credentials | `authentication: "basic"`, `username`, `password` | Enable Basic Authentication |
| Signed-in app user | `authentication: "idp"`, `accessToken` | Enable IdP User Authentication |
| Public data stream without login or credentials | `authentication: "anonymous"` | Allow Anonymous |

Basic and IdP can both be enabled on the same Cloudgate channel; each connection
uses one of them. Allow Anonymous makes that channel public.

### Basic authentication — no user login required

Select `authentication: "basic"` for custom apps using channel credentials,
independent of the app user's login. This is required when upgrading from the
previous default:

```bash
# .env
VITE_CLOUDGATE_WS_USER=yourUser
VITE_CLOUDGATE_WS_PASSWORD=yourPassword
```

```js
import { createCloudgateWebSockets } from "@cloudgatedevs/cloudgate-client-react";

export const sockets = createCloudgateWebSockets({
  authentication: "basic",
  baseUrl: import.meta.env.VITE_CLOUDGATE_API_URL,   // https://acme.cloudgate.dev
  environment: import.meta.env.VITE_ENVIRONMENT,     // sbx | prod
  username: import.meta.env.VITE_CLOUDGATE_WS_USER,
  password: import.meta.env.VITE_CLOUDGATE_WS_PASSWORD,
});

// Multiple channels, same credentials:
const a = sockets.connect("table-session", {
  filter: `"Id":${sessionId}`,               // server-side payload filter
  onMessage: (payload) => refetchSession(),
});
const b = sockets.connect("order-items", {
  filter: `"table_session_id":${sessionId}`,
  onMessage: (payload) => refetchOrders(),
  onStatus: (s) => console.log("order-items:", s),
});

// Later:
sockets.disconnect(a);   // one subscription
sockets.disconnectAll(); // all of them (manager stays usable)
sockets.dispose();       // all of them, permanently
```

Basic credentials in a browser app are visible to its visitors, including when
configured with Vite env variables. Use this mode for streams those visitors
are allowed to receive.

### IdP authentication — use the signed-in app user

Pass the app's existing `createCloudgateAuth` instance through a token callback:

```js
const userSockets = createCloudgateWebSockets({
  baseUrl: import.meta.env.VITE_CLOUDGATE_API_URL,
  environment: import.meta.env.VITE_CLOUDGATE_API_ENV,
  authentication: "idp",
  accessToken: () => auth.ensureAccessToken(),
});

const key = userSockets.connect("orders", {
  onMessage: (payload) => updateOrders(payload),
  onStatus: (status) => console.log(status),
});

// Close user subscriptions when the app signs out. Subscribe again after login.
const stopWatchingAuth = auth.subscribe(session => {
  if (!session) userSockets.disconnectAll();
});
// On app teardown: stopWatchingAuth(); userSockets.dispose();
```

`accessToken` accepts a token string or a synchronous/asynchronous callback.
Prefer the callback: it is read on every reconnect, and `ensureAccessToken()`
refreshes expired or expiring tokens without redirecting to login.
Use an **IdP app-user access token** from the same workspace, not a management
token or refresh token. The WebSocket manager itself never starts a login flow.

The client sends `{"type":"authenticate","token":"…"}` as its first message.
Tokens are never added to the WebSocket URL. The status is `authenticating`
until the server replies with `{"type":"authenticated"}`, then becomes `open`.
The acknowledgement is consumed by the SDK and does not reach `onMessage`.
The server closes an expired-token connection; the reconnect reads a fresh token.
If a token is missing or rejected, retries are bounded by `reconnect.maxAttempts`.
There is no fallback to Basic or anonymous access after an IdP failure.

### Anonymous access — no login or credentials

```js
const publicSockets = createCloudgateWebSockets({
  baseUrl: import.meta.env.VITE_CLOUDGATE_API_URL,
  environment: import.meta.env.VITE_CLOUDGATE_API_ENV,
  authentication: "anonymous",
});
publicSockets.connect("public-updates", {
  onMessage: (payload) => updatePublicStream(payload),
});
```

Explicit Basic or anonymous mode ignores any `accessToken` callback, so neither
depends on a user session. Omitting `authentication` always selects IdP.
A missing session fails without falling back to Basic or anonymous.

Notes:

- Use `wss://` (or an HTTPS base URL) outside local development.
- IdP identifies who may connect to the channel. It does not make its messages
  user-specific; the optional `filter` is not an access-control rule.
- `connectionTimeoutMs` includes token lookup and opening the socket (default
  15 seconds). `authenticationTimeoutMs` bounds the IdP acknowledgement wait
  (default 10 seconds).
- Status values: `connecting`, `authenticating` (IdP only), `open`, `closed`,
  `reconnecting`, `failed`.
- `baseUrl` accepts a **function** when the gateway is only known at runtime
  (e.g. it arrives via a QR code): `createCloudgateWebSockets({ baseUrl: () => getStoreBase(), ... })`.
  The function is re-read on every (re)connect, and connects are skipped
  while it returns `null`.
- If `baseUrl` already ends in `/sbx` or `/prod`, that environment is used
  automatically; an explicit `environment` option overrides it.
- JSON frames are parsed before reaching `onMessage`; non-JSON frames are
  delivered as raw strings.
- Connecting the same channel + filter twice reuses the socket and just
  replaces the handler.
- In Node < 22 pass a `WebSocket` implementation (e.g. the `ws` package):
  `createCloudgateWebSockets({ ..., WebSocket: WS })`.

## Require login (IdP auth)

The package also ships the hosted-login session flow used across Cloudgate
apps. Set `VITE_REQUIRE_LOGIN=true` and unauthenticated visitors are redirected
to the IdP login page **before the page loads** — the current URL is passed as
`returnUrl` at redirect time, so there is nothing to configure for it.

```bash
VITE_REQUIRE_LOGIN=true
VITE_IDP_BASE_URL=https://idp.cloudgate.dev
VITE_IDP_TENANCY_NAME=acme     # optional — falls back to ?idp_tenant= or the subdomain
```

```js
// src/services/auth.js — create once, import everywhere
import { createCloudgateAuth } from "@cloudgatedevs/cloudgate-client-react";

export const auth = createCloudgateAuth({
  idpBaseUrl: import.meta.env.VITE_IDP_BASE_URL,
  tenancyName: import.meta.env.VITE_IDP_TENANCY_NAME,
  requireLogin: import.meta.env.VITE_REQUIRE_LOGIN,
});
```

```js
// src/main.jsx — gate the page load
import { auth } from "./services/auth.js";

auth.init().then((session) => {
  if (auth.requireLogin && !session) return; // browser is redirecting to login
  ReactDOM.createRoot(document.getElementById("root")).render(<App />);
});
```

`init()` does the whole dance: it consumes the `?access_token=…` /
`?refresh_token=…` params the IdP appends on the way back (and cleans them out
of the address bar), otherwise restores the stored session from
`localStorage`, silently refreshes an expired token via
`POST {idpApiUrl}/api/idp/{tenant}/Refresh`, and only then — when
`requireLogin` is on and no session could be established — redirects to
`{idpBaseUrl}/idp/{tenant}/login?returnUrl={current page}`.

After boot:

```js
auth.isAuthenticated();  // boolean
auth.getUser();          // { id, displayName, email, claims } from the JWT
auth.getAccessToken();   // valid token or null
auth.logout();           // clear session (+ redirect back to login by default)
```

To send the user's bearer token on gateway calls, pass headers as a function —
it's evaluated per request, so it always uses the current token:

```js
const cloudgate = createCloudgateClient({
  baseUrl: import.meta.env.VITE_CLOUDGATE_API_URL,
  environment: import.meta.env.VITE_ENVIRONMENT,
  headers: () => auth.authHeader(), // Authorization: Bearer … when signed in
});
```

## Embedded developer workspace

The React backoffice includes a compact **Developers** bar. An IdP user with `backoffice.developer.access` can open it after linking
an ABP account for the same Cloudgate project in their profile. The SDK owns the bar, frame lifecycle,
link recovery and `client.developerWorkspace.open({ returnUrl })` launch API. Pass `developerMode={false}`
to `CloudgateBackoffice` to omit the bar. No additional SDK package is required.

Cloudgate supplies an icon rail for **Build**, **API**, **Databases**, **WebSockets** and **Schedules**
inside `/developer`. New sessions start on the Build placeholder; API opens API Overview directly.
The overview links to workflow details where permitted. There are no secondary navigation menus.
This requires the matching hub and backend update.

Configure `projectPath` (or the template's `VITE_CLOUDGATE_API_PROJECT`) to focus the catalogue and
controller-owned resources on one controller. The server validates and retains this scope throughout
the session; invalid or inaccessible controllers fail without falling back to all controllers.
Use `*` explicitly for all controllers; this applies to Build MCP reads, edits and sandbox tests,
subject to the linked account's permissions. Empty configuration is rejected. Release bindings
do not override this setting. When using `*`, API clients must use each selected controller's real path.
WebSockets are tenant-shared and labeled accordingly. Tenant-wide test recordings are unavailable
in a focused session. Controller selection in developer mode does not change your saved Hub selection.
Launching uses the IdP token to obtain a one-use code. Only the hub frame redeems it for a scoped ABP
token; the parent app never receives that token. The ABP user's existing permissions apply and the
server blocks project switching and account administration. Normal backoffice settings keep using
IdP back-office permissions. Minimize preserves the frame and unsaved work.
Sessions last 20 minutes and must then be reopened. Save workflow changes before ending the session.

The app URL must be in the tenant's IdP allowed redirect URLs. The configured hub origin must be
allowed by backend CORS, and the hub deployment must allow the app to frame `/developer` through its
`Content-Security-Policy: frame-ancestors` policy. Use the hub built for that backend; an unrelated
dedicated server selected in the normal hub is intentionally ignored by developer mode.

## App workflow setup

Apps that pass their `template.json` as `CloudgateBackoffice` metadata get an **App workflows** check
in the back office when developer mode is enabled and the user has `backoffice.developer.access`.
Metadata must include the catalogue `id` and `workflows.file`. The server loads the trusted package
from its configured App Store catalogue; browser-supplied URLs, SQL and workflow bundles are not accepted.

The check identifies missing, inactive or unpublished actions, available package updates and workflows
awaiting production release. **Set up workflows** / **Manage workflows** opens the action list, package
version and target controller. Import and update require an explicit confirmation, a linked Cloudgate
account with the necessary resource permissions, and a current review. Connection and permission errors
are shown separately from missing workflows. An older backend reports that workflow setup is unavailable.

Imports prepare workflows in sandbox using Cloudgate's existing release process. Existing databases,
their data and WebSocket credentials are preserved; matching workflow definitions (including custom edits)
are replaced. Database migrations need a separate review. Production releases still require approval in
**Developers**. This operation does not build or publish the website. If `projectPath` is blank or `*`,
the catalogue's controller path is proposed and the dialog explains the required env change.

For a custom setup UI, use the same native IdP API through the SDK:

```js
const review = await client.workflowSetup.status(metadata);
// After the user reviews the target/actions and explicitly confirms:
const result = await client.workflowSetup.apply(metadata, {
  revision: review.revision,
  confirmOverwrite: true,
});
```

Setup records the installed package fingerprint for future update detection. Older/manual installs without
that record are checked for missing actions and can be updated explicitly; their version is shown as unknown.

## AI agents in the back office

Cloudgate AI agents (the tenant's **AI Agents** in the hub) appear in every SDK back office as icons in the dark
bottom bar, next to **Build with AI**. Hovering an icon shows the agent's name and the badge above it counts
that agent's unread messages. Clicking an icon opens an animated chat bubble above the bar. The bubble is the
agent's normal Cloudgate chat group: findings arrive there as cards with *Handled*, *Dismiss*, *Reply* and, for
approvers, *Approve & run*; scheduled reports arrive as messages; and anything typed is answered by the agent in
the same chat. There is no separate private agent chat. New warning and critical findings also raise a toast.

The icons appear only when all of these hold: the app passes `agents` (default `true`) to `CloudgateBackoffice`,
the user's role has `backoffice.agents.access`, the user linked a Cloudgate account in their profile, and that
account holds the hub's AiAgents permission. Chat additionally needs the hub Chat permission and membership of
the agent's chat group (managed under the agent's **Chat** tab in Cloudgate). Every call runs on the server as
the linked account, so the app never receives a hub token, and only agent chats of the app's tenant are
reachable. Users without the developer bar get the same dark bar holding only the agents. Pass `agents={false}`
to omit them. Agents are tenant-wide, so the sandbox and production apps of one tenant see the same agents.

**Attaching an agent.** Drag an agent's icon from the bar onto the page. Everything that names its workflow is
highlighted; dropping the agent on one opens *Watch settings*: an instruction ("what to look for and what to do"),
the Sandbox and Production switches, and *Save instructions*. This is the same whole-workflow watch the hub
creates, so it shows in both places and survives republishing. Mark an element as a drop target by spreading
`agentWatchProps` onto it: a data component names the route that loads it, an action names the route it calls.

```jsx
import { agentWatchProps } from '@cloudgatedevs/cloudgate-client-react/react';
<DataTable feed="orders/list" columns={columns} loadRows={loadRows} />
<Button {...agentWatchProps({ route: 'deposits/create', method: 'POST', label: 'Create deposit' })}>Create deposit</Button>
```

The dialog offers two ways for the agent to look. **When this runs** watches every run of the workflow and suits
actions: a create runs whoever triggers it. **On a schedule** suits reads, which otherwise only run when someone
opens the page: the agent replays the page's own request on a cadence (every 15 minutes up to weekly), judges the
result against the instruction, and alerts everyone in its chat only when the condition is met. Reads default to
a schedule and actions to a watch. A scheduled check runs in the app's environment, needs the agent's Testing
tools (the dialog asks before adding them), and has **Run now** to try an instruction at once. A workflow that
starts with an IdP sign-in check is run as the app user who created the schedule: the server issues a five-minute
app token for that user at each run, never stores it, and stops issuing it if the user is deactivated, unlinked
or loses `backoffice.agents.access`. After saving, the dialog tries the request once and says whether the
workflow answered.

Elements that declare nothing are targets too: while dragging, the table, card, tile or button under the pointer
lights up. The SDK records distinct page requests, including concrete route parameters and query filters.
If the widget's label does not identify its source, the dialog offers the workflows the page actually called
without silently selecting an unrelated one. Choose its workflow and the requests to check together (up to 20
GET requests). One scheduled check evaluates all selected responses; failed requests are not treated as zero.
For a shared response, name the relevant fields or calculation in the instructions. Each widget keeps its own
schedule and instructions, including when several widgets share one workflow. No widget-specific app code or
summary endpoint is required. This needs the server's `web_agent_widget_requests` migration and request-group
support; older servers show an update requirement instead of silently discarding inputs. Declaring a route is
still optional; it removes the
guesswork and also lets the element show which agent watches it. Watched elements show the
agent's small portrait, and the eye button in an agent's chat bubble lists what it watches, with edit and a
click-to-pick alternative to dragging. Saving a watch needs the linked account's AiAgents.Approve permission,
because prescribed actions run on their own; only workflows of the app's own controllers can be attached.

Live updates arrive on the existing IdP notification socket as `agentsChanged` frames, with polling as the
fallback. `useAgents()` exposes the same state to application pages (`agents`, `counts`, `attention`,
`openChat(agentId)`, `closeChat()`), and `client.agents` is the platform client (`overview`, `attention`,
`acknowledge`, `dismiss`, `reopen`, `approve`, `chatMessages`, `chatThread`, `chatSend`, `chatRead`,
`watchResolve`, `watchList`, `watchSet`, `watchScheduleSet`, `watchScheduleDelete`, `watchScheduleRun`).
`ToastProvider`/`useToast()` are exported for application use as well. This requires the matching backend update
(`api/idp/{tenant}/agents/*` and the `backoffice.agents.access` permission migration).

## Tests

```bash
npm test
```

Runs `node --test` for the platform clients, authentication integration,
back-office permissions, widgets, documentation CLI/MCP and re-exported core helpers.

## Publishing (maintainers)

Publish core changes from `client` first when this release requires a new core version.
Update this package's core dependency, run `npm install` and `npm test`, then publish
from `client-react`. The `prepack` hook builds the React bundles, styles and widget manifest.

```bash
npm login            # as a member of the @cloudgatedevs org
npm publish          # publishConfig.access is already "public"
```

## License

MIT © Cloudgate Devs

### IdP role management

The shared back office includes **Administration → People & access → Roles** at `/roles`.
The role editor has a searchable permission tree covering every current menu, with separate
view and action grants. **Select all**, **Read only** and **Clear** provide starting points.
An active app user with the appropriate role-management permissions can edit any role,
including the built-in `User`, `Contributor` and `Admin` roles. Their names cannot be renamed
or deleted. Assigned custom roles cannot be deleted, renames update existing assignments,
and users cannot change their own role assignment.

| Role | Initial back-office permissions |
| --- | --- |
| Admin | All 40 permissions |
| Contributor | Read access plus media upload/delete, branding, theme and email-template editing |
| User and custom roles | None |

These are editable defaults, not role-name exceptions. A User with **Select all** has the same
back-office capabilities as Admin. For a demo, edit User, choose **Read only**, then save:
menus remain available while changes are disabled in the UI and denied by the APIs.
Personal profile/account settings remain available to each signed-in user. Developer workspace
access also requires a linked Cloudgate account and its existing ABP permissions.

Use `canAccessBackoffice(profile)` for public-header links, and `usePermissions().can(key)` in
React pages. `BACKOFFICE_PERMISSIONS` supplies named constants. Custom navigation entries may
specify `permission`; custom application APIs must enforce their own corresponding grants.
All back-office permissions require `backoffice.access`. Permissions are returned in
`profile.rolePermissions`; a missing permission is denied, including on older servers.

Use `platform.roles.list()`, `.create({ name, permissions })`, `.update({ id, name, permissions })`
and `.delete(id)`, and `platform.users.setRole(userId, roleName)` for your own UI. For a built-in
role with no backing row, omit `id` from `.update()` and use its canonical name. The server returns
`{ items: [{ id, name, isDefault, userCount, permissions }] }` for the list and the saved role for
create/update. Permission pairs are `{ key, value }` strings. Reserved `backoffice.*` keys
control platform actions; other custom keys retain application-defined meanings.
`platform.roles.options()` returns role names for users with role-assignment permission,
without requiring permission to view the role configuration.

These methods call the native `/api/idp/{tenancyName}/admin/roles/*` and
`/api/idp/{tenancyName}/admin/users/set-role` endpoints with the current IdP bearer. They require
the corresponding Cloudgate backend update, and never use an ABP token, a linked account,
a workflow or a client-supplied tenant ID. Role changes apply across the tenant's applications.
API authorization uses current database grants immediately; refresh the app to update its menus.
Deploy the backend and `20260925190000_Seed_Idp_Backoffice_Permissions` migration before the SDK.
The migration adds missing built-in roles/permissions across existing tenants, preserves custom
permissions and explicit denials, and does not overwrite subsequent role edits. New tenants are
seeded during creation. Saving an empty permission list explicitly revokes all back-office access.

### Fonts

Theme settings include 14 self-hosted font families, a system font option, and
separate body/heading choices. Font selections also work in the launcher and
Cloudgate web-app settings, including template rollout defaults. See
[App fonts](docs/fonts.md) for setup, deployment order and custom-page CSS tokens.

### Colour palettes

Administration → Theme includes eight coordinated colour palettes, previews in
light/dark/system mode, and a named custom palette editor. Palettes set the primary,
secondary, workspace tint, success, warning, error and information colours. Custom
palettes remain available when switching presets; Save changes applies the theme
to that app and environment. The Widget Library offers the same palettes for
temporary previews. Existing primary and secondary colours remain intact.

The platform entry exports `PALETTE_PRESETS`, `PALETTE_COLOR_KEYS`,
`paletteVariables(values, dark)` and `parseCustomPalette(value)` for integrations.
Use the matching Cloudgate backend before publishing this SDK update: it accepts
the additional `theme_*` colour fields and validates `theme_custom_palette` as a
bounded `{name, colors}` JSON string. These use existing appearance storage and
revision checks, so no database migration is required for palettes.

### Account menu and security

The header account menu includes Profile, Settings, About and Log out, with the signed-in role beside the name. Account Settings (`/account/settings`) shows email confirmation and manages IdP authenticator 2FA, including QR/manual setup, recovery-code replacement and disabling with proof. These APIs use the user's IdP session, without a linked ABP account.

Use `platform.accountSecurity.get()`, `beginSetup()`, `confirmSetup(code)`, `disable(code)` and `regenerateRecoveryCodes(code)` in your own UI. Successful enable/disable responses replace this browser's session; other sessions must sign in again. Recovery codes are returned only when generated and must be saved by the user.

Deploy the matching Cloudgate account-security migration/backend and Hub sign-in changes first. An older server shows an unavailable message; the UI never treats missing status as verified or enabled. Headless launcher integrations can pass `initialize({ onTwoFactorRequired })` and complete the protected challenge using `completeTwoFactorLogin`. The React provider handles this automatically. Setup keys and recovery codes stay in component memory, and the QR image is generated on Cloudgate without an external QR service.

## Public website and back office

Pass `basePath="/backoffice"` and `publicHome={<Home />}` to `CloudgateBackoffice` inside your
BrowserRouter to serve a website at `/` alongside the protected back office.
Application routes and navigation remain relative to the back office (for example `/orders`
opens `/backoffice/orders`). `useCloudgate().backofficePath()` builds links to shared screens.
Existing integrations that omit these props retain their root-mounted workspace.

The back-office header includes **View website**, which opens the app's root (`/`) in the
same tab. It also works when your application owns the root page outside `CloudgateBackoffice`.
On mobile, the link appears as a globe icon.

The shared Settings screen saves **Enable public website** and **Website access** per web app
and environment. Choose **Everyone** for anonymous browsing or **Signed-in users** for an app
such as a wallet or member portal. Signed-in users need an active app account, not back-office
permissions. Disabling the website sends visitors to the back office, where role permissions
still apply. Existing installations default to Everyone; no data migration is needed.

The stored flags are `enable_public_website` and `require_public_website_login` (string booleans).
Deploy the updated Cloudgate server and SDK together before enabling required sign-in.
Public bootstrap reads only appearance and registration policy without sending a bearer token;
changes require `backoffice.settings.edit` through the existing IdP endpoint with revision checks.
Branding resets preserve both website access settings. The public header can use `useSettings().allowSelfRegistration`,
`client.signupUrl(returnUrl)`, and `canAccessBackoffice(profile)`. Back-office sign-in
returns to the requested deep link. Update the server to include `GET /api/idp/{tenant}/website`.

Add customer-facing pages through `publicRoutes` (React Router `Route` elements). They share
the website access gate and preserve their path, query and hash through hosted sign-in:

```jsx
<CloudgateBackoffice client={client} basePath="/backoffice" publicHome={<Home />}
  publicRoutes={<Route path="/wallet/*" element={<Wallet />} />}>
  <Route index element={<AdminDashboard />} />
</CloudgateBackoffice>
```

Keep customer pages inside this route group so the access setting covers them. Website
content does not mount until settings and the required session/profile have loaded; failed
checks offer retry. Signing out returns to `/` and requires sign-in again when configured.
Expired or rejected sessions show a recovery screen with **Sign out** and **Sign in again**
instead of redirecting without explanation. Signing in again preserves the requested URL;
signing out clears the stored session. Website configuration and connection failures also
offer **Sign out**, and missing app identity is reported as **Website not configured**.
This gates page rendering; application APIs must still enforce authentication, tenant and
record ownership, including for wallet data. Self-registration remains a separate tenant policy.

## App gateway proxy discovery

`createCloudgatePlatform` can discover an app's server-side workflow proxy from the existing `gatewayUrl`, `tenancyName`, `webAppId` and `environment`. Keep the normal workflow gateway host in `gatewayUrl`; the SDK reads the app's public `website` settings and, when `gatewayProxy.enabled` is true, derives `/api/app-proxy/{tenant}/{appId}/{environment}/...` on that host. Published app identity takes precedence over build defaults.

Configure the key and secret in Cloudgate's Web app settings → API proxy. Workflow requests from the browser send the user's bearer token; Cloudgate adds the HMAC signature on the server. Do not put these signing credentials in browser environment variables. Native IdP calls continue to use `apiUrl` directly.

Discovery is cached for 30 seconds per app/environment. A failed settings request stops the workflow call rather than falling back to direct access. Older servers that omit `gatewayProxy` retain direct routing. Explicit proxy base URLs are also supported for compatibility and never use browser-side signing. This capability requires the backend app-proxy migration and API deployment.
