'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { API_BASE } from '@/lib/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(res.status === 401 ? 'Invalid email or password.' : res.status === 429 ? 'Too many attempts. Please wait before signing in again.' : 'Sign-in is temporarily unavailable. Please try again.');
        return;
      }
      router.replace('/admin');
    } catch {
      setError('Unable to reach the sign-in service. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="editorial-card w-full max-w-md rounded-3xl p-8">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="Seal & Sign"
            className="h-11 w-11 rounded-xl border border-gold/40 object-cover"
          />
          <div>
            <h1 className="font-serif text-2xl font-bold text-espresso">Staff Sign In</h1>
            <p className="text-xs text-stone">Seal &amp; Sign Admin Dashboard</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-bark">
              Staff Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="best.consulting@outlook.com"
              className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-bark">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="admin-password"
                type={passwordVisible ? 'text' : 'password'}
                required
                autoComplete="current-password"
                spellCheck={false}
                autoCapitalize="none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-hairline bg-ivory py-2.5 pl-3.5 pr-16 text-sm text-espresso focus:border-gold focus:bg-white focus:outline-none [&::-ms-reveal]:hidden"
              />
              <button
                type="button"
                aria-controls="admin-password"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                onClick={() => setPasswordVisible(visible => !visible)}
                className="absolute inset-y-0 right-1 min-w-12 rounded-lg px-2 text-sm font-semibold text-bark hover:underline focus-visible:outline-2 focus-visible:outline-brass"
              >
                {passwordVisible ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-espresso py-3 text-sm font-semibold text-ivory transition hover:bg-bark disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs font-semibold text-stone hover:text-espresso">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
