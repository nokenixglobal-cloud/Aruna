import CompanyCapitalSummary from '../company/CompanyCapitalSummary';
import CooperativeEquitySummary from '../cooperative/CooperativeEquitySummary';

type Props = {
  isKoperasi: boolean;
  totalModalAwal: number;
  totalInvestasi: number;
  totalInvestasiPemilik: number;
  totalSimpananPokok: number;
  totalSimpananWajib: number;
  totalSimpananSukarela: number;
  totalKeseluruhan: number;
};

/** Compatibility adapter; new screens use mode-specific summaries directly. */
export default function EquitySummaryCardGrid(props: Props) {
  return props.isKoperasi ? (
    <CooperativeEquitySummary
      principal={props.totalSimpananPokok}
      mandatory={props.totalSimpananWajib}
      voluntary={props.totalSimpananSukarela}
      total={props.totalKeseluruhan}
    />
  ) : (
    <CompanyCapitalSummary
      totalModalAwal={props.totalModalAwal}
      totalInvestasi={props.totalInvestasi}
      totalInvestasiPemilik={props.totalInvestasiPemilik}
      totalKeseluruhan={props.totalKeseluruhan}
    />
  );
}
