//=============================================================
// D:\aruna\apps\web\components\public\motion\MotionSection.tsx
//=============================================================

"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { sectionTransition } from "./motion.config";

interface MotionSectionProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export default function MotionSection({
  children,
  delay = 0,
  className = "",
}: MotionSectionProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      custom={delay}
      variants={sectionTransition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
