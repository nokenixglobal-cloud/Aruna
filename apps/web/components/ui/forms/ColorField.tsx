//=====================================================
// D:\aruna\apps\web\components\ui\forms\ColorField.tsx
//=====================================================


"use client";

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
}

export default function ColorField({
  label,
  value,
  onChange,
  description,
}: ColorFieldProps) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-xs uppercase tracking-wide text-gray-600 dark:text-gray-400">
          {label}
        </p>
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-12 h-12 rounded-xl cursor-pointer
            border border-gray-300 dark:border-gray-700
          "
        />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            flex-1 p-3 rounded-xl
            bg-white/70 dark:bg-white/10
            border border-gray-300/70 dark:border-gray-700
            focus:ring-2 focus:ring-gray-400/40
            outline-none
          "
        />
      </div>
    </div>
  );
}
