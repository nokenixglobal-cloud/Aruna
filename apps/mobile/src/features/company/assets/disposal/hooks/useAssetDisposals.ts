import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';
export function useAssetDisposals(token?: string | null) { const workspace = useAssetsWorkspace(token); return { ...workspace, requests: workspace.data.disposals, assets: workspace.data.assets }; }
