export type ProductPromotionSource = {
  price?: number | string | null;
  discount_price?: number | string | null;
  discount_type?: string | null;
  discount_start_at?: string | Date | null;
  discount_end_at?: string | Date | null;
};

export function getActiveProductPromotion(
  product?: ProductPromotionSource | null,
  now = Date.now(),
) {
  if (!product || (product.discount_type && product.discount_type !== "amount")) return null;
  const regularPrice = Number(product.price ?? 0);
  const salePrice = Number(product.discount_price ?? 0);
  const startsAt = new Date(String(product.discount_start_at ?? "")).getTime();
  const endsAt = new Date(String(product.discount_end_at ?? "")).getTime();

  if (
    !Number.isFinite(regularPrice) ||
    !Number.isFinite(salePrice) ||
    regularPrice <= 0 ||
    salePrice <= 0 ||
    salePrice >= regularPrice ||
    !Number.isFinite(startsAt) ||
    !Number.isFinite(endsAt) ||
    endsAt <= startsAt ||
    now < startsAt ||
    now >= endsAt
  ) return null;

  return {
    regularPrice,
    salePrice,
    startsAt,
    endsAt,
    discountPercent: Math.round((1 - salePrice / regularPrice) * 100),
  };
}
