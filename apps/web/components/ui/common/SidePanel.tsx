//=====================================================
// D:\aruna\apps\web\components\ui\common\SidePanel.tsx
//=====================================================

"use client";

import { Fragment, ReactNode, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type SidePanelProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  width?: "md" | "lg" | "xl" | "full";
  children: ReactNode;
};

const widthMap = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-2xl",
};

export default function SidePanel({
  open,
  onClose,
  title,
  description,
  width = "lg",
  children,
}: SidePanelProps) {
  // Lock scroll ketika panel terbuka
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <Transition show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        {/* Overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        {/* Panel */}
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel
                  className={cn(
                    "pointer-events-auto w-screen",
                    widthMap[width]
                  )}
                >
                  <div className="flex h-full flex-col bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800">

                    {/* Header */}
                    <div className="flex items-start justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        {title && (
                          <Dialog.Title className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            {title}
                          </Dialog.Title>
                        )}
                        {description && (
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={onClose}
                        className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <X size={18} className="text-slate-600 dark:text-slate-300" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                      {children}
                    </div>

                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
