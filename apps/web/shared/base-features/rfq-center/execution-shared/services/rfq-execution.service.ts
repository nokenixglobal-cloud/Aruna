//======================================================================================
//apps\web\shared\base-features\rfq-center\pelaksanaan\services\rfq-execution.service.ts
//======================================================================================

import axios from "@/lib/axios";
import type { RFQExecutionDetail, RFQExecutionRecord } from "../types/rfq-execution.types";
import type { RFQMode } from "../../rfq-create/types/rfq.types";

const root = "/marketplace/rfqs";
export async function listExecutions(mode: RFQMode) {
  const { data } = await axios.get(`${root}/${mode.toLowerCase()}/executions`);
  return data as RFQExecutionRecord[];
}
export async function getExecution(id: string) {
  const { data } = await axios.get(`${root}/executions/${encodeURIComponent(id)}`);
  return data as RFQExecutionDetail;
}
export async function mutateExecution(id: string, action: string, payload: Record<string, unknown>) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/${action}`, payload);
  return data as RFQExecutionDetail;
}
export async function submitExecutionHandover(id: string, formData: FormData) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/handover`, formData);
  return data as RFQExecutionDetail;
}
export async function submitExecutionReport(id: string, formData: FormData) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/reports`, formData);
  return data as RFQExecutionDetail;
}
export async function downloadExecutionBAST(id: string) {
  const { data, headers } = await axios.get(`${root}/executions/${encodeURIComponent(id)}/bast`, { responseType: "blob" });
  return { blob: data as Blob, fileName: String(headers["content-disposition"] ?? "").match(/filename="?([^";]+)"?/i)?.[1] ?? `BAST-${id}.pdf` };
}
export async function reviewMilestone(id: string, milestoneId: string, payload: Record<string, unknown>) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/milestones/${encodeURIComponent(milestoneId)}/review`, payload);
  return data as RFQExecutionDetail;
}
export async function respondChange(id: string, changeId: string, payload: Record<string, unknown>) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/change-requests/${encodeURIComponent(changeId)}/respond`, payload);
  return data as RFQExecutionDetail;
}
export async function createExecutionChangeRequest(id: string, formData: FormData) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/change-requests`, formData);
  return data as RFQExecutionDetail;
}
export async function createExecutionAddendum(id: string, payload: { title: string; reason: string; item_image_indexes: number[]; items: Array<{ source_item_id?: string; action: "ADD" | "DEDUCT"; item_name: string; description: string; quantity: number; unit_name: string; unit_price: number }> }, imageFiles: File[] = []) {
  const formData = new FormData();
  formData.set("payload", JSON.stringify(payload));
  imageFiles.forEach((file) => formData.append("itemImages", file));
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/addenda`, formData);
  return data as RFQExecutionDetail;
}
export async function respondExecutionAddendum(id: string, addendumId: string, payload: { status: "ACCEPTED" | "REJECTED"; review_note?: string }) {
  const { data } = await axios.post(`${root}/executions/${encodeURIComponent(id)}/addenda/${encodeURIComponent(addendumId)}/respond`, payload);
  return data as RFQExecutionDetail;
}
export async function downloadExecutionAddendum(id: string, addendumId: string) {
  const { data, headers } = await axios.get(`${root}/executions/${encodeURIComponent(id)}/addenda/${encodeURIComponent(addendumId)}/pdf`, { responseType: "blob" });
  return { blob: data as Blob, fileName: String(headers["content-disposition"] ?? "").match(/filename="?([^";]+)"?/i)?.[1] ?? `SPK-ADDENDUM-${addendumId}.pdf` };
}
