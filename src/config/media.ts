import type { ImageManifestEntry, ResponsiveImageAsset } from '../types';

export const MEDIA_ASSETS = {
  heroDesktop: {
    id: 'hero-desktop',
    basePath: '/images/hero-desktop',
    width: 1376,
    height: 768,
    alt: 'Sunlit coastal terrace overlooking turquoise sea and quiet limestone hills in golden afternoon light',
  } satisfies ResponsiveImageAsset,

  heroMobile: {
    id: 'hero-mobile',
    basePath: '/images/hero-mobile',
    width: 768,
    height: 960,
    alt: 'Warm sunlit coastal terrace overlooking calm turquoise waters',
  } satisfies ResponsiveImageAsset,

  destSingapore: {
    id: 'dest-singapore',
    basePath: '/images/dest-singapore',
    directSrc: '/images/dest-singapore.jpg',
    width: 1200,
    height: 900,
    alt: 'Lush waterfront courtyard terrace overlooking Marina Bay in Singapore at golden hour',
  } satisfies ResponsiveImageAsset,

  destJapanCard: {
    id: 'dest-japan-card',
    basePath: '/images/dest-japan-card',
    width: 720,
    height: 900,
    alt: 'Quiet wooden Kyoto machiya street framed by soft morning light and autumn maple leaves',
  } satisfies ResponsiveImageAsset,

  destJapanHero: {
    id: 'dest-japan-hero',
    basePath: '/images/dest-japan-hero',
    width: 1200,
    height: 800,
    alt: 'Traditional Kyoto cedar lane and warm wooden lanterns in golden early morning light',
  } satisfies ResponsiveImageAsset,

  destGoa: {
    id: 'dest-goa',
    basePath: '/images/dest-goa',
    directSrc: '/images/dest-goa.jpg',
    width: 1200,
    height: 900,
    alt: 'Quiet South Goa terracotta verandah overlooking coconut palms and calm sandy shore at sunset',
  } satisfies ResponsiveImageAsset,

  destHimachal: {
    id: 'dest-himachal',
    basePath: '/images/dest-himachal',
    directSrc: '/images/dest-himachal.jpg',
    width: 1200,
    height: 900,
    alt: 'Stone and timber Himalayan mountain retreat in Himachal overlooking misty pine valleys at sunrise',
  } satisfies ResponsiveImageAsset,

  destThailandCard: {
    id: 'dest-thailand-card',
    basePath: '/images/dest-thailand-card',
    width: 720,
    height: 900,
    alt: 'Clear Andaman waters and wooden longtail boats anchored off Krabi limestone cliffs',
  } satisfies ResponsiveImageAsset,

  destThailandHero: {
    id: 'dest-thailand-hero',
    basePath: '/images/dest-thailand-hero',
    width: 1200,
    height: 800,
    alt: 'Calm turquoise Andaman lagoon bordered by tropical headland at sunset in Krabi',
  } satisfies ResponsiveImageAsset,

  destBaliCard: {
    id: 'dest-bali-card',
    basePath: '/images/dest-bali-card',
    width: 720,
    height: 900,
    alt: 'Emerald terraced rice paddies and coconut palms around Ubud in soft morning mist',
  } satisfies ResponsiveImageAsset,

  destBaliHero: {
    id: 'dest-bali-hero',
    basePath: '/images/dest-bali-hero',
    width: 1200,
    height: 800,
    alt: 'Sunlit palm ridge and layered green river valleys in central Bali',
  } satisfies ResponsiveImageAsset,

  destUaeCard: {
    id: 'dest-dubai-card',
    basePath: '/images/dest-dubai-card',
    width: 720,
    height: 900,
    alt: 'Warm sandstone wind-tower courtyards in Al Fahidi heritage quarter, UAE',
  } satisfies ResponsiveImageAsset,

  destUaeHero: {
    id: 'dest-dubai-hero',
    basePath: '/images/dest-dubai-hero',
    width: 1200,
    height: 800,
    alt: 'Golden Arabian desert dunes stretching toward the horizon in late afternoon light',
  } satisfies ResponsiveImageAsset,

  destMaldivesCard: {
    id: 'dest-maldives-card',
    basePath: '/images/dest-maldives-card',
    width: 720,
    height: 900,
    alt: 'Shallow turquoise coral lagoon and weathered timber jetty in the Maldives',
  } satisfies ResponsiveImageAsset,

  destMaldivesHero: {
    id: 'dest-maldives-hero',
    basePath: '/images/dest-maldives-hero',
    width: 1200,
    height: 800,
    alt: 'Peaceful overwater lagoon horizon and sandy coral sandbank in the Maldives',
  } satisfies ResponsiveImageAsset,

  destRajasthanCard: {
    id: 'dest-india-card',
    basePath: '/images/dest-india-card',
    width: 720,
    height: 900,
    alt: 'Warm sandstone arches and serene lakeside haveli courtyard in Rajasthan',
  } satisfies ResponsiveImageAsset,

  destRajasthanHero: {
    id: 'dest-india-strip',
    basePath: '/images/dest-india-strip',
    width: 1200,
    height: 640,
    alt: 'Peaceful lakefront palace courtyard and calm hills at twilight in Rajasthan',
  } satisfies ResponsiveImageAsset,

  destKerala: {
    id: 'dest-kerala',
    basePath: '/images/dest-kerala',
    directSrc: '/images/dest-kerala.jpg',
    width: 1200,
    height: 900,
    alt: 'Traditional polished teak wood houseboat gliding quietly along calm emerald Kerala backwaters at dawn',
  } satisfies ResponsiveImageAsset,

  stayJapan: {
    id: 'deal-japan',
    basePath: '/images/deal-japan',
    width: 900,
    height: 600,
    alt: 'Quiet cedar garden courtyard and sliding shoji screens in a boutique Japanese stay',
  } satisfies ResponsiveImageAsset,

  stayBali: {
    id: 'deal-bali',
    basePath: '/images/deal-bali',
    width: 900,
    height: 600,
    alt: 'Open-air stone cliffside terrace overlooking Indian Ocean waves in Uluwatu, Bali',
  } satisfies ResponsiveImageAsset,

  stayThailand: {
    id: 'deal-thailand',
    basePath: '/images/deal-thailand',
    width: 900,
    height: 600,
    alt: 'Secluded sandy cove framed by tropical palms along the Krabi coastline',
  } satisfies ResponsiveImageAsset,

  stayUae: {
    id: 'deal-dubai',
    basePath: '/images/deal-dubai',
    width: 900,
    height: 600,
    alt: 'Desert dune sanctuary lanterns glowing gently beneath an evening sky in the UAE',
  } satisfies ResponsiveImageAsset,

  stayIndiaEstate: {
    id: 'deal-india',
    basePath: '/images/deal-india',
    width: 900,
    height: 600,
    alt: 'Plantation bungalow verandah surrounded by lush greenery and morning mist in India',
  } satisfies ResponsiveImageAsset,

  staySuite: {
    id: 'editorial-stay-suite',
    basePath: '/images/editorial-stay-suite',
    directSrc: '/images/editorial-stay-suite.jpg',
    width: 1200,
    height: 900,
    alt: 'Calm minimalist boutique hotel suite with travertine floors, linen drapery, and soft afternoon light',
  } satisfies ResponsiveImageAsset,

  staySingapore: {
    id: 'stay-singapore',
    basePath: '/images/stay-singapore',
    directSrc: '/images/stay-singapore.jpg',
    width: 1200,
    height: 900,
    alt: 'Intimate courtyard swimming pool framed by warm restored Singapore shophouses, teak loungers, and tropical greenery',
  } satisfies ResponsiveImageAsset,

  stayGoa: {
    id: 'stay-goa',
    basePath: '/images/stay-goa',
    directSrc: '/images/stay-goa.jpg',
    width: 1200,
    height: 900,
    alt: 'Airy South Goa boutique villa suite with woven cane headboard and timber shutters opening to a private plunge pool',
  } satisfies ResponsiveImageAsset,

  stayHimachal: {
    id: 'stay-himachal',
    basePath: '/images/stay-himachal',
    directSrc: '/images/stay-himachal.jpg',
    width: 1200,
    height: 900,
    alt: 'Timber-lined Himachal mountain lodge living room with glowing stone hearth overlooking misty cedar ridges at dusk',
  } satisfies ResponsiveImageAsset,

  stayRajasthan: {
    id: 'stay-rajasthan',
    basePath: '/images/stay-rajasthan',
    directSrc: '/images/stay-rajasthan.jpg',
    width: 1200,
    height: 900,
    alt: 'Restored Rajasthan sandstone haveli suite with carved jharokha window seat overlooking a quiet dusk courtyard',
  } satisfies ResponsiveImageAsset,
};

export const IMAGES_MANIFEST: ImageManifestEntry[] = [
  {
    id: 'hero',
    filename: 'hero-desktop & hero-mobile.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Homepage hero (desktop & mobile)',
    alt: MEDIA_ASSETS.heroDesktop.alt,
  },
  {
    id: 'dest-singapore',
    filename: 'dest-singapore.jpg',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Singapore destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destSingapore.alt,
  },
  {
    id: 'dest-japan',
    filename: 'dest-japan-hero & deal-japan.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Japan destination card, guide drawer & editorial stay brief',
    alt: MEDIA_ASSETS.destJapanHero.alt,
  },
  {
    id: 'dest-goa',
    filename: 'dest-goa.jpg',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Goa destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destGoa.alt,
  },
  {
    id: 'dest-himachal',
    filename: 'dest-himachal.jpg',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Himachal destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destHimachal.alt,
  },
  {
    id: 'dest-thailand',
    filename: 'dest-thailand-hero & deal-thailand.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Thailand destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destThailandHero.alt,
  },
  {
    id: 'dest-bali',
    filename: 'dest-bali-card & deal-bali.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Bali destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destBaliCard.alt,
  },
  {
    id: 'dest-uae',
    filename: 'dest-dubai-hero & deal-dubai.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'UAE destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destUaeHero.alt,
  },
  {
    id: 'dest-maldives',
    filename: 'dest-maldives-card & dest-maldives-hero.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Maldives destination card & guide drawer',
    alt: MEDIA_ASSETS.destMaldivesCard.alt,
  },
  {
    id: 'dest-rajasthan',
    filename: 'dest-india-card & dest-india-strip.{avif,webp,jpg}',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Rajasthan destination card & editorial stay brief',
    alt: MEDIA_ASSETS.destRajasthanCard.alt,
  },
  {
    id: 'dest-kerala',
    filename: 'dest-kerala.jpg',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Kerala destination card & guide drawer',
    alt: MEDIA_ASSETS.destKerala.alt,
  },
  {
    id: 'editorial-stays-unique',
    filename: 'stay-{singapore,goa,himachal,rajasthan}.jpg',
    source: 'Self-hosted editorial photography archive',
    licence: 'Original Finer Detours visual asset',
    attribution: 'Finer Detours Studio Archive',
    usedOn: 'Editorial Stays carousel (unique property interiors)',
    alt: 'Unique boutique stay photography for Singapore, Goa, Himachal, and Rajasthan',
  },
];
