import { MEDIA_ASSETS } from './media';
import type {
  DestinationCardItem,
  DestinationGuide,
  EditorialStayItem,
} from '../types';

export const PERKS_POLICY_LINE =
  'Perks may be available on eligible stays; exact inclusions confirmed with your quote.';

export const LIKE_FOR_LIKE_DIFFERENTIATOR =
  "Free like-for-like price check. Send the hotel and dates — we compare the same room, breakfast, taxes and cancellation against the online platform. If we can't beat it, we'll tell you to book there.";

export const PROCESS_CHAIN_LINE =
  'Quote → Approve → Pay → Voucher → Cancellation terms in writing';

export const VISA_OFFICIAL_DISCLAIMER =
  'Visa and entry requirements change. Always verify with the official government source before booking.';

export const PLANNING_SERVICES = [
  {
    group: 'Bookings & essentials',
    items: [
      { label: 'Flights & stays', detail: 'Airlines and hotels worldwide' },
      {
        label: 'Trip essentials',
        detail: 'Holidays, visas, trains, cruises, transfers & insurance',
      },
      { label: 'Experiences', detail: 'Tours, attractions & local activities' },
    ],
  },
  {
    group: 'Custom planning & support',
    items: [
      {
        label: 'Custom bookings',
        detail: 'Tailor-made holidays built around your dates and pace',
      },
      {
        label: 'Ground handling',
        detail:
          'Local destination teams across Maldives, Thailand, Mauritius, Dubai, Bali, Singapore, Vietnam & Europe',
      },
      {
        label: 'Travel finance',
        detail: 'Overseas payments, forex cards & travel insurance guidance',
      },
    ],
  },
] as const;

export const GST_PAYMENT_FAQS = [
  {
    question: 'Do I get a GST invoice for my booking?',
    answer:
      'Yes, where GST applies to the service or booking component, we confirm the tax breakdown, TCS applicability for international packages, and invoice details in writing before you approve or pay.',
  },
  {
    question: 'How does payment work? Do I pay on this website?',
    answer:
      'No — there is no online checkout here. We share a written quote first, you approve the exact room and cancellation terms, and only then do we send verified payment instructions for bank transfer or card.',
  },
  {
    question: 'Are refunds and cancellation terms shared upfront?',
    answer:
      'Always. Before you pay a rupee, you receive the exact cancellation deadline, non-refundable components (if any), and voucher timeline in writing on WhatsApp and email.',
  },
  {
    question: 'Do you charge a separate planning fee?',
    answer:
      'No extra fee on standard bookings. Finer Detours is paid a standard commission by our partner hotels and suppliers, so our written quote compares cleanly against online platforms.',
  },
] as const;

export const BUDGET_BAND_OPTIONS = [
  { value: '', label: 'Please advise' },
  { value: 'Comfortable boutique', label: 'Comfortable boutique' },
  { value: 'Luxury', label: 'Luxury' },
  { value: 'Ultra-luxury / celebration', label: 'Ultra-luxury / celebration' },
  { value: 'Flexible — compare options', label: 'Flexible — compare options' },
] as const;

/**
 * Exact requested display order on the homepage & quote form:
 * Singapore, Japan, Goa, Himachal, Thailand, Bali, UAE, Maldives, Rajasthan, Kerala.
 */
export const FEATURED_DESTINATIONS: DestinationCardItem[] = [
  {
    id: 'singapore',
    name: 'Singapore',
    groupLabel: 'International favourites',
    evocativeLine: 'Garden terraces, heritage shophouses, and effortless family stays.',
    bestWindow: 'Feb–Apr, Jun–Aug',
    imageAsset: MEDIA_ASSETS.destSingapore,
  },
  {
    id: 'japan',
    name: 'Japan',
    groupLabel: 'International favourites',
    evocativeLine: 'Cedar lanes, station-linked boutique hotels, and quiet seasonal pacing.',
    bestWindow: 'Mar–May, Oct–Nov',
    imageAsset: MEDIA_ASSETS.destJapanHero,
  },
  {
    id: 'goa',
    name: 'Goa',
    groupLabel: 'India, done properly',
    evocativeLine: 'Quiet South Goa shores, restored villas, and slow coastal mornings.',
    bestWindow: 'Nov–Mar',
    imageAsset: MEDIA_ASSETS.destGoa,
  },
  {
    id: 'himachal',
    name: 'Himachal',
    groupLabel: 'India, done properly',
    evocativeLine: 'Stone-and-timber mountain retreats tucked above cedar valleys.',
    bestWindow: 'Mar–Jun, Oct–Nov',
    imageAsset: MEDIA_ASSETS.destHimachal,
  },
  {
    id: 'thailand',
    name: 'Thailand',
    groupLabel: 'International favourites',
    evocativeLine: 'Calm Andaman coves, island resorts, and easy Bangkok dining.',
    bestWindow: 'Nov–Apr',
    imageAsset: MEDIA_ASSETS.destThailandHero,
  },
  {
    id: 'bali',
    name: 'Bali',
    groupLabel: 'International favourites',
    evocativeLine: 'Rice-valley villas in Ubud paired with ocean cliffs in Uluwatu.',
    bestWindow: 'May–Sep',
    imageAsset: MEDIA_ASSETS.destBaliCard,
  },
  {
    id: 'uae',
    name: 'UAE',
    groupLabel: 'International favourites',
    evocativeLine: 'Short winter flights linking heritage creek quarters and desert calm.',
    bestWindow: 'Nov–Mar',
    imageAsset: MEDIA_ASSETS.destUaeHero,
  },
  {
    id: 'maldives',
    name: 'Maldives',
    groupLabel: 'International favourites',
    evocativeLine: 'Shallow coral lagoons matched cleanly to your transfer and meal plan.',
    bestWindow: 'Dec–Apr',
    imageAsset: MEDIA_ASSETS.destMaldivesCard,
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    groupLabel: 'India, done properly',
    evocativeLine: 'Lakefront havelis, desert forts, and calm rural courtyard estates.',
    bestWindow: 'Oct–Mar',
    imageAsset: MEDIA_ASSETS.destRajasthanHero,
  },
  {
    id: 'kerala',
    name: 'Kerala',
    groupLabel: 'India, done properly',
    evocativeLine: 'Dawn backwater houseboats, tea hills, and shaded courtyard stays.',
    bestWindow: 'Oct–Mar',
    imageAsset: MEDIA_ASSETS.destKerala,
  },
];

export const EDITORIAL_STAYS: EditorialStayItem[] = [
  {
    id: 'stay-singapore-waterfront',
    title: 'Botanical waterfront suites',
    location: 'Marina Bay & Sentosa · Singapore',
    destinationName: 'Singapore',
    groupFilter: 'international',
    bestMonths: 'Feb–Apr, Jun–Aug',
    idealLength: '3–5 nights',
    description:
      'Well-positioned city and island stays for couples and families wanting walkability, calm pools, and easy dining access.',
    neighbourhoodNote:
      'Orchard, Marina Bay, and Sentosa suit very different trip rhythms — we match the base to your flights and ages.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.staySingapore,
  },
  {
    id: 'stay-kyoto-machiya',
    title: 'Station-linked townhouses & ryokans',
    location: 'Tokyo, Hakone & Kyoto · Japan',
    destinationName: 'Japan',
    groupFilter: 'international',
    bestMonths: 'Mar–May, Oct–Nov',
    idealLength: '7–10 nights',
    description:
      'Compact, design-led city bases near rail hubs, anchored by one serene mountain inn night in Hakone.',
    neighbourhoodNote:
      'Save generous room sizes for Kyoto and Hakone; keep Tokyo effortless and transit-connected.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.stayJapan,
  },
  {
    id: 'stay-south-goa',
    title: 'Terracotta beachside verandahs',
    location: 'South Goa · India',
    destinationName: 'Goa',
    groupFilter: 'india',
    bestMonths: 'Nov–Mar',
    idealLength: '3–5 nights',
    description:
      'Low-key coastal retreats framed by palms and wider beaches, far from crowded nightlife corridors.',
    neighbourhoodNote:
      'Pair quiet South Goa mornings with an optional Assagao or Fontainhas heritage dining stop.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.stayGoa,
  },
  {
    id: 'stay-himachal-cedar',
    title: 'Cedar-ridge mountain retreats',
    location: 'Mashobra & Kangra Valley · Himachal',
    destinationName: 'Himachal',
    groupFilter: 'india',
    bestMonths: 'Mar–Jun, Oct–Nov',
    idealLength: '3–5 nights',
    description:
      'Stone and timber hillside stays overlooking misty pine ridges and snow-dusted horizons.',
    neighbourhoodNote:
      'We plan around sensible daylight driving hours rather than marathon mountain transfers.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.stayHimachal,
  },
  {
    id: 'stay-bali-split',
    title: 'Valley sanctuaries & cliff terraces',
    location: 'Ubud & Uluwatu · Bali',
    destinationName: 'Bali',
    groupFilter: 'international',
    bestMonths: 'May–Sep',
    idealLength: '6–7 nights',
    description:
      'Two calm bases split cleanly between inland rice ridges and southern coastal cliffs to avoid island traffic.',
    neighbourhoodNote:
      'Sanur suits families looking for calm swimmable water; Uluwatu suits cliffside sunsets.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.stayBali,
  },
  {
    id: 'stay-rajasthan-havelis',
    title: 'Courtyard havelis & desert retreats',
    location: 'Udaipur & Jodhpur · Rajasthan',
    destinationName: 'Rajasthan',
    groupFilter: 'india',
    bestMonths: 'Oct–Mar',
    idealLength: '4–6 nights',
    description:
      'Warm sandstone architecture, shaded courtyards, and lakefront terraces tailored for winter breaks.',
    neighbourhoodNote:
      'Mid-week departures outside festive peaks bring calmer courtyards and smoother transfers.',
    perksLine: PERKS_POLICY_LINE,
    imageAsset: MEDIA_ASSETS.stayRajasthan,
  },
];

/**
 * Concise destination guides with zero prices, zero unverified perks, and
 * practical visa, Indian departure city, and vegetarian/Jain meal guidance.
 */
export const DESTINATION_GUIDES: DestinationGuide[] = [
  {
    id: 'singapore',
    name: 'Singapore',
    groupLabel: 'International favourites',
    shortTagline: 'Garden terraces, heritage quarters, and effortless family stays.',
    subtitle: 'Short direct flights, clean transit & calm island resorts',
    editorialIntro:
      'An easy four-to-five night break from India — suited equally to couples wanting rooftop calm and families travelling with children or elders.',
    cardImage: MEDIA_ASSETS.destSingapore,
    heroImage: MEDIA_ASSETS.destSingapore,
    recommendedNights: '4–5 nights',
    bestWindow: 'Feb–Apr, Jun–Aug',
    monthStrip: ['good', 'best', 'best', 'best', 'good', 'best', 'best', 'best', 'good', 'good', 'good', 'good'],
    overview: {
      recommendedNights: '4 to 5 nights in one city base (or split with Sentosa)',
      majorLocations: ['Marina Bay', 'Orchard & Botanic Gardens', 'Joo Chiat', 'Sentosa Island'],
      logicalRoute:
        'Anchor centrally near an MRT station for city days, adding two calm island nights on Sentosa only if you want resort downtime.',
      transitTimes: 'Changi Airport to Marina Bay ~25 minutes by road.',
    },
    bestTime: {
      summary:
        'Warm tropical weather year-round; February to April and June to August often feel slightly brighter between brief afternoon showers.',
      shoulderNote: 'Weekdays outside school holidays keep queues calmer across key attractions.',
      seasonalCaveat: 'Carry light breathable layers and a compact umbrella in every season.',
    },
    hotelsAndStays: {
      categories: [
        'Waterfront city hotels with direct MRT and promenade access',
        'Quiet heritage shophouse-style stays near cultural quarters',
        'Beachfront family resorts on Sentosa Island',
      ],
      areaGuidance: 'We compare room sizes carefully — standard Singapore rooms can feel snug for families.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary:
        'Indian passport holders require a pre-arranged Singapore visa submitted through an authorised agent, alongside the SG Arrival Card before flying.',
      indianDepartureNote: 'Frequent non-stop flights operate from Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata, and Ahmedabad.',
      dietaryNote: 'Vegetarian and Jain dining options are widely available around Little India and central hotels; mention meal requests when we quote.',
      officialSources: [
        {
          label: 'Singapore ICA Entry & Visa Portal',
          url: 'https://www.ica.gov.sg/enter-transit-depart/entering-singapore',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Early morning strolls around the Botanic Gardens and conserved shophouse lanes',
        'Riverfront dusk walks connecting heritage quays and modern conservatories',
      ],
    },
  },
  {
    id: 'japan',
    name: 'Japan',
    groupLabel: 'International favourites',
    shortTagline: 'Cedar lanes, architectural calm, and quiet detail.',
    subtitle: 'Rail-linked cities, neighbourhoods & regional dining',
    editorialIntro:
      'Japan rewards restraint. Fewer hotel changes, station-side bases, and thoughtful timing let the quiet details stand out.',
    cardImage: MEDIA_ASSETS.destJapanCard,
    heroImage: MEDIA_ASSETS.destJapanHero,
    recommendedNights: '8–11 nights',
    bestWindow: 'Mar–May, Oct–Nov',
    monthStrip: ['good', 'good', 'best', 'best', 'best', 'avoid', 'avoid', 'avoid', 'good', 'best', 'best', 'good'],
    overview: {
      recommendedNights: '8 to 11 nights for a balanced first visit',
      majorLocations: ['Tokyo', 'Hakone or Fuji Five Lakes', 'Kyoto', 'Osaka'],
      logicalRoute: 'Arrive in Tokyo, travel west by bullet train via Hakone to Kyoto and Osaka, and depart from Kansai.',
      transitTimes: 'Tokyo to Odawara ~35 minutes; Odawara to Kyoto ~2h 15m; Kyoto to Osaka ~20 minutes.',
    },
    bestTime: {
      summary: 'Late March–April (cherry blossom) and November (autumn foliage) bring crisp light and peak demand.',
      shoulderNote: 'Late May and mid-October offer comfortable walking weather and calmer availability.',
      seasonalCaveat: 'Plan spring and autumn stays well ahead of departure.',
    },
    hotelsAndStays: {
      categories: [
        'Contemporary boutique hotels steps from major JR or subway hubs',
        'Quiet townhouse-style stays in central Kyoto',
        'One-night lakeside inn in Hakone or Kawaguchiko',
      ],
      areaGuidance: 'Prioritise transit proximity in Tokyo; save larger rooms and calm mornings for Hakone and Kyoto.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Indian passport holders require a visa prior to travel via authorised VFS Japan centres in India.',
      indianDepartureNote: 'Direct connections operate from Delhi, Mumbai, and Bengaluru into Tokyo; open-jaw returns via Osaka reduce backtracking.',
      dietaryNote: 'Strict vegetarian and Jain meals need advance hotel coordination — flag dietary notes in your quote request.',
      officialSources: [
        {
          label: 'Embassy of Japan in India',
          url: 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Morning Shinkansen glimpses past Mount Fuji',
        'Quiet cedar streets in Yanaka and Gion at sunrise',
      ],
    },
  },
  {
    id: 'goa',
    name: 'Goa',
    groupLabel: 'India, done properly',
    shortTagline: 'Quiet South Goa shores, restored villas, and slow coastal mornings.',
    subtitle: 'Beachside calm, Indo-Portuguese lanes & easy long weekends',
    editorialIntro:
      'Goa feels entirely different when you pick the quieter coast and step back from crowded party strips.',
    cardImage: MEDIA_ASSETS.destGoa,
    heroImage: MEDIA_ASSETS.destGoa,
    recommendedNights: '3–5 nights',
    bestWindow: 'Nov–Mar',
    monthStrip: ['best', 'best', 'best', 'good', 'avoid', 'avoid', 'avoid', 'avoid', 'good', 'good', 'best', 'best'],
    overview: {
      recommendedNights: '3 to 5 nights focused in one part of the coast',
      majorLocations: ['South Goa (Cavelossim, Agonda, Majorda)', 'Assagao & Siolim', 'Fontainhas, Panjim'],
      logicalRoute: 'Fly into Dabolim (GOI) for South Goa or Mopa (GOX) for North Goa retreats to shorten airport drives.',
      transitTimes: 'Airport drives range from 40 to 75 minutes depending on North vs South stay selection.',
    },
    bestTime: {
      summary: 'November to March offers dry sea breezes and clear evenings. June to September brings lush green monsoons.',
      shoulderNote: 'Late October and late February feel calm outside long-weekend rushes.',
      seasonalCaveat: 'Pick Dabolim or Mopa airport directly aligned to your chosen property.',
    },
    hotelsAndStays: {
      categories: [
        'Low-rise beachfront resorts along wide South Goa stretches',
        'Restored heritage courtyard houses in Assagao or Panjim',
        'Private pool villas for families and small groups',
      ],
      areaGuidance: 'Staying on the right side of the river saves hours in coastal weekend traffic.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Domestic Indian travel; carry valid government-issued photo ID for flights and hotel check-in.',
      indianDepartureNote: 'Frequent direct flights operate from Mumbai, Delhi, Bengaluru, Hyderabad, Pune, Chennai, and Ahmedabad.',
      dietaryNote: 'Vegetarian and Jain-friendly kitchens are easy to confirm ahead with resort teams — note preferences when requesting your quote.',
      officialSources: [
        {
          label: 'Incredible India Official Portal',
          url: 'https://www.incredibleindia.gov.in/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Unhurried coastal walks along quiet South Goa beaches at sunrise',
        'Heritage lanes, independent cafés, and slow courtyard dinners',
      ],
    },
  },
  {
    id: 'himachal',
    name: 'Himachal',
    groupLabel: 'India, done properly',
    shortTagline: 'Timber-and-stone mountain retreats above misty cedar valleys.',
    subtitle: 'Quiet hillside bases, crisp mountain air & unhurried drives',
    editorialIntro:
      'Done properly, Himachal is about choosing one tranquil ridge and letting the mountain pace take over.',
    cardImage: MEDIA_ASSETS.destHimachal,
    heroImage: MEDIA_ASSETS.destHimachal,
    recommendedNights: '3–5 nights',
    bestWindow: 'Mar–Jun, Oct–Nov',
    monthStrip: ['good', 'good', 'best', 'best', 'best', 'best', 'avoid', 'avoid', 'good', 'best', 'best', 'good'],
    overview: {
      recommendedNights: '3 to 5 nights in one valley or hillside stay',
      majorLocations: ['Mashobra & Naldehra', 'Kangra Valley & Palampur', 'Kasauli Hills'],
      logicalRoute: 'Pair Chandigarh or Dharamshala airports with a scenic single-leg drive straight to your retreat.',
      transitTimes: 'Keep mountain drives daylight-only for comfort and safety.',
    },
    bestTime: {
      summary: 'March to June escapes lowland heat; October and November bring sharp visibility across the snow peaks.',
      shoulderNote: 'Mid-week stays feel noticeably quieter than peak summer weekends.',
      seasonalCaveat: 'Avoid heavy monsoon landslide windows in July and August.',
    },
    hotelsAndStays: {
      categories: [
        'Cedar-forest boutique mountain resorts near Mashobra',
        'Tea-estate bungalows and quiet retreats in Kangra Valley',
        'Heated stone cottages with open valley terraces',
      ],
      areaGuidance: 'We favour peaceful ridges outside congested mall-road town centres.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Domestic Indian travel; carry valid government-issued photo ID for flights and hotel registration.',
      indianDepartureNote: 'Best accessed via Chandigarh, Dehradun, or Dharamshala from Mumbai, Delhi, Bengaluru, and Hyderabad.',
      dietaryNote: 'Fresh vegetarian and Jain-friendly home-style meals are readily arranged in advance at boutique mountain retreats.',
      officialSources: [
        {
          label: 'Himachal Tourism Official Portal',
          url: 'https://himachaltourism.gov.in/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Dawn tea on pine-scented terraces facing snow-dusted ridges',
        'Unhurried forest trails and hillside orchard walks',
      ],
    },
  },
  {
    id: 'thailand',
    name: 'Thailand',
    groupLabel: 'International favourites',
    shortTagline: 'Calm Andaman coves, warm water, and effortless island ease.',
    subtitle: 'Short flights paired to the drier coast for your dates',
    editorialIntro:
      'Short direct flights make Thailand effortless — the secret lies in choosing the calmer beach and drier coast for your month.',
    cardImage: MEDIA_ASSETS.destThailandCard,
    heroImage: MEDIA_ASSETS.destThailandHero,
    recommendedNights: '5–7 nights',
    bestWindow: 'Nov–Apr',
    monthStrip: ['best', 'best', 'best', 'good', 'good', 'good', 'good', 'good', 'avoid', 'good', 'best', 'best'],
    overview: {
      recommendedNights: '5 to 7 nights across one beach base and Bangkok',
      majorLocations: ['Krabi & Koh Lanta', 'Koh Samui (May–Aug)', 'Bangkok', 'Chiang Mai'],
      logicalRoute: 'Land straight in Phuket or Krabi first for sea time, ending with two nights in Bangkok if desired.',
      transitTimes: 'Bangkok to Krabi/Phuket ~1h 20m by air; Krabi Airport to Tubkaek ~40 minutes.',
    },
    bestTime: {
      summary: 'November to March suits Andaman coasts (Krabi, Phuket, Koh Lanta); May to August stays drier around Koh Samui.',
      shoulderNote: 'February and late November bring calm seas without year-end crowds.',
      seasonalCaveat: 'Match Andaman versus Gulf coast directly to your travel dates.',
    },
    hotelsAndStays: {
      categories: [
        'Calm beachfront resorts in Tubkaek, Koh Lanta, or northern Phuket',
        'Walkable riverfront or BTS-connected hotels in Bangkok',
      ],
      areaGuidance: 'We steer families and honeymooners away from loud nightlife strips.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Entry rules and digital arrival requirements for Indian passport holders can change — confirm current notices prior to flying.',
      indianDepartureNote: 'Non-stop flights operate from Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, and Kolkata.',
      dietaryNote: 'Vegetarian and Jain dining options are easy to coordinate in Bangkok, Phuket, and Krabi resorts when flagged early.',
      officialSources: [
        {
          label: 'Royal Thai Embassy, New Delhi',
          url: 'https://newdelhi.thaiembassy.org/en/index',
        },
        {
          label: 'Thailand Official e-Visa Portal',
          url: 'https://www.thaievisa.go.th/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Quiet morning swims and calm coastal longtail outings',
        'Riverfront ferry hops and neighbourhood cafés in Bangkok',
      ],
    },
  },
  {
    id: 'bali',
    name: 'Bali',
    groupLabel: 'International favourites',
    shortTagline: 'Emerald terraces, cliff beaches, and slow mornings.',
    subtitle: 'Two balanced bases to keep time off island roads',
    editorialIntro:
      'Bali shines when you split green inland valleys with southern cliffs instead of battling cross-island traffic every day.',
    cardImage: MEDIA_ASSETS.destBaliCard,
    heroImage: MEDIA_ASSETS.destBaliHero,
    recommendedNights: '6–7 nights',
    bestWindow: 'May–Sep',
    monthStrip: ['avoid', 'avoid', 'good', 'good', 'best', 'best', 'best', 'best', 'best', 'good', 'good', 'avoid'],
    overview: {
      recommendedNights: '6 to 7 nights across two distinct bases',
      majorLocations: ['Ubud & Sidemen Hills', 'Uluwatu Cliffs', 'Sanur Coast'],
      logicalRoute: 'Open inland amid Ubud or Sidemen greenery, then move south to Uluwatu or Sanur.',
      transitTimes: 'Denpasar Airport to Ubud ~80 minutes; Ubud to Uluwatu ~2 hours depending on traffic.',
    },
    bestTime: {
      summary: 'May through September brings bright dry-season skies and softer humidity.',
      shoulderNote: 'May, June, and September offer calm conditions outside peak summer.',
      seasonalCaveat: 'Check March calendars for Nyepi (Day of Silence), when the island and airport close for 24 hours.',
    },
    hotelsAndStays: {
      categories: [
        'Hillside valley resorts or pool villas around Sayan or Sidemen',
        'Cliffside retreats in Uluwatu or gentle beachfront hotels in Sanur',
      ],
      areaGuidance: 'Sanur suits families wanting calm swimmable sea; Uluwatu suits quiet ocean views.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Indian travellers typically use Indonesia’s electronic Visa on Arrival (e-VOA) alongside digital customs and Bali tourism levy requirements.',
      indianDepartureNote: 'Direct flights operate from Mumbai, Bengaluru, and Delhi, plus smooth connections via Singapore or Kuala Lumpur.',
      dietaryNote: 'Vegetarian, vegan, and Jain meal requests are well accommodated across Ubud and major resorts when requested in advance.',
      officialSources: [
        {
          label: 'Indonesia Official e-VOA Portal',
          url: 'https://evisa.imigrasi.go.id/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Morning rice-terrace walks and quiet Balinese coffee gardens',
        'Unwind with sunset cliff views in Uluwatu',
      ],
    },
  },
  {
    id: 'uae',
    name: 'UAE',
    groupLabel: 'International favourites',
    shortTagline: 'Desert horizons, heritage creek lanes, and winter ease.',
    subtitle: 'Dubai & Abu Dhabi stays under four hours from western India',
    editorialIntro:
      'Easy short winter flights pairing walkable creek heritage, beachfront calm, and quiet desert-reserve evenings across Dubai and Abu Dhabi.',
    cardImage: MEDIA_ASSETS.destUaeCard,
    heroImage: MEDIA_ASSETS.destUaeHero,
    recommendedNights: '4–5 nights',
    bestWindow: 'Nov–Mar',
    monthStrip: ['best', 'best', 'best', 'good', 'avoid', 'avoid', 'avoid', 'avoid', 'avoid', 'good', 'best', 'best'],
    overview: {
      recommendedNights: '4 to 5 nights in Dubai, Abu Dhabi, or a desert reserve',
      majorLocations: ['Al Fahidi & Creek', 'Downtown & Jumeirah Coast', 'Saadiyat Island, Abu Dhabi', 'Desert Reserves'],
      logicalRoute: 'Anchor near Metro links for city days, or split two nights on the coast with two nights in the desert.',
      transitTimes: 'DXB Airport to Downtown ~20 minutes; Dubai to Saadiyat Island ~90 minutes by road.',
    },
    bestTime: {
      summary: 'November to March brings comfortable 20–28°C days suited to beaches, walking, and desert evenings.',
      shoulderNote: 'Late October and late March offer warm sea water with gentler crowds.',
      seasonalCaveat: 'Peak Diwali and year-end weeks fill rapidly — confirm dates early.',
    },
    hotelsAndStays: {
      categories: [
        'Walkable Downtown or Creekside hotels near Metro stations',
        'Beachfront family resorts along Jumeirah or Saadiyat Island',
        'Quiet desert-reserve retreats',
      ],
      areaGuidance: 'We compare total costs including Tourism Dirham fees and exact meal plans in writing.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Most Indian passport holders require a pre-arranged UAE tourist visa; select US/UK/Schengen visa holders may qualify for entry-on-arrival rules.',
      indianDepartureNote: 'Frequent direct daily flights connect Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kochi, and Ahmedabad.',
      dietaryNote: 'Extensive vegetarian and Jain dining is readily available across Dubai and Abu Dhabi hotels.',
      officialSources: [
        {
          label: 'UAE Official ICP Portal',
          url: 'https://icp.gov.ae/en/',
        },
        {
          label: 'GDRFA Dubai Services',
          url: 'https://www.gdrfad.gov.ae/en',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Wooden abra crossings and sandstone courtyards in Al Fahidi',
        'Calm late-afternoon dunes in protected desert reserves',
      ],
    },
  },
  {
    id: 'maldives',
    name: 'Maldives',
    groupLabel: 'International favourites',
    shortTagline: 'A quiet world of coral blue, beautifully secluded.',
    subtitle: 'Matched directly to transfer timing, reef life & meal plan',
    editorialIntro:
      'The pleasure of the Maldives lies in doing very little, well. Choosing the right transfer boat and meal plan determines almost everything.',
    cardImage: MEDIA_ASSETS.destMaldivesCard,
    heroImage: MEDIA_ASSETS.destMaldivesHero,
    recommendedNights: '4–5 nights',
    bestWindow: 'Dec–Apr',
    monthStrip: ['best', 'best', 'best', 'best', 'good', 'avoid', 'avoid', 'good', 'good', 'good', 'good', 'best'],
    overview: {
      recommendedNights: '4 to 5 nights on one well-matched island',
      majorLocations: ['North & South Malé Atolls (Speedboat)', 'Ari, Baa & Raa Atolls (Seaplane)'],
      logicalRoute: 'Land in Malé before 3:00 PM so daytime seaplane or speedboat transfers connect smoothly.',
      transitTimes: 'Speedboat islands take 20–50 minutes; seaplane islands take 30–45 minutes.',
    },
    bestTime: {
      summary: 'December to April brings calm dry-season sunshine and glassy lagoons.',
      shoulderNote: 'Late April and November often deliver bright mornings with calmer demand.',
      seasonalCaveat: 'Always compare room quotes side-by-side with transfer charges and meal plans included.',
    },
    hotelsAndStays: {
      categories: [
        'Speedboat-access atoll islands ideal for 3–4 night escapes',
        'House-reef islands in Ari or Baa Atoll for keen swimmers',
      ],
      areaGuidance: 'We verify green tax, boat/seaplane transfers, and half-board vs all-inclusive inclusions on every quote.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Indian passport holders receive visa-on-arrival consideration with confirmed resort bookings, return tickets, and IMUGA declarations.',
      indianDepartureNote: 'Direct flights operate from Mumbai, Bengaluru, Delhi, and Kochi.',
      dietaryNote: 'Most island resorts happily prepare vegetarian and Jain dishes when briefed well before arrival.',
      officialSources: [
        {
          label: 'Maldives Immigration & IMUGA',
          url: 'https://imuga.immigration.gov.mv/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Early morning swims along shallow living house reefs',
        'Quiet sunset dhoni sails across open lagoons',
      ],
    },
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    groupLabel: 'India, done properly',
    shortTagline: 'Sandstone courtyards, lakefront havelis, and calm desert light.',
    subtitle: 'Udaipur, Jodhpur & quiet rural forts shaped around unhurried drives',
    editorialIntro:
      'Skip racing across five cities in a week. One lakeside palace base paired with a peaceful rural fort turns Rajasthan into a deeply restorative winter escape.',
    cardImage: MEDIA_ASSETS.destRajasthanCard,
    heroImage: MEDIA_ASSETS.destRajasthanHero,
    recommendedNights: '4–6 nights',
    bestWindow: 'Oct–Mar',
    monthStrip: ['best', 'best', 'best', 'good', 'avoid', 'avoid', 'avoid', 'avoid', 'good', 'best', 'best', 'best'],
    overview: {
      recommendedNights: '4 to 6 nights across one or two thoughtfully paired stays',
      majorLocations: ['Udaipur & Mewar Hills', 'Jodhpur & Rural Forts', 'Jaipur Heritage Outskirts'],
      logicalRoute: 'Fly into Udaipur, Jodhpur, or Jaipur and pair the city haveli with one countryside retreat within 90–120 minutes.',
      transitTimes: 'Short daylight drives keep winter days relaxed and enjoyable.',
    },
    bestTime: {
      summary: 'October to March offers crisp sunlit days and cool courtyard evenings.',
      shoulderNote: 'Mid-week departures outside festive weeks feel calmest.',
      seasonalCaveat: 'Peak wedding and festive dates book out early across small heritage properties.',
    },
    hotelsAndStays: {
      categories: [
        'Independent lakeside heritage havelis in Udaipur',
        'Restored countryside forts and stepwell retreats in rural Rajasthan',
        'Courtyard boutique properties outside congested walled-city lanes',
      ],
      areaGuidance: 'We match parking access, lift availability (for elders), and courtyard noise carefully.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Domestic Indian travel; carry valid government-issued photo ID for flights and hotel registration.',
      indianDepartureNote: 'Direct domestic flights link Mumbai, Delhi, Bengaluru, Hyderabad, Ahmedabad, and Kolkata.',
      dietaryNote: 'Vegetarian and Jain cuisine are exceptionally well catered for across Rajasthan heritage stays.',
      officialSources: [
        {
          label: 'Incredible India Official Portal',
          url: 'https://www.incredibleindia.gov.in/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Morning courtyard walks and calm lake views in Udaipur',
        'Quiet lantern-lit rooftop dinners overlooking sandstone hills',
      ],
    },
  },
  {
    id: 'kerala',
    name: 'Kerala',
    groupLabel: 'India, done properly',
    shortTagline: 'Dawn backwater houseboats, palm groves, and quiet tea hills.',
    subtitle: 'Restorative coastal, backwater & highland escapes',
    editorialIntro:
      'Kerala slows you down gently — moving between mist-draped tea estates, calm lagoon mornings, and shaded courtyard heritage stays.',
    cardImage: MEDIA_ASSETS.destKerala,
    heroImage: MEDIA_ASSETS.destKerala,
    recommendedNights: '4–6 nights',
    bestWindow: 'Oct–Mar',
    monthStrip: ['best', 'best', 'best', 'good', 'good', 'avoid', 'avoid', 'good', 'good', 'best', 'best', 'best'],
    overview: {
      recommendedNights: '4 to 6 nights across two calm settings (e.g. Backwaters + Hills or Fort Kochi)',
      majorLocations: ['Kumarakom & Alleppey Backwaters', 'Fort Kochi', 'Munnar Tea Hills', 'Marari Coast'],
      logicalRoute: 'Fly into Kochi (COK), open with one heritage night in Fort Kochi, then move to Kumarakom or Marari.',
      transitTimes: 'Kochi Airport to Fort Kochi ~60–75 minutes; Kochi to Kumarakom ~90 minutes.',
    },
    bestTime: {
      summary: 'October to March delivers comfortable sunshine across backwaters, beaches, and hills.',
      shoulderNote: 'September and late February offer lush green scenery with softer demand.',
      seasonalCaveat: 'Confirm road conditions in hill districts during peak monsoon months.',
    },
    hotelsAndStays: {
      categories: [
        'Quiet waterfront lagoon retreats around Kumarakom',
        'Private teak houseboats checked for upkeep and crew quality',
        'Restored heritage courtyard stays in Fort Kochi',
      ],
      areaGuidance: 'We verify cabin air-conditioning, docking locations, and meal standards before quoting houseboats.',
      note: PERKS_POLICY_LINE,
    },
    visaAndPractical: {
      summary: 'Domestic Indian travel; carry valid government-issued photo ID for flights and stays.',
      indianDepartureNote: 'Frequent direct flights arrive into Kochi and Thiruvananthapuram from all major Indian metros.',
      dietaryNote: 'Traditional vegetarian meals and advance Jain requests are warmly prepared across boutique resorts.',
      officialSources: [
        {
          label: 'Kerala Tourism Official Portal',
          url: 'https://www.keralatourism.org/',
        },
      ],
      officialDisclaimer: VISA_OFFICIAL_DISCLAIMER,
    },
    foodAndExperiences: {
      highlights: [
        'Early morning glides along mirror-calm emerald backwater channels',
        'Shaded heritage courtyard lanes and fresh regional kitchens',
      ],
    },
  },
];
