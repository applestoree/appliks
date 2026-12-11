import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampQuantity,
  normalizeE164Phone,
  roundCurrency,
  sanitizeId,
  BLUEPRINT_LIMITS,
} from '../src/lib/validation.ts';
import {
  filterAndSortProducts,
  getEffectivePrice,
  getProductImages,
  getVariantGroupProducts,
} from '../src/features/catalog/catalog.utils.ts';
import type { Product } from '../src/features/catalog/catalog.types.ts';

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: 'prod_1',
    item_group_id: null,
    product_type: 'Audio',
    title: 'Sample Earbuds',
    color: 'Black',
    image_link: 'https://example.com/1.jpg',
    size: null,
    price: 499,
    description: 'Clean sound',
    brand: 'Acme',
    currency: 'MYR',
    sale_price: null,
    sale_price_effective_date: null,
    availability: 'in_stock',
    condition: 'new',
    link: null,
    additional_image_links: null,
    mpn: null,
    gtin: null,
    google_product_category: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    last_synced_at: null,
    custom_label_0: null,
    custom_number_0: null,
    custom_data: null,
    ...overrides,
  };
}

test('normalizes Malaysian and international phone numbers to E.164', () => {
  assert.equal(normalizeE164Phone('012-345 6789'), '+60123456789');
  assert.equal(normalizeE164Phone('+60 12 345 6789'), '+60123456789');
  assert.equal(BLUEPRINT_LIMITS.REQUIRED_PHONE_PATTERN.test('+60123456789'), true);
  assert.equal(BLUEPRINT_LIMITS.REQUIRED_PHONE_PATTERN.test('12345'), false);
});

test('clamps quantities and rounds MYR totals safely without stock deduction', () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(150), 99);
  assert.equal(clampQuantity(3.9), 3);
  assert.equal(roundCurrency(19.99 * 3), 59.97);
  assert.equal(sanitizeId('abc/../123'), 'abc____123');
});

test('resolves sale prices, galleries, variant groups, and filter/sort correctly', () => {
  const p1 = makeProduct({
    id: 'p1',
    item_group_id: 'grp_1',
    title: 'Studio Buds Black',
    price: 500,
    sale_price: 420,
    additional_image_links: ['https://example.com/2.jpg', 'https://example.com/1.jpg'],
  });
  const p2 = makeProduct({
    id: 'p2',
    item_group_id: 'grp_1',
    title: 'Studio Buds Silver',
    color: 'Silver',
    price: 500,
    created_at: '2026-02-01T00:00:00Z',
  });
  const p3 = makeProduct({
    id: 'p3',
    product_type: 'Cases',
    title: 'Leather Case',
    brand: 'Vault',
    price: 150,
    created_at: '2026-03-01T00:00:00Z',
  });

  assert.equal(getEffectivePrice(p1), 420);
  assert.equal(getEffectivePrice(p2), 500);
  assert.deepEqual(getProductImages(p1), ['https://example.com/1.jpg', 'https://example.com/2.jpg']);
  assert.equal(getVariantGroupProducts([p1, p2, p3], p1).length, 2);

  const sorted = filterAndSortProducts([p1, p2, p3], {
    search: '',
    productType: '',
    brand: '',
    sort: 'price-asc',
  });
  assert.deepEqual(sorted.map((p) => p.id), ['p3', 'p1', 'p2']);

  const searched = filterAndSortProducts([p1, p2, p3], {
    search: 'silver',
    productType: '',
    brand: '',
    sort: 'featured',
  });
  assert.deepEqual(searched.map((p) => p.id), ['p2']);
});

test('persists and clears guest checkout profile in localStorage without auth', async () => {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
      dispatchEvent: () => true,
    },
    configurable: true,
  });

  const { readGuestProfile, saveGuestProfile, clearGuestProfile } = await import(
    '../src/lib/guest-profile.ts'
  );

  assert.deepEqual(readGuestProfile(), { displayName: '', email: '', phone: '' });

  const saved = saveGuestProfile({
    displayName: 'Aina Rahman',
    email: 'aina@example.com',
    phone: '012-345 6789',
  });
  assert.deepEqual(saved, {
    displayName: 'Aina Rahman',
    email: 'aina@example.com',
    phone: '+60123456789',
  });
  assert.deepEqual(readGuestProfile(), saved);

  clearGuestProfile();
  assert.deepEqual(readGuestProfile(), { displayName: '', email: '', phone: '' });
});

