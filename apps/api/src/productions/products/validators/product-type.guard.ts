//========================================================================
// apps\api\src\productions\products\validators\product-type.guard.ts
//========================================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ProductTypesConfigurationService } from '../../product-types-configuration/product-types-configuration.service';

@Injectable()
export class ProductTypeGuard implements CanActivate {
  constructor(
    private readonly productTypesService: ProductTypesConfigurationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    if (!body.product_type_id) {
      throw new BadRequestException('product_type_id is required');
    }

    const productType = await this.productTypesService.findById(
      body.product_type_id,
    );

    if (!productType) {
      throw new BadRequestException('Invalid product type');
    }

    if (!productType.is_active) {
      throw new BadRequestException('Product type is inactive');
    }

    // attach ke request untuk dipakai service
    request.productType = productType;

    return true;
  }
}
