import type { DestinationGroupLabel, QuoteMode } from '../shared/quoteMessage';

export type DestinationId =
  | 'singapore'
  | 'japan'
  | 'goa'
  | 'himachal'
  | 'thailand'
  | 'bali'
  | 'uae'
  | 'maldives'
  | 'rajasthan'
  | 'kerala';

export type MonthRating = 'best' | 'good' | 'avoid';

export type LeadStatus = 'New' | 'Contacted' | 'Follow-up' | 'Closed';

export interface ResponsiveImageAsset {
  id: string;
  basePath: string;
  directSrc?: string;
  width: number;
  height: number;
  alt: string;
}

export interface DestinationCardItem {
  id: DestinationId;
  name: string;
  groupLabel: DestinationGroupLabel;
  evocativeLine: string;
  bestWindow: string;
  imageAsset: ResponsiveImageAsset;
}

export type StayGroupFilter = 'all' | 'international' | 'india';

export interface EditorialStayItem {
  id: string;
  title: string;
  location: string;
  destinationName: string;
  groupFilter: Exclude<StayGroupFilter, 'all'>;
  bestMonths: string;
  idealLength: string;
  description: string;
  neighbourhoodNote: string;
  perksLine: string;
  imageAsset: ResponsiveImageAsset;
}

export interface ImageManifestEntry {
  id: string;
  filename: string;
  source: string;
  licence: string;
  attribution: string;
  usedOn: string;
  alt: string;
}

export interface DestinationGuide {
  id: DestinationId;
  name: string;
  groupLabel: DestinationGroupLabel;
  shortTagline: string;
  subtitle: string;
  editorialIntro: string;
  cardImage: ResponsiveImageAsset;
  heroImage: ResponsiveImageAsset;
  recommendedNights: string;
  bestWindow: string;
  monthStrip: MonthRating[];
  overview: {
    recommendedNights: string;
    majorLocations: string[];
    logicalRoute: string;
    transitTimes: string;
  };
  bestTime: {
    summary: string;
    shoulderNote: string;
    seasonalCaveat: string;
  };
  hotelsAndStays: {
    categories: string[];
    areaGuidance: string;
    note: string;
  };
  visaAndPractical: {
    summary: string;
    indianDepartureNote: string;
    dietaryNote: string;
    officialSources: Array<{ label: string; url: string }>;
    officialDisclaimer: string;
  };
  foodAndExperiences: {
    highlights: string[];
  };
}

export interface EnquirySubmissionPayload {
  mode: QuoteMode;
  name: string;
  whatsapp: string;
  email: string;
  destination: string;
  departureCity: string;
  hotelOrLink: string;
  dates: string;
  nights: number;
  adults: number;
  children: number;
  budgetBand: string;
  notes: string;
  consentToContact: boolean;
  companyWebsite: string; // honeypot
}

export interface EmailDeliveryStatus {
  configured: boolean;
  ownerEmailSent: boolean;
  customerAckSent: boolean;
  note: string;
}

export interface TripEnquiryRecord {
  id: string;
  referenceId: string;
  createdAt: string;
  updatedAt?: string;
  mode: QuoteMode;
  status: LeadStatus;
  name: string;
  whatsapp: string;
  email?: string;
  destination: string;
  departureCity?: string;
  hotelOrLink?: string;
  timing: string;
  nights: number;
  adults: number;
  children: number;
  budgetBand: string;
  notes?: string;
  consentToContact: boolean;
  canonicalMessage: string;
  ownerEmailSent: boolean;
  customerAckSent: boolean;
  emailError?: string;
  internalNotes?: string;
}

export interface AnalyticsSummaryItem {
  eventName: string;
  count: number;
}
