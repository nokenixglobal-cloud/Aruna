//===============================================================
// D:\aruna\apps\api\src\marketplace\cart\cart.service.ts
//===============================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Cart } from "./entities/cart.entity";
import { CartItem } from "./entities/cart-item.entity";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private itemRepo: Repository<CartItem>
  ) {}

  // =========================================================
  // GET ACTIVE CART
  // =========================================================
  async getActiveCart(userId: string) {
    return this.cartRepo.findOne({
      where: {
        user: { id: userId },
        status: "active",
      },
      relations: ["items"],
    });
  }

  // =========================================================
  // ADD ITEM TO CART
  // =========================================================
  async addToCart(userId: string, dto: AddToCartDto) {
    let cart = await this.getActiveCart(userId);

    // Buat cart baru kalau belum ada
    if (!cart) {
      cart = this.cartRepo.create({
        user: { id: userId } as any,
        status: "active",
      });
      await this.cartRepo.save(cart);
    }

    const subtotal = dto.qty * dto.price;

    const item = this.itemRepo.create({
      cart: { id: cart.id } as any,
      product_id: dto.product_id,
      product_variant_id: dto.product_variant_id,
      qty: dto.qty,
      price_snapshot: dto.price,
      subtotal,
    });

    return this.itemRepo.save(item);
  }

  // =========================================================
  // UPDATE CART ITEM
  // =========================================================
  async updateItem(id: string, dto: UpdateCartItemDto) {
    const item = await this.itemRepo.findOne({
      where: { id },
      relations: ["cart"],
    });

    if (!item) throw new NotFoundException("Item not found");

    item.qty = dto.qty;
    item.subtotal = item.qty * Number(item.price_snapshot);

    return this.itemRepo.save(item);
  }

  // =========================================================
  // GET PENDING ITEM COUNT
  // =========================================================
  async getPendingCount(userId: string) {
    const cart = await this.cartRepo.findOne({
      where: {
        user: { id: userId },
        status: "active",
      },
      relations: ["items"],
    });

    if (!cart || !cart.items) {
      return { count: 0 };
    }

    const totalItems = cart.items.reduce((sum, item) => sum + item.qty, 0);

    return { count: totalItems };
  }


  // =========================================================
  // REMOVE ITEM
  // =========================================================
  async removeItem(id: string) {
    const item = await this.itemRepo.findOneBy({ id });
    if (!item) throw new NotFoundException("Item not found");

    return this.itemRepo.remove(item);
  }
}
