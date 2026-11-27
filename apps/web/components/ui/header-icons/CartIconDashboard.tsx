"use client";

import CartHeaderAction from "@/shared/marketplace/header/CartHeaderAction";

export default function CartIconDashboard({ href = "/dashboard/cart" }: { href?: string }) {
  return <CartHeaderAction href={href} />;
}
