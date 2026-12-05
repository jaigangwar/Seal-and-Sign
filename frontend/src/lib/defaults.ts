export type ServiceType = 'oath' | 'hse' | 'oath_and_hse' | 'printing' | 'printing_and_oath';
export type TimingPreference = 'weekday_daytime' | 'evening' | 'weekend' | 'urgent_same_day';
export type EnquiryStatus = 'received' | 'contacted' | 'confirmed' | 'closed';
export type ProfileSection = 'education' | 'certifications' | 'projects' | 'volunteering';

export interface SiteSettings {
  businessName: string;
  tagline: string | null;
  contactPhone: string;
  contactEmail: string;
  serviceAreaText: string | null;
  businessHours: Record<string, string> | null;
  socialLinks: {
    facebook: string | null;
    google: string | null;
    linkedin: string | null;
  };
  seo: {
    metaTitle: string | null;
    metaDescription: string | null;
  };
  version: number;
  updatedAt: string;
}

export interface ServiceItem {
  serviceType: ServiceType;
  displayName: string;
  description: string | null;
  startingPriceCadCents: number | null;
  documentExamples: string | null;
  isVisible: boolean;
  version: number;
}

export interface ProfileEntry {
  id: string;
  section: ProfileSection;
  title: string;
  organisation: string | null;
  year: number | null;
  summary: string | null;
  sortOrder: number;
  version: number;
}

export type GroupedProfile = Record<ProfileSection, ProfileEntry[]>;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'Seal & Sign',
  tagline: 'Oath Commissioning, Document Printing & Workplace HSE Consulting in Greater Edmonton',
  contactPhone: '780-918-8863',
  contactEmail: 'best.consulting@outlook.com',
  serviceAreaText: 'Greater Edmonton, Downtown, Windermere, Leduc & Sherwood Park',
  businessHours: {
    monday: 'By arrangement (Daytime & Evening)',
    tuesday: 'By arrangement (Daytime & Evening)',
    wednesday: 'By arrangement (Daytime & Evening)',
    thursday: 'By arrangement (Daytime & Evening)',
    friday: 'By arrangement (Daytime & Evening)',
    saturday: 'Weekend appointments by arrangement',
    sunday: 'Weekend appointments by arrangement',
  },
  socialLinks: {
    facebook: null,
    google: null,
    linkedin: null,
  },
  seo: {
    metaTitle: 'Seal & Sign | Commissioner for Oaths & HSE Consulting Edmonton',
    metaDescription:
      'Alberta Commissioner for Oaths, document printing, and workplace HSE & COR/SECOR consulting across Greater Edmonton. Evenings & weekends by arrangement.',
  },
  version: 1,
  updatedAt: '2026-12-04T00:00:00.000Z',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    serviceType: 'oath',
    displayName: 'Oath & Document Commissioning',
    description:
      'Formal administration of oaths, affirmations, affidavits, and statutory declarations by a Commissioner for Oaths in and for Alberta.',
    startingPriceCadCents: 2500,
    documentExamples:
      'Affidavits, Statutory Declarations, Travel Consent Letters, Legal Name Change, Insurance Forms, Power of Attorney Declarations',
    isVisible: true,
    version: 1,
  },
  {
    serviceType: 'printing',
    displayName: 'Document Printing Services',
    description:
      'Clean document printing for personal, legal, and business paperwork prior to signing or submission across Greater Edmonton.',
    startingPriceCadCents: null,
    documentExamples: 'Affidavits, Declarations, Consent templates, Application packets',
    isVisible: true,
    version: 1,
  },
  {
    serviceType: 'printing_and_oath',
    displayName: 'Document Printing + Commissioning',
    description:
      'Print your prepared paperwork and complete your Alberta oath commissioning in a single arranged appointment.',
    startingPriceCadCents: 2500,
    documentExamples: 'Printed & commissioned affidavits, statutory declarations, travel & insurance paperwork',
    isVisible: true,
    version: 1,
  },
  {
    serviceType: 'hse',
    displayName: 'Workplace HSE Consulting & COR/SECOR Readiness',
    description:
      'Practical health, safety, and environment consulting for Greater Edmonton employers — safety program setup from scratch, Alberta OHS compliance, and COR/SECOR preparation.',
    startingPriceCadCents: null,
    documentExamples:
      'Safety Management Systems (SMS), COR / SECOR Preparation, Hazard Assessments, Incident Investigation, WCB Claims & Return-to-Work',
    isVisible: true,
    version: 1,
  },
  {
    serviceType: 'oath_and_hse',
    displayName: 'Combined Document & HSE Support',
    description:
      'Coordinated commissioning and workplace HSE consulting for Alberta businesses and contractors.',
    startingPriceCadCents: null,
    documentExamples: 'Corporate declarations, safety onboarding packs, workplace HSE advisory',
    isVisible: true,
    version: 1,
  },
];

export const DEFAULT_PROFILE: GroupedProfile = {
  education: [
    {
      id: 'default-edu-1',
      section: 'education',
      title: 'Education',
      organisation: 'Ryerson University (now Toronto Metropolitan University)',
      year: null,
      summary: 'The public profile lists the institution but does not specify a program or credential.',
      sortOrder: 1,
      version: 1,
    },
  ],
  certifications: [
    {
      id: 'default-cert-1',
      section: 'certifications',
      title: 'Canadian Registered Safety Professional (CRSP®)',
      organisation: 'Board of Canadian Registered Safety Professionals',
      year: 2019,
      summary: 'Professional occupational health and safety designation.',
      sortOrder: 1,
      version: 1,
    },
    {
      id: 'default-cert-2',
      section: 'certifications',
      title: 'Certified Health and Safety Auditor',
      organisation: 'Energy Safety Canada',
      year: 2019,
      summary: null,
      sortOrder: 2,
      version: 1,
    },
    {
      id: 'default-cert-3',
      section: 'certifications',
      title: 'National Construction Safety Officer (NCSO®)',
      organisation: 'Alberta Construction Safety Association',
      year: null,
      summary: null,
      sortOrder: 3,
      version: 1,
    },
    {
      id: 'default-cert-4',
      section: 'certifications',
      title: 'C.S.S.',
      organisation: 'BC Construction Safety Alliance',
      year: 2015,
      summary: null,
      sortOrder: 4,
      version: 1,
    },
    {
      id: 'default-cert-5',
      section: 'certifications',
      title: 'Incident Command System 100',
      organisation: 'Government of Alberta',
      year: 2015,
      summary: null,
      sortOrder: 5,
      version: 1,
    },
  ],
  projects: [
    {
      id: 'default-proj-1',
      section: 'projects',
      title: 'Husky to Federated Co-operatives branding conversion',
      organisation: '51 retail locations across Western Canada',
      year: 2024,
      summary: 'Coordinated site safety plans, hazard assessments, inspections, contractor communication and workforce orientations during the multi-site conversion.',
      sortOrder: 1,
      version: 1,
    },
  ],
  volunteering: [
    {
      id: 'default-vol-1',
      section: 'volunteering',
      title: 'Occupational Health and Safety Student Mentor',
      organisation: 'Northern Alberta Institute of Technology (NAIT)',
      year: null,
      summary: 'Provides mentorship and presentation coaching to Occupational Health and Safety students.',
      sortOrder: 1,
      version: 1,
    },
    {
      id: 'default-vol-2',
      section: 'volunteering',
      title: 'Edmonton Regional Safety Committee Member',
      organisation: 'Alberta Construction Safety Association',
      year: null,
      summary: null,
      sortOrder: 2,
      version: 1,
    },
  ],
};

export const SERVICE_AREAS = [
  { name: 'Edmonton', subtitle: 'Metropolitan Area' },
  { name: 'Downtown Edmonton', subtitle: 'Commercial & Financial Core' },
  { name: 'Windermere', subtitle: 'Southwest Communities' },
  { name: 'Leduc', subtitle: 'City of Leduc & Nisku' },
  { name: 'Sherwood Park', subtitle: 'Strathcona County & Surrounding Communities' },
];

export const DOCUMENT_CARDS = [
  {
    title: 'Affidavits & Statutory Declarations',
    badge: 'Most Requested',
    detail:
      'Sworn or affirmed affidavits for legal name changes, employer matters, education records, claim matters, and solemn statutory declarations for use in Alberta.',
  },
  {
    title: 'Travel Consent Letters (Minor & Adult)',
    badge: 'Families',
    detail:
      'Consent letters for children under 19 travelling without one or both parents, plus adult spousal travel consent documentation. Note: For international child travel, the Government of Canada strongly recommends a notary public witness—confirm with your airline or destination.',
  },
  {
    title: 'Legal Name Change Paperwork',
    badge: 'Personal',
    detail:
      'Alberta Vital Statistics legal name change affidavits and supporting declaration forms reviewed for completeness before signing.',
  },
  {
    title: 'Car Accident & Insurance Forms',
    badge: 'Insurance',
    detail:
      'Statutory declarations, proof-of-loss statements, and witnessed insurance claim documentation handled with strict confidentiality.',
  },
  {
    title: 'Power of Attorney & Financial Declarations',
    badge: 'Financial',
    detail:
      'Witnessed declarations supporting banking, mortgage, insurance, housing, lease, and real estate paperwork in Alberta.',
  },
  {
    title: 'Will Signing — Affidavit of Execution',
    badge: 'Mobile Available',
    detail:
      'Mobile visits to your residence or arranged location to commission the Affidavit of Execution for an Alberta will.',
  },
  {
    title: 'Employment & Immigration Declarations',
    badge: 'Career & Residency',
    detail:
      'Commissioning for employment verification declarations, Alberta residency statements, and supporting personal affidavits.',
  },
  {
    title: 'Document Printing (Standalone or Combined)',
    badge: 'Quoted on Enquiry',
    detail:
      'Need clean, crisp hard copies before signing? Request document printing on its own or combined with your commissioning appointment.',
  },
];

export const HSE_DISCIPLINES = [
  {
    title: 'Safety Program Setup from Scratch',
    detail:
      'Practical, plain-language Health & Safety Management Systems built specifically for your crew size, trades, and Alberta OHS obligations.',
  },
  {
    title: 'COR & SECOR Readiness Preparation',
    detail:
      'Gap analysis, documentation structuring, inspection routines, and mock-review readiness so your organization enters its Certifying Partner audit prepared.',
  },
  {
    title: 'Alberta OHS Regulatory Compliance',
    detail:
      'Clear interpretation of the Alberta OHS Act, Regulation, and Code tailored to construction, industrial, logistics, and commercial operations.',
  },
  {
    title: 'Hazard Identification & Risk Assessment',
    detail:
      'Formal site hazard assessments (FHA), Field Level Hazard Assessments (FLHA), and practical control measures your supervisors actually use.',
  },
  {
    title: 'Workplace Incident Investigation & Reporting',
    detail:
      'Structured root-cause analysis, corrective action tracking, and Alberta OHS reporting guidance to prevent repeat incidents.',
  },
  {
    title: 'HSE Auditing & Worksite Inspections',
    detail:
      'Internal pre-audit reviews, active worksite walkthroughs, and corrective action roadmaps across Greater Edmonton job sites.',
  },
  {
    title: 'WCB Claims Management & Return-to-Work',
    detail:
      'Modified work program design, WCB documentation alignment, and constructive return-to-work coordination.',
  },
  {
    title: 'Contractor Safety & Leadership Alignment',
    detail:
      'Subcontractor pre-qualification protocols, toolbox talk structures, and frontline supervisor safety coaching.',
  },
];

export const HOME_FAQS = [
  {
    q: 'How do I arrange an appointment?',
    a: 'Send a short enquiry through either the Document Services or HSE Consulting page, or call, text (780-918-8863), or email (best.consulting@outlook.com) with your service need, location in Greater Edmonton, and preferred timeframe. Sending an enquiry registers your request with a reference number; appointments are confirmed once timing, meeting location, and total fees are mutually agreed.',
  },
  {
    q: 'Can you commission documents and notarize copies?',
    a: 'As an Alberta Commissioner for Oaths, we administer oaths and take affidavits, affirmations, and statutory declarations for use in Alberta. A Commissioner for Oaths is not a Notary Public and cannot certify true copies, notarize signatures, or provide legal advice. If your document is going outside Canada, confirm with the receiving office whether a Notary Public is required.',
  },
  {
    q: 'Do you offer mobile visits across Greater Edmonton?',
    a: 'Yes. Direct mobile visits are available across Edmonton, Downtown Edmonton, Windermere, Leduc, Sherwood Park, and surrounding communities. Mobile travel fees apply based on distance and scheduling and are always confirmed upfront before booking.',
  },
  {
    q: 'Are evening, weekend, or urgent same-day appointments available?',
    a: 'Yes, evening, weekend, and urgent same-day appointments are available strictly by arrangement. Select your timing preference in the enquiry form or call/text directly for same-day availability.',
  },
  {
    q: 'What should I prepare before my commissioning appointment?',
    a: 'Bring valid government-issued photo ID, your completed document (leave the signature line blank—you must sign in front of the commissioner), and every exhibit referenced in the affidavit.',
  },
  {
    q: 'How does COR / SECOR consulting work in Alberta?',
    a: 'We help employers with 10 or fewer workers (SECOR) and more than 10 workers (COR) build and organize their Safety Management System from scratch and prepare for review. Under Alberta rules, a consultant who helps build your safety system cannot conduct your external COR audit—we focus on getting your system audit-ready for an independent certified auditor.',
  },
];

// Curated high-resolution editorial imagery (warm lighting matching parchment & espresso palette)
export const IMAGES = {
  documentHero:
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=85',
  hseHero:
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1400&q=85',
};
