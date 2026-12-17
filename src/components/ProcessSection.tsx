import { motion } from 'framer-motion';
import { Compass, Layers } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';

export function ProcessSection() {
  const { effectiveSettings } = useTrojax();

  if (effectiveSettings.processSteps.length === 0) {
    return null;
  }

  return (
    <section id="process" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2.5">
            <Compass className="w-3.5 h-3.5 text-[#0EA5E9]" />
            <span>How We Work</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance">
            {effectiveSettings.processHeading}
          </h2>
          {effectiveSettings.processSubheading && (
            <p className="mt-3 text-[#64748B] text-base">{effectiveSettings.processSubheading}</p>
          )}
        </div>

        <div className="relative">
          {/* Desktop connecting line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-10 left-12 right-12 h-px bg-gradient-to-r from-[#DCEAF5] via-[#38BDF8] to-[#DCEAF5]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {effectiveSettings.processSteps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.07 }}
                className="relative rounded-2xl border border-[#DCEAF5] bg-white p-6 shadow-xs hover:border-[#38BDF8] hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#0369A1] text-white font-mono font-bold text-sm shadow-sm">
                    {step.stepNumber}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">{step.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{step.description}</p>
                </div>

                {step.deliverable && (
                  <div className="pt-4 border-t border-[#DCEAF5] flex items-start gap-2 text-xs text-[#0369A1]">
                    <Layers className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0 mt-0.5" />
                    <span className="font-medium">{step.deliverable}</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
