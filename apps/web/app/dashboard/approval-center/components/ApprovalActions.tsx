//===============================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\ApprovalActions.tsx
//===============================================================================

"use client";

import { Eye, Check, X } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  status: "pending" | "approved" | "rejected";
  onDetail: () => void;
  onApprove: () => void;
  onReject: () => void;
};

export default function ApprovalActions({
  status,
  onDetail,
  onApprove,
  onReject,
}: Props) {
	return (
		<div className="flex justify-end gap-1.5">
			{/* DETAIL */}
			<ActionButton
				size="sm"
				variant="secondary"
				icon={Eye}
				onClick={onDetail}
				className="h-7 px-2 text-xs"
			>
				Detail
			</ActionButton>

			{status === "pending" && (
				<>
					{/* TOLAK */}
					<ActionButton
						size="sm"
						variant="danger"
						icon={X}
						onClick={onReject}
						className="h-7 px-2 text-xs"
					/>

					{/* APPROVE */}
					<ActionButton
						size="sm"
						variant="secondary"
						icon={Check}
						onClick={onApprove}
						className="h-7 px-2 text-xs"
					/>
				</>
			)}
		</div>
	);
}
