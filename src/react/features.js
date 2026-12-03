/** Product scope is separate from authorization. Omitted flags preserve existing apps. */
export const DEFAULT_BACKOFFICE_FEATURES = Object.freeze({ analytics: true, logs: true, payments: true, people: true, messaging: true, media: true, branding: true, settings: true, notifications: true, wallet: true });
export function normalizeBackofficeFeatures(input = {}) {
  return Object.fromEntries(Object.entries(DEFAULT_BACKOFFICE_FEATURES).map(([key, value]) => [key, typeof input[key] === 'boolean' ? input[key] : value]));
}
export function featureForBackofficePath(path) {
  const value = String(path || '').replace(/^\/+/, '');
  if (/^(cloudgate\/payments|payments)(\/|$)/.test(value)) return 'payments';
  if (/^(users|roles|registration|sample-users)(\/|$)/.test(value)) return 'people';
  if (/^(smtp|email-template|app-notifications)(\/|$)/.test(value)) return 'messaging';
  if (/^(appearance|theme)(\/|$)/.test(value)) return 'branding';
  if (/^account\/wallet(\/|$)/.test(value)) return 'wallet';
  return ['analytics', 'logs', 'media', 'settings', 'notifications'].find(key => value === key || value.startsWith(`${key}/`));
}
export function backofficeFeatureEnabled(path, features = DEFAULT_BACKOFFICE_FEATURES) {
  const key = featureForBackofficePath(path);
  return !key || features[key] !== false;
}
export function filterFeatureNavigation(items, features) {
  return items.flatMap(item => {
    if (item.children) { const children = filterFeatureNavigation(item.children, features); return children.length ? [{ ...item, children }] : []; }
    return backofficeFeatureEnabled(item.to, features) ? [item] : [];
  });
}
