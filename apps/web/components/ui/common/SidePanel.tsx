//============================================
// apps\web\components\ui\common\SidePanel.tsx
//============================================

"use client";

import {
  Fragment,
  ReactNode,
} from "react";

import {
  Dialog,
  Transition,
} from "@headlessui/react";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

//======================================================
// TYPES
//======================================================

type SidePanelProps = {
  open: boolean;
  onClose: () => void;

  title?: string;
  description?: string;

  width?:
    | "md"
    | "lg"
    | "xl"
    | "full";

  children: ReactNode;
};

//======================================================
// WIDTH
//======================================================

const widthMap = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-2xl",
};

//======================================================
// COMPONENT
//======================================================

export default function SidePanel({
  open,
  onClose,
  title,
  description,
  width = "lg",
  children,
}: SidePanelProps) {

  //====================================================
  // RENDER
  //====================================================

  return (
    <Transition
      show={open}
      as={Fragment}
    >

      <Dialog
        as="div"
        className="relative z-[9999]"
        onClose={onClose}
      >

        {/* =================================================
            OVERLAY
        ================================================= */}

        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >

          <div
            className="
              fixed
              inset-0
              bg-black/45
              backdrop-blur-sm
            "
          />

        </Transition.Child>


        {/* =================================================
            PANEL CONTAINER
        ================================================= */}

        <div
          className="
            fixed
            inset-0
            overflow-hidden
          "
        >

          <div
            className="
              absolute
              inset-0
              overflow-hidden
            "
          >

            <div
              className="
                pointer-events-none
                fixed
                inset-y-0
                right-0
                flex
                max-w-full
                pl-6
                sm:pl-10
              "
            >

              {/* =================================================
                  SLIDE ANIMATION
              ================================================= */}

              <Transition.Child
                as={Fragment}
                enter="
                  transform
                  transition
                  ease-in-out
                  duration-300
                "
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="
                  transform
                  transition
                  ease-in-out
                  duration-200
                "
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >

                <Dialog.Panel
                  className={cn(
                    `
                      pointer-events-auto
                      flex
                      h-full
                      w-screen
                      flex-col
                    `,
                    widthMap[width],
                  )}
                >

                  {/* =================================================
                      PANEL
                  ================================================= */}

                  <div
                    className="
                      flex
                      h-full
                      flex-col
                      overflow-hidden
                      border-l
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      text-[var(--fg)]
                      shadow-2xl
                      transition-colors
                      duration-300
                    "
                  >

                    {/* =================================================
                        HEADER
                    ================================================= */}

                    <div
                      className="
                        flex
                        shrink-0
                        items-start
                        justify-between
                        gap-4
                        border-b
                        border-[var(--border-soft)]
                        bg-[var(--surface)]
                        px-5
                        py-4
                        sm:px-6
                      "
                    >

                      {/* ---------------------------------------------
                          TITLE
                      --------------------------------------------- */}

                      <div
                        className="
                          min-w-0
                          flex-1
                        "
                      >

                        {title && (
                          <Dialog.Title
                            className="
                              truncate
                              text-base
                              font-semibold
                              tracking-tight
                              text-[var(--fg)]
                              sm:text-lg
                            "
                          >
                            {title}
                          </Dialog.Title>
                        )}

                        {description && (
                          <p
                            className="
                              mt-1
                              max-w-xl
                              text-xs
                              leading-5
                              text-[var(--text-soft)]
                              sm:text-sm
                            "
                          >
                            {description}
                          </p>
                        )}

                      </div>


                      {/* ---------------------------------------------
                          CLOSE BUTTON
                      --------------------------------------------- */}

                      <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup panel"
                        className="
                          group
                          flex
                          h-9
                          w-9
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          text-[var(--text-soft)]
                          transition-all
                          duration-200
                          hover:border-[var(--brand-primary)]
                          hover:bg-[var(--brand-primary-soft)]
                          hover:text-[var(--brand-primary)]
                          focus:outline-none
                          focus:ring-2
                          focus:ring-[var(--brand-primary-soft)]
                          active:scale-95
                        "
                      >

                        <X
                          size={18}
                          className="
                            transition-transform
                            duration-200
                            group-hover:rotate-90
                          "
                        />

                      </button>

                    </div>


                    {/* =================================================
                        CONTENT
                    ================================================= */}

                    <div
                      className="
                        min-h-0
                        flex-1
                        overflow-y-auto
                        bg-[var(--surface)]
                        px-5
                        py-5
                        sm:px-6
                        sm:py-6
                      "
                    >

                      <div
                        className="
                          space-y-6
                        "
                      >
                        {children}
                      </div>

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
