import axios from "@/lib/axios";
import type {
  AssetMovementAssetOption,
  AssetMovementLocationOption,
  AssetMovementRow,
  CreateAssetMovementPayload,
} from "../types/asset-movement";
import { unwrapRows } from "../utils/asset-movement.utils";

export async function getAssetMovements() {
  const response = await axios.get("/assets/company-assets/history/location");
  return unwrapRows<AssetMovementRow>(response);
}

export async function getAssetMovementOptions() {
  const [assetsResponse, locationsResponse] = await Promise.all([
    axios.get("/assets/company-assets"),
    axios.get("/assets/asset-locations"),
  ]);

  return {
    assets: unwrapRows<AssetMovementAssetOption>(assetsResponse),
    locations: unwrapRows<AssetMovementLocationOption>(locationsResponse)
      .filter((location) => location.is_active !== false),
  };
}

export async function createAssetMovement(assetId: string, payload: CreateAssetMovementPayload) {
  return axios.patch(`/assets/company-assets/${assetId}`, payload);
}
