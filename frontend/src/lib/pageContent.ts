import { HOME_FAQS, HSE_DISCIPLINES, OFFICE_ADDRESS_LINE, type SiteSettings } from './defaults';
import { googleReviews, recommendations } from './feedback';

export type ContentItem = { title: string; body: string };
export type Feedback = { author: string; quote: string; category: string; role?: string };

export const contentFields = {
  homeTitle: 'Commissioner for Oaths & Health & Safety Consultant in Edmonton & the Greater Edmonton Area',
  homeIntro: 'Arrange an evening or weekend appointment for affidavits, statutory declarations and other eligible documents. Mobile visits are available across Greater Edmonton. For Alberta employers, Prashant offers workplace safety consulting, hazard assessments and compliance support.',
  documentTitle: 'Oath Commissioning',
  hseTitle: 'Workplace Health & Safety Consulting',
  personName: 'Prashant Sharma',
  personCredentials: 'B.Sc., CRSP, NCSO, CSS',
  personRole: 'Senior Industrial Safety Consultant and Commissioner for Oaths in Alberta',
  biography: 'Prashant brings more than 15 years of environment, health and safety experience across Western Canada’s oil and gas and industrial construction sectors. He helps individuals commission documents and supports employers with investigations, hazard assessments, safety management systems and regulatory compliance.',
  officeAddress: OFFICE_ADDRESS_LINE,
  officeHours: 'Visits by appointment only, 4 PM to 10 PM.',
  logo: '/seal-sign-gold.png',
  portrait: '/Prashant%20Sharma%20Photo.jfif',
  badge: '/CRSP.png',
  officePhoto: '/edmonton-home-office.jpg',
  coveragePhoto: '/alberta-legislature-spring.jpg',
  documentImage: '/alberta-legislature-winter.jpg',
  hseImage: '/workplace-safety.jpg',
  corCertificate: '',
  bookingUrl: 'https://calendly.com/best-consulting-awuc/30min',
};

export type PageContent = Partial<{ [K in keyof typeof contentFields]: string | (K extends 'bookingUrl' ? null : never) }> & {
  reviews?: Feedback[];
  recommendations?: Feedback[];
  faqs?: ContentItem[];
  homeSections?: ContentItem[];
  documentSections?: ContentItem[];
  hseSections?: ContentItem[];
  hseOfferings?: ContentItem[];
  aboutSections?: ContentItem[];
};

export const sectionKeys = ['homeSections', 'documentSections', 'hseSections', 'hseOfferings', 'aboutSections', 'faqs'] as const;

export const contentDefaults = {
  ...contentFields,
  reviews: googleReviews as Feedback[],
  recommendations: recommendations as Feedback[],
  faqs: [
    { title: 'Where is the home office and what are the hours?', body: 'Visit the Edmonton home office by appointment between 4 PM and 10 PM, or arrange a mobile visit across Greater Edmonton.' },
    ...HOME_FAQS.map(({ q, a }) => ({ title: q, body: a })),
  ],
  homeSections: [] as ContentItem[],
  documentSections: [] as ContentItem[],
  hseSections: [
    { title: 'No job is too small.', body: 'Ask about an incident investigation, a safe work procedure, a fall protection plan or a safety question. Call or text to start the conversation.' },
    { title: 'Low-rate monthly retainer', body: 'Keep a safety consultant a call or text away for ongoing advice.' },
    { title: 'Freelance safety support', body: 'Bring Prashant in when your company needs help with a specific task, project or site visit.' },
  ],
  hseOfferings: HSE_DISCIPLINES.map(({ title, detail }) => ({ title, body: detail })),
  aboutSections: [
    { title: 'Field experience', body: 'Prashant has coordinated safety on the conversion of 51 Husky retail locations to Federated Co-operatives branding, helped with Cenovus Travel Centre upgrades and supported industrial turnaround work at Yara Belle Plaine.' },
    { title: 'Mentorship and community work', body: 'Prashant has mentored occupational health and safety students at NAIT and internationally trained professionals through the Edmonton Region Immigrant Employment Council.' },
  ],
};

export function getPageContent(settings: SiteSettings) {
  return { ...contentDefaults, ...settings.pageContent };
}

export function officeDirections(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
