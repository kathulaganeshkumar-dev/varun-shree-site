import siteRaw from '../data/site.json';
import pagesRaw from '../data/pages.json';
import servicesRaw from '../data/services.json';
import sectorsRaw from '../data/sectors.json';
import clientsRaw from '../data/clients.json';
import faqRaw from '../data/faq.json';
import mediaRaw from '../data/media.json';
import testimonialsRaw from '../data/testimonials.json';
import caseStudiesRaw from '../data/case-studies.json';
import buildModeRaw from '../data/build-mode.json';

export const site = siteRaw;
export const pages = pagesRaw;
export const servicesData = servicesRaw;
export const sectors = sectorsRaw;
export const clients = clientsRaw;
export const faqs = faqRaw;
export const media = mediaRaw;
export const testimonials = testimonialsRaw;
export const caseStudies = caseStudiesRaw;
export const buildMode = buildModeRaw;

export function isConfirmed(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && !value.includes('TODO_CONFIRM');
}

export function getBaseUrl(): string {
  if (isConfirmed(site.siteUrl)) {
    return site.siteUrl.replace(/\/+$/, '');
  }
  return 'https://example.invalid';
}

export function absoluteUrl(pathUrl: string): string {
  const cleanPath = pathUrl.startsWith('/') ? pathUrl : `/${pathUrl}`;
  return `${getBaseUrl()}${cleanPath}`;
}

export function getPageMeta(url: string) {
  const match = pages.find((p) => p.url === url);
  if (!match) {
    throw new Error(`Missing page metadata in src/data/pages.json for URL: ${url}`);
  }
  return match;
}

export function getYearsInOperation(): number {
  const year = typeof buildMode.buildYear === 'number' ? buildMode.buildYear : new Date().getFullYear();
  return Math.max(1, year - site.foundedYear);
}

export function getSplitEmail(): { user: string; domain: string } | null {
  if (!isConfirmed(site.email) || !site.email.includes('@')) return null;
  const parts = site.email.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { user: parts[0], domain: parts[1] };
}

export function getConfirmedSocialLinks(): Array<{ label: string; url: string }> {
  const list: Array<{ label: string; url: string }> = [];
  if (site.socialLinks) {
    if (isConfirmed(site.socialLinks.linkedin)) {
      list.push({ label: 'LinkedIn', url: site.socialLinks.linkedin });
    }
    if (isConfirmed(site.socialLinks.x)) {
      list.push({ label: 'X', url: site.socialLinks.x });
    }
  }
  return list;
}

export function getBreadcrumbs(url: string): Array<{ title: string; url: string }> {
  const trail: Array<{ title: string; url: string }> = [];
  let current = pages.find((p) => p.url === url);
  while (current) {
    trail.unshift({ title: current.navTitle, url: current.url });
    current = current.parent ? pages.find((p) => p.url === current!.parent) : undefined;
  }
  return trail;
}

export function getBreadcrumbJsonLd(url: string) {
  const trail = getBreadcrumbs(url);
  if (trail.length <= 1) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.title,
      item: absoluteUrl(item.url),
    })),
  };
}

export function getOrganizationJsonLd() {
  const social = getConfirmedSocialLinks().map((s) => s.url);
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${absoluteUrl('/')}#organization`,
    name: site.legalName,
    alternateName: site.shortName,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/brand/logo-600.png'),
    foundingDate: String(site.foundedYear),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.line1}, ${site.address.line2}`,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.postalCode,
      addressCountry: 'IN',
    },
    telephone: site.phones.map((p) => p.display),
    areaServed: ['Hyderabad', 'Telangana', 'Andhra Pradesh'],
  };
  if (isConfirmed(site.email)) {
    org.email = site.email;
  }
  if (social.length > 0) {
    org.sameAs = social;
  }
  return org;
}

export function getWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${absoluteUrl('/')}#website`,
    name: site.legalName,
    alternateName: site.shortName,
    url: absoluteUrl('/'),
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${absoluteUrl('/')}#organization`,
    },
  };
}

export function getLocalBusinessJsonLd() {
  const lb: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${absoluteUrl('/')}#localbusiness`,
    name: site.legalName,
    url: absoluteUrl('/'),
    image: absoluteUrl('/og-default.png'),
    telephone: site.phones[0].display,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.line1}, ${site.address.line2}`,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.postalCode,
      addressCountry: 'IN',
    },
    areaServed: ['Hyderabad', 'Telangana', 'Andhra Pradesh'],
  };
  if (isConfirmed(site.email)) {
    lb.email = site.email;
  }
  return lb;
}

export function getServiceJsonLd(name: string, description: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: absoluteUrl(url),
    provider: {
      '@id': `${absoluteUrl('/')}#organization`,
      '@type': 'Organization',
      name: site.legalName,
      url: absoluteUrl('/'),
    },
    areaServed: ['Hyderabad', 'Telangana', 'Andhra Pradesh'],
  };
}

export function getPhotoById(photoId: string) {
  const record = (media.photos as Record<string, any>)[photoId];
  if (!record) {
    throw new Error(`Missing photo in src/data/media.json for id: ${photoId}`);
  }
  return record;
}
