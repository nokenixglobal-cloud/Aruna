import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
export function useAssetMovements(token?: string | null) { const workspace = useAssetsWorkspace(token); return { ...workspace, movements: workspace.data.movements, assets: workspace.data.assets, locations: workspace.data.locations, manpower: workspace.data.manpower }; }
