//======================================================
// D:\aruna\apps\web\components\ui\cards\ProductCard.tsx
//======================================================

"use client";

type Props = {
  title: string;
  price: string;
  onClick?: () => void;
};

export default function ProductCard({ title, price, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="
        p-4 rounded-2xl text-left
        bg-white/70 dark:bg-white/5
        border border-teal-300/30 dark:border-white/10
        hover:shadow-md transition
      "
    >
      <p className="font-semibold text-slate-800 dark:text-slate-100">
        {title}
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {price}
      </p>
    </button>
  );
}
