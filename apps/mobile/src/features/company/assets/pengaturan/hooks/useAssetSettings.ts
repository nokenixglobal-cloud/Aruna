import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
import type { AssetReferenceKind } from '../types/asset-settings.types';
export function useAssetSettings(token?: string | null, kind: AssetReferenceKind = 'kategori') { const workspace = useAssetsWorkspace(token); const items = kind === 'kategori' ? workspace.data.categories : kind === 'lokasi' ? workspace.data.locations : kind === 'kondisi' ? workspace.data.conditions : workspace.data.statuses; return { ...workspace, items }; }
