//======================================================
// apps\web\shared\base-features\ownership\index.ts
//======================================================

export {
  default as useOwnership,
} from "./hooks/useOwnership";

export {
  default as OwnershipHeader,
} from "./components/OwnershipHeader";

export {
  default as OwnershipTable,
} from "./components/OwnershipTable";

export {
  default as OwnershipForm,
} from "./components/OwnershipForm";

export {
  default as OwnershipEmptyState,
} from "./components/OwnershipEmptyState";

export {
  default as OwnershipDeleteModal,
} from "./components/OwnershipDeleteModal";

export * from "./types/ownership.types";