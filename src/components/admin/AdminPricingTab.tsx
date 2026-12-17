import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import { formatInr } from '../../shared/calculator';
import type { BillingType, CalculatorCategory, CalculatorModuleItem, PricingPlanItem } from '../../shared/types';
import { ConfirmDialog } from '../ConfirmDialog';

export function AdminPricingTab() {
  const {
    pricingPlans,
    calculatorModules,
    upsertPricingPlan,
    deletePricingPlan,
    syncTrendingMarketPricing,
    setAllPlansPublishStatus,
    upsertCalculatorModule,
    deleteCalculatorModule,
  } = useTrojax();

  const [editingPlan, setEditingPlan] = useState<PricingPlanItem | null>(null);
  const [editingModule, setEditingModule] = useState<CalculatorModuleItem | null>(null);
  const [pendingDeletePlan, setPendingDeletePlan] = useState<PricingPlanItem | null>(null);
  const [pendingDeleteModule, setPendingDeleteModule] = useState<CalculatorModuleItem | null>(null);
  const [confirmSyncRates, setConfirmSyncRates] = useState(false);
  const [syncingRates, setSyncingRates] = useState(false);
  const [batchUpdating, setBatchUpdating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const togglePlanPublish = async (plan: PricingPlanItem) => {
    await upsertPricingPlan(
      {
        ...plan,
        status: plan.status === 'published' ? 'draft' : 'published',
      },
      false,
    );
  };

  const handleSavePlanEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    await upsertPricingPlan(editingPlan, false);
    setEditingPlan(null);
  };

  const handleSaveModuleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModule) return;
    const isNew = !calculatorModules.some((m) => m.id === editingModule.id);
    await upsertCalculatorModule(editingModule, isNew);
    setEditingModule(null);
  };

  const handleAddNewModule = () => {
    setEditingModule({
      id: `calc_mod_${Date.now()}`,
      name: 'New Feature Module',
      description: 'Describe what this feature includes.',
      category: 'addon',
      billingType: 'one_time',
      priceInr: 5000,
      dependsOnId: 'calc_base_web',
      availableInDevOnly: true,
      availableInCompleteLive: true,
      defaultSelected: false,
      enabled: true,
      sortOrder: calculatorModules.length + 1,
      authorId: 'admin',
    });
  };

  const handleSyncMarketRates = async () => {
    setSyncingRates(true);
    setNotice(null);
    try {
      await syncTrendingMarketPricing();
      setNotice('Synced all 8 plans and 16 calculator modules to 2026 Indian market rates.');
    } finally {
      setSyncingRates(false);
      setConfirmSyncRates(false);
    }
  };

  const handleBatchStatus = async (status: 'published' | 'draft') => {
    setBatchUpdating(true);
    setNotice(null);
    try {
      await setAllPlansPublishStatus(status);
      setNotice(
        status === 'published'
          ? 'All pricing plans are now published on the public website.'
          : 'All pricing plans moved back to draft (hidden publicly).',
      );
    } finally {
      setBatchUpdating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Trending Market Rate Benchmark & Control Summary */}
      <section className="rounded-2xl border border-[#38BDF8]/50 bg-gradient-to-r from-[#E0F2FE]/60 via-white to-[#F8FAFC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0369A1]">
              <Sparkles className="w-3.5 h-3.5 text-[#0EA5E9]" />
              <span>2026 Indian Agency Market Pricing Controls</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Balanced Market Rates &amp; Visibility Control System
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Rates are calibrated to current Indian boutique agency benchmarks: Single-Page (<strong>₹7,999</strong>), Business Sites (<strong>₹14,999–₹24,999</strong>), Dynamic CMS (<strong>₹34,999</strong>), E-Commerce (<strong>₹49,999</strong>), Web Apps &amp; SaaS (<strong>₹74,999–₹1,24,999+</strong>), plus separated Domain (<strong>₹1,200/yr</strong>), Managed Cloud Hosting (<strong>₹4,500/yr</strong>), and Maintenance (<strong>₹2,499/mo</strong>).
            </p>
          </div>

          <button
            type="button"
            disabled={syncingRates}
            onClick={() => setConfirmSyncRates(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingRates ? 'animate-spin' : ''}`} />
            <span>{syncingRates ? 'Syncing...' : 'Sync Trending Market Rates'}</span>
          </button>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
            {notice}
          </div>
        )}
      </section>

      {/* 8 Draft Website Development Pricing Plans */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Website Development Pricing Plans ({pricingPlans.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Plans start as <strong>draft</strong> (hidden on public site). Edit Dev Only vs Complete Live prices and publish individually or in batch.
            </p>
          </div>
          {pricingPlans.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={batchUpdating}
                onClick={() => handleBatchStatus('published')}
                className="px-3 py-1.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs font-semibold"
              >
                Publish All
              </button>
              <button
                type="button"
                disabled={batchUpdating}
                onClick={() => handleBatchStatus('draft')}
                className="px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] hover:border-[#38BDF8] disabled:opacity-60 text-[#475569] text-xs font-semibold"
              >
                Set All Draft
              </button>
            </div>
          )}
        </div>

        {editingPlan && (
          <form onSubmit={handleSavePlanEdit} className="rounded-xl border border-[#38BDF8] bg-[#E0F2FE]/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-[#0369A1]">
                Editing Plan: {editingPlan.name}
              </h3>
              <button type="button" onClick={() => setEditingPlan(null)} className="text-xs text-[#64748B]">
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Plan Name</label>
                <input
                  type="text"
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Dev Only (INR)</label>
                <input
                  type="number"
                  value={editingPlan.devOnlyPriceInr ?? ''}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      devOnlyPriceInr: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="Custom Quote if empty"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Complete Live (INR)</label>
                <input
                  type="number"
                  value={editingPlan.completeLivePriceInr ?? ''}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      completeLivePriceInr: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Discount Badge</label>
                <input
                  type="text"
                  value={editingPlan.discountLabel}
                  onChange={(e) => setEditingPlan({ ...editingPlan, discountLabel: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">Included Features (one per line)</label>
                <textarea
                  rows={3}
                  value={editingPlan.includedFeatures.join('\n')}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      includedFeatures: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingPlan.description}
                  onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold">
                Save Plan Changes
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {pricingPlans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-[#0F172A] truncate">{plan.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      plan.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                  Dev: {plan.devOnlyPriceInr !== null ? formatInr(plan.devOnlyPriceInr) : plan.priceLabel} · Live:{' '}
                  {plan.completeLivePriceInr !== null ? formatInr(plan.completeLivePriceInr) : 'Custom'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => togglePlanPublish(plan)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    plan.status === 'published'
                      ? 'bg-white border border-[#DCEAF5] text-[#475569]'
                      : 'bg-[#0EA5E9] text-white'
                  }`}
                >
                  {plan.status === 'published' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPlan(plan)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DCEAF5] text-xs font-semibold text-[#0369A1]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeletePlan(plan)}
                  className="p-1.5 text-rose-600"
                  aria-label={`Delete ${plan.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Cost Calculator Modules */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Cost Calculator Modules ({calculatorModules.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Customize INR rates, recurring intervals, dependencies, and availability modes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddNewModule}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Module</span>
          </button>
        </div>

        {editingModule && (
          <form onSubmit={handleSaveModuleEdit} className="rounded-xl border border-[#38BDF8] bg-[#E0F2FE]/30 p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Module Name</label>
                <input
                  type="text"
                  required
                  value={editingModule.name}
                  onChange={(e) => setEditingModule({ ...editingModule, name: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Price (INR)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editingModule.priceInr}
                  onChange={(e) => setEditingModule({ ...editingModule, priceInr: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Billing Type</label>
                <select
                  value={editingModule.billingType}
                  onChange={(e) => setEditingModule({ ...editingModule, billingType: e.target.value as BillingType })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                >
                  <option value="one_time">One-Time</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Category</label>
                <select
                  value={editingModule.category}
                  onChange={(e) => setEditingModule({ ...editingModule, category: e.target.value as CalculatorCategory })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                >
                  <option value="core">Core</option>
                  <option value="addon">Addon</option>
                  <option value="recurring">Recurring</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={editingModule.description}
                  onChange={(e) => setEditingModule({ ...editingModule, description: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                />
              </div>
              <div className="md:col-span-2 flex flex-wrap items-center gap-4 pt-4 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={editingModule.availableInDevOnly}
                    onChange={(e) => setEditingModule({ ...editingModule, availableInDevOnly: e.target.checked })}
                  />
                  <span>Dev Only</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={editingModule.availableInCompleteLive}
                    onChange={(e) =>
                      setEditingModule({ ...editingModule, availableInCompleteLive: e.target.checked })
                    }
                  />
                  <span>Complete Live</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={editingModule.enabled}
                    onChange={(e) => setEditingModule({ ...editingModule, enabled: e.target.checked })}
                  />
                  <span>Enabled</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingModule(null)} className="px-3 py-1.5 text-xs text-[#64748B]">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold">
                Save Module
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {calculatorModules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-3.5 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="font-semibold text-[#0F172A] truncate">{mod.name}</div>
                <div className="text-[#0369A1] font-mono tabular-nums mt-0.5">
                  {formatInr(mod.priceInr)} ({mod.billingType})
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => upsertCalculatorModule({ ...mod, enabled: !mod.enabled }, false)}
                  className="p-1 text-[#0EA5E9]"
                  title={mod.enabled ? 'Disable module' : 'Enable module'}
                >
                  {mod.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingModule(mod)}
                  className="px-2 py-1 rounded bg-white border border-[#DCEAF5] font-semibold text-[#0369A1]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeleteModule(mod)}
                  className="p-1 text-rose-600"
                  aria-label={`Delete ${mod.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeletePlan)}
        title="Delete Pricing Plan?"
        description={`Remove "${pendingDeletePlan?.name ?? ''}"?`}
        onCancel={() => setPendingDeletePlan(null)}
        onConfirm={async () => {
          if (pendingDeletePlan) {
            await deletePricingPlan(pendingDeletePlan.id, pendingDeletePlan.name);
            setPendingDeletePlan(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteModule)}
        title="Delete Calculator Module?"
        description={`Remove "${pendingDeleteModule?.name ?? ''}"?`}
        onCancel={() => setPendingDeleteModule(null)}
        onConfirm={async () => {
          if (pendingDeleteModule) {
            await deleteCalculatorModule(pendingDeleteModule.id, pendingDeleteModule.name);
            setPendingDeleteModule(null);
          }
        }}
      />

      <ConfirmDialog
        open={confirmSyncRates}
        title="Sync 2026 Market Pricing?"
        description="This updates the 8 Website Pricing Plans (preserving your current Publish/Draft status) and 16 Calculator Modules in Firestore to the calibrated 2026 Indian market rates."
        confirmLabel="Sync Market Rates"
        onCancel={() => setConfirmSyncRates(false)}
        onConfirm={handleSyncMarketRates}
      />
    </div>
  );
}
