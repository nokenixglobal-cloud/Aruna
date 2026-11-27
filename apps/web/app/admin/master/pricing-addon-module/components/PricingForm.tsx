//======================================================
// apps/web/app/admin/master/pricing-addon-module/components/PricingForm.tsx
//======================================================

"use client";

import {
  CalendarDays,
  CreditCard,
  Info,
  Puzzle,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import TextInput
  from "@/components/ui/forms/TextInput";

import type {
  AddonMenuType,
  PricingAddonFormProps,
} from "../types/pricing-addon.types";


/* =====================================================
   UTIL
===================================================== */

function rupiah(
  value: number,
) {

  if (!value) {
    return "";
  }

  return value.toLocaleString(
    "id-ID",
  );

}


function parse(
  value: string,
) {

  return Number(
    value.replace(
      /\D/g,
      "",
    ),
  );

}


/* =====================================================
   COMPONENT
===================================================== */

export default function PricingForm({

  addonMenus,

  form,

  loading = false,

  onChange,

}: PricingAddonFormProps) {

  /*
   * SOURCE UTAMA:
   *
   * core.menus
   *
   * User memilih MENU LEVEL 4.
   *
   * form.menuId:
   *   = core.menus.id
   *
   * form.addonModuleId:
   *   = master.addon_modules.id
   *
   * addonModuleId bukan nilai pilihan
   * dari dropdown.
   *
   * addonModuleId di-resolve oleh hook
   * berdasarkan:
   *
   * core.menus.module
   *        ↓
   * master.addon_modules.module_key
   */

  const selectedMenu =
    addonMenus.find(
      (
        item,
      ) =>
        item.id ===
        form.menuId,
    );


  return (

    <div
      className="
        space-y-6
      "
    >

      {/* ==========================================
          ADD-ON MODULE
      ========================================== */}

      <div
        className="
          space-y-2
        "
      >

				<SearchableSelect
					label="Add-on Module"

					value={
						form.addonModuleId
					}

					options={
						addonMenus.map(
							(
								item: AddonMenuType,
							) => ({
								label:
									item.label,

								value:
									item.id,
							}),
						)
					}

					onChange={(
						value,
					) =>
						onChange(
							"addonModuleId",
							String(value),
						)
					}
				/>


        <div
          className="
            flex
            items-start
            gap-2
            px-1
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >

          <Puzzle
            size={14}
            className="
              mt-0.5
              shrink-0
              text-[var(--brand-primary)]
            "
          />

          <span>
            Pilih menu level 4 tanpa parent
            yang aktif dan visible. Menu
            tersebut merupakan sumber
            Add-on Module.
          </span>

        </div>

      </div>


      {/* ==========================================
          MENU PREVIEW
      ========================================== */}

      {selectedMenu && (

        <MenuPreview
          menu={
            selectedMenu
          }
        />

      )}


      {/* ==========================================
          HARGA
      ========================================== */}

      <div
        className="
          space-y-4
        "
      >

        {/* ========================================
            TAHUNAN
        ======================================== */}

        <div
          className="
            space-y-4
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-5
            transition-all
            duration-200
            hover:border-[var(--brand-primary)]/30
          "
        >

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >

              <CalendarDays
                size={20}
              />

            </div>


            <div
              className="
                min-w-0
                flex-1
              "
            >

              <div
                className="
                  font-semibold
                "
              >
                Harga Tahunan
              </div>


              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Harga berlangganan Add-on
                untuk periode 1 tahun.
              </p>

            </div>

          </div>


          <TextInput

            label="
              Nominal Harga Tahunan
            "

            placeholder="
              Contoh: 12.000.000
            "

            value={
              rupiah(
                form.hargaTahunan,
              )
            }

            onChange={(
              value,
            ) =>

              onChange(

                "hargaTahunan",

                parse(
                  String(
                    value,
                  ),
                ),

              )

            }

          />


          <div
            className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              px-3
              py-2.5
              text-xs
              text-[var(--text-soft)]
            "
          >

            <CreditCard
              size={14}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <span>
              Contoh harga: Rp 12.000.000
              per tahun.
            </span>

          </div>

        </div>


        {/* ========================================
            BULANAN
        ======================================== */}

        <div
          className="
            space-y-4
            rounded-2xl
            border
            border-emerald-500/20
            bg-emerald-500/5
            p-5
            transition-all
            duration-200
            hover:border-emerald-500/40
          "
        >

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-emerald-500/10
                text-emerald-600
              "
            >

              <CalendarDays
                size={20}
              />

            </div>


            <div
              className="
                min-w-0
                flex-1
              "
            >

              <div
                className="
                  font-semibold
                "
              >
                Harga Bulanan
              </div>


              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Harga berlangganan Add-on
                untuk periode 1 bulan.
              </p>

            </div>

          </div>


          <TextInput

            label="
              Nominal Harga Bulanan
            "

            placeholder="
              Contoh: 1.200.000
            "

            value={
              rupiah(
                form.hargaBulanan,
              )
            }

            onChange={(
              value,
            ) =>

              onChange(

                "hargaBulanan",

                parse(
                  String(
                    value,
                  ),
                ),

              )

            }

          />


          <div
            className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-emerald-500/15
              bg-emerald-500/5
              px-3
              py-2.5
              text-xs
              text-[var(--text-soft)]
            "
          >

            <CreditCard
              size={14}
              className="
                shrink-0
                text-emerald-600
              "
            />

            <span>
              Contoh harga: Rp 1.200.000
              per bulan.
            </span>

          </div>

        </div>

      </div>


      {/* ==========================================
          INFO
      ========================================== */}

      <div
        className="
          flex
          items-start
          gap-3
          rounded-2xl
          border
          border-[var(--brand-primary)]/15
          bg-[var(--brand-primary-soft)]/40
          p-4
        "
      >

        <Info
          size={17}
          className="
            mt-0.5
            shrink-0
            text-[var(--brand-primary)]
          "
        />


        <p
          className="
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >
          Harga Add-on Module berdiri sendiri
          dari pricing Bidang Usaha. Module
          hanya tersedia sebagai fitur premium
          apabila perusahaan berlangganan
          Add-on tersebut.

        </p>

      </div>

    </div>

  );

}


/* =====================================================
   MENU PREVIEW
===================================================== */

function MenuPreview({
  menu,
}: {
  menu?: AddonMenuType;
}) {

  if (!menu) {
    return null;
  }


  return (

    <div
      className="
        rounded-2xl
        border
        border-[var(--brand-primary)]/15
        bg-[var(--brand-primary-soft)]/40
        px-4
        py-3
      "
    >

      <div
        className="
          flex
          items-start
          gap-3
        "
      >

        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary)]
            text-white
          "
        >

          <Puzzle
            size={16}
          />

        </div>


        <div
          className="
            min-w-0
          "
        >

          <p
            className="
              text-xs
              font-bold
              text-[var(--fg)]
            "
          >
            {menu.label}
          </p>


          <p
            className="
              mt-0.5
              text-[9px]
              text-[var(--text-soft)]
            "
          >

            Level {menu.level}

            {" · "}

            {menu.key}

          </p>


          {menu.route && (

            <p
              className="
                mt-1
                truncate
                text-[9px]
                text-[var(--text-muted)]
              "
            >

              {menu.route}

            </p>

          )}

        </div>

      </div>

    </div>

  );

}