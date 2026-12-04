import {
  DEFAULT_PROFILE,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  type GroupedProfile,
  type ServiceItem,
  type SiteSettings,
} from './defaults';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

async function safeJsonFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  return safeJsonFetch<SiteSettings>('/api/v1/site-settings', DEFAULT_SITE_SETTINGS);
}

export async function fetchServices(): Promise<ServiceItem[]> {
  const data = await safeJsonFetch<{ items: ServiceItem[] }>('/api/v1/services', {
    items: DEFAULT_SERVICES,
  });
  return data.items ?? DEFAULT_SERVICES;
}

export async function fetchProfile(): Promise<GroupedProfile> {
  return safeJsonFetch<GroupedProfile>('/api/v1/profile', DEFAULT_PROFILE);
}
