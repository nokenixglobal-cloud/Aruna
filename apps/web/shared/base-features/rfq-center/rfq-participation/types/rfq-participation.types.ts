//===========================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\types\rfq-participation.types.ts
//===========================================================================================

export type RFQParticipationPageProps =
  | { mode: "COMPANY"; companyId: string }
  | { mode: "TENANT"; tenantId: string };

export type RFQParticipationFilter = "all" | "NOT_SUBMITTED" | "SUBMITTED" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export type RFQParticipationRecord = {
  offerId: string | null;
  rfqId: string;
  reference: string;
  title: string;
  coverImageUrl: string;
  coverImageName: string;
  ownerName: string;
  ownerType: "COMPANY" | "TENANT";
  ownerLogoUrl: string;
  requestingUnitName: string;
  requestingUnitLogo: string;
  currentTotal: number | null;
  initialGrandTotal: number | null;
  currentTotalLabel: string;
  latestRoundNumber: number | null;
  latestRoundStatus: string | null;
  latestRoundProposerType: string | null;
  latestAcceptedAt: string;
  durationDays: number;
  offerStatus: string;
  rfqStatus: string;
  isOpen: boolean;
  procurementType: string;
  procurementMethod: string;
  rfqType: string;
  submittedAt: string;
  updatedAt: string;
  followedAt: string;
  deadline: string;
  location: string;
};
