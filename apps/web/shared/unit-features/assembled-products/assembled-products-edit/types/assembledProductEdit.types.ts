//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\types\assembledProductEdit.types.ts
//===============================================================================

import type {
  AssembledProductDetail,
} from "../../assembled-products-detail/types/assembledProductDetail.types";

import type {
  AssembledProductMaterialRow,
} from "../../form/AssembledProductMaterialForm";

/* ============================================================
   MODE
============================================================ */

export type AssembledProductEditMode =
  | "TENANT"
  | "UNIT";

/* ============================================================
   COST TYPE
============================================================ */

export type AssembledProductEditCostType =
  | "amount"
  | "percent";

/* ============================================================
   MEDIA
============================================================ */

export type AssembledProductEditMedia = {
  id?: string;
  url: string;
  type?: "image" | "video";
  name?: string | null;
};

/* ============================================================
   MASTER DATA
============================================================ */

export type AssembledProductEditCategory = {
  value: string;
  label: string;
};

export type AssembledProductEditProductType = {
  value: string;
  label: string;
  categoryId?: string | null;
};

export type AssembledProductEditProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
};

/* ============================================================
   MATERIAL ITEM MASTER
============================================================ */

export type AssembledProductEditMaterialItem = {
  id: string;
  name: string;

  product_id?: string | null;
  variant_id?: string | null;

  price?: number | null;
  weight?: number | null;
  unit_name?: string | null;

  units?: {
    unit_id: string;
    name: string;
    symbol?: string | null;
    conversion?: number | null;
    price?: number | null;
    is_base?: boolean;
  }[];
};

/* ============================================================
   FORM STATE
============================================================ */

export type AssembledProductEditFormState = {
  categoryId: string;
  productTypeId: string;
  brandId: string;

  name: string;
  productionType: string;
  baseUnit: string;

  shortDescription: string;
  description: string;

  gallery: AssembledProductEditMedia[];

  materials: AssembledProductMaterialRow[];

  overheadValue: number;
  overheadType: AssembledProductEditCostType;

  laborValue: number;
  laborType: AssembledProductEditCostType;

  profitValue: number;
  profitType: AssembledProductEditCostType;
};

/* ============================================================
   EDIT CONTEXT
============================================================ */

export type AssembledProductEditContext = {
  mode: AssembledProductEditMode;
  entityId: string;
  companyId?: string;
};

/* ============================================================
   SERVICE PARAMS
============================================================ */

export type GetAssembledProductEditParams = {
  apiEndpoint: string;
  context: AssembledProductEditContext;
  productId: string;
};

export type UpdateAssembledProductEditParams = {
  apiEndpoint: string;
  context: AssembledProductEditContext;
  productId: string;
  payload: AssembledProductEditPayload;
};

/* ============================================================
   UPDATE PAYLOAD
============================================================ */

export type AssembledProductEditPayload = {
  name: string;

  product_category_id: string | null;
  product_type_id: string;
  brand_id?: string | null;

  production_type: string;
  product_unit_id: string | null;

  short_description?: string | null;
  description?: string | null;

  image_url?: string | null;
  gallery?: AssembledProductEditMedia[];

  materials?: {
    product_id: string;
    variant_id?: string;
    quantity: number;
    cost_per_unit: number;
    unit_name?: string | null;
  }[];

  costing?: {
    overhead_value?: number;
    overhead_type?: AssembledProductEditCostType;

    labor_value?: number;
    labor_type?: AssembledProductEditCostType;

    profit_value?: number;
    profit_type?: AssembledProductEditCostType;

    total_cost: number;
    margin_percent: number;
    estimated_price: number;
  };
};

/* ============================================================
   SERVICE RESPONSE
============================================================ */

export type AssembledProductEditResponse<T = unknown> = {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
};

/* ============================================================
   PROPS
============================================================ */

export type AssembledProductEditProps = {
  mode?: AssembledProductEditMode;

  entityId?: string;
  productId: string;

  companyId?: string;

  showBackButton?: boolean;

  onBack?: () => void;

  onSuccess?: (
    product: AssembledProductDetail,
  ) => void;
};

/* ============================================================
   HOOK RETURN
============================================================ */

export type UseAssembledProductEditResult = {
  /* ----------------------------------------------------------
     STATE
  ---------------------------------------------------------- */

  product: AssembledProductDetail | null;

  loading: boolean;
  initialLoading: boolean;
  masterLoading: boolean;

  error: string | null;
  validationErrors: string[];

  /* ----------------------------------------------------------
     MASTER
  ---------------------------------------------------------- */

  categories: AssembledProductEditCategory[];
  productTypes: AssembledProductEditProductType[];
  brands: AssembledProductEditCategory[];
  productUnits: AssembledProductEditProductUnit[];

  /* ----------------------------------------------------------
     BASIC
  ---------------------------------------------------------- */

  categoryId: string;
  productTypeId: string;
  brandId: string;

  name: string;
  productionType: string;
  baseUnit: string;

  setCategoryId: (
    value: string,
  ) => void;

  setProductTypeId: (
    value: string,
  ) => void;

  setBrandId: (
    value: string,
  ) => void;

  setName: (
    value: string,
  ) => void;

  setProductionType: (
    value: string,
  ) => void;

  setBaseUnit: (
    value: string,
  ) => void;

	/* ----------------------------------------------------------
		MEDIA
	---------------------------------------------------------- */

	shortDescription: string;

	description: string;

	gallery: File[];

	existingMedia: AssembledProductEditMedia[];

	setShortDescription: (
		value: string,
	) => void;

	setDescription: (
		value: string,
	) => void;

	setGallery: (
		value: File[],
	) => void;

	removeExistingMedia: (
		index: number,
	) => void;

  /* ----------------------------------------------------------
     MATERIAL
  ---------------------------------------------------------- */

  materials: AssembledProductMaterialRow[];

  materialItems: AssembledProductEditMaterialItem[];

  materialSubtotal: number;

  validMaterialCount: number;

  addMaterial: () => void;

  removeMaterial: (
    index: number,
  ) => void;

  updateMaterial: (
    index: number,
    value: Partial<AssembledProductMaterialRow>,
  ) => void;

  /* ----------------------------------------------------------
     COST
  ---------------------------------------------------------- */

  overheadValue: number;
  overheadType: AssembledProductEditCostType;

  laborValue: number;
  laborType: AssembledProductEditCostType;

  profitValue: number;
  profitType: AssembledProductEditCostType;

  setOverheadValue: (
    value: number,
  ) => void;

  setOverheadType: (
    value: AssembledProductEditCostType,
  ) => void;

  setLaborValue: (
    value: number,
  ) => void;

  setLaborType: (
    value: AssembledProductEditCostType,
  ) => void;

  setProfitValue: (
    value: number,
  ) => void;

  setProfitType: (
    value: AssembledProductEditCostType,
  ) => void;

  totalPrice: number;

  /* ----------------------------------------------------------
     SUBMIT
  ---------------------------------------------------------- */

  handleSubmit: () => Promise<void>;

  reload: () => Promise<void>;

  /* ----------------------------------------------------------
     NAVIGATION
  ---------------------------------------------------------- */

  router: ReturnType<
    typeof import("next/navigation").useRouter
  >;
};
