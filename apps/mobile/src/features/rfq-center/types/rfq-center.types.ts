//=============================================================
//apps\mobile\src\features\rfq-center\types\rfq-center.types.ts
//=============================================================
export type RFQCenterSection = 'overview' | 'rfq' | 'penawaran' | 'penawaran-masuk' | 'negosiasi' | 'kontrak' | 'pelaksanaan' | 'pantauan-progres' | 'selesai';
export type RFQRecord = Record<string, any>;
export type RFQCenterData = {
  rfqs: RFQRecord[];
  participations: RFQRecord[];
  incoming: RFQRecord[];
  negotiations: RFQRecord[];
  executions: RFQRecord[];
  warnings: string[];
};
