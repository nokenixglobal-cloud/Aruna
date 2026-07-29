//==========================================================
// D:\aruna\apps\web\components\public\motion\MotionPage.tsx
//==========================================================

"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { pageTransition } from "./motion.config";

interface MotionPageProps {
  children: ReactNode;
  className?: string;
}

export default function MotionPage({
  children,
  className = "",
}: MotionPageProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
