//=================================================================================
//apps\web\shared\base-features\rfq-center\pelaksanaan\types\rfq-execution.types.ts
//=================================================================================

export type RFQExecutionStatus = "PREPARATION" | "IN_PROGRESS" | "UNDER_REVIEW" | "REVISION_REQUIRED" | "COMPLETED" | "CANCELLED";
export interface RFQExecutionRecord {
  id: string; rfq_id: string; offer_id: string; status: RFQExecutionStatus; start_date: string | null; target_end_date: string | null;
  progress_percent: number; created_at: string; updated_at: string; completed_at: string | null; rfq_title: string; internal_reference: string; spk_number: string; spk_date: string;
  owner_name: string; supplier_name: string; current_role: "OWNER" | "SUPPLIER"; grand_total: number; ppn_rate?: number | string; duration_days: number; milestone_count: number; completed_milestones: number;
  cover_image_url?: string | null; cover_image_name?: string | null;
}
export interface RFQExecutionMilestone { id: string; title: string; description: string | null; due_date: string | null; status: string; sort_order: number; review_note?: string | null; reviewed_at?: string | null; }
export interface RFQExecutionReport { id: string; title: string; body: string; milestone_id?: string | null; progress_percent: number | null; report_type: string; created_at: string; author_id: string | null; review_status?: string | null; review_note?: string | null; reviewed_by?: string | null; reviewed_at?: string | null; attachments?: Array<{ id: string; original_name: string; file_url: string; mime_type: string | null }>; }
export interface RFQExecutionChange { id: string; title: string; details: string; current_target_end_date?: string | null; proposed_target_end_date?: string | null; extension_days?: number | null; status: string; response_note: string | null; requested_by: string | null; requested_by_me?: boolean; created_at: string; attachments?: Array<{ id: string; original_name: string; file_url: string; mime_type: string | null }>; }
export interface RFQExecutionHandover { id: string; summary: string; status: string; review_note: string | null; submitted_at: string; reviewed_at?: string | null; bast_file_name?: string | null; attachments?: Array<{ id: string; original_name: string; file_url: string; mime_type: string | null; size_bytes?: number | string }>; }
export interface RFQExecutionAddendumItem { id: string; source_item_id?: string | null; image_file_url?: string | null; image_file_name?: string | null; action: "ADD" | "DEDUCT"; item_name: string; description: string | null; quantity: number | string; unit_name: string; unit_price: number | string; subtotal_delta: number | string; }
export interface RFQExecutionAddendum { id: string; sequence_number: number; addendum_number: string; title: string; reason: string; status: "PENDING" | "ACCEPTED" | "REJECTED"; subtotal_delta: number | string; ppn_rate: number | string; ppn_delta: number | string; grand_total_delta: number | string; previous_total: number | string; new_total: number | string | null; review_note: string | null; created_at: string; accepted_at: string | null; responded_at?: string | null; pdf_file_name?: string | null; requested_by_me?: boolean; items: RFQExecutionAddendumItem[]; }
export interface RFQExecutionScopeItem { id: string; item_name: string; item_type?: string | null; brand_name?: string | null; description?: string | null; image_url?: string | null; quantity: number | string; unit_name: string; unit_price: number | string; }
export interface RFQExecutionDetail {
  execution: RFQExecutionRecord & { kickoff_notes?: string | null };
  milestones: RFQExecutionMilestone[]; reports: RFQExecutionReport[]; changeRequests: RFQExecutionChange[];
  addenda: RFQExecutionAddendum[];
  scope_items: RFQExecutionScopeItem[];
  handover: RFQExecutionHandover | null; permissions: { isOwner: boolean; isSupplier: boolean };
}
