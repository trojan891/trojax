import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Info, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import {
  buildAttachedQuoteScope,
  calculateScopeTotals,
  formatInr,
  getDefaultSelectedModuleIds,
  isModuleAvailableForMode,
  resolveModuleToggle,
  sanitizeSelectionForMode,
} from '../shared/calculator';
import type { PricingMode } from '../shared/types';

function AnimatedInrValue({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const end = value;
    if (start === end) return;
    const duration = 340;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + (end - start) * eased);
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className="tabular-nums">{formatInr(displayValue)}</span>;
}

interface PricingSectionProps {
  navigate: (to: string) => void;
}

export function PricingSection({ navigate }: PricingSectionProps) {
  const {
    pricingPlans,
    calculatorModules,
    activePricingMode,
    setActivePricingMode,
    setAttachedQuoteScope,
  } = useTrojax();

  const publishedPlans = pricingPlans.filter((p) => p.status === 'published');
  const enabledModules = [...calculatorModules]
    .filter((m) => m.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    getDefaultSelectedModuleIds(enabledModules, activePricingMode),
  );

  // Sync when calculatorModules load from Firestore
  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.length === 0) {
        return getDefaultSelectedModuleIds(enabledModules, activePricingMode);
      }
      return sanitizeSelectionForMode(enabledModules, prev, activePricingMode);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatorModules.length]);

  const handleModeChange = (nextMode: PricingMode) => {
    setActivePricingMode(nextMode);
    setSelectedIds((prev) => sanitizeSelectionForMode(enabledModules, prev, nextMode));
  };

  const handleToggleModule = (id: string) => {
    setSelectedIds((prev) => resolveModuleToggle(enabledModules, prev, id, activePricingMode));
  };

  const handleResetCalculator = () => {
    setSelectedIds(getDefaultSelectedModuleIds(enabledModules, activePricingMode));
  };

  const totals = calculateScopeTotals(enabledModules, selectedIds, activePricingMode);

  const handleRequestProposal = () => {
    const scope = buildAttachedQuoteScope(enabledModules, selectedIds, activePricingMode);
    setAttachedQuoteScope(scope);
    navigate('/#contact');
  };

  return (
    <section id="pricing" className="py-20 lg:py-24 bg-white border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Mode Switcher Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0EA5E9]" />
              <span>Transparent Pricing &amp; Estimator</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance">
              Build Only What You Need — Clearly Priced
            </h2>
            <p className="mt-3 text-[#64748B] text-base">
              Switch between Development Only (source delivery &amp; staging) or Complete Live Website (with domain registration, hosting, and optional maintenance separated transparently).
            </p>
          </div>

          <div
            className="inline-flex p-1 rounded-xl bg-[#F8FAFC] border border-[#DCEAF5] self-start lg:self-auto"
            role="group"
            aria-label="Pricing mode selector"
          >
            <button
              type="button"
              onClick={() => handleModeChange('dev_only')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activePricingMode === 'dev_only'
                  ? 'bg-[#0EA5E9] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Development Only
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('complete_live')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activePricingMode === 'complete_live'
                  ? 'bg-[#0EA5E9] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Complete Live Website
            </button>
          </div>
        </div>

        {/* Website Development Pricing Plans Grid (Hidden until Admin publishes plans) */}
        {publishedPlans.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {publishedPlans.map((plan) => {
              const displayPrice =
                activePricingMode === 'dev_only' ? plan.devOnlyPriceInr : plan.completeLivePriceInr;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                    plan.recommended
                      ? 'border-[#0EA5E9] bg-gradient-to-b from-[#E0F2FE]/45 to-white shadow-md'
                      : 'border-[#DCEAF5] bg-[#F8FAFC] hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-lg text-[#0F172A]">{plan.name}</h3>
                      {plan.discountLabel && (
                        <span className="px-2 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] text-[11px] font-semibold shrink-0">
                          {plan.discountLabel}
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                          {displayPrice !== null ? formatInr(displayPrice) : plan.priceLabel}
                        </span>
                        {plan.originalPriceInr && displayPrice !== null && (
                          <span className="text-sm text-[#64748B] line-through tabular-nums">
                            {formatInr(plan.originalPriceInr)}
                          </span>
                        )}
                      </div>
                      {plan.pagesLabel && (
                        <p className="text-xs font-medium text-[#0369A1] mt-1">{plan.pagesLabel}</p>
                      )}
                    </div>

                    <p className="text-xs text-[#64748B] leading-relaxed">{plan.description}</p>

                    <ul className="space-y-2 pt-2 border-t border-[#DCEAF5]">
                      {plan.includedFeatures.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#0F172A]">
                          <Check className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                      {plan.excludedFeatures.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#64748B]">
                          <X className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#DCEAF5] space-y-2">
                    {plan.deliveryPeriod && (
                      <p className="text-[11px] text-[#64748B]">
                        Delivery: <strong className="text-[#0F172A]">{plan.deliveryPeriod}</strong>
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('/#contact')}
                      className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                        plan.recommended
                          ? 'bg-[#0EA5E9] hover:bg-[#0369A1] text-white'
                          : 'bg-white border border-[#DCEAF5] hover:border-[#0EA5E9] text-[#0F172A]'
                      }`}
                    >
                      Request This Plan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Interactive Cost Calculator (Reference-inspired 2-column dark-navy/sky summary + toggle modules) */}
        <div
          id="calculator"
          className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-5 sm:p-8 lg:p-10 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCEAF5]">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Interactive Project Cost Calculator
              </h3>
              <p className="text-sm text-[#64748B] mt-1">
                Toggle features on or off to calculate a real-time estimate and attach it directly to your inquiry.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetCalculator}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCEAF5] bg-white hover:border-[#38BDF8] text-xs font-semibold text-[#475569] hover:text-[#0F172A] self-start md:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Scope</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-7 items-start">
            {/* Module Toggles */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {enabledModules.map((mod) => {
                const available = isModuleAvailableForMode(mod, activePricingMode);
                const isSelected = selectedIds.includes(mod.id) && available;
                const billingLabel =
                  mod.billingType === 'monthly'
                    ? '/mo'
                    : mod.billingType === 'yearly'
                      ? '/yr'
                      : '';

                return (
                  <button
                    key={mod.id}
                    type="button"
                    disabled={!available}
                    aria-pressed={isSelected}
                    onClick={() => handleToggleModule(mod.id)}
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                      !available
                        ? 'border-[#DCEAF5]/60 bg-slate-100/70 opacity-60 cursor-not-allowed'
                        : isSelected
                          ? 'border-[#0EA5E9] bg-white shadow-sm ring-1 ring-[#38BDF8]/40'
                          : 'border-[#DCEAF5] bg-white/80 hover:border-[#38BDF8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#0F172A] leading-snug">
                          {mod.name}
                        </div>
                        <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{mod.description}</p>
                      </div>

                      {/* Accessible Toggle Switch */}
                      <span
                        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors mt-0.5 ${
                          isSelected ? 'bg-[#0EA5E9]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                            isSelected ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#DCEAF5]/60 text-xs">
                      <span className="font-mono font-bold text-[#0369A1] tabular-nums">
                        {formatInr(mod.priceInr)}
                        {billingLabel}
                      </span>
                      {!available ? (
                        <span className="text-[11px] font-medium text-[#64748B]">
                          Complete Live only
                        </span>
                      ) : mod.dependsOnId ? (
                        <span className="text-[11px] text-[#64748B]">Auto-links dependency</span>
                      ) : (
                        <span className="text-[11px] capitalize text-[#64748B]">{mod.category}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sticky Live Estimate Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#0B2545] to-[#0369A1] text-white p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sky-300 font-semibold">
                    Live Estimate Summary
                  </span>
                  <h4 className="font-display text-lg font-bold text-white mt-0.5">
                    {activePricingMode === 'dev_only'
                      ? 'Development Only Mode'
                      : 'Complete Live Website Mode'}
                  </h4>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0">
                  {totals.selectedCount} Selected
                </span>
              </div>

              {/* Animated Totals */}
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-sky-200">Estimated One-Time Build Cost</div>
                  <div className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white mt-1">
                    <AnimatedInrValue value={totals.oneTimeTotalInr} />
                  </div>
                </div>

                {(totals.yearlyTotalInr > 0 || totals.monthlyTotalInr > 0) && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <div className="text-[11px] text-sky-200">Annual Hosting / Domain</div>
                      <div className="font-display font-bold text-lg text-white mt-0.5">
                        <AnimatedInrValue value={totals.yearlyTotalInr} />
                        <span className="text-xs font-normal text-sky-200">/yr</span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <div className="text-[11px] text-sky-200">Monthly Maintenance</div>
                      <div className="font-display font-bold text-lg text-white mt-0.5">
                        <AnimatedInrValue value={totals.monthlyTotalInr} />
                        <span className="text-xs font-normal text-sky-200">/mo</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Modules Checklist */}
              <div className="border-t border-white/15 pt-4 space-y-2 max-h-48 overflow-y-auto pr-1">
                <div className="text-xs font-semibold text-sky-200 mb-1.5">Included in Scope</div>
                {totals.selectedModules.length === 0 ? (
                  <p className="text-xs text-sky-100/70">Select at least one module on the left.</p>
                ) : (
                  totals.selectedModules.map((mod) => (
                    <div key={mod.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-sky-50 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                        <span className="truncate">{mod.name}</span>
                      </span>
                      <span className="font-mono text-sky-200 tabular-nums shrink-0">
                        {formatInr(mod.priceInr)}
                        {mod.billingType === 'monthly'
                          ? '/mo'
                          : mod.billingType === 'yearly'
                            ? '/yr'
                            : ''}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-xl bg-white/8 border border-white/10 p-3 flex items-start gap-2.5 text-[11px] text-sky-100/90 leading-relaxed">
                <Info className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>
                  Domain, hosting, and ongoing maintenance are itemized separately from development fees. Final scope is confirmed after discovery.
                </span>
              </div>

              <button
                type="button"
                disabled={totals.selectedCount === 0}
                onClick={handleRequestProposal}
                className="w-full py-3.5 px-5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-50 text-[#0F172A] hover:text-white font-bold text-sm transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-sky-950/30"
              >
                <Send className="w-4 h-4" />
                <span>Request Proposal With This Estimate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
