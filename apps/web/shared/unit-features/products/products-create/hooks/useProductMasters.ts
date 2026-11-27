// ===================================================
// apps/web/shared/unit-features/products/products-create/hooks/useProductMasters.ts
// ===================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Brand,
  Category,
  ProductType,
  ProductUnit,
  SelectOption,
  Supplier,
} from "../types/productCreate.types";
import { getIcon } from "@/constants/icons";

type UseProductMastersParams = {
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  warehouseId?: string;
  apiBaseUrl: string;
};

type MasterLoadingState = {
  categories: boolean;
  types: boolean;
  units: boolean;
  brands: boolean;
  warehouses: boolean;
  showcases: boolean;
  suppliers: boolean;
};

type Showcase = {
  id: string;
  name: string;
  warehouse_id: string;
};

type UseProductMastersReturn = {
  productUnits: ProductUnit[];
  categoriesMaster: Category[];
  typesMaster: ProductType[];
  brands: Brand[];

  categories: SelectOption[];
  productTypes: SelectOption[];
  unitOptions: SelectOption[];
  brandOptions: SelectOption[];

  warehouseOptions: SelectOption[];
  showcaseOptions: SelectOption[];
  suppliers: Supplier[];

  loading: MasterLoadingState;
};

/* ===================================================
   GENERIC HELPERS
=================================================== */

function getArrayData(
  json: unknown
): unknown[] {
  if (
    json &&
    typeof json === "object" &&
    "data" in json
  ) {
    const data = (
      json as {
        data?: unknown;
      }
    ).data;

    if (Array.isArray(data)) {
      return data;
    }
  }

  return Array.isArray(json)
    ? json
    : [];
}

async function fetchJson(
  url: string
): Promise<unknown> {
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      errorText ||
        `Request failed: ${response.status}`
    );
  }

  return response.json();
}

/* ===================================================
   CATEGORIES
=================================================== */

async function fetchCategories(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<Category[]> {

  // ===================================================
  // TENANT
  // tenant_id = NOT NULL
  // unit_uuid = NULL
  // ===================================================

  if (mode === "TENANT") {
    if (!tenantId) {
      return [];
    }

    const json = await fetchJson(
      `${apiBaseUrl}/productions/product-categories-configuration/tenant/${tenantId}`
    );

    const data = getArrayData(json);

    return data.map((category) => {
      const item = category as {
        id?: unknown;
        name?: unknown;
        code?: unknown;
        description?: unknown;
        icon?: unknown;
      };

      return {
        id: String(item.id ?? ""),
        name: String(item.name ?? ""),
        code:
          item.code !== undefined &&
          item.code !== null
            ? String(item.code)
            : null,
        description:
          item.description !== undefined &&
          item.description !== null
            ? String(item.description)
            : null,
        icon:
          item.icon !== undefined &&
          item.icon !== null
            ? String(item.icon)
            : null,
      };
    });
  }

  // ===================================================
  // UNIT
  // tenant_id = NULL
  // unit_uuid = NOT NULL
  // ===================================================

  if (!unitUuid) {
    return [];
  }

  const json = await fetchJson(
    `${apiBaseUrl}/productions/product-categories-configuration/unit/${unitUuid}`
  );

  const data = getArrayData(json);

  return data.map((category) => {
    const item = category as {
      id?: unknown;
      name?: unknown;
      code?: unknown;
      description?: unknown;
      icon?: unknown;
    };

    return {
      id: String(item.id ?? ""),
      name: String(item.name ?? ""),
      code:
        item.code !== undefined &&
        item.code !== null
          ? String(item.code)
          : null,
      description:
        item.description !== undefined &&
        item.description !== null
          ? String(item.description)
          : null,
      icon:
        item.icon !== undefined &&
        item.icon !== null
          ? String(item.icon)
          : null,
    };
  });
}

/* ===================================================
   PRODUCT TYPES
=================================================== */

async function fetchProductTypes(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<ProductType[]> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const json = await fetchJson(
    `${apiBaseUrl}/productions/product-types-configuration?${params.toString()}`
  );

  const data =
    getArrayData(json);

  return data.map((type) => {
		const item =
			type as {
				id?: unknown;
				name?: unknown;
				code?: unknown;
				description?: unknown;
				icon?: unknown;
				product_category_configuration_id?: unknown;
			};

			return {
				id: String(
					item.id ?? ""
				),
				name: String(
					item.name ?? ""
				),
				code:
					item.code !== undefined &&
					item.code !== null
						? String(item.code)
						: null,
				description:
					item.description !== undefined &&
					item.description !== null
						? String(item.description)
						: null,
				icon:
					item.icon !== undefined &&
					item.icon !== null
						? String(item.icon)
						: null,
				product_category_configuration_id:
					String(
						item.product_category_configuration_id ??
							""
					),
			};
  });
}

/* ===================================================
   PRODUCT UNITS
=================================================== */

async function fetchProductUnits(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<ProductUnit[]> {

  // ===================================================
  // TENANT
  // tenant_id = NOT NULL
  // unit_uuid = NULL
  // ===================================================

  if (mode === "TENANT") {
    if (!tenantId) {
      return [];
    }

    const json = await fetchJson(
      `${apiBaseUrl}/product-unit-configuration/tenant/${tenantId}/product-units/configuration`
    );

    const data = getArrayData(json);

    return data.map((unit) => {
      const item = unit as {
        id?: unknown;
        name?: unknown;
        symbol?: unknown;
      };

      return {
        id: String(item.id ?? ""),
        name: String(item.name ?? ""),
        symbol:
          item.symbol !== undefined &&
          item.symbol !== null
            ? String(item.symbol)
            : null,
      };
    });
  }

  // ===================================================
  // UNIT
  // tenant_id = NULL
  // unit_uuid = NOT NULL
  // ===================================================

  if (!unitUuid) {
    return [];
  }

  const json = await fetchJson(
    `${apiBaseUrl}/product-unit-configuration/unit/${unitUuid}/product-units/configuration`
  );

  const data = getArrayData(json);

  return data.map((unit) => {
    const item = unit as {
      id?: unknown;
      name?: unknown;
      symbol?: unknown;
    };

    return {
      id: String(item.id ?? ""),
      name: String(item.name ?? ""),
      symbol:
        item.symbol !== undefined &&
        item.symbol !== null
          ? String(item.symbol)
          : null,
    };
  });
}

/* ===================================================
   BRANDS
=================================================== */

async function fetchBrands(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<Brand[]> {
  let url: string;

  // ===================================================
  // TENANT
  // tenant_id = NOT NULL
  // unit_uuid = NULL
  // ===================================================

  if (mode === "TENANT") {
    if (!tenantId) {
      return [];
    }

    url =
      `${apiBaseUrl}/products/tenant/${tenantId}/brands/configuration`;
  }

  // ===================================================
  // UNIT
  // tenant_id = NULL
  // unit_uuid = NOT NULL
  // ===================================================

  else {
    if (!unitUuid) {
      return [];
    }

    url =
      `${apiBaseUrl}/products/unit/${unitUuid}/brands/configuration`;
  }

  const json = await fetchJson(url);

  const data =
    getArrayData(json);

  return data.reduce<Brand[]>(
    (result, brand) => {
      const item =
        brand as {
          id?: unknown;
          name?: unknown;
          kode?: unknown;
          description?: unknown;
          master_brand_id?: unknown;
        };

      /*
       * Skip data brand yang tidak memiliki
       * identifier atau nama.
       */
      if (
        item.id === undefined ||
        item.id === null ||
        item.name === undefined ||
        item.name === null
      ) {
        return result;
      }

      result.push({
        id: String(item.id),

        name: String(item.name),

        kode:
          item.kode !== undefined &&
          item.kode !== null
            ? String(item.kode)
            : null,

        description:
          item.description !== undefined &&
          item.description !== null
            ? String(item.description)
            : null,

        master_brand_id:
          item.master_brand_id !== undefined &&
          item.master_brand_id !== null
            ? String(item.master_brand_id)
            : null,
      });

      return result;
    },
    []
  );
}

/* ===================================================
   WAREHOUSES
=================================================== */

async function fetchWarehouses(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<SelectOption[]> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenantId", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unitUuid", unitUuid);
  }

  const json = await fetchJson(
    `${apiBaseUrl}/warehouses?${params.toString()}`
  );

  const data =
    getArrayData(json);

  return data
    .map((warehouse) => {
      const item =
        warehouse as {
          id?: unknown;
          uuid?: unknown;
          warehouse_id?: unknown;
          warehouse_uuid?: unknown;
          name?: unknown;
          warehouse_name?: unknown;
        };

      const value =
        item.warehouse_id ??
        item.warehouse_uuid ??
        item.uuid ??
        item.id;

      const label =
        item.warehouse_name ??
        item.name;

      if (
        value === undefined ||
        value === null ||
        label === undefined ||
        label === null
      ) {
        return null;
      }

      return {
        value: String(value),
        label: String(label),
      };
    })
    .filter(
      (
        option
      ): option is SelectOption =>
        option !== null
    );
}
/* ===================================================
   SHOWCASE
=================================================== */
async function fetchShowcases(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<Showcase[]> {
  const params = new URLSearchParams();

  if (mode === "TENANT" && tenantId) {
    params.set("tenantId", tenantId);
  }

  if (mode === "UNIT" && unitUuid) {
    params.set("unitUuid", unitUuid);
  }

  const json = await fetchJson(
    `${apiBaseUrl}/showcases?${params.toString()}`
  );

  const data = getArrayData(json);

  return data
    .map((showcase) => {
      const item = showcase as {
        id?: unknown;
        name?: unknown;
        warehouse_id?: unknown;
      };

      if (
        item.id == null ||
        item.name == null ||
        item.warehouse_id == null
      ) {
        return null;
      }

      return {
        id: String(item.id),
        name: String(item.name),
        warehouse_id: String(
          item.warehouse_id
        ),
      };
    })
    .filter(
      (
        item
      ): item is Showcase =>
        item !== null
    );
}
/* ===================================================
   SUPPLIERS
=================================================== */

async function fetchSuppliers(
  apiBaseUrl: string,
  mode: "TENANT" | "UNIT",
  tenantId?: string,
  unitUuid?: string
): Promise<Supplier[]> {
  let endpoint: string;

  /* =================================================
     TENANT
     Gunakan endpoint khusus tenant.
     Backend akan mengambil tenant_id dari req.user.
  ================================================= */
  if (mode === "TENANT") {
    endpoint =
      `${apiBaseUrl}/companies/suppliers/tenant`;
  }

  /* =================================================
     UNIT
     Pertahankan behavior existing.
  ================================================= */
  else {
    const params = new URLSearchParams();

    if (unitUuid) {
      params.set(
        "unit_uuid",
        unitUuid
      );
    }

    endpoint =
      `${apiBaseUrl}/companies/suppliers?${params.toString()}`;
  }

  const json =
    await fetchJson(endpoint);

  const data =
    getArrayData(json);

  return data.reduce<Supplier[]>(
    (result, supplier) => {
      const item =
        supplier as {
          supplier_uuid?: unknown;
          supplier_id?: unknown;
          id?: unknown;
          name?: unknown;
          supplier_name?: unknown;
          type?: unknown;
          phone?: unknown;
          address?: unknown;
        };

      const supplierUuid =
        item.supplier_uuid ??
        item.supplier_id ??
        item.id;

      const name =
        item.name ??
        item.supplier_name;

      /*
       * Skip data supplier yang tidak memiliki
       * identifier atau nama.
       */
      if (
        supplierUuid === undefined ||
        supplierUuid === null ||
        name === undefined ||
        name === null
      ) {
        return result;
      }

      result.push({
        supplier_uuid:
          String(supplierUuid),

        name:
          String(name),

        type:
          item.type !== undefined &&
          item.type !== null
            ? String(item.type)
            : undefined,

        phone:
          item.phone !== undefined &&
          item.phone !== null
            ? String(item.phone)
            : undefined,

        address:
          item.address !== undefined &&
          item.address !== null
            ? String(item.address)
            : undefined,
      });

      return result;
    },
    []
  );
}

/* ===================================================
   HOOK
=================================================== */

export function useProductMasters({
  mode,
  tenantId,
  unitUuid,
  warehouseId,
  apiBaseUrl,
}: UseProductMastersParams): UseProductMastersReturn {
  const [
    productUnits,
    setProductUnits,
  ] = useState<ProductUnit[]>([]);

  const [
    categoriesMaster,
    setCategoriesMaster,
  ] = useState<Category[]>([]);

  const [
    typesMaster,
    setTypesMaster,
  ] = useState<ProductType[]>([]);

  const [
    brands,
    setBrands,
  ] = useState<Brand[]>([]);

  const [
    warehouseOptions,
    setWarehouseOptions,
  ] = useState<SelectOption[]>([]);

  const [
    suppliers,
    setSuppliers,
  ] = useState<Supplier[]>([]);

  const [
    showcases,
    setShowcases,
  ] = useState<Showcase[]>([]);

  const [
    loading,
    setLoading,
  ] = useState<MasterLoadingState>({
    categories: false,
    types: false,
    units: false,
    brands: false,
    warehouses: false,
    showcases: false,
    suppliers: false,
  });

  useEffect(() => {
    if (
      (mode === "TENANT" && !tenantId) ||
      (mode === "UNIT" && !unitUuid)
    ) {
      setProductUnits([]);
      setCategoriesMaster([]);
      setTypesMaster([]);
      setBrands([]);
      setWarehouseOptions([]);
      setShowcases([]);
      setSuppliers([]);

      setLoading({
        categories: false,
        types: false,
        units: false,
        brands: false,
        warehouses: false,
        showcases: false,
        suppliers: false,
      });

      return;
    }

    let cancelled = false;

    const loadMasters =
      async () => {
        setLoading({
          categories: true,
          types: true,
          units: true,
          brands: true,
          warehouses: true,
          showcases: true,
          suppliers: true,
        });

        const [
          categoriesResult,
          typesResult,
          unitsResult,
          brandsResult,
          warehousesResult,
          showcasesResult,
          suppliersResult,
        ] =
          await Promise.allSettled([
            fetchCategories(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),

            fetchProductTypes(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),

            fetchProductUnits(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),

            fetchBrands(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),

            fetchWarehouses(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),
            fetchShowcases(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),
            fetchSuppliers(
              apiBaseUrl,
              mode,
              tenantId,
              unitUuid
            ),
          ]);

        if (cancelled) {
          return;
        }

        /* -----------------------------------------------
           CATEGORIES
        ----------------------------------------------- */

        if (
          categoriesResult.status ===
          "fulfilled"
        ) {
          setCategoriesMaster(
            categoriesResult.value
          );
        } else {
          console.error(
            "CATEGORY CONFIG ERROR:",
            categoriesResult.reason
          );

          setCategoriesMaster([]);
        }

        /* -----------------------------------------------
           PRODUCT TYPES
        ----------------------------------------------- */

        if (
          typesResult.status ===
          "fulfilled"
        ) {
          setTypesMaster(
            typesResult.value
          );
        } else {
          console.error(
            "PRODUCT TYPE CONFIG ERROR:",
            typesResult.reason
          );

          setTypesMaster([]);
        }

        /* -----------------------------------------------
           PRODUCT UNITS
        ----------------------------------------------- */

        if (
          unitsResult.status ===
          "fulfilled"
        ) {
          setProductUnits(
            unitsResult.value
          );
        } else {
          console.error(
            "UNIT CONFIG ERROR:",
            unitsResult.reason
          );

          setProductUnits([]);
        }

        /* -----------------------------------------------
           BRANDS
        ----------------------------------------------- */

        if (
          brandsResult.status ===
          "fulfilled"
        ) {
          setBrands(
            brandsResult.value
          );
        } else {
          console.error(
            "BRAND CONFIG ERROR:",
            brandsResult.reason
          );

          setBrands([]);
        }

        /* -----------------------------------------------
           WAREHOUSES
        ----------------------------------------------- */

        if (
          warehousesResult.status ===
          "fulfilled"
        ) {
          setWarehouseOptions(
            warehousesResult.value
          );
        } else {
          console.error(
            "WAREHOUSE CONFIG ERROR:",
            warehousesResult.reason
          );

          setWarehouseOptions([]);
        }

        /* -----------------------------------------------
          SHOWCASES
        ----------------------------------------------- */

        if (
          showcasesResult.status ===
          "fulfilled"
        ) {
          setShowcases(
            showcasesResult.value
          );
        } else {
          console.error(
            "SHOWCASE CONFIG ERROR:",
            showcasesResult.reason
          );

          setShowcases([]);
        }     
        /* -----------------------------------------------
           SUPPLIERS
        ----------------------------------------------- */

        if (
          suppliersResult.status ===
          "fulfilled"
        ) {
          setSuppliers(
            suppliersResult.value
          );
        } else {
          console.error(
            "SUPPLIER CONFIG ERROR:",
            suppliersResult.reason
          );

          setSuppliers([]);
        }

        setLoading({
          categories: false,
          types: false,
          units: false,
          brands: false,
          warehouses: false,
          showcases: false,
          suppliers: false,
        });
      };

    loadMasters().catch((error) => {
      if (cancelled) {
        return;
      }

      console.error(
        "LOAD MASTER ERROR:",
        error
      );

      setCategoriesMaster([]);
      setTypesMaster([]);
      setProductUnits([]);
      setBrands([]);
      setWarehouseOptions([]);
      setShowcases([]);
      setSuppliers([]);

      setLoading({
        categories: false,
        types: false,
        units: false,
        brands: false,
        warehouses: false,
        showcases: false,
        suppliers: false,
      });
    });

    return () => {
      cancelled = true;
    };
    }, [
      mode,
      tenantId,
      unitUuid,
      apiBaseUrl,
    ]);

  /* ===================================================
     SELECT OPTIONS
  =================================================== */

  const categories =
    useMemo<SelectOption[]>(
      () =>
        categoriesMaster.map(
          (category) => ({
            value: category.id,
            label: category.name,
            icon: getIcon(category.icon),
          })
        ),
      [categoriesMaster]
    );

  const productTypes =
    useMemo<SelectOption[]>(
      () =>
        typesMaster.map(
          (type) => {
            const iconName =
              type.icon?.trim() || null;

            const resolvedIcon =
              getIcon(iconName);

            /*
             * Debug sementara:
             * lihat apakah icon dari API cocok
             * dengan registry ICONS.
             */
            console.log(
              "PRODUCT TYPE ICON",
              {
                id: type.id,
                name: type.name,
                iconName,
                resolved: !!resolvedIcon,
              }
            );

            return {
              value: type.id,
              label: type.name,
              icon: resolvedIcon,
            };
          }
        ),
      [typesMaster]
    );

  const unitOptions =
    useMemo<SelectOption[]>(
      () =>
        productUnits.map(
          (unit) => ({
            value: unit.id,
            label: `${unit.name}${
              unit.symbol
                ? ` (${unit.symbol})`
                : ""
            }`,
          })
        ),
      [productUnits]
    );

  const brandOptions =
    useMemo<SelectOption[]>(
      () =>
        brands.map(
          (brand) => ({
            value: brand.id,
            label: brand.name,
          })
        ),
      [brands]
    );

  const showcaseOptions =
    useMemo<SelectOption[]>(
      () =>
        showcases
          .filter(
            (showcase) =>
              !warehouseId ||
              showcase.warehouse_id ===
                warehouseId
          )
          .map(
            (showcase) => ({
              value: showcase.id,
              label: showcase.name,
            })
          ),
      [
        showcases,
        warehouseId,
      ]
    );

  /* ===================================================
     RETURN
  =================================================== */

  return {
    productUnits,
    categoriesMaster,
    typesMaster,
    brands,

    categories,
    productTypes,
    unitOptions,
    brandOptions,

    warehouseOptions,
    showcaseOptions,
    suppliers,

    loading,
  };
}