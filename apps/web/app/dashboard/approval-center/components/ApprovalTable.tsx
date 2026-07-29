//=============================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalTable.tsx
//=============================================================================

"use client";

import ApprovalActions from "./ApprovalActions";
import ApprovalStatusBadge from "./ApprovalStatusBadge";

type Approval = {
  id: number;
  entity_type: string;
  entity_id: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  nama?: string;
  jabatan_name?: string;
};

type Props = {
  rows: Approval[];
  onDetail: (row: Approval) => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
};

export default function ApprovalTable({
  rows,
  onDetail,
  onApprove,
  onReject,
}: Props) {
  return (
    <table className="w-full text-sm">
      <thead className="border-b text-muted-foreground">
        <tr>
          <th className="py-2 px-2 w-[60px] text-left">No</th>
          <th className="py-2 px-2 text-left">Jenis</th>
          <th className="py-2 px-2 text-left">Subjek</th>
          <th className="py-2 px-2 text-left">Status</th>
          <th className="py-2 px-2 text-left">Diajukan</th>
          <th className="py-2 px-2 text-right">Aksi</th>
        </tr>
      </thead>

      <tbody>
        {rows.map((row, i) => (
          <tr
            key={row.id}
            className="border-b hover:bg-muted/30 transition"
          >
            <td className="py-3 px-2 text-muted-foreground text-left">
              {i + 1}
            </td>

            <td className="py-3 px-2 text-left capitalize font-medium">
              {row.entity_type}
            </td>

            <td className="py-3 px-2 text-left">
              <div className="font-semibold">
                {row.nama || row.jabatan_name || "-"}
              </div>
              <div className="text-xs text-muted-foreground">
                ID: {row.entity_id}
              </div>
            </td>

            <td className="py-3 px-2 text-left">
              <ApprovalStatusBadge status={row.status} />
            </td>

            <td className="py-3 px-2 text-left">
              {new Date(row.created_at).toLocaleDateString("id-ID")}
            </td>

            <td className="py-3 px-2 text-right">
              <ApprovalActions
                status={row.status}
                onDetail={() => onDetail(row)}
                onApprove={() => onApprove(row.id)}
                onReject={() => onReject(row.id)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}