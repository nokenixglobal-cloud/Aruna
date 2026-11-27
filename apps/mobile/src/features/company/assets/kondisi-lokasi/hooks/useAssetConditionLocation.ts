import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
export function useAssetConditionLocation(token?: string | null) { const workspace = useAssetsWorkspace(token); return { ...workspace, assets: workspace.data.assets, locations: workspace.data.locations, conditions: workspace.data.conditions }; }
