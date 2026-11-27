import axios from "@/lib/axios";
import type { AssetDisposal, CreateAssetDisposalPayload, DisposalAsset } from "../types/asset-disposal";
import { unwrapRows } from "../utils/asset-disposal.utils";

export async function fetchAssetDisposals() {
  const response = await axios.get("/assets/disposals");
  return unwrapRows<AssetDisposal>(response);
}

export async function fetchDisposalAssets() {
  const response = await axios.get("/assets/company-assets");
  return unwrapRows<DisposalAsset>(response).filter((asset) => Boolean(asset?.id));
}

export async function createAssetDisposal(payload: CreateAssetDisposalPayload) {
  const response = await axios.post("/assets/disposals", payload);
  return response.data?.data ?? response.data;
}

export async function approveAssetDisposal(id: string) {
  const response = await axios.patch(`/assets/disposals/${id}/approve`);
  return response.data?.data ?? response.data;
}

export async function executeAssetDisposal(id: string) {
  const response = await axios.patch(`/assets/disposals/${id}/execute`);
  return response.data?.data ?? response.data;
}
