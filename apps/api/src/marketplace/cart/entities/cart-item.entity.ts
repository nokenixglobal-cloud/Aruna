//===========================================================
// apps\api\src\marketplace\cart\entities\cart-item.entity.ts
//===========================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from "typeorm";
import { Cart } from "./cart.entity";

@Entity({ schema: "sales", name: "cart_items" })
export class CartItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  cart_id: string;

  @Column({ type: "uuid", nullable: true })
  product_id: string | null;

  @Column({ type: "varchar", length: 20, default: "product" })
  product_type: string;

  @Column({ type: "uuid", nullable: true })
  assembled_id: string | null;

  @Column({ type: "jsonb", nullable: true })
  assembled_spec: Record<string, any> | null;

  @Column({ type: "uuid", nullable: true })
  product_variant_id: string | null;

  @Column({ type: "int", default: 1 })
  qty: number;

  @Column({ type: "numeric", precision: 14, scale: 2 })
  price_snapshot: number;

  @Column({ type: "numeric", precision: 14, scale: 2, default: 0 })
  discount_amount: number;

  @Column({ type: "numeric", precision: 14, scale: 2 })
  subtotal: number;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "cart_id" })
  cart: Cart;
}
