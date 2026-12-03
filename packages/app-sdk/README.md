# Cloudgate App SDK

`@cloudgatedevs/cloudgate-app` provides the shared Cloudgate platform APIs without
a back-office layout, widget library or global stylesheet. Its platform source is
shared with the business SDK in this repository. It depends only on the core client.

```js
import { createCloudgatePlatform } from '@cloudgatedevs/cloudgate-app';
const client = createCloudgatePlatform({ idpBaseUrl, apiUrl, gatewayUrl, tenancyName, webAppId, environment: 'sbx' });
await client.initialize();
```

The framework-independent entry needs no React or router. Optional React integration:

```jsx
import { CloudgateAppProvider, CloudgateOwnerAccess, CloudgateOwnerBar } from '@cloudgatedevs/cloudgate-app/react';
import '@cloudgatedevs/cloudgate-app/styles.css';
<CloudgateAppProvider client={client}>
  {isOwnerRoute ? <CloudgateOwnerAccess returnPath="/" /> : <><YourPublicApp /><CloudgateOwnerBar /></>}
</CloudgateAppProvider>
```

Use `useCloudgateApp()` for profile, loading/error, signIn/signOut and permission checks.
Mount `CloudgateOwnerAccess` at `/backoffice` in your own route handling. Visitors see
no Cloudgate bar. The owner signs in there, returns to the public website, and sees
the owner bar. Ordinary signed-in customers see no owner controls. Both
`backoffice.access` and developer or agents access must be granted. The app's own
mobile navigation is independent. `CloudgateTools` is also available as an inline
launcher when a custom owner interface needs it.
Controls appear only for app users with the existing developer or agent grant; server
checks still enforce linked-account access. Account linking runs in the panel. Guest
pages can remain public. The optional stylesheet is scoped to the tools and does not
alter app fonts, colors, navigation or layout. Larger controls load only when opened.
Agent chat polls only while its panel is open. Building uses Cloudgate's hosted workspace.

No widget gallery, business screens, charts, editors, Tailwind or React Router are
installed by this package. Use the business SDK when those features are appropriate.
SDK updates require a server supporting this package's identity; older servers can
still launch the workspace, but must not offer a replacement business SDK update.

Maintainers: `node scripts/build-app-sdk.mjs` from the repository root builds this
package from the single maintained `src/platform` implementation. Pack and publish
from `packages/app-sdk`. Test the tarball in templates before publishing a stable release.
