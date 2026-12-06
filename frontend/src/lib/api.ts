import type { GroupedProfile, ServiceItem, SiteSettings } from './defaults';

export const API_BASE = '';

async function fetchContent<T>(path: string): Promise<T> {
  const origin = process.env.API_ORIGIN || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const response = await fetch(new URL('/api/v1/' + path, origin), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Public information is temporarily unavailable.');
  return response.json();
}

export const fetchSiteSettings = () => fetchContent<SiteSettings>('site-settings');
export const fetchProfile = () => fetchContent<GroupedProfile>('profile');
export async function fetchServices() {
  return (await fetchContent<{ items: ServiceItem[] }>('services')).items;
}
