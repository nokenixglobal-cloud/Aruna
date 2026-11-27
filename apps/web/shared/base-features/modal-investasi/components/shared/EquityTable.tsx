import CompanyCapitalTable from '../company/CompanyCapitalTable';
import CooperativeEquityTable from '../cooperative/CooperativeEquityTable';
import type { EquityItem } from '../../types/equity.types';

type Props = {
  items: EquityItem[];
  isKoperasi: boolean;
  onDetail?: (item: EquityItem) => void;
  loading?: boolean;
};

/** Compatibility adapter; new screens use mode-specific tables directly. */
export default function EquityTable({ items, isKoperasi, onDetail, loading = false }: Props) {
  return isKoperasi
    ? <CooperativeEquityTable items={items} loading={loading} />
    : <CompanyCapitalTable items={items} loading={loading} onDetail={onDetail} />;
}
