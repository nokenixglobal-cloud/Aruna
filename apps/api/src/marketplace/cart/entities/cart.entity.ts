//======================================================
// apps\api\src\marketplace\cart\entities\cart.entity.ts
//======================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, OneToMany, CreateDateColumn,
  UpdateDateColumn, JoinColumn
} from "typeorm";
import { UserEntity } from "../../../app-users/bootstrap/entities/user.entity";
import { CartItem } from "./cart-item.entity";

@Entity({ schema: "sales", name: "carts" })
export class Cart {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => UserEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: UserEntity;

  @Column({ type: "uuid", nullable: true })
  tenant_id: string | null;

  @Column({ type: "uuid", nullable: true })
  unit_uuid: string | null;

  @Column({ default: "active" })
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => CartItem, (item) => item.cart, { cascade: true })
  items: CartItem[];
}
