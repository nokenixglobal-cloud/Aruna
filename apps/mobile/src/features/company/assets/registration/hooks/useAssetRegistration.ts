import { useAssetsWorkspace } from '../../shared/hooks/useAssetsWorkspace';

export function useAssetRegistration(token?: string | null) {
  const workspace = useAssetsWorkspace(token);
  return { ...workspace, assets: workspace.data.assets, categories: workspace.data.categories, locations: workspace.data.locations, conditions: workspace.data.conditions, statuses: workspace.data.statuses, manpower: workspace.data.manpower };
}
