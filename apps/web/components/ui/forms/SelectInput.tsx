//======================================================
// D:\aruna\apps\web\components\ui\forms\SelectInput.tsx
//======================================================

"use client";

type Option = {
  label: string;
  value: string;
};

type Props = {
  label?: string;
  value?: string;
  options?: Option[] | null | undefined | any; // <= menerima bentuk apapun
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  onChange?: (value: string) => void;
};

export default function SelectInput({
  label,
  value = "",
  options,
  placeholder = "Pilih opsi",
  required,
  disabled,
  error,
  onChange,
}: Props) {
  // --------------------------------------------------
  // SAFE OPTIONS HANDLER
  // --------------------------------------------------
  // Menormalkan input options supaya SELALU array:
  // - null, undefined → []
  // - object with `data` → pake `data`
  // - Promise (data fetch) → skip dulu (return [])
  // - non-array → []
  let safeOptions: Option[] = [];

  if (Array.isArray(options)) {
    safeOptions = options;
  } else if (options && Array.isArray(options.data)) {
    // misal response axios {data:[...]} 
    safeOptions = options.data;
  } else {
    safeOptions = [];
  }

  return (
    <div className="space-y-1">
      {/* ------------------------------------ */}
      {/* LABEL */}
      {/* ------------------------------------ */}
      {label && (
        <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          {label}
          {required && (
            <span className="ml-1 text-xs italic text-teal-500 dark:text-teal-400">
              (wajib isi)
            </span>
          )}
        </label>
      )}

      {/* ------------------------------------ */}
      {/* SELECT */}
      {/* ------------------------------------ */}
      <select
        value={value ?? ''}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className={`
          w-full h-11 px-3 py-2
          rounded-xl text-sm
          border
          bg-white dark:bg-slate-900
          text-gray-900 dark:text-slate-100
          border-gray-200 dark:border-slate-700
          focus:outline-none
          focus:ring-2 focus:ring-primary/40
          transition
          ${disabled ? "opacity-60 cursor-not-allowed" : ""}
          ${error ? "border-red-500/70 focus:ring-red-500/40" : ""}
        `}
      >
        {/* ------------------------------------ */}
        {/* PLACEHOLDER */}
        {/* ------------------------------------ */}
        <option value="" disabled={required}>
          {placeholder}
        </option>

        {/* ------------------------------------ */}
        {/* OPTIONS */}
        {/* ------------------------------------ */}
        {safeOptions.length > 0 &&
          safeOptions.map((o) => (
            <option
              key={o.value}
              value={o.value}
              className="bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100"
            >
              {o.label}
            </option>
          ))}
      </select>

      {/* ------------------------------------ */}
      {/* EMPTY STATE */}
      {/* ------------------------------------ */}
      {safeOptions.length === 0 && !disabled && (
        <p className="text-xs text-gray-400 italic">Tidak ada data pilihan</p>
      )}

      {/* ------------------------------------ */}
      {/* ERROR */}
      {/* ------------------------------------ */}
      {error && (
        <p className="text-xs text-red-500 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
