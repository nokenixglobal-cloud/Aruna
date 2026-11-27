//======================================================================================
//apps\mobile\src\features\setup-awal\company\step3-unit-usaha\services\business-unit.service.ts
//======================================================================================

import type { OnboardingDraft } from '../../../shared/types/setup.types';

export function getDuplicateUnitNameIndexes(units: { nama_unit: string }[]): Set<number> {
  const indexesByName = new Map<string, number[]>();

  units.forEach((unit, index) => {
    const normalizedName = unit.nama_unit.trim().replace(/\s+/g, ' ').toLocaleLowerCase('id-ID');
    if (!normalizedName) return;
    indexesByName.set(normalizedName, [...(indexesByName.get(normalizedName) || []), index]);
  });

  return new Set([...indexesByName.values()].filter((indexes) => indexes.length > 1).flat());
}

export function hasDuplicateBusinessUnitNames(draft: OnboardingDraft): boolean {
  const selected = draft.step2_bidang_usaha || [];
  const units = draft.step3_units || {};
  return selected.some((id) => getDuplicateUnitNameIndexes(units[id] || []).size > 0);
}

export function hasCompleteBusinessUnits(draft: OnboardingDraft): boolean {
  const selected = draft.step2_bidang_usaha || [];
  const units = draft.step3_units || {};
  return selected.length > 0 && selected.every((id) => {
    const entries = units[id] || [];
    return entries.length > 0 && getDuplicateUnitNameIndexes(entries).size === 0 && entries.every((unit) => unit.nama_unit.trim() && unit.alamat_unit.trim());
  });
}


