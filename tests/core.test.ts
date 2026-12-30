import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWhatsappUrl,
  DEFAULT_DESTINATION,
  DESTINATION_ORDER,
  FORM_DESTINATION_OPTIONS,
  formatQuoteMessage,
} from '../shared/quoteMessage.ts';
import {
  DESTINATION_GUIDES,
  EDITORIAL_STAYS,
  FEATURED_DESTINATIONS,
  LIKE_FOR_LIKE_DIFFERENTIATOR,
  PERKS_POLICY_LINE,
} from '../src/config/content.ts';
import { IMAGES_MANIFEST } from '../src/config/media.ts';
import { contrastRatio } from '../src/utils/formatters.ts';

test('Destinations follow exact 10-card order and group labels with zero prices', () => {
  const expectedOrder = [
    'Singapore',
    'Japan',
    'Goa',
    'Himachal',
    'Thailand',
    'Bali',
    'UAE',
    'Maldives',
    'Rajasthan',
    'Kerala',
  ];
  assert.deepEqual([...DESTINATION_ORDER], expectedOrder);
  assert.deepEqual(
    FEATURED_DESTINATIONS.map((d) => d.name),
    expectedOrder
  );
  assert.equal(DEFAULT_DESTINATION, 'Singapore');
  assert.deepEqual([...FORM_DESTINATION_OPTIONS], [
    ...expectedOrder,
    'Another destination',
  ]);

  const intl = FEATURED_DESTINATIONS.filter(
    (d) => d.groupLabel === 'International favourites'
  ).map((d) => d.name);
  const india = FEATURED_DESTINATIONS.filter(
    (d) => d.groupLabel === 'India, done properly'
  ).map((d) => d.name);
  assert.deepEqual(intl, [
    'Singapore',
    'Japan',
    'Thailand',
    'Bali',
    'UAE',
    'Maldives',
  ]);
  assert.deepEqual(india, ['Goa', 'Himachal', 'Rajasthan', 'Kerala']);
});

test('Destination guides & editorial stays exclude prices and unverified perks', () => {
  assert.equal(DESTINATION_GUIDES.length, 10);
  for (const guide of DESTINATION_GUIDES) {
    assert.equal(guide.hotelsAndStays.note, PERKS_POLICY_LINE);
    assert.ok(!JSON.stringify(guide).includes('₹'));
    assert.ok(!/for two|indicative/i.test(JSON.stringify(guide)));
    assert.ok(guide.visaAndPractical.indianDepartureNote.length > 0);
    assert.ok(guide.visaAndPractical.dietaryNote.length > 0);
  }

  for (const stay of EDITORIAL_STAYS) {
    assert.equal(stay.perksLine, PERKS_POLICY_LINE);
    assert.ok(!/USA|Canada|Australia|Europe/i.test(stay.location));
    assert.ok(!stay.description.includes('₹'));
  }

  assert.ok(LIKE_FOR_LIKE_DIFFERENTIATOR.includes('Free like-for-like price check'));
});

test('formatQuoteMessage produces exact template and omits empty lines', () => {
  const full = formatQuoteMessage({
    referenceId: 'FD-20261227-ABCD',
    name: 'Aarav Mehta',
    destination: 'Singapore',
    mode: 'hotel',
    hotelOrLink: 'Raffles Singapore',
    dates: '14–18 Jun',
    nights: 4,
    adults: 2,
    children: 1,
    budget: 'Luxury',
    notes: 'Jain breakfast preferred',
  });

  const expected = [
    'Hello Finer Detours, I would like a quote.',
    'Ref: FD-20261227-ABCD',
    'Name: Aarav Mehta',
    'Destination: Singapore',
    'Hotel/link: Raffles Singapore',
    'Dates: 14–18 Jun · 4 nights',
    'Travellers: 2 adults, 1 children',
    'Budget: Luxury',
    'Notes: Jain breakfast preferred',
    'Please compare like-for-like (same room, breakfast, taxes, cancellation) and share my quote here.',
  ].join('\n');

  assert.equal(full, expected);

  const previewEmpty = formatQuoteMessage({
    name: '',
    destination: 'Singapore',
    mode: 'trip',
    dates: '',
    nights: 4,
    adults: 2,
    children: 0,
    budget: '',
    notes: '',
  });
  assert.ok(!previewEmpty.includes('Ref:'));
  assert.ok(!previewEmpty.includes('Name:'));
  assert.ok(previewEmpty.includes('Hotel/link: Help me choose'));
  assert.ok(previewEmpty.includes('Budget: Please advise'));
  assert.ok(previewEmpty.includes('Notes: -'));

  const waUrl = buildWhatsappUrl('919876543210', full);
  assert.equal(
    decodeURIComponent(waUrl.split('?text=')[1]),
    full
  );
});

test('IMAGES_MANIFEST covers all active assets with attribution', () => {
  assert.ok(IMAGES_MANIFEST.length >= 10);
  for (const entry of IMAGES_MANIFEST) {
    assert.ok(entry.attribution.length > 0);
    assert.ok(entry.licence.length > 0);
  }
});

test('WCAG AA contrast ratios hold for canvas, stone, forest, and #202b2a wordmark', () => {
  assert.ok(contrastRatio('#202b2a', '#F6F1E8') >= 4.5);
  assert.ok(contrastRatio('#202b2a', '#E9E1D5') >= 4.5);
  assert.ok(contrastRatio('#1A1A1A', '#F6F1E8') >= 4.5);
  assert.ok(contrastRatio('#4A4540', '#FFFFFF') >= 4.5);
  assert.ok(contrastRatio('#123F36', '#F6F1E8') >= 4.5);
  assert.ok(contrastRatio('#FFFFFF', '#123F36') >= 4.5);
});

test('Zero image reuse across all 10 destination cards and 6 editorial stays', () => {
  const paths = [
    '/images/hero-desktop',
    ...FEATURED_DESTINATIONS.map((d) => d.imageAsset.basePath),
    ...EDITORIAL_STAYS.map((s) => s.imageAsset.basePath),
  ];
  assert.equal(new Set(paths).size, paths.length);
});

test('Departure city appears only when set and supplier names stay hidden', async () => {
  const { PLANNING_SERVICES, GST_PAYMENT_FAQS } = await import(
    '../src/config/content.ts'
  );
  const withCity = formatQuoteMessage({
    name: 'Aarav',
    destination: 'Japan',
    departureCity: 'Mumbai',
    mode: 'trip',
    dates: 'Oct',
    nights: 7,
    adults: 2,
    children: 0,
  });
  assert.ok(withCity.includes('\nDeparture: Mumbai\n'));

  const withoutCity = formatQuoteMessage({
    name: 'Aarav',
    destination: 'Japan',
    mode: 'trip',
    dates: 'Oct',
    nights: 7,
    adults: 2,
    children: 0,
  });
  assert.ok(!withoutCity.includes('Departure:'));

  const publicCopy = JSON.stringify({ PLANNING_SERVICES, GST_PAYMENT_FAQS });
  assert.ok(!/TripJack|TravClan|\[Placeholder|\[X\]/i.test(publicCopy));
  assert.ok(GST_PAYMENT_FAQS.some((f) => /GST/i.test(f.question)));
});
