import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from './SafeImage';

interface SiteHeaderProps {
  pathname: string;
  activeHash: string;
  navigate: (to: string) => void;
}

export function SiteHeader({ pathname, activeHash, navigate }: SiteHeaderProps) {
  const { effectiveSettings } = useTrojax();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visibleNav = [...effectiveSettings.navItems]
    .filter((item) => item.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const isNavActive = (href: string) => {
    const [hrefPath, hrefHash] = href.split('#');
    const normalizedHash = hrefHash ? `#${hrefHash}` : '';
    if (pathname === '/' && normalizedHash) {
      if (normalizedHash === '#home' && (!activeHash || activeHash === '#home')) return true;
      return activeHash === normalizedHash;
    }
    return pathname === (hrefPath || '/');
  };

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/88 backdrop-blur-lg border-b border-[#DCEAF5] shadow-[0_6px_28px_-14px_rgba(3,105,161,0.16)]'
          : 'bg-white/70 backdrop-blur-md border-b border-[#DCEAF5]/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('/#home')}
          className="inline-flex items-center gap-2.5 text-left group shrink-0"
          aria-label={`${effectiveSettings.siteName} home`}
        >
          {effectiveSettings.logoUrl ? (
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#DCEAF5]">
              <SafeImage
                src={effectiveSettings.logoUrl}
                alt={effectiveSettings.siteName}
                fallbackTitle={effectiveSettings.logoText}
                eager
              />
            </div>
          ) : (
            <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#38BDF8] via-[#0EA5E9] to-[#0369A1] flex items-center justify-center text-white shadow-sm shadow-sky-500/20 group-hover:scale-[1.03] transition-transform">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 6h16M12 6v13M7.5 11.5L12 16l4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
          <div className="flex flex-col leading-none">
            <span className="font-display font-extrabold text-lg tracking-tight text-[#0F172A]">
              {effectiveSettings.logoText}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#0369A1]/80 hidden sm:block mt-0.5">
              Technology Studio
            </span>
          </div>
        </button>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {visibleNav.map((item) => {
            const active = isNavActive(item.href);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-lg ${
                  active
                    ? 'text-[#0369A1]'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="trojax-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-3.5 right-3.5 -bottom-0.5 h-0.5 rounded-full bg-[#0EA5E9]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Toggle (Never contains any admin/login button) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick(effectiveSettings.quoteButtonHref || '/#contact')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold shadow-sm shadow-sky-500/20 transition-all hover:-translate-y-0.5"
          >
            <span>{effectiveSettings.quoteButtonText || 'Get a Quote'}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCEAF5] bg-white text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden border-t border-[#DCEAF5] bg-white"
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
              {visibleNav.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.href)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E0F2FE] text-[#0369A1]'
                        : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNavClick(effectiveSettings.quoteButtonHref || '/#contact')}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold"
              >
                <span>{effectiveSettings.quoteButtonText || 'Get a Quote'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
