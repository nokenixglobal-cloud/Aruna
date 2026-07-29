//================================================================================
// D:\aruna\apps\api\src\marketplace\product-classes\product-classes.controller.ts
//================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
} from "@nestjs/common";
import { ProductClassesService } from "./product-classes.service";
import { CreateProductClassDto } from "./dto/create-product-class.dto";
import { UpdateProductClassDto } from "./dto/update-product-class.dto";

@Controller("marketplace/product-classes")
export class ProductClassesController {
  constructor(private readonly service: ProductClassesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreateProductClassDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductClassDto
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(@Param("id") id: string) {
    return this.service.toggleActive(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
