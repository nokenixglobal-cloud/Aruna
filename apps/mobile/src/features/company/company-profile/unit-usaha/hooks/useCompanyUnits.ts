//====================================================================================
//apps\mobile\src\features\company\company-profile\unit-usaha\hooks\useCompanyUnits.ts
//====================================================================================
import { useCallback, useEffect, useState } from 'react';
import { fetchCompanyUnits, updateCompanyUnit, uploadCompanyUnitLogo } from '../services/company-units.service';
import type { CompanyUnit } from '../types/company-unit.types';

export function useCompanyUnits(token: string | null) {
  const [units, setUnits] = useState<CompanyUnit[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) { setLoading(false); return; } refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setUnits(await fetchCompanyUnits(token)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unit usaha gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  const save = useCallback(async (unitId: string, payload: Partial<CompanyUnit>) => { if (!token) return false; setSaving(true); setError(''); try { await updateCompanyUnit(token, unitId, payload); await reload(true); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Perubahan unit gagal disimpan.'); return false; } finally { setSaving(false); } }, [reload, token]);
  const uploadLogo = useCallback(async (unitId: string, asset: { uri: string; name: string; mimeType?: string | null }) => { if (!token) return null; setSaving(true); setError(''); try { const uri = await uploadCompanyUnitLogo(token, unitId, asset); await reload(true); return uri; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Logo unit gagal diunggah.'); return null; } finally { setSaving(false); } }, [reload, token]);
  return { units, loading, refreshing, saving, error, reload, save, uploadLogo };
}
