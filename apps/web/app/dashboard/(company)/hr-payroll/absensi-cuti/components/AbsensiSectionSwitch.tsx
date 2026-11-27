//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\components\AbsensiSectionSwitch.tsx
//=======================================================================================
"use client";

import { CalendarCheck2, ClipboardList } from "lucide-react";
import RadioGroup from "@/components/ui/forms/RadioGroup";

export type AbsensiSection = "attendance" | "requests";

type Props = {
  value: AbsensiSection;
  onChange: (value: AbsensiSection) => void;
};

export default function AbsensiSectionSwitch({ value, onChange }: Props) {
  return (
    <RadioGroup
      name="absensi-cuti-section"
      value={value}
      onChange={(nextValue) => onChange(nextValue as AbsensiSection)}
      columns={2}
      size="sm"
      className="w-full !grid-cols-2"
      options={[
        {
          value: "attendance",
          label: "Kehadiran",
          shortLabel: "Pantau absensi harian karyawan",
          icon: <CalendarCheck2 size={16} />,
        },
        {
          value: "requests",
          label: "Pengajuan Izin, Lembur & Cuti",
          shortLabel: "Tinjau status pengajuan karyawan",
          icon: <ClipboardList size={16} />,
        },
      ]}
    />
  );
}
