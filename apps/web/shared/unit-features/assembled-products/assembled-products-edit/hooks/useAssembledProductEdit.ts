//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\hooks\useAssembledProductEdit.ts
//===============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import useDashboard from "@/app/dashboard/_core/useDashboard";
import {
  getAssembledProductStockUrl,
} from "../../assembled-products-create/services/assembledProductCreate.service";
import {
  getAssembledProductEdit,
  updateAssembledProduct,
  buildAssembledProductEditPayload,
} from "../services/assembledProductEdit.service";

import {
  loadAssembledProductMasters,
} from "../../assembled-products-create/services/assembledProductCreate.service";

import {
  validateEditForm,
  calculateMaterialItemTotal,
  calculateMaterialSubtotal,
  calculateTotalPrice,
  getValidMaterialCount,
  normalizeMedia,
  getErrorMessage,
} from "../utils/assembledProductEdit.utils";

import type {
  AssembledProductEditMedia,
  AssembledProductEditMaterialItem,
  AssembledProductEditProps,
  AssembledProductEditFormState,
  AssembledProductEditCostType,
  UseAssembledProductEditResult,
} from "../types/assembledProductEdit.types";

import type {
  AssembledProductMaterialRow,
} from "../../form/AssembledProductMaterialForm";

import type {
  AssembledProductDetail,
} from "../../assembled-products-detail/types/assembledProductDetail.types";

/* ============================================================
   HOOK
============================================================ */

export default function useAssembledProductEdit({
  mode = "UNIT",
  entityId,
  productId,
  companyId,
  onSuccess,
}: AssembledProductEditProps): UseAssembledProductEditResult {
  const router = useRouter();

  const {
    user,
    activeUnit,
  } = useDashboard();

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  /* ============================================================
     CONTEXT
  ============================================================ */

  const resolvedEntityId =
    entityId ??
    (
      mode === "TENANT"
        ? user?.tenant_id
        : activeUnit?.id
    );

  const apiEndpoint =
    `${API}/assembled-products`;

  const context = useMemo(
    () => ({
      mode,
      entityId: resolvedEntityId ?? "",
      companyId,
    }),
    [
      mode,
      resolvedEntityId,
      companyId,
    ],
  );

	const [
		materialMasterLoading,
		setMaterialMasterLoading,
	] = useState(false);

  /* ============================================================
     PRODUCT
  ============================================================ */

  const [
    product,
    setProduct,
  ] = useState<AssembledProductDetail | null>(
    null,
  );

  const [
    initialLoading,
    setInitialLoading,
  ] = useState(true);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    masterLoading,
    setMasterLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  const [
    validationErrors,
    setValidationErrors,
  ] = useState<string[]>(
    [],
  );

  /* ============================================================
     MASTER DATA
  ============================================================ */

	const [
		categories,
		setCategories,
	] = useState<
		{
			value: string;
			label: string;
		}[]
	>([]);

	const [
		productTypes,
		setProductTypes,
	] = useState<
		{
			value: string;
			label: string;
			categoryId?: string | null;
		}[]
	>([]);

  const [
    productUnits,
    setProductUnits,
  ] = useState<
    {
      id: string;
      name: string;
      symbol?: string | null;
    }[]
  >([]);

  const [brands, setBrands] = useState<{ value: string; label: string }[]>([]);

  /* ============================================================
     BASIC
  ============================================================ */

  const [
    categoryId,
    setCategoryId,
  ] = useState("");

  const [
    productTypeId,
    setProductTypeId,
  ] = useState("");

  const [brandId, setBrandId] = useState("");

  const [
    name,
    setName,
  ] = useState("");

  const [
    productionType,
    setProductionType,
  ] = useState("");

  const [
    baseUnit,
    setBaseUnit,
  ] = useState("");

  /* ============================================================
     MEDIA
  ============================================================ */

  const [
    shortDescription,
    setShortDescription,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  // File baru yang dipilih user
  const [
    gallery,
    setGallery,
  ] = useState<File[]>([]);

  // Media lama dari server
  const [
    existingMedia,
    setExistingMedia,
  ] = useState<
    AssembledProductEditMedia[]
  >([]);

  /* ============================================================
     MATERIAL
  ============================================================ */

  const [
    materials,
    setMaterials,
  ] = useState<
    AssembledProductMaterialRow[]
  >([]);

  const [
    materialItems,
    setMaterialItems,
  ] = useState<
    AssembledProductEditMaterialItem[]
  >([]);

  /* ============================================================
     COST
  ============================================================ */

  const [
    overheadValue,
    setOverheadValue,
  ] = useState(0);

  const [
    overheadType,
    setOverheadType,
  ] = useState<AssembledProductEditCostType>(
    "amount",
  );

  const [
    laborValue,
    setLaborValue,
  ] = useState(0);

  const [
    laborType,
    setLaborType,
  ] = useState<AssembledProductEditCostType>(
    "amount",
  );

  const [
    profitValue,
    setProfitValue,
  ] = useState(0);

  const [
    profitType,
    setProfitType,
  ] = useState<AssembledProductEditCostType>(
    "amount",
  );

  /* ============================================================
     REMOVE EXISTING MEDIA
  ============================================================ */

  const removeExistingMedia =
    useCallback(
      (index: number) => {
        setExistingMedia(
          (current) =>
            current.filter(
              (_, itemIndex) =>
                itemIndex !== index,
            ),
        );
      },
      [],
    );

  /* ============================================================
     LOAD PRODUCT
  ============================================================ */

  const loadProduct =
    useCallback(
      async () => {
        if (!resolvedEntityId) {
          setError(
            "Context produk tidak ditemukan.",
          );

          setInitialLoading(false);

          return;
        }

        if (!productId) {
          setError(
            "ID produk rakitan tidak ditemukan.",
          );

          setInitialLoading(false);

          return;
        }

        try {
          setInitialLoading(true);
          setError(null);

          const data =
            await getAssembledProductEdit({
              apiEndpoint,
              context,
              productId,
            });

          setProduct(data);

          /* ======================================================
             BASIC
          ====================================================== */

          setCategoryId(
            data.product_category_id ?? "",
          );

          setProductTypeId(
            data.product_type_id ?? "",
          );

          setBrandId(data.brand_id ?? "");

          setName(
            data.name ?? "",
          );

          setProductionType(
            data.production_type ?? "",
          );

          setBaseUnit(
            data.product_unit_id ?? "",
          );

          /* ======================================================
             DESCRIPTION
          ====================================================== */

          setShortDescription(
            data.short_description ?? "",
          );

          setDescription(
            data.description ?? "",
          );

          /* ======================================================
             MEDIA
          ====================================================== */

          setExistingMedia(
            normalizeMedia(
              data.gallery,
            ),
          );

          setGallery([]);
				
          /* ======================================================
             MATERIAL
          ====================================================== */

					const loadedMaterials:
						AssembledProductMaterialRow[] =
						(data.components ?? []).map(
							(item) => ({
								id: item.id,

								stock_id:
									item.product_id ??
									item.variant_id ??
									null,

								product_id:
									item.product_id ??
									null,

								variant_id:
									item.variant_id ??
									null,

								selected_unit_id:
									item.unit_id ??
									null,

								unit_name:
									item.unit_name ??
									null,

								coefficient:
									Number(
										item.quantity ?? 0,
									),

								unit_price:
									Number(
										item.cost_per_unit ?? 0,
									),

								product_name:
									item.product_name ??
									null,

								variant_name:
									item.variant_name ??
									null,
							}),
						);

					setMaterials(
						loadedMaterials,
					);

          /* ======================================================
             COST
          ====================================================== */

          if (data.costing) {
            setOverheadValue(
              Number(
                data.costing.overhead_value ?? 0,
              ),
            );

            setOverheadType(
              data.costing.overhead_type ??
                "amount",
            );

            setLaborValue(
              Number(
                data.costing.labor_value ?? 0,
              ),
            );

            setLaborType(
              data.costing.labor_type ??
                "amount",
            );

            setProfitValue(
              Number(
                data.costing.profit_value ?? 0,
              ),
            );

            setProfitType(
              data.costing.profit_type ??
                "amount",
            );
          }
        } catch (err) {
          console.error(
            "[Assembled Product Edit] Load error:",
            err,
          );

          setProduct(null);

          setError(
            getErrorMessage(err),
          );
        } finally {
          setInitialLoading(false);
        }
      },
      [
        apiEndpoint,
        context,
        productId,
        resolvedEntityId,
      ],
    );

useEffect(() => {
  let mounted = true;

  const loadMaterialItems = async () => {
    if (!resolvedEntityId) {
      setMaterialItems([]);
      return;
    }

    try {
      setMaterialMasterLoading(true);

      const url =
        getAssembledProductStockUrl({
          apiBaseUrl: API,
          context: {
            mode,
            entityId: resolvedEntityId,
            companyId,
          },
        });

      if (!url) {
        setMaterialItems([]);
        return;
      }

      const response = await fetch(
        url,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error(
          "Gagal mengambil daftar produk bahan.",
        );
      }

      const result =
        await response.json();

      const products =
        Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];

      const flattened:
        AssembledProductEditMaterialItem[] =
        [];

      for (const product of products) {
        const variants =
          Array.isArray(product.variants)
            ? product.variants
            : [];

        if (variants.length === 0) {
          flattened.push({
            id: String(product.id),

            name:
              product.name,

            product_id:
              String(product.id),

            weight: Number(product.weight ?? 0),

            variant_id:
              null,

            units:
              Array.isArray(product.units)
                ? product.units
                : [],

            unit_name:
              product.units?.find(
                (unit: any) =>
                  unit.is_base === true,
              )?.name ??
              product.base_unit?.name ??
              product.unit_name ??
              "",

            price: Number(
              product.units?.find(
                (unit: any) =>
                  unit.is_base === true,
              )?.price ??
                product.price ??
                product.cost_price ??
                0,
            ),
          });

          continue;
        }

        for (const variant of variants) {
          flattened.push({
            id: String(variant.id),

            name:
              variant.name ??
              variant.variant_name ??
              variant.code ??
              "Variant",

            product_id:
              String(product.id),

            weight: Number(product.weight ?? 0),

            variant_id:
              String(variant.id),

            units:
              Array.isArray(variant.units)
                ? variant.units
                : [],

            unit_name:
              variant.units?.find(
                (unit: any) =>
                  unit.is_base === true,
              )?.name ??
              variant.base_unit?.name ??
              variant.unit_name ??
              product.base_unit?.name ??
              product.unit_name ??
              "",

            price: Number(
              variant.units?.find(
                (unit: any) =>
                  unit.is_base === true,
              )?.price ??
                variant.price ??
                variant.cost_price ??
                0,
            ),
          });
        }
      }

      if (mounted) {
        setMaterialItems(
          flattened,
        );
      }
    } catch (error) {
      console.error(
        "[Assembled Product Edit] Load material items error:",
        error,
      );

      if (mounted) {
        setMaterialItems([]);
      }
    } finally {
      if (mounted) {
        setMaterialMasterLoading(false);
      }
    }
  };

  void loadMaterialItems();

  return () => {
    mounted = false;
  };
}, [
  API,
  mode,
  resolvedEntityId,
  companyId,
]);			
  /* ============================================================
     LOAD
  ============================================================ */

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  /* ============================================================
     MASTER DATA
  ============================================================ */

	useEffect(() => {
		let mounted = true;

		const loadMasters = async () => {
			if (!resolvedEntityId) {
				setCategories([]);
				setProductTypes([]);
				setProductUnits([]);
				setBrands([]);
				setMasterLoading(false);
				return;
			}

			try {
				setMasterLoading(true);

				const result =
					await loadAssembledProductMasters({
						apiBaseUrl: API,
						context: {
							mode,
							entityId: resolvedEntityId,
							companyId,
						},
					});

				if (!mounted) {
					return;
				}

				setCategories(
					result.categoriesMaster.map(
						(category) => ({
							value: category.id,
							label: category.name,
						}),
					),
				);

				setProductTypes(
					result.typesMaster.map(
						(type) => ({
							value: type.id,
							label: type.name,
							categoryId:
								type.product_category_configuration_id ??
								null,
						}),
					),
				);

				setProductUnits(
					result.productUnits,
				);
				setBrands(result.brandsMaster);
			} catch (error) {
				console.error(
					"[Assembled Product Edit] Load master error:",
					error,
				);

				if (!mounted) {
					return;
				}

				setCategories([]);
				setProductTypes([]);
				setProductUnits([]);
				setBrands([]);
			} finally {
				if (mounted) {
					setMasterLoading(false);
				}
			}
		};

		void loadMasters();

		return () => {
			mounted = false;
		};
	}, [
		API,
		mode,
		resolvedEntityId,
		companyId,
	]);

  /* ============================================================
     MATERIAL SUBTOTAL
  ============================================================ */

  const materialSubtotal =
    useMemo(
      () =>
        calculateMaterialSubtotal(
          materials,
        ),
      [materials],
    );

  /* ============================================================
     VALID MATERIAL COUNT
  ============================================================ */

  const validMaterialCount =
    useMemo(
      () =>
        getValidMaterialCount(
          materials,
        ),
      [materials],
    );

  /* ============================================================
     TOTAL PRICE
  ============================================================ */

  const totalPrice =
    useMemo(
      () =>
        calculateTotalPrice(
          materialSubtotal,
          overheadValue,
          overheadType,
          laborValue,
          laborType,
          profitValue,
          profitType,
        ),
      [
        materialSubtotal,
        overheadValue,
        overheadType,
        laborValue,
        laborType,
        profitValue,
        profitType,
      ],
    );

  /* ============================================================
     ADD MATERIAL
  ============================================================ */

  const addMaterial =
    useCallback(() => {
      setMaterials(
        (current) => [
          ...current,
          {
            id: undefined,
            stock_id: null,
            product_id: null,
            variant_id: null,
            selected_unit_id: null,
            unit_name: null,
            coefficient: 1,
            unit_price: 0,
            product_name: null,
            variant_name: null,
          },
        ],
      );
    }, []);

  /* ============================================================
     REMOVE MATERIAL
  ============================================================ */

  const removeMaterial =
    useCallback(
      (index: number) => {
        setMaterials(
          (current) =>
            current.filter(
              (_, itemIndex) =>
                itemIndex !== index,
            ),
        );
      },
      [],
    );

  /* ============================================================
     UPDATE MATERIAL
  ============================================================ */

  const updateMaterial =
    useCallback(
      (
        index: number,
        value: Partial<AssembledProductMaterialRow>,
      ) => {
        setMaterials(
          (current) =>
            current.map(
              (item, itemIndex) => {
                if (
                  itemIndex !== index
                ) {
                  return item;
                }

                const next:
                  AssembledProductMaterialRow =
                  {
                    ...item,
                    ...value,
                  };

                const total =
                  calculateMaterialItemTotal(
                    next,
                  );

                void total;

                return next;
              },
            ),
        );
      },
      [],
    );

  /* ============================================================
     SUBMIT
  ============================================================ */

  const handleSubmit =
    useCallback(
      async () => {
        const form:
          AssembledProductEditFormState =
          {
            categoryId,
            productTypeId,
            brandId,
            name,
            productionType,
            baseUnit,

            shortDescription,
            description,

            /*
             * Form validation / payload lama
             * menggunakan media dari server.
             *
             * File baru disimpan terpisah di `gallery`.
             */
            gallery: existingMedia,

            materials,

            overheadValue,
            overheadType,

            laborValue,
            laborType,

            profitValue,
            profitType,
          };

        const errors =
          validateEditForm(form);

        setValidationErrors(
          errors,
        );

        if (errors.length > 0) {
          setError(
            errors.join(" "),
          );

          return;
        }

        if (!resolvedEntityId) {
          setError(
            "Context produk tidak ditemukan.",
          );

          return;
        }

        try {
          setLoading(true);
          setError(null);

          const totalCost =
            calculateTotalPrice(
              materialSubtotal,
              overheadValue,
              overheadType,
              laborValue,
              laborType,
              0,
              "amount",
            );

          const estimatedPrice =
            calculateTotalPrice(
              materialSubtotal,
              overheadValue,
              overheadType,
              laborValue,
              laborType,
              profitValue,
              profitType,
            );

          const payload =
            buildAssembledProductEditPayload(
              {
                ...form,
                totalCost,
                estimatedPrice,
              },
              context,
            );

          const updated =
            await updateAssembledProduct({
              apiEndpoint,
              context,
              productId,
              payload,
            });

          setProduct(
            updated,
          );

          setValidationErrors(
            [],
          );

          if (onSuccess) {
            onSuccess(
              updated,
            );
          }

          router.push(
            `/dashboard/${encodeURIComponent(
              context.entityId,
            )}/persediaan/assembled-products/${encodeURIComponent(
              productId,
            )}/preview`,
          );
        } catch (err) {
          console.error(
            "[Assembled Product Edit] Submit error:",
            err,
          );

          setError(
            getErrorMessage(err),
          );
        } finally {
          setLoading(false);
        }
      },
      [
        apiEndpoint,
        baseUnit,
        brandId,
        categoryId,
        context,
        description,
        existingMedia,
        gallery,
        laborType,
        laborValue,
        materialSubtotal,
        materials,
        name,
        onSuccess,
        overheadType,
        overheadValue,
        productId,
        productTypeId,
        profitType,
        profitValue,
        productionType,
        resolvedEntityId,
        router,
        shortDescription,
      ],
    );

  /* ============================================================
     RETURN
  ============================================================ */

  return {
    /* ----------------------------------------------------------
       PRODUCT
    ---------------------------------------------------------- */

    product,

    loading,
    initialLoading,
    masterLoading,

    error,
    validationErrors,

    /* ----------------------------------------------------------
       MASTER
    ---------------------------------------------------------- */

    categories,
    brands,
    productTypes,
    productUnits,

    /* ----------------------------------------------------------
       BASIC
    ---------------------------------------------------------- */

    categoryId,
    productTypeId,
    brandId,

    name,
    productionType,
    baseUnit,

    setCategoryId,
    setProductTypeId,
    setBrandId,
    setName,
    setProductionType,
    setBaseUnit,

    /* ----------------------------------------------------------
       MEDIA
    ---------------------------------------------------------- */

    shortDescription,
    description,

    gallery,
    existingMedia,

    setShortDescription,
    setDescription,
    setGallery,
    removeExistingMedia,

    /* ----------------------------------------------------------
       MATERIAL
    ---------------------------------------------------------- */

    materials,
    materialItems,
    materialSubtotal,
    validMaterialCount,

    addMaterial,
    removeMaterial,
    updateMaterial,

    /* ----------------------------------------------------------
       COST
    ---------------------------------------------------------- */

    overheadValue,
    overheadType,

    laborValue,
    laborType,

    profitValue,
    profitType,

    setOverheadValue,
    setOverheadType,

    setLaborValue,
    setLaborType,

    setProfitValue,
    setProfitType,

    totalPrice,

    /* ----------------------------------------------------------
       SUBMIT
    ---------------------------------------------------------- */

    handleSubmit,
    reload: loadProduct,

    /* ----------------------------------------------------------
       NAVIGATION
    ---------------------------------------------------------- */

    router,
  };
}
