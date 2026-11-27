//============================================================================ 
// apps\api\src\productions\products\validators\product-category.guard.ts
//============================================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ProductCategoriesConfigurationService } from '../../product-categories-configuration/product-categories-configuration.service';

@Injectable()
export class ProductCategoryGuard implements CanActivate {
  constructor(
    private readonly categoriesService: ProductCategoriesConfigurationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const body = request.body;

    if (!body.product_category_id) {
      return true; // kategori opsional
    }

    const category = await this.categoriesService.findById(
      body.product_category_id,
    );

    if (!category) {
      throw new BadRequestException('Invalid product category');
    }

    if (!category.is_active) {
      throw new BadRequestException('Product category is inactive');
    }

    if (
      body.product_type_id &&
      category.product_type_id !== body.product_type_id
    ) {
      throw new BadRequestException(
        'Category does not belong to selected product type',
      );
    }

    request.productCategory = category;

    return true;
  }
}
