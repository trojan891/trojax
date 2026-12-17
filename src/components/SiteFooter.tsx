import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { db } from '../lib/firebase';

interface SiteFooterProps {
  navigate: (to: string) => void;
}

export function SiteFooter({ navigate }: SiteFooterProps) {
  const { effectiveSettings } = useTrojax();
  const [istTime, setIstTime] = useState<string>('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    if (!effectiveSettings.footerShowIstClock) return;
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, [effectiveSettings.footerShowIstClock]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const resp = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = (await resp.json()) as { ok?: boolean; email?: string; error?: string };
      if (!resp.ok || !data.ok || !data.email) {
        throw new Error(data.error ?? 'Could not subscribe.');
      }

      const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await setDoc(doc(db, 'newsletter_subscribers', subId), {
        id: subId,
        email: data.email,
        status: 'active',
        createdAt: serverTimestamp(),
      });

      setNewsletterStatus('done');
      setNewsletterEmail('');
      setNewsletterMsg('Subscribed to TROJAX updates.');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Subscription failed.');
    }
  };

  const visibleNav = [...effectiveSettings.navItems]
    .filter((n) => n.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const socialLinks = [
    { label: 'Instagram', url: effectiveSettings.instagramUrl },
    { label: 'GitHub', url: effectiveSettings.githubUrl },
    { label: 'LinkedIn', url: effectiveSettings.linkedinUrl },
    { label: 'X', url: effectiveSettings.xUrl },
    { label: 'YouTube', url: effectiveSettings.youtubeUrl },
  ].filter((s) => Boolean(s.url?.trim()));

  const hasContactColumn = Boolean(
    effectiveSettings.contactEmail ||
      effectiveSettings.contactPhone ||
      effectiveSettings.officeAddress ||
      socialLinks.length > 0,
  );

  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#0EA5E9] via-[#0284C7] to-[#0369A1] text-white">
      {/* Soft radial highlight inspired by reference full-bleed colored footer */}
      <div
        aria-hidden="true"
        className="absolute -top-32 right-0 w-[460px] h-[460px] rounded-full bg-white/10 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 space-y-12">
        {/* Newsletter & Studio Statement */}
        {effectiveSettings.footerShowNewsletter && (
          <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Build Something Remarkable With {effectiveSettings.siteName}
              </h3>
              <p className="text-sm text-sky-100 mt-1.5">
                Subscribe for product releases, engineering updates, and launch announcements.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="email"
                required
                aria-label="Email address for updates"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="px-4 py-3 rounded-xl bg-white text-[#0F172A] placeholder:text-[#64748B] text-sm min-w-[240px] focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterStatus === 'loading'}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-900 text-white text-sm font-semibold transition-colors shrink-0"
              >
                <span>{newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {newsletterMsg && (
          <div
            className={`text-xs font-medium inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
              newsletterStatus === 'error'
                ? 'bg-rose-500/20 text-white'
                : 'bg-white/15 text-sky-50'
            }`}
          >
            {newsletterStatus === 'done' && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>{newsletterMsg}</span>
          </div>
        )}

        {/* Directory Columns — Only show configured columns, NEVER expose Admin/Login */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/20">
          <div className={`${hasContactColumn ? 'md:col-span-4' : 'md:col-span-5'} space-y-4`}>
            <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {effectiveSettings.siteName}
            </div>
            <p className="text-sm text-sky-100 leading-relaxed max-w-md">
              {effectiveSettings.footerDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {effectiveSettings.footerShowSystemStatus && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-xs font-medium text-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  <span>{effectiveSettings.footerSystemStatusText || 'All Systems Operational'}</span>
                </span>
              )}
              {effectiveSettings.footerShowIstClock && istTime && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-100 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{istTime}</span>
                </span>
              )}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              {visibleNav.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="text-sky-50 hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/projects/the-trogym')}
                  className="text-sky-50 hover:text-white transition-colors"
                >
                  THE TroGYM
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
              Legal
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/privacy-policy')}
                  className="text-sky-50 hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="text-sky-50 hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

          {hasContactColumn && (
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
                Connect
              </h4>
              <ul className="space-y-2 text-sm text-sky-50">
                {effectiveSettings.contactEmail && (
                  <li className="break-all">
                    <a href={`mailto:${effectiveSettings.contactEmail}`} className="hover:text-white">
                      {effectiveSettings.contactEmail}
                    </a>
                  </li>
                )}
                {effectiveSettings.contactPhone && (
                  <li>
                    <a href={`tel:${effectiveSettings.contactPhone}`} className="hover:text-white">
                      {effectiveSettings.contactPhone}
                    </a>
                  </li>
                )}
                {socialLinks.map((soc) => (
                  <li key={soc.label}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      {soc.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Bottom Copyright Line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-100/90">
          <p>
            © {new Date().getFullYear()} {effectiveSettings.footerCopyright}
          </p>
          <p>Crafted in Light Blue &amp; White Precision.</p>
        </div>
      </div>
    </footer>
  );
}
