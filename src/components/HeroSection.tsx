import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calculator, Code2, Cpu, Layers, Sparkles } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { BUNDLED_STUDIO_VISUALS, resolveBundledAsset } from '../lib/assetMap';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  navigate: (to: string) => void;
}

export function HeroSection({ navigate }: HeroSectionProps) {
  const { effectiveSettings } = useTrojax();
  const rotatingWords =
    effectiveSettings.heroRotatingWords.length > 0
      ? effectiveSettings.heroRotatingWords
      : ['Modern Websites.', 'Powerful Web Applications.', 'Smart Business Software.', 'Digital Solutions.'];

  const [wordIndex, setWordIndex] = useState(0);
  const [focusTab, setFocusTab] = useState<'websites' | 'trogym' | 'calculator'>('websites');
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [rotatingWords.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!effectiveSettings.heroShowMouseParallax) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setPointerOffset({ x: nx, y: ny });
  };

  const heroImage =
    resolveBundledAsset(effectiveSettings.heroVisualUrl) || BUNDLED_STUDIO_VISUALS.heroGlassCore;

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointerOffset({ x: 0, y: 0 })}
      className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-white to-white border-b border-[#DCEAF5]"
    >
      {/* Subtle architectural sky-blue grid & ambient radiance */}
      <div className="absolute inset-0 trojax-dot-grid opacity-45 pointer-events-none" />
      <div
        className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full opacity-35 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #38BDF8 0%, #E0F2FE 55%, transparent 75%)' }}
      />
      <div
        className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0EA5E9 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-18 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
              <span className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
              <span>{effectiveSettings.tagline}</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.55rem] font-extrabold leading-[1.06] text-[#0F172A] text-balance">
                {effectiveSettings.heroHeading}
              </h1>

              {/* Rotating kinetic headline */}
              <div className="h-12 sm:h-14 overflow-hidden flex items-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={rotatingWords[wordIndex]}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#0EA5E9] to-[#0369A1] bg-clip-text text-transparent"
                  >
                    {rotatingWords[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl leading-relaxed">
              {effectiveSettings.heroSubtitle}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => navigate(effectiveSettings.heroPrimaryCtaHref || '/#contact')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white font-semibold text-sm sm:text-base shadow-md shadow-sky-500/20 transition-all hover:-translate-y-0.5"
              >
                <span>{effectiveSettings.heroPrimaryCtaText || 'Start Your Project'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate(effectiveSettings.heroSecondaryCtaHref || '/#projects')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#DCEAF5] bg-white hover:bg-[#F8FAFC] hover:border-[#38BDF8] text-[#0F172A] font-semibold text-sm sm:text-base transition-all"
              >
                <span>{effectiveSettings.heroSecondaryCtaText || 'Explore Our Work'}</span>
              </button>
            </div>

            {/* Interactive Build Focus Selector (Reference-inspired quick navigator, zero fake metrics) */}
            <div className="pt-4 border-t border-[#DCEAF5]/80 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B] mb-2.5">
                Interactive Studio Shortcuts
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFocusTab('websites');
                    navigate('/#calculator');
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left transition-all ${
                    focusTab === 'websites'
                      ? 'border-[#0EA5E9] bg-[#E0F2FE]/60 text-[#0369A1]'
                      : 'border-[#DCEAF5] bg-white text-[#475569] hover:border-[#38BDF8]'
                  }`}
                >
                  <Code2 className="w-4 h-4 shrink-0 text-[#0EA5E9]" />
                  <div>
                    <div className="text-xs font-semibold">Custom Web</div>
                    <div className="text-[11px] text-[#64748B]">Estimate scope</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFocusTab('trogym');
                    navigate('/projects/the-trogym');
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left transition-all ${
                    focusTab === 'trogym'
                      ? 'border-[#0EA5E9] bg-[#E0F2FE]/60 text-[#0369A1]'
                      : 'border-[#DCEAF5] bg-white text-[#475569] hover:border-[#38BDF8]'
                  }`}
                >
                  <Cpu className="w-4 h-4 shrink-0 text-[#0EA5E9]" />
                  <div>
                    <div className="text-xs font-semibold">THE TroGYM</div>
                    <div className="text-[11px] text-[#64748B]">Gym system</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFocusTab('calculator');
                    navigate('/#calculator');
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left transition-all ${
                    focusTab === 'calculator'
                      ? 'border-[#0EA5E9] bg-[#E0F2FE]/60 text-[#0369A1]'
                      : 'border-[#DCEAF5] bg-white text-[#475569] hover:border-[#38BDF8]'
                  }`}
                >
                  <Calculator className="w-4 h-4 shrink-0 text-[#0EA5E9]" />
                  <div>
                    <div className="text-xs font-semibold">Cost Builder</div>
                    <div className="text-[11px] text-[#64748B]">Live INR quote</div>
                  </div>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Animated Mouse-Parallax Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <motion.div
              animate={{
                rotateY: pointerOffset.x * 0.35,
                rotateX: -pointerOffset.y * 0.35,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              style={{ transformPerspective: 900 }}
              className="relative rounded-2xl border border-[#DCEAF5] bg-white/80 backdrop-blur-md p-3 shadow-[0_24px_60px_-20px_rgba(3,105,161,0.22)]"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-[#E0F2FE]">
                <SafeImage
                  src={heroImage}
                  alt="TROJAX light-blue architectural digital studio centerpiece"
                  fallbackTitle="TROJAX Studio Core"
                  fallbackSubtitle="Creative Technology"
                  eager
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0369A1]/45 via-transparent to-transparent pointer-events-none" />

                {/* Floating Glass Surface Overlay */}
                <motion.div
                  animate={{ x: pointerOffset.x * -0.45, y: pointerOffset.y * -0.45 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                  className="absolute bottom-3.5 left-3.5 right-3.5 rounded-xl bg-white/90 backdrop-blur-md border border-white/80 p-3.5 shadow-lg flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-[#DCEAF5]">
                      <SafeImage
                        src={BUNDLED_STUDIO_VISUALS.heroSpatialMonolith}
                        alt="Spatial architecture block"
                        fallbackTitle="Architecture"
                        eager
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F172A] truncate">
                        Modular Web &amp; Software Engineering
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        Clean UI, real-time architecture &amp; transparent scoping
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/#calculator')}
                    aria-label="Open interactive cost calculator"
                    className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </motion.div>
              </div>

              {/* Subtle bottom studio metadata bar */}
              <div className="mt-3 px-2 pb-1 flex items-center justify-between text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0369A1]">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Full-Stack Studio</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/projects/the-trogym')}
                  className="font-semibold text-[#0EA5E9] hover:text-[#0369A1] transition-colors"
                >
                  Featured: THE TroGYM →
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
