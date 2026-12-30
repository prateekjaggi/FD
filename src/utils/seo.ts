import { MEDIA_ASSETS } from '../config/media';
import type { DestinationGuide } from '../types';

export interface PageMetaOptions {
  title: string;
  description: string;
  image?: string;
  canonicalPath?: string;
  robots?: string;
}

export const HOME_META: PageMetaOptions = {
  title: 'Finer Detours | Personal Hotel Sourcing & Trip Planning from Mumbai',
  description:
    'Singapore, Japan, Goa, Himachal, Thailand, Bali, UAE, Maldives, Rajasthan, and Kerala — personal hotel sourcing and free like-for-like price checks for Indian travellers.',
  image: `${MEDIA_ASSETS.heroDesktop.basePath}.jpg`,
  canonicalPath: '/',
  robots: 'index, follow',
};

export const ENQUIRY_META: PageMetaOptions = {
  title: 'Request a Quote | Finer Detours',
  description:
    'Share your hotel name or destination, dates, and travellers for a written like-for-like quote from Mumbai.',
  image: `${MEDIA_ASSETS.heroDesktop.basePath}.jpg`,
  canonicalPath: '/#contact',
  robots: 'index, follow',
};

export const ADMIN_META: PageMetaOptions = {
  title: 'Owner Desk | Finer Detours',
  description: 'Protected lead management workspace for Finer Detours.',
  canonicalPath: '/#/admin',
  robots: 'noindex, nofollow',
};

export function getDestinationMeta(guide: DestinationGuide): PageMetaOptions {
  return {
    title: `${guide.name} Travel Guide (${guide.bestWindow}) | Finer Detours`,
    description: `${guide.editorialIntro} ${guide.hotelsAndStays.note}`,
    image: guide.heroImage.directSrc || `${guide.heroImage.basePath}.jpg`,
    canonicalPath: `/destinations/${guide.id}`,
    robots: 'index, follow',
  };
}

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let tag = document.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${attrValue}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function updateDocumentMeta(options: PageMetaOptions = HOME_META): void {
  if (typeof document === 'undefined') return;

  const title = options.title || HOME_META.title;
  const description = options.description || HOME_META.description;
  const robots = options.robots || 'index, follow';
  const resolvedUrl = `${window.location.origin}${options.canonicalPath || '/'}`;

  document.title = title;
  upsertMetaTag('name', 'description', description);
  upsertMetaTag('name', 'robots', robots);
  upsertCanonicalLink(resolvedUrl);

  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:site_name', 'Finer Detours');
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', resolvedUrl);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);

  if (options.image) {
    const absImage = new URL(options.image, window.location.origin).href;
    upsertMetaTag('property', 'og:image', absImage);
    upsertMetaTag('name', 'twitter:image', absImage);
  }
}
