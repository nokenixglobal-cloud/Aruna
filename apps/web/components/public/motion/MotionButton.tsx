//============================================================
// D:\aruna\apps\web\components\public\motion\MotionButton.tsx
//============================================================

"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cardHover, buttonTap } from "./motion.config";

interface MotionButtonProps {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export default function MotionButton({
  children,
  className = "",
  disabled = false,
  onClick,
}: MotionButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={!disabled ? cardHover.whileHover : undefined}
      whileTap={!disabled ? buttonTap.whileTap : undefined}
      onClick={disabled ? undefined : onClick}
      className={className}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
}
