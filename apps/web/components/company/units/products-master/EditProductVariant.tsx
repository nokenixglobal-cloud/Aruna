//====================================================================================
// D:\aruna\apps\web\components\company\units\products-master\EditProductVariant.tsx
// FINAL PERFECT VERSION - PREMIUM TITAN
//====================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Package,
  Plus,
  Trash2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type UnitRow = {
  unit_id?: string;
  name?: string;
  price?: string;
  cost_price?: string;
  barcode?: string;
  conversion?: string;
  is_base?: boolean;
};

interface Props {
  unitId: string;
  productId: string;
  variantId: string;
  basePath: string;
  apiEndpoint: string;
}

/* ================= PAGE ================= */

export default function EditProductVariant({
  unitId,
  productId,
  variantId,
  basePath,
  apiEndpoint,
}: Props) {
  if (!unitId || !productId || !variantId) return null;

  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= STATE ================= */

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [masterUnits, setMasterUnits] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");

  const [warna, setWarna] = useState("");
  const [ukuran, setUkuran] = useState("");
  const [dimensi, setDimensi] = useState("");
	const [variantType, setVariantType] = useState<
		"warna" | "ukuran" | "dimensi" | ""
	>("");	

  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");

  const [stock, setStock] = useState("");
  const [warehouseId, setWarehouseId] = useState("");

  const [supplierId, setSupplierId] = useState("");
	const [supplierName, setSupplierName] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [units, setUnits] = useState<UnitRow[]>([]);

  /* ================= LOAD MASTER ================= */

  useEffect(() => {
    const loadMaster = async () => {
      try {
        const [wRes, sRes, uRes] = await Promise.all([
          fetch(`${API}/units/${unitId}/warehouses`, {
            credentials: "include",
          }),
          fetch(`${API}/companies/suppliers`, {
            credentials: "include",
          }),
          fetch(
            `${API}/tenant/unit/${unitId}/product-units/configuration`,
            {
              credentials: "include",
            }
          ),
        ]);

        const wJson = await wRes.json();
        const sJson = await sRes.json();
        const uJson = await uRes.json();

        setWarehouses(wJson?.data || wJson || []);
        setSuppliers(sJson?.data || sJson || []);

        const data = uJson?.data || uJson || [];

        setMasterUnits(
          (Array.isArray(data) ? data : []).map((u: any) => ({
            id:
              u.product_unit_id ||
              u.product_unit?.id ||
              u.id,
            name:
              u.product_unit?.name ||
              u.name,
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };

    loadMaster();
  }, [unitId]);

/* ================= LOAD VARIANT ================= */
	useEffect(() => {
		const load = async () => {
			try {
				setLoading(true);
				const res = await fetch(
					`${apiEndpoint}/${productId}?unit_uuid=${unitId}`,
					{
						credentials: "include",
						cache: "no-store",
					}
				);
				if (!res.ok) {
					throw new Error("Gagal load product");
				}

				const json = await res.json();
				const product =
					json?.data?.data ||
					json?.data ||
					json;
				const list = Array.isArray(product?.variants)
					? product.variants
					: [];
				const v = list.find(
					(item: any) =>
						String(item?.id) === String(variantId)
				);

				if (!v) {
					alert("Variant tidak ditemukan");
					router.push(
						`${basePath}/products/${productId}/variants`
					);
					return;
				}

				/* ================= BASIC ================= */
				setName(product?.name || "");
				setSku(product?.sku || "");
const attr = v.attributes || {};

setWarna(attr.warna || "");
setUkuran(attr.ukuran || "");
setDimensi(attr.dimensi || "");

if (attr.warna) {
  setVariantType("warna");
} else if (attr.ukuran) {
  setVariantType("ukuran");
} else if (attr.dimensi) {
  setVariantType("dimensi");
} else {
  setVariantType("");
}
setPrice(String(v.price || ""));
setCostPrice(
  String(
    v.units?.find(
      (u: any) => u.is_base === true
    )?.cost_price || ""
  )
);
				setStock(String(v.stock || "0"));
				setWarehouseId(
					v.warehouse_id ||
						v.stocks?.[0]?.warehouse_id ||
						""
				);

				setSupplierId(
					String(product?.supplier_uuid || "")
				);

				setSupplierName(
					product?.supplier_name || ""
				);

				setIsActive(v.is_active !== false);

				/* ================= UNITS ================= */
				setUnits(
					Array.isArray(v.units)
						? v.units.map((u: any, i: number) => ({
								unit_id:
									u.unit_id ||
									u.id ||
									"",
								name: u.name || "",
								price: String(u.price || ""),
								cost_price: String(
									u.cost_price || ""
								),
								barcode:
									u.barcode || "",
								conversion: String(
									product?.units?.find(
										(x: any) =>
											String(x.unit_id) ===
											String(u.unit_id)
									)?.conversion ||
									(u.is_base ? 1 : "")
								),
								is_base:
									u.is_base === true,
							}))
						: []
				);
			} catch (err) {
				console.error(
					"LOAD VARIANT ERROR:",
					err
				);
				alert("Gagal memuat data variant");
			} finally {
				setLoading(false);
			}
		};

		if (
			productId &&
			variantId &&
			unitId
		) {
			load();
		}
	}, [
		productId,
		variantId,
		unitId,
		apiEndpoint,
		basePath,
		router,
	]);
  /* ================= UNIT HANDLER ================= */

  const updateUnit = (
    i: number,
    key: keyof UnitRow,
    val: any
  ) => {
    setUnits((prev) =>
      prev.map((u, idx) =>
        idx === i ? { ...u, [key]: val } : u
      )
    );
  };

  const addUnit = () => {
    setUnits((prev) => [
      ...prev,
      {
        conversion: "1",
        price: "",
        cost_price: "",
      },
    ]);
  };

  const removeUnit = (i: number) => {
    setUnits((prev) =>
      prev.filter((_, idx) => idx !== i)
    );
  };

	/* ================= SAVE ================= */

  const handleSave = async () => {
    setSaving(true);

    try {
      const payload = {
        name,
        sku,
        price: Number(price || 0),
        cost_price: Number(costPrice || 0),
        stock: Number(stock || 0),
        warehouse_id: warehouseId || null,
        supplier_id: supplierId || null,
        is_active: isActive,
        attributes: {
          warna,
          ukuran,
          dimensi,
        },
        units: units.map((u) => ({
          unit_id: u.unit_id,
          price: Number(u.price || 0),
          cost_price: Number(
            u.cost_price || 0
          ),
          barcode: u.barcode || null,
          conversion: Number(
            u.conversion || 1
          ),
          is_base: u.is_base === true,
        })),
      };

      const res = await fetch(
        `${apiEndpoint}/${productId}/variants/${variantId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        throw new Error();
      }

      router.push(
        `${basePath}/products/${productId}/variants`
      );
    } catch {
      alert("Gagal update variant");
    } finally {
      setSaving(false);
    }
  };

  /* ================= VIEW ================= */

  if (loading)
    return (
      <div className="p-10 text-center">
        Loading...
      </div>
    );

  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Edit Variant"
        subtitle="Kelola sub variant lengkap"
        icon={<Package size={24} />}
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* IDENTITAS */}
      <Section title="Identitas">
        <div className="grid md:grid-cols-2 gap-4">
          <TextInput
            label="Nama Variant"
            value={name}
            onChange={(v) =>
              setName(String(v))
            }
          />
          <TextInput
            label="SKU"
            value={sku}
            onChange={(v) =>
              setSku(String(v))
            }
          />
        </div>
      </Section>

      {/* ATTR */}
      <Section title="Atribut">
        <div className="grid md:grid-cols-3 gap-4">
					<TextInput
						label="Warna"
						value={warna}
						disabled={
							variantType !== "" &&
							variantType !== "warna"
						}
						onChange={(v) =>
							setWarna(String(v))
						}
					/>

					<TextInput
						label="Ukuran"
						value={ukuran}
						disabled={
							variantType !== "" &&
							variantType !== "ukuran"
						}
						onChange={(v) =>
							setUkuran(String(v))
						}
					/>

					<TextInput
						label="Dimensi"
						value={dimensi}
						disabled={
							variantType !== "" &&
							variantType !== "dimensi"
						}
						onChange={(v) =>
							setDimensi(String(v))
						}
					/>
        </div>
      </Section>

      {/* HARGA */}
      <Section title="Harga & Stock">
        <div className="grid md:grid-cols-3 gap-4">
<TextInput
  label="Harga Modal"
  className="text-right"
  value={
    costPrice
      ? Number(costPrice).toLocaleString("id-ID")
      : ""
  }
  onChange={(v) =>
    setCostPrice(
      String(v).replace(/\D/g, "")
    )
  }
/>

<TextInput
  label="Harga Jual"
  className="text-right"
  value={
    price
      ? Number(price).toLocaleString("id-ID")
      : ""
  }
  onChange={(v) =>
    setPrice(
      String(v).replace(/\D/g, "")
    )
  }
/>

<TextInput
  label="Stock"
  className="text-right"
  value={
    stock
      ? Number(stock).toLocaleString("id-ID")
      : ""
  }
  onChange={(v) =>
    setStock(
      String(v).replace(/\D/g, "")
    )
  }
/>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <SelectDropdown
            label="Gudang"
            items={warehouses.map(
              (w: any) => ({
                value: w.id,
                label: w.name,
              })
            )}
            value={warehouseId}
            onChange={(v) =>
              setWarehouseId(
                String(v)
              )
            }
          />

					<SelectDropdown
						label="Supplier"
						items={[
							...(supplierId && supplierName
								? [{
										value: supplierId,
										label: supplierName,
									}]
								: []),

							...suppliers
								.filter(
									(s: any) =>
										String(s.supplier_uuid) !== String(supplierId)
								)
								.map((s: any) => ({
									value: String(s.supplier_uuid),
									label: s.name,
								})),
						]}
						value={supplierId}
						onChange={(v) =>
							setSupplierId(String(v))
						}
					/>

          <SelectDropdown
            label="Status"
            items={[
              {
                value: "1",
                label: "Aktif",
              },
              {
                value: "0",
                label:
                  "Nonaktif",
              },
            ]}
            value={
              isActive
                ? "1"
                : "0"
            }
            onChange={(v) =>
              setIsActive(
                v === "1"
              )
            }
          />
        </div>
      </Section>

			{/* MULTI UNIT */}
			<Section title="Multi Satuan">
				{units.map((u, i) => (
					<div
						key={i}
						className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3 w-full"
					>
						<SelectDropdown
							label="Satuan"
							items={masterUnits.map((m: any) => ({
								value: m.id,
								label: m.name,
							}))}
							value={u.unit_id}
							onChange={(v) =>
								updateUnit(i, "unit_id", v)
							}
						/>

						<TextInput
							label="Modal"
							className="text-right"
							value={
								u.cost_price
									? Number(
											u.cost_price
										).toLocaleString("id-ID")
									: ""
							}
							onChange={(v) =>
								updateUnit(
									i,
									"cost_price",
									String(v).replace(/\D/g, "")
								)
							}
						/>

						<TextInput
							label="Harga"
							className="text-right"
							value={
								u.price
									? Number(
											u.price
										).toLocaleString("id-ID")
									: ""
							}
							onChange={(v) =>
								updateUnit(
									i,
									"price",
									String(v).replace(/\D/g, "")
								)
							}
						/>

						<TextInput
							label="Barcode"
							className="text-right"
							value={u.barcode || ""}
							onChange={(v) =>
								updateUnit(
									i,
									"barcode",
									String(v).replace(/\D/g, "")
								)
							}
						/>

						<div className="flex items-end gap-2">
							<TextInput
								label="Konversi"
								className="text-right flex-1"
								value={
									u.conversion || "1"
								}
								onChange={(v) =>
									updateUnit(
										i,
										"conversion",
										String(v).replace(/\D/g, "")
									)
								}
							/>

							<ActionButton
								variant="ghost"
								icon={Trash2}
								className="mb-1"
								onClick={() =>
									removeUnit(i)
								}
							/>
						</div>
					</div>
				))}

				<ActionButton
					variant="outline"
					icon={Plus}
					onClick={addUnit}
				>
					Tambah Satuan
				</ActionButton>
			</Section>

      <div className="flex justify-end">
        <ActionButton
          variant="primary"
          icon={Save}
          loading={saving}
          onClick={() =>
            setConfirmOpen(true)
          }
        >
          Simpan Update
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() =>
          setConfirmOpen(false)
        }
        title="Konfirmasi"
      >
        <p>
          Simpan perubahan
          variant?
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <ActionButton
            onClick={() =>
              setConfirmOpen(false)
            }
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            onClick={() => {
              setConfirmOpen(false);
              handleSave();
            }}
          >
            Ya Simpan
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ================= SECTION ================= */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border p-6 space-y-4 bg-white dark:bg-slate-900">
      <h3 className="text-lg font-semibold">
        {title}
      </h3>
      {children}
    </div>
  );
}