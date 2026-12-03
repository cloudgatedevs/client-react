import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBackofficeFeatures, backofficeFeatureEnabled, filterFeatureNavigation } from '../src/react/features.js';

test('business feature selection filters complete navigation groups and direct routes, while retaining the gallery route', () => {
  const features = normalizeBackofficeFeatures({ payments: false, messaging: false });
  assert.equal(backofficeFeatureEnabled('/cloudgate/payments/list', features), false);
  assert.equal(backofficeFeatureEnabled('smtp', features), false);
  assert.equal(backofficeFeatureEnabled('widgets/*', features), true);
  assert.equal(backofficeFeatureEnabled('profile', features), true);
  assert.deepEqual(filterFeatureNavigation([{ label: 'Payments', children: [{ to: '/cloudgate/payments' }] }, { to: '/profile' }], features), [{ to: '/profile' }]);
});
