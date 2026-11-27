import axios from "@/lib/axios";
import type { AssetMaintenance, CompleteMaintenancePayload, CreateMaintenancePayload, CreateMaintenanceResult, MaintenanceAsset } from "../types/asset-maintenance.types";
import { unwrapMaintenanceRows } from "../utils/asset-maintenance.utils";

export async function fetchAssetMaintenance() {
  const response = await axios.get("/assets/maintenance");
  return unwrapMaintenanceRows<AssetMaintenance>(response);
}

export async function fetchMaintenanceAssets() {
  const response = await axios.get("/assets/company-assets");
  return unwrapMaintenanceRows<MaintenanceAsset>(response);
}

export async function createAssetMaintenance(payload: CreateMaintenancePayload): Promise<CreateMaintenanceResult> {
  const response = await axios.post("/assets/maintenance", payload);
  return response.data?.data ?? response.data;
}

export async function startAssetMaintenance(id: string) {
  const response = await axios.post(`/assets/maintenance/${id}/start`);
  return response.data?.data ?? response.data;
}

export async function completeAssetMaintenance(id: string, payload: CompleteMaintenancePayload) {
  const response = await axios.patch(`/assets/maintenance/${id}/complete`, payload);
  return response.data?.data ?? response.data;
}
