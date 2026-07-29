//============================================================
// D:\aruna\apps\web\components\company\units\invoice\InvoiceBrandHeader.tsx
//============================================================

"use client";

type InvoiceBrand = {
  businessName: string;
  address?: string;
  phone?: string;
  logo?: string;
};

type Props = {
  brand: InvoiceBrand;
};

export default function InvoiceBrandHeader({ brand }: Props) {
  if (!brand) return null;

  const { businessName, address, phone, logo } = brand;

  return (
    <div className="text-center space-y-1 border-b pb-3 mb-4">
      {logo && (
        <img
          src={logo}
          alt="Logo"
          className="mx-auto h-10 object-contain"
        />
      )}

      <h1 className="font-bold text-base uppercase tracking-wide">
        {businessName}
      </h1>

      {address && (
        <p className="text-xs text-gray-600">
          {address}
        </p>
      )}

      {phone && (
        <p className="text-xs text-gray-600">
          WA: {phone}
        </p>
      )}
    </div>
  );
}
