//===========================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\hooks\useRFQExecutionWorkspace.ts
//===========================================================================================

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { RFQMode } from "../../rfq-create/types/rfq.types";
import type { RFQExecutionDetail, RFQExecutionRecord } from "../types/rfq-execution.types";
import {
  createExecutionAddendum,
  createExecutionChangeRequest,
  downloadExecutionAddendum,
  downloadExecutionBAST,
  getExecution,
  listExecutions,
  mutateExecution,
  respondChange,
  respondExecutionAddendum,
  reviewMilestone,
  submitExecutionHandover,
  submitExecutionReport,
} from "../services/rfq-execution.service";
import { milestoneApprovalLimit } from "../utils/rfq-execution.utils";

export type RFQExecutionRole = "OWNER" | "SUPPLIER";
export type RFQExecutionRevisionTarget = { type: "MILESTONE" | "HANDOVER"; id: string } | null;

export function useRFQExecutionWorkspace({ mode, executionId, viewRole, completedOnly }: {
  mode: RFQMode;
  executionId?: string;
  viewRole: RFQExecutionRole;
  completedOnly: boolean;
}) {
  const [items, setItems] = useState<RFQExecutionRecord[]>([]);
  const [detail, setDetail] = useState<RFQExecutionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formVersion, setFormVersion] = useState(0);
  const [reportBody, setReportBody] = useState("");
  const [reportProgress, setReportProgress] = useState("");
  const [reportPhotos, setReportPhotos] = useState<File[]>([]);
  const [reportDocuments, setReportDocuments] = useState<File[]>([]);
  const [reportTitle, setReportTitle] = useState("");
  const [reportMilestoneId, setReportMilestoneId] = useState("");
  const [reportFormOpen, setReportFormOpen] = useState(false);
  const [reportJustSubmittedTitle, setReportJustSubmittedTitle] = useState("");
  const [selectedMilestoneId, setSelectedMilestoneId] = useState("");
  const [revisionTarget, setRevisionTarget] = useState<RFQExecutionRevisionTarget>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [handoverSummary, setHandoverSummary] = useState("");
  const [handoverConfirmed, setHandoverConfirmed] = useState(false);
  const [handoverPhotos, setHandoverPhotos] = useState<File[]>([]);
  const [handoverDocuments, setHandoverDocuments] = useState<File[]>([]);
  const [activeProgressPanel, setActiveProgressPanel] = useState<"REPORT" | "HANDOVER">("REPORT");
  const [handoverFormOpen, setHandoverFormOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!executionId) {
        setItems(await listExecutions(mode));
        return;
      }
      const loaded = await getExecution(executionId);
      const hasAccessForRole = viewRole === "OWNER" ? loaded.permissions.isOwner : loaded.permissions.isSupplier;
      if (!hasAccessForRole) {
        setDetail(null);
        setError(viewRole === "OWNER" ? "SPK ini tidak tersedia pada Pantauan Progres pemilik RFQ." : "SPK ini tidak tersedia pada daftar Pelaksanaan penyedia.");
        return;
      }
      setDetail(loaded);
      setReportTitle("");
      setReportMilestoneId("");
      setReportFormOpen(false);
      setReportJustSubmittedTitle("");
      setSelectedMilestoneId("");
      setRevisionTarget(null);
      setRevisionNote("");
      setActiveProgressPanel("REPORT");
      setHandoverFormOpen(false);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Data pelaksanaan belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, [executionId, mode, viewRole]);
  useEffect(() => { void load(); }, [load]);

  const roleItems = items.filter((item) => item.current_role === viewRole);
  const visibleItems = completedOnly ? roleItems.filter((item) => item.status === "COMPLETED") : roleItems.filter((item) => item.status !== "COMPLETED");

  const submitHandover = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!executionId || !handoverConfirmed) return;
    const form = event.currentTarget;
    const data = new FormData();
    data.set("summary", handoverSummary.trim());
    data.set("declaration", "true");
    [...handoverPhotos, ...handoverDocuments].forEach((file) => data.append("handoverFiles", file));
    setSaving(true); setError(""); setNotice("");
    try {
      setDetail(await submitExecutionHandover(executionId, data));
      setNotice("Pengajuan BAST berhasil dikirim untuk diperiksa.");
      form.reset(); setFormVersion((version) => version + 1); setHandoverSummary(""); setHandoverConfirmed(false); setHandoverPhotos([]); setHandoverDocuments([]); setHandoverFormOpen(false);
    } catch (e: any) { setError(e?.response?.data?.message || "Pengajuan serah terima belum berhasil dikirim."); }
    finally { setSaving(false); }
  };

  const createChangeRequest = async (formData: FormData) => {
    if (!executionId) return false;
    setSaving(true); setError(""); setNotice("");
    try { setDetail(await createExecutionChangeRequest(executionId, formData)); setNotice("Pengajuan perpanjangan waktu dikirim untuk persetujuan pihak lainnya."); return true; }
    catch (e: any) { setError(e?.response?.data?.message || "Pengajuan addendum waktu belum berhasil."); return false; }
    finally { setSaving(false); }
  };

  const review = async (fn: () => Promise<RFQExecutionDetail>, message: string) => {
    setSaving(true); setError(""); setNotice("");
    try { setDetail(await fn()); setNotice(message); }
    catch (e: any) { setError(e?.response?.data?.message || "Aksi belum berhasil."); }
    finally { setSaving(false); }
  };

  const submitRevisionNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!executionId || !revisionTarget || !revisionNote.trim()) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const updated = revisionTarget.type === "HANDOVER"
        ? await mutateExecution(executionId, "handover/review", { status: "REVISION_REQUIRED", review_note: revisionNote.trim() })
        : await reviewMilestone(executionId, revisionTarget.id, { status: "REVISION_REQUIRED", review_note: revisionNote.trim() });
      setDetail(updated);
      setNotice(revisionTarget.type === "HANDOVER" ? "Permintaan perbaikan BAST dikirim kepada Tenant/Company." : "Permintaan perbaikan laporan dikirim kepada Tenant/Company.");
      setRevisionTarget(null); setRevisionNote("");
    } catch (e: any) { setError(e?.response?.data?.message || "Permintaan perbaikan belum berhasil dikirim."); }
    finally { setSaving(false); }
  };

  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!executionId) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true); setError(""); setNotice("");
    const progressValue = String(data.get("progress_percent") ?? "").replace(/,/g, "").trim();
    if (progressValue) data.set("progress_percent", progressValue);
    [...reportPhotos, ...reportDocuments].forEach((file) => data.append("executionFiles", file));
    try {
      setDetail(await submitExecutionReport(executionId, data));
      setNotice("Laporan progres dan lampiran berhasil dikirim."); setReportJustSubmittedTitle(reportTitle); setReportFormOpen(false); form.reset(); setFormVersion((version) => version + 1); setReportBody(""); setReportPhotos([]); setReportDocuments([]);
    } catch (e: any) { setError(e?.response?.data?.message || "Laporan progres belum berhasil dikirim."); }
    finally { setSaving(false); }
  };

  const downloadBAST = async () => {
    if (!executionId) return;
    setDownloading(true); setError("");
    try { const file = await downloadExecutionBAST(executionId); const url = URL.createObjectURL(file.blob); const link = document.createElement("a"); link.href = url; link.download = file.fileName; link.click(); URL.revokeObjectURL(url); }
    catch (e: any) { setError(e?.response?.data?.message || "Dokumen BAST belum dapat diunduh."); }
    finally { setDownloading(false); }
  };

  const createAddendum = async (payload: Parameters<typeof createExecutionAddendum>[1], imageFiles: File[]) => {
    if (!executionId) return false;
    setSaving(true); setError(""); setNotice("");
    try { setDetail(await createExecutionAddendum(executionId, payload, imageFiles)); setNotice("Addendum diajukan dan menunggu persetujuan pihak lainnya."); return true; }
    catch (e: any) { setError(e?.response?.data?.message || "Addendum belum berhasil diajukan."); return false; }
    finally { setSaving(false); }
  };

  const respondAddendum = async (addendumId: string, status: "ACCEPTED" | "REJECTED", review_note?: string) => {
    if (!executionId) return false;
    setSaving(true); setError(""); setNotice("");
    try { setDetail(await respondExecutionAddendum(executionId, addendumId, { status, review_note })); setNotice(status === "ACCEPTED" ? "Addendum disetujui. Nilai SPK aktif diperbarui dan PDF addendum telah diterbitkan." : "Addendum ditolak."); return true; }
    catch (e: any) { setError(e?.response?.data?.message || "Tanggapan addendum belum berhasil disimpan."); return false; }
    finally { setSaving(false); }
  };

  const downloadAddendum = async (addendumId: string) => {
    if (!executionId) return;
    setDownloading(true); setError("");
    try { const file = await downloadExecutionAddendum(executionId, addendumId); const url = URL.createObjectURL(file.blob); const link = document.createElement("a"); link.href = url; link.download = file.fileName; link.click(); URL.revokeObjectURL(url); }
    catch (e: any) { setError(e?.response?.data?.message || "PDF addendum belum dapat diunduh."); }
    finally { setDownloading(false); }
  };

  const milestones = detail?.milestones ?? [];
  const reports = detail?.reports ?? [];
  const handover = detail?.handover ?? null;
  const handoverMilestones = milestones.filter((milestone) => /serah\s*terima|bast/i.test(milestone.title));
  const handoverMilestone = handoverMilestones[0] ?? null;
  const scheduleMilestones = milestones.filter((milestone) => !handoverMilestones.some((item) => item.id === milestone.id));
  const stageApprovalCounts = new Map(scheduleMilestones.map((milestone) => [milestone.id, reports.filter((report) => report.milestone_id === milestone.id && report.review_status === "COMPLETED").length]));
  const milestoneViewStatuses = new Map(scheduleMilestones.map((milestone) => {
    const latestReport = reports.filter((report) => report.milestone_id === milestone.id).reduce<RFQExecutionDetail["reports"][number] | null>((latest, report) => !latest || new Date(report.created_at).getTime() > new Date(latest.created_at).getTime() ? report : latest, null);
    const approvedCount = stageApprovalCounts.get(milestone.id) ?? 0;
    const complete = handover?.status === "ACCEPTED" || approvedCount >= milestoneApprovalLimit(milestone.title);
    const status = complete ? "COMPLETED" : latestReport?.review_status === "REVISION_REQUIRED" ? "REVISION_REQUIRED" : latestReport && !latestReport.review_status ? "SUBMITTED" : approvedCount > 0 ? "IN_PROGRESS" : "PENDING";
    return [milestone.id, status] as const;
  }));
  const firstIncompleteStageIndex = scheduleMilestones.findIndex((milestone) => milestoneViewStatuses.get(milestone.id) !== "COMPLETED");
  const handoverLocked = firstIncompleteStageIndex !== -1;
  const timelineStepCount = scheduleMilestones.length + 1;
  const completedMilestones = scheduleMilestones.filter((milestone) => milestoneViewStatuses.get(milestone.id) === "COMPLETED").length + (handover?.status === "ACCEPTED" ? 1 : 0);
  const selectedMilestone = scheduleMilestones.find((milestone) => milestone.id === reportMilestoneId);
  const selectedStageApprovalLimit = milestoneApprovalLimit(selectedMilestone?.title);
  const selectedStageLatestReport = reports.filter((report) => report.milestone_id === reportMilestoneId).reduce<RFQExecutionDetail["reports"][number] | null>((latest, report) => !latest || new Date(report.created_at).getTime() > new Date(latest.created_at).getTime() ? report : latest, null);
  const selectedStageReportCount = stageApprovalCounts.get(reportMilestoneId) ?? 0;
  const selectedStageReportLimitReached = selectedStageReportCount >= selectedStageApprovalLimit;
  const selectedStagePendingReview = Boolean(selectedStageLatestReport && !selectedStageLatestReport.review_status);
  const selectedStageNeedsRevision = selectedStageLatestReport?.review_status === "REVISION_REQUIRED";
  const selectedStageIsCompleted = reportMilestoneId ? milestoneViewStatuses.get(reportMilestoneId) === "COMPLETED" : false;
  const approvedAddenda = (detail?.addenda ?? []).filter((item) => item.status === "ACCEPTED");
  const approvedTimeChanges = (detail?.changeRequests ?? []).filter((item) => item.status === "APPROVED");

  const selectMilestone = (milestoneId: string) => {
    const stageIndex = scheduleMilestones.findIndex((milestone) => milestone.id === milestoneId);
    if (stageIndex < 0 || (firstIncompleteStageIndex !== -1 && stageIndex > firstIncompleteStageIndex)) return;
    setActiveProgressPanel("REPORT"); setSelectedMilestoneId(milestoneId); setReportJustSubmittedTitle(""); setReportFormOpen(false); setReportMilestoneId(milestoneId); setReportTitle(milestones.find((item) => item.id === milestoneId)?.title ?? "");
    window.setTimeout(() => document.getElementById("execution-progress-panel")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  };
  const selectHandover = () => {
    if (handoverLocked) return;
    setActiveProgressPanel("HANDOVER"); setSelectedMilestoneId(""); setHandoverFormOpen(Boolean(detail?.permissions.isSupplier && (!handover || handover.status === "REVISION_REQUIRED")));
    window.setTimeout(() => document.getElementById("execution-progress-panel")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  };

  return {
    items, roleItems, visibleItems, detail, setDetail, loading, saving, downloading, error, setError, notice,
    formVersion, reportBody, setReportBody, reportProgress, setReportProgress, reportPhotos, setReportPhotos, reportDocuments, setReportDocuments,
    reportTitle, setReportTitle, reportMilestoneId, setReportMilestoneId, reportFormOpen, setReportFormOpen, reportJustSubmittedTitle, setReportJustSubmittedTitle,
    selectedMilestoneId, setSelectedMilestoneId, revisionTarget, setRevisionTarget, revisionNote, setRevisionNote,
    handoverSummary, setHandoverSummary, handoverConfirmed, setHandoverConfirmed, handoverPhotos, setHandoverPhotos, handoverDocuments, setHandoverDocuments,
    activeProgressPanel, setActiveProgressPanel, handoverFormOpen, setHandoverFormOpen,
    submitHandover, createChangeRequest, review, submitRevisionNote, submitReport, downloadBAST, createAddendum, respondAddendum, downloadAddendum,
    milestones, reports, handover, handoverMilestone, scheduleMilestones, stageApprovalCounts, milestoneViewStatuses, firstIncompleteStageIndex,
    handoverLocked, timelineStepCount, completedMilestones, selectedMilestone, selectedStageApprovalLimit, selectedStageReportCount,
    selectedStageReportLimitReached, selectedStagePendingReview, selectedStageNeedsRevision, selectedStageIsCompleted,
    approvedAddenda, approvedTimeChanges, selectMilestone, selectHandover,
  };
}
