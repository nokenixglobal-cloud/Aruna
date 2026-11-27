//======================================================
// apps/web/components/public/product/ProductGallery.tsx
//======================================================

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

type MediaItem = {
  type: "image" | "video";
  url: string;
};

type Props = {
  product?: any;
  fileBase?: string;
};

export default function ProductGallery({
  product,
  fileBase = "",
}: Props) {

  // =====================================================
  // BUILD MEDIA LIST
  // =====================================================

  const medias = useMemo(() => {

    const arr: MediaItem[] = [];

    const toUrl = (x: string) =>
      x?.startsWith("http")
        ? x
        : `${fileBase}${x}`;


    // MAIN IMAGE

    if (product?.image_url) {

      arr.push({
        type: "image",
        url: toUrl(
          product.image_url,
        ),
      });

    }


    // GALLERY IMAGE

    if (
      Array.isArray(
        product?.gallery,
      )
    ) {

      product.gallery
        .filter(Boolean)
        .forEach(
          (x: string) => {

            arr.push({
              type: "image",
              url: toUrl(x),
            });

          },
        );

    }


    // VIDEO

    if (product?.video_url) {

      arr.push({
        type: "video",
        url: toUrl(
          product.video_url,
        ),
      });

    }


    return arr;

  }, [
    product,
    fileBase,
  ]);


  const [
    active,
    setActive,
  ] = useState(0);


  const current =
    medias[active];


  return (

    <div
      className="
        space-y-4
      "
    >


      {/* =================================================
          MAIN PREVIEW
      ================================================= */}

      <div
        className="
          group
          relative
          aspect-square
          overflow-hidden
          rounded-[28px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          shadow-sm
          transition-all
          duration-300
          hover:shadow-xl
        "
      >

        {/* THEME GLOW */}

        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-20
            h-48
            w-48
            rounded-full
            opacity-10
            blur-3xl
          "
          style={{
            background:
              "var(--brand-primary)",
          }}
        />


        {current?.type === "video" ? (

          <video
            src={current.url}
            controls
            className="
              relative
              h-full
              w-full
              object-cover
            "
          />

        ) : (

          <Image
            src={
              current?.url ||
              "/placeholder.png"
            }
            alt="product-media"
            fill
            unoptimized
            className="
              relative
              object-cover
              transition-transform
              duration-500
              group-hover:scale-105
            "
          />

        )}

      </div>



      {/* =================================================
          THUMBNAILS
      ================================================= */}

      <div
        className="
          grid
          grid-cols-5
          gap-3
        "
      >

        {medias.map(
          (
            item,
            i,
          ) => (

            <button

              key={i}

              type="button"

              onClick={() =>
                setActive(i)
              }

              className={`
                group
                relative
                aspect-square
                overflow-hidden
                rounded-2xl
                border
                bg-[var(--surface)]
                transition-all
                duration-200

                hover:-translate-y-0.5
                hover:shadow-md

                ${
                  active === i
                    ? `
                      border-[var(--brand-primary)]
                      ring-2
                      ring-[var(--brand-primary-soft)]
                    `
                    : `
                      border-[var(--border-soft)]
                    `
                }
              `}

            >

              {item.type === "video" ? (

                <>

                  <video
                    src={item.url}
                    className="
                      h-full
                      w-full
                      object-cover
                    "
                  />


                  <div
                    className="
                      absolute
                      inset-0
                      flex
                      items-center
                      justify-center
                      bg-black/35
                    "
                  >

                    <div
                      className="
                        flex
                        h-9
                        w-9
                        items-center
                        justify-center
                        rounded-full
                        bg-[var(--brand-primary)]
                        text-white
                        shadow-lg
                      "
                    >

                      <Play
                        size={17}
                        fill="currentColor"
                      />

                    </div>

                  </div>

                </>


              ) : (

                <Image
                  src={item.url}
                  alt={`thumb-${i}`}
                  fill
                  unoptimized
                  className="
                    object-cover
                    transition-transform
                    duration-300
                    group-hover:scale-110
                  "
                />

              )}

            </button>

          ),
        )}

      </div>


    </div>

  );
}