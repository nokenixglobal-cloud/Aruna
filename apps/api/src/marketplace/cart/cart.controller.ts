//=================================================
// apps\api\src\marketplace\cart\cart.controller.ts
//=================================================

import { Controller, Get, Post, Put, Delete, Body, Param, Req } from "@nestjs/common";
import { CartService } from "./cart.service";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import { CheckoutCartDto } from "./dto/checkout-cart.dto";
import { MarketplacePaymentsService } from "../marketplace-payments/marketplace-payments.service";

@Controller("cart")
export class CartController {
  constructor(private cartService: CartService, private marketplacePayments: MarketplacePaymentsService) {}

  @Get()
  async getCart(@Req() req) {
    const carts = await this.cartService.getActiveCarts(req.user.id);
    const stores = carts.map((cart) => ({
      cart_id: cart.id,
      tenant_id: cart.tenant_id,
      unit_uuid: cart.unit_uuid,
      ...cart.store,
      item_count: cart.items?.length ?? 0,
    }));
    return { items: carts.flatMap((cart) => cart.items ?? []), stores };
  }

  @Get("orders")
  getCustomerOrders(@Req() req) {
    return this.cartService.getCustomerOrders(req.user.id);
  }

  @Post("orders/:orderId/confirm-delivery")
  confirmMarketplaceDelivery(@Req() req, @Param("orderId") orderId: string) {
    return this.cartService.confirmMarketplaceDelivery(req.user.id, orderId);
  }

  @Post("orders/:orderId/shipping-quote/accept")
  acceptMarketplaceShippingQuote(@Req() req, @Param("orderId") orderId: string) {
    return this.cartService.acceptMarketplaceShippingQuote(req.user.id, orderId);
  }

  @Post("orders/:orderId/cancel")
  cancelMarketplaceOrder(@Req() req, @Param("orderId") orderId: string) {
    return this.cartService.cancelMarketplaceOrder(req.user.id, orderId);
  }

  @Post("shipping/rates")
  getShippingRates(@Req() req, @Body() body: any) {
    return this.cartService.getShippingRates(req.user.id, body);
  }

  @Post("fee/estimate")
  estimateMarketplaceFee(@Req() req, @Body() body: any) {
    return this.cartService.estimateMarketplaceFee(req.user.id, body);
  }

  @Post("fee/estimate-batch")
  estimateMarketplaceFees(@Req() req, @Body() body: any) {
    return this.cartService.estimateMarketplaceFees(req.user.id, body);
  }

  @Post("add")
  add(@Req() req, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user.id, dto);
  }

  @Post("checkout")
  checkout(@Req() req, @Body() dto: CheckoutCartDto) {
    return this.cartService.checkoutSingle(req.user.id, dto);
  }

  @Post("checkout/batch")
  checkoutBatch(@Req() req, @Body() body: any) {
    return this.cartService.checkoutBatch(req.user.id, body);
  }

  @Post("payment-sessions")
  createPaymentSession(@Req() req, @Body() body: any) {
    return this.marketplacePayments.createSession(req.user.id, body);
  }

  @Get("orders/:orderId/payment-session")
  getOrderPaymentSession(@Req() req, @Param("orderId") orderId: string) {
    return this.marketplacePayments.getPendingSessionForOrder(req.user.id, orderId);
  }
  @Get("payment-sessions/:id")
  getPaymentSession(@Req() req, @Param("id") id: string) {
    return this.marketplacePayments.getSession(req.user.id, id);
  }

  @Post("payment-sessions/:id/simulate-paid")
  simulatePayment(@Req() req, @Param("id") id: string) {
    return this.marketplacePayments.simulatePaid(req.user.id, id);
  }

  @Put("item/:id")
  update(@Req() req, @Param("id") id: string, @Body() dto: UpdateCartItemDto) {
    return this.cartService.updateItem(req.user.id, id, dto);
  }

  @Get("pending-count")
  getPendingCount(@Req() req) {
    return this.cartService.getPendingCount(req.user.id);
  }

  @Delete("item/:id")
  remove(@Req() req, @Param("id") id: string) {
    return this.cartService.removeItem(req.user.id, id);
  }
}
