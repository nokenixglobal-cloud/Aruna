import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
export function useAssetPics(token?: string | null) { const workspace = useAssetsWorkspace(token); return { ...workspace, assignments: workspace.data.pics, assets: workspace.data.assets, people: workspace.data.manpower, locations: workspace.data.locations }; }
