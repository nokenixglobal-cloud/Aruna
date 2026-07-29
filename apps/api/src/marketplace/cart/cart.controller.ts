//===============================================================
// D:\aruna\apps\api\src\marketplace\cart\cart.controller.ts
//===============================================================

import { Controller, Get, Post, Put, Delete, Body, Param, Req } from "@nestjs/common";
import { CartService } from "./cart.service";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Controller("cart")
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  getCart(@Req() req) {
    return this.cartService.getActiveCart(req.user.id);
  }

  @Post("add")
  add(@Req() req, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user.id, dto);
  }

  @Put("item/:id")
  update(@Param("id") id: string, @Body() dto: UpdateCartItemDto) {
    return this.cartService.updateItem(id, dto);
  }

  @Get("pending-count")
  getPendingCount(@Req() req) {
    return this.cartService.getPendingCount(req.user.id);
  }

  @Delete("item/:id")
  remove(@Param("id") id: string) {
    return this.cartService.removeItem(id);
  }
}
