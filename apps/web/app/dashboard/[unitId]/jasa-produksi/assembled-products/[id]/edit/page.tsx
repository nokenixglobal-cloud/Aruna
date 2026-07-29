//=============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\assembled-products\[id]\edit\page.tsx
//=============================================================================

import AssembledEdit from "@/components/company/units/assembled/AssembledEdit";

type Props = {
  params: Promise<{
    unitId: string;
    id: string;
  }>;
};

export default async function Page({ params }: Props) {
  const { unitId, id } = await params;

  return (
    <AssembledEdit
      unitId={unitId}
      assembledId={id}
    />
  );
}