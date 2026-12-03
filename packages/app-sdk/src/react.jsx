import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { hasBackofficePermission, BACKOFFICE_PERMISSIONS as P } from '../../../src/platform/backoffice-permissions.js';

const Context = createContext(null);
const ControlPanel = lazy(() => import('./ControlPanel.jsx'));

/** Session integration only. This provider installs no router, theme or navigation. */
export function CloudgateAppProvider({ client, enabled = true, children }) {
  const [state, setState] = useState({ profile: null, loading: enabled, error: null });
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++generation.current;
    if (!enabled) { setState({ profile: null, loading: false, error: null }); return; }
    try {
      const profile = client.auth.isAuthenticated() ? await client.profile.get() : null;
      if (current === generation.current) setState({ profile, loading: false, error: null });
    } catch (error) {
      if (current === generation.current) setState({ profile: null, loading: false, error });
    }
  }, [client, enabled]);
  useEffect(() => {
    let active = true;
    setState({ profile: null, loading: enabled, error: null });
    if (!enabled) return undefined;
    const unsubscribe = client.auth.subscribe(() => { if (active) void refresh(); });
    client.initialize().then(() => { if (active) void refresh(); }, error => {
      if (active) setState({ profile: null, loading: false, error });
    });
    return () => { active = false; generation.current++; unsubscribe(); };
  }, [client, enabled, refresh]);
  const value = useMemo(() => ({ client, enabled, ...state, refresh,
    can: permission => hasBackofficePermission(state.profile, permission),
    signIn: () => client.login(window.location.href),
    signOut: async () => { await client.auth.logout({ redirectToLogin: false }); await refresh(); },
  }), [client, enabled, state, refresh]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCloudgateApp() {
  const value = useContext(Context);
  if (!value) throw new Error('Wrap app integration in CloudgateAppProvider.');
  return value;
}

/** Optional owner controls. No requests or tool panels mount without the relevant grant. */
export function CloudgateTools({ developer = true, agents = true, className = '', label = 'Build with AI' }) {
  const app = useCloudgateApp();
  const [open, setOpen] = useState(false);
  const canBuild = developer && app.can(P.DeveloperAccess);
  const canUseAgents = agents && app.can(P.AgentsAccess);
  if (!app.enabled || !app.profile || (!canBuild && !canUseAgents) || import.meta.env?.VITE_CLOUDGATE_BUILD_PREVIEW === 'true') return null;
  return <span className={`cg-app-tools ${className}`}>
    <button type="button" className="cg-app-launch" onClick={() => setOpen(true)} aria-haspopup="dialog">{canBuild ? label : 'Agents'}</button>
    {open && <Suspense fallback={<span role="status">Opening tools…</span>}>
      <ControlPanel app={app} developer={canBuild} agents={canUseAgents} onClose={() => setOpen(false)} />
    </Suspense>}
  </span>;
}

/** Mount at the app's owner entry route. Login returns here, then to the public site. */
export function CloudgateOwnerAccess({ returnPath = '/' }) {
  const app = useCloudgateApp();
  const permitted = app.can(P.DeveloperAccess) || app.can(P.AgentsAccess);
  useEffect(() => {
    if (!app.loading && permitted) {
      const destination = new URL(returnPath, window.location.origin);
      window.location.replace(destination.origin === window.location.origin && destination.pathname !== window.location.pathname ? destination.href : '/');
    }
  }, [app.loading, permitted, returnPath]);
  return <main className="cg-app-owner-entry"><h1>Website owner sign-in</h1>
    {!app.enabled ? <p>Connect this website to Cloudgate to enable owner access.</p>
      : app.loading ? <p role="status">Checking your account…</p>
        : app.error ? <><p role="alert">{app.error.message}</p><button type="button" onClick={app.refresh}>Try again</button></>
          : permitted ? <p role="status">Returning to your website…</p>
            : app.profile ? <><p role="alert">This account does not have owner tools for this website.</p><button type="button" onClick={app.signOut}>Sign out</button></>
              : <><p>Sign in to edit your website and use your Cloudgate agents.</p><button type="button" onClick={app.signIn}>Sign in</button></>}
    <a href={returnPath.startsWith('/') && !returnPath.startsWith('//') ? returnPath : '/'}>Back to website</a>
  </main>;
}

/** Owner-only bottom bar on the public website. Ordinary visitors see no bar. */
export function CloudgateOwnerBar() {
  const app = useCloudgateApp();
  const [error, setError] = useState('');
  const allowed = app.enabled && app.profile && (app.can(P.DeveloperAccess) || app.can(P.AgentsAccess));
  if (!allowed || import.meta.env?.VITE_CLOUDGATE_BUILD_PREVIEW === 'true') return null;
  return <><div className="cg-app-owner-space" aria-hidden="true" /><aside className="cg-app-owner-bar" aria-label="Website owner tools">
    <span>Owner mode</span><CloudgateTools /><span className="cg-app-owner-name">{app.profile.name || app.profile.email}</span>
    {error && <span role="alert">{error}</span>}<button type="button" onClick={() => app.signOut().catch(e => setError(e.message))}>Sign out</button>
  </aside></>;
}
