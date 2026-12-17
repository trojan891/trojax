import type { AttachedQuoteScope, CalculatorModuleItem, PricingMode } from './types';

export interface CalculatorTotals {
  oneTimeTotalInr: number;
  monthlyTotalInr: number;
  yearlyTotalInr: number;
  recurringCombinedInr: number;
  grandInitialTotalInr: number;
  selectedModules: CalculatorModuleItem[];
  selectedCount: number;
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function isModuleAvailableForMode(mod: CalculatorModuleItem, mode: PricingMode): boolean {
  if (!mod.enabled) return false;
  return mode === 'dev_only' ? mod.availableInDevOnly : mod.availableInCompleteLive;
}

export function getDefaultSelectedModuleIds(
  modules: CalculatorModuleItem[],
  mode: PricingMode,
): string[] {
  return modules
    .filter((mod) => isModuleAvailableForMode(mod, mode) && mod.defaultSelected)
    .map((mod) => mod.id);
}

/**
 * Pure toggle resolver that enforces dependency rules:
 * - Enabling a module automatically enables its ancestor `dependsOnId` chain (if available in mode).
 * - Disabling a module automatically disables any selected modules that depend on it.
 */
export function resolveModuleToggle(
  modules: CalculatorModuleItem[],
  currentSelectedIds: string[],
  targetId: string,
  mode: PricingMode,
): string[] {
  const byId = new Map(modules.map((m) => [m.id, m]));
  const target = byId.get(targetId);
  if (!target || !isModuleAvailableForMode(target, mode)) {
    return currentSelectedIds;
  }

  const next = new Set(currentSelectedIds);
  if (next.has(targetId)) {
    next.delete(targetId);
    // Cascade remove any module whose dependency chain includes targetId
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of Array.from(next)) {
        const mod = byId.get(id);
        if (mod && mod.dependsOnId && !next.has(mod.dependsOnId)) {
          next.delete(id);
          changed = true;
        }
      }
    }
  } else {
    next.add(targetId);
    // Ensure required parent dependencies are enabled
    let cursor: CalculatorModuleItem | undefined = target;
    const guard = new Set<string>();
    while (cursor && cursor.dependsOnId && !guard.has(cursor.dependsOnId)) {
      guard.add(cursor.dependsOnId);
      const parent = byId.get(cursor.dependsOnId);
      if (parent && isModuleAvailableForMode(parent, mode)) {
        next.add(parent.id);
        cursor = parent;
      } else {
        break;
      }
    }
  }

  // Filter out anything unavailable in the active mode
  return Array.from(next).filter((id) => {
    const mod = byId.get(id);
    return mod ? isModuleAvailableForMode(mod, mode) : false;
  });
}

export function sanitizeSelectionForMode(
  modules: CalculatorModuleItem[],
  selectedIds: string[],
  mode: PricingMode,
): string[] {
  const byId = new Map(modules.map((m) => [m.id, m]));
  const filtered = new Set<string>();

  for (const id of selectedIds) {
    const mod = byId.get(id);
    if (mod && isModuleAvailableForMode(mod, mode)) {
      filtered.add(id);
    }
  }

  // In complete_live mode, also include default recurring infrastructure modules that are newly unlocked if user has base selected
  if (mode === 'complete_live') {
    for (const mod of modules) {
      if (
        isModuleAvailableForMode(mod, mode) &&
        !mod.availableInDevOnly &&
        mod.defaultSelected
      ) {
        filtered.add(mod.id);
      }
    }
  }

  // Ensure dependency validity
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of Array.from(filtered)) {
      const mod = byId.get(id);
      if (mod?.dependsOnId && !filtered.has(mod.dependsOnId)) {
        filtered.delete(id);
        changed = true;
      }
    }
  }

  return Array.from(filtered);
}

export function calculateScopeTotals(
  modules: CalculatorModuleItem[],
  selectedIds: string[],
  mode: PricingMode,
): CalculatorTotals {
  const selectedSet = new Set(selectedIds);
  const selectedModules = modules
    .filter((m) => selectedSet.has(m.id) && isModuleAvailableForMode(m, mode))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  let oneTimeTotalInr = 0;
  let monthlyTotalInr = 0;
  let yearlyTotalInr = 0;

  for (const mod of selectedModules) {
    if (mod.billingType === 'one_time') {
      oneTimeTotalInr += mod.priceInr;
    } else if (mod.billingType === 'monthly') {
      monthlyTotalInr += mod.priceInr;
    } else if (mod.billingType === 'yearly') {
      yearlyTotalInr += mod.priceInr;
    }
  }

  const recurringCombinedInr = monthlyTotalInr + yearlyTotalInr;
  const grandInitialTotalInr = oneTimeTotalInr + monthlyTotalInr + yearlyTotalInr;

  return {
    oneTimeTotalInr,
    monthlyTotalInr,
    yearlyTotalInr,
    recurringCombinedInr,
    grandInitialTotalInr,
    selectedModules,
    selectedCount: selectedModules.length,
  };
}

export function buildAttachedQuoteScope(
  modules: CalculatorModuleItem[],
  selectedIds: string[],
  mode: PricingMode,
): AttachedQuoteScope {
  const totals = calculateScopeTotals(modules, selectedIds, mode);
  const modeLabel = mode === 'dev_only' ? 'Development Only' : 'Complete Live Website';
  const parts = [`${modeLabel} — One-time ${formatInr(totals.oneTimeTotalInr)}`];
  if (totals.yearlyTotalInr > 0) {
    parts.push(`${formatInr(totals.yearlyTotalInr)}/yr`);
  }
  if (totals.monthlyTotalInr > 0) {
    parts.push(`${formatInr(totals.monthlyTotalInr)}/mo`);
  }
  return {
    pricingMode: mode,
    selectedModuleIds: totals.selectedModules.map((m) => m.id),
    selectedModuleNames: totals.selectedModules.map((m) => m.name),
    estimatedOneTimeInr: totals.oneTimeTotalInr,
    estimatedRecurringMonthlyInr: totals.monthlyTotalInr,
    estimatedRecurringYearlyInr: totals.yearlyTotalInr,
    summaryLabel: parts.join(' • '),
  };
}
