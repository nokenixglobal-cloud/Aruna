import axios from "@/lib/axios";
import type {
  AssetMutationPayload,
  CompanyAssetRow,
  ConditionOption,
  LocationOption,
} from "../types/asset-condition-location";
import { unwrapRows } from "../utils/asset-condition-location.utils";

export async function getCompanyAssets() {
  const response = await axios.get("/assets/company-assets");
  return unwrapRows<CompanyAssetRow>(response);
}

export async function getAssetMutationOptions() {
  const [assetsResponse, conditionsResponse, locationsResponse] = await Promise.all([
    axios.get("/assets/company-assets"),
    axios.get("/assets/asset-conditions"),
    axios.get("/assets/asset-locations"),
  ]);
  const assets = unwrapRows<CompanyAssetRow>(assetsResponse);
  const companyId = assets[0]?.company_id;

  return {
    assets,
    conditions: unwrapRows<ConditionOption>(conditionsResponse).filter((item) =>
      item.is_active !== false && (!item.company_id || item.company_id === companyId),
    ),
    locations: unwrapRows<LocationOption>(locationsResponse).filter((item) => item.is_active !== false),
  };
}

export async function updateAssetConditionLocation(assetId: string, payload: AssetMutationPayload) {
  return axios.patch(`/assets/company-assets/${assetId}`, payload);
}
