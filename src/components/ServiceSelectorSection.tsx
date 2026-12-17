import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from './SafeImage';

interface ServiceSelectorSectionProps {
  navigate: (to: string) => void;
}

export function ServiceSelectorSection({ navigate }: ServiceSelectorSectionProps) {
  const { services } = useTrojax();
  const publishedServices = services.filter((s) => s.status === 'published');
  const [selectedId, setSelectedId] = useState<string>('');

  useEffect(() => {
    if (publishedServices.length > 0 && !publishedServices.some((s) => s.id === selectedId)) {
      setSelectedId(publishedServices[0].id);
    }
  }, [publishedServices, selectedId]);

  // Empty by default until admin publishes services
  if (publishedServices.length === 0) {
    return null;
  }

  const activeService =
    publishedServices.find((s) => s.id === selectedId) ?? publishedServices[0];

  return (
    <section id="services" className="py-20 lg:py-24 bg-white border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-3">
            <Layers className="w-3.5 h-3.5 text-[#0EA5E9]" />
            <span>Interactive Services</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance">
            Tailored Web &amp; Software Solutions
          </h2>
          <p className="mt-3 text-[#64748B] text-base sm:text-lg">
            Select a capability below to inspect deliverables, technologies, and estimated timelines.
          </p>
        </div>

        {/* Interactive Selector Tabs + Featured Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {publishedServices.map((service, index) => {
              const isSelected = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedId(service.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-[#0EA5E9] bg-[#E0F2FE]/55 shadow-sm'
                      : 'border-[#DCEAF5] bg-[#F8FAFC] hover:bg-white hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                          isSelected
                            ? 'bg-[#0EA5E9] text-white'
                            : 'bg-white text-[#0369A1] border border-[#DCEAF5]'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display font-semibold text-[#0F172A] truncate">
                        {service.title}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#0369A1] shrink-0">
                      {service.category}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#64748B] line-clamp-2">{service.shortDescription}</p>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeService.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-7 rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] overflow-hidden shadow-sm"
          >
            {activeService.imageUrl && (
              <div className="aspect-[16/7] w-full overflow-hidden border-b border-[#DCEAF5]">
                <SafeImage
                  src={activeService.imageUrl}
                  alt={activeService.title}
                  fallbackTitle={activeService.title}
                  fallbackSubtitle={activeService.category}
                />
              </div>
            )}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#0EA5E9]">
                    {activeService.category}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#0F172A] mt-1">
                    {activeService.title}
                  </h3>
                </div>
                {activeService.startingPriceLabel && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
                      Starting From
                    </div>
                    <div className="font-display font-bold text-lg text-[#0369A1] tabular-nums">
                      {activeService.startingPriceLabel}
                    </div>
                  </div>
                )}
              </div>

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                {activeService.fullDescription || activeService.shortDescription}
              </p>

              {activeService.features.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {activeService.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-[#0F172A]">
                      <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-[#DCEAF5] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeService.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-white border border-[#DCEAF5] text-[#0369A1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${activeService.slug}`)}
                    className="text-sm font-semibold text-[#0369A1] hover:text-[#0EA5E9] transition-colors"
                  >
                    Full Service Details →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/#contact')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                  >
                    <span>{activeService.ctaText || 'Start Project'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
