import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_BACKOFFICE_FEATURES } from './features.js';
import { PLATFORM_NAV } from './components/navConfig.jsx';
import { scopedBackofficePath } from './routing.js';
const Context = createContext(null);
export function CloudgateProvider({ client, metadata = {}, navigation = PLATFORM_NAV, children, basePath = '', publicWebsite = false, features = DEFAULT_BACKOFFICE_FEATURES }) {
  const [identity, setIdentity] = useState(null);
  useEffect(() => {
    let active = true;
    setIdentity(null);
    client.resolveAppIdentity().then(value => { if (active) setIdentity(value); }).catch(() => {});
    return () => { active = false; };
  }, [client]);
  const value = useMemo(() => ({ client, metadata, navigation, identity, basePath, publicWebsite, features,
    backofficePath: path => scopedBackofficePath(basePath, path) }), [client, metadata, navigation, identity, basePath, publicWebsite, features]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useCloudgate() {
  const value = useContext(Context);
  if (!value) throw new Error('Wrap Cloudgate components in CloudgateProvider or CloudgateBackoffice.');
  return value;
}
