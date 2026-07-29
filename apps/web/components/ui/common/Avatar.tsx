//==================================================
// D:\aruna\apps\web\components\ui\common\Avatar.tsx
//==================================================

/** @jsxImportSource react */
"use client";

export default function Avatar({ src }: { src: string }) {
  const image =
    src && src !== ""
      ? src
      : "/uploads/users/default-user.png";

  return (
    <img
      src={image}
      alt="User Avatar"
      className="
        w-10 h-10 
        rounded-full 
        object-cover 
        border border-gray-300 
        dark:border-gray-700
      "
    />
  );
}
