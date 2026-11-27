//==============================================================
// apps/api/src/company/purchase-order/purchase-order.service.ts
//==============================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  DataSource,
  Repository,
} from "typeorm";

import { PurchaseOrderEntity } from "./entities/purchase-order.entity";
import { PurchaseOrderItemEntity } from "./entities/purchase-order-item.entity";

import {
  CreatePurchaseOrderDto,
  CreatePurchaseOrderItemDto,
} from "./dto/create-purchase-order.dto";

import { UpdatePurchaseOrderDto } from "./dto/update-purchase-order.dto";

@Injectable()
export class PurchaseOrderService {
  constructor(
    @InjectRepository(PurchaseOrderEntity)
    private readonly repo: Repository<PurchaseOrderEntity>,

    @InjectRepository(PurchaseOrderItemEntity)
    private readonly itemRepo: Repository<PurchaseOrderItemEntity>,

    private readonly dataSource: DataSource,
  ) {}

  /* =========================================================
     FIND ALL
  ========================================================= */

  async findAll(companyId: string) {
    const purchaseOrders =
      await this.repo.find({
        where: {
          company_id: companyId,
        },
        order: {
          po_date: "DESC",
          created_at: "DESC",
        },
      });

    if (purchaseOrders.length === 0) {
      return [];
    }

    const poIds =
      purchaseOrders.map(
        (po) =>
          po.purchase_order_uuid,
      );

    const items =
      await this.itemRepo
        .createQueryBuilder("item")
        .where(
          "item.purchase_order_uuid IN (:...poIds)",
          {
            poIds,
          },
        )
        .orderBy(
          "item.created_at",
          "ASC",
        )
        .getMany();

    const itemsByPo =
      new Map<
        string,
        PurchaseOrderItemEntity[]
      >();

    for (const item of items) {
      const current =
        itemsByPo.get(
          item.purchase_order_uuid,
        ) ?? [];

      current.push(item);

      itemsByPo.set(
        item.purchase_order_uuid,
        current,
      );
    }

    return purchaseOrders.map(
      (purchaseOrder) => ({
        ...purchaseOrder,
        items:
          itemsByPo.get(
            purchaseOrder.purchase_order_uuid,
          ) ?? [],
      }),
    );
  }

  /* =========================================================
     FIND ONE
  ========================================================= */

  async findOne(
    companyId: string,
    purchaseOrderUuid: string,
  ) {
    const purchaseOrder =
      await this.repo.findOne({
        where: {
          purchase_order_uuid:
            purchaseOrderUuid,
          company_id: companyId,
        },
      });

    if (!purchaseOrder) {
      throw new NotFoundException(
        "Purchase Order tidak ditemukan",
      );
    }

    const items =
      await this.itemRepo.find({
        where: {
          purchase_order_uuid:
            purchaseOrderUuid,
        },
        order: {
          created_at: "ASC",
        },
      });

    return {
      ...purchaseOrder,
      items,
    };
  }

  /* =========================================================
     CREATE
  ========================================================= */

  async create(
    companyId: string,
    dto: CreatePurchaseOrderDto,
  ) {
    return this.dataSource.transaction(
      async (manager) => {
        const purchaseOrderRepo =
          manager.getRepository(
            PurchaseOrderEntity,
          );

        const purchaseOrderItemRepo =
          manager.getRepository(
            PurchaseOrderItemEntity,
          );

        /* ===================================================
           VALIDASI HEADER
        =================================================== */

        await this.validateUnit(
          companyId,
          dto.unit_uuid,
        );

        await this.validateSupplier(
          companyId,
          dto.supplier_uuid,
        );

        /* ===================================================
           VALIDASI ITEMS
        =================================================== */

        if (
          !Array.isArray(dto.items) ||
          dto.items.length === 0
        ) {
          throw new BadRequestException(
            "Purchase Order minimal memiliki 1 item.",
          );
        }

        await this.validateProducts(
          dto.unit_uuid,
          dto.items,
        );

        /* ===================================================
           HITUNG TOTAL
        =================================================== */

        const calculated =
          this.calculateTotals(
            dto.items,
            dto.discount,
            dto.tax,
            dto.shipping_cost,
          );

        /* ===================================================
           CREATE HEADER
        =================================================== */

        const purchaseOrder =
          purchaseOrderRepo.create({
            company_id: companyId,

            unit_uuid:
              dto.unit_uuid,

            supplier_uuid:
              dto.supplier_uuid,

            po_number:
              dto.po_number ??
              this.generatePoNumber(),

            po_date:
              dto.po_date
                ? new Date(dto.po_date)
                : new Date(),

            expected_delivery_date:
              dto.expected_delivery_date
                ? new Date(
                    dto.expected_delivery_date,
                  )
                : undefined,

            status:
              dto.status ??
              "draft",

            subtotal:
              calculated.subtotal,

            discount:
              calculated.discount,

            tax:
              calculated.tax,

            shipping_cost:
              calculated.shipping_cost,

            grand_total:
              calculated.grand_total,

            notes:
              dto.notes,

          });

        const savedPurchaseOrder =
          await purchaseOrderRepo.save(
            purchaseOrder,
          );

        /* ===================================================
           CREATE ITEMS
        =================================================== */

        const itemEntities =
          dto.items.map(
            (item) =>
              purchaseOrderItemRepo.create(
                {
                  purchase_order_uuid:
                    savedPurchaseOrder.purchase_order_uuid,

                  product_id:
                    item.product_id,

                  product_name:
                    item.product_name,

                  description:
                    item.description,

                  quantity:
                    item.quantity.toString(),

                  unit:
                    item.unit,

                  unit_price:
                    item.unit_price.toString(),

                  discount:
                    (item.discount ??
                      0).toString(),

                  tax:
                    (item.tax ??
                      0).toString(),

                  subtotal:
                    this.calculateItemSubtotal(
                      item,
                    ).toString(),

                  notes:
                    item.notes,
                },
              ),
          );

        await purchaseOrderItemRepo.save(
          itemEntities,
        );

        /* ===================================================
           RETURN COMPLETE DATA
        =================================================== */

        return {
          ...savedPurchaseOrder,
          items: itemEntities,
        };
      },
    );
  }

  /* =========================================================
     UPDATE
  ========================================================= */

  async update(
    companyId: string,
    dto: UpdatePurchaseOrderDto,
  ) {
    return this.dataSource.transaction(
      async (manager) => {
        const purchaseOrderRepo =
          manager.getRepository(
            PurchaseOrderEntity,
          );

        const purchaseOrderItemRepo =
          manager.getRepository(
            PurchaseOrderItemEntity,
          );

        /* ===================================================
           FIND PO
        =================================================== */

        const purchaseOrder =
          await purchaseOrderRepo.findOne({
            where: {
              purchase_order_uuid:
                dto.purchase_order_uuid,
              company_id: companyId,
            },
          });

        if (!purchaseOrder) {
          throw new NotFoundException(
            "Purchase Order tidak ditemukan",
          );
        }

        /* ===================================================
           STATUS PROTECTION
        =================================================== */

        if (
          purchaseOrder.status ===
            "completed" ||
          purchaseOrder.status ===
            "cancelled"
        ) {
          throw new BadRequestException(
            "Purchase Order yang sudah selesai atau dibatalkan tidak dapat diubah.",
          );
        }

        /* ===================================================
           VALIDASI UNIT
        =================================================== */

        if (dto.unit_uuid) {
          await this.validateUnit(
            companyId,
            dto.unit_uuid,
          );
        }

        /* ===================================================
           VALIDASI SUPPLIER
        =================================================== */

        if (dto.supplier_uuid) {
          await this.validateSupplier(
            companyId,
            dto.supplier_uuid,
          );
        }

        /* ===================================================
           UPDATE HEADER
        =================================================== */

        if (
          dto.unit_uuid !==
          undefined
        ) {
          purchaseOrder.unit_uuid =
            dto.unit_uuid;
        }

        if (
          dto.supplier_uuid !==
          undefined
        ) {
          purchaseOrder.supplier_uuid =
            dto.supplier_uuid;
        }

        if (
          dto.po_number !==
          undefined
        ) {
          purchaseOrder.po_number =
            dto.po_number;
        }

        if (
          dto.po_date !==
          undefined
        ) {
          purchaseOrder.po_date =
            new Date(dto.po_date);
        }

        if (
          dto.expected_delivery_date !==
          undefined
        ) {
          purchaseOrder.expected_delivery_date =
            dto.expected_delivery_date
              ? new Date(
                  dto.expected_delivery_date,
                )
              : undefined;
        }

        if (
          dto.notes !==
          undefined
        ) {
          purchaseOrder.notes =
            dto.notes;
        }

        if (
          dto.status !==
          undefined
        ) {
          purchaseOrder.status =
            dto.status;
        }

        /* ===================================================
           UPDATE ITEMS
        =================================================== */

        if (
          dto.items !==
          undefined
        ) {
          if (
            !Array.isArray(
              dto.items,
            ) ||
            dto.items.length === 0
          ) {
            throw new BadRequestException(
              "Purchase Order minimal memiliki 1 item.",
            );
          }

          await this.validateProducts(
            purchaseOrder.unit_uuid,
            dto.items,
          );

          const calculated =
            this.calculateTotals(
              dto.items,
              dto.discount,
              dto.tax,
              dto.shipping_cost,
            );

          purchaseOrder.subtotal =
            calculated.subtotal;

          purchaseOrder.discount =
            calculated.discount;

          purchaseOrder.tax =
            calculated.tax;

          purchaseOrder.shipping_cost =
            calculated.shipping_cost;

          purchaseOrder.grand_total =
            calculated.grand_total;

          /* ================================================
             HAPUS ITEM LAMA
          ================================================ */

          await purchaseOrderItemRepo.delete(
            {
              purchase_order_uuid:
                purchaseOrder.purchase_order_uuid,
            },
          );

          /* ================================================
             SIMPAN ITEM BARU
          ================================================ */

          const newItems =
            dto.items.map(
              (item) =>
                purchaseOrderItemRepo.create(
                  {
                    purchase_order_uuid:
                      purchaseOrder.purchase_order_uuid,

                    product_id:
                      item.product_id,

                    product_name:
                      item.product_name,

                    description:
                      item.description,

                    quantity:
                      item.quantity.toString(),

                    unit:
                      item.unit,

                    unit_price:
                      item.unit_price.toString(),

                    discount:
                      (
                        item.discount ??
                        0
                      ).toString(),

                    tax:
                      (
                        item.tax ??
                        0
                      ).toString(),

                    subtotal:
                      this.calculateItemSubtotal(
                        item,
                      ).toString(),

                    notes:
                      item.notes,
                  },
                ),
            );

          await purchaseOrderItemRepo.save(
            newItems,
          );
        }

        /* ===================================================
           UPDATE TOTAL TANPA ITEM BARU
        =================================================== */

        if (
          dto.items ===
            undefined &&
          (
            dto.discount !==
              undefined ||
            dto.tax !==
              undefined ||
            dto.shipping_cost !==
              undefined
          )
        ) {
          const existingItems =
            await purchaseOrderItemRepo.find(
              {
                where: {
                  purchase_order_uuid:
                    purchaseOrder.purchase_order_uuid,
                },
              },
            );

          const itemSubtotal =
            existingItems.reduce(
              (
                total,
                item,
              ) =>
                total +
                Number(
                  item.subtotal,
                ),
              0,
            );

          const discount =
            dto.discount !==
            undefined
              ? dto.discount
              : Number(
                  purchaseOrder.discount,
                );

          const tax =
            dto.tax !==
            undefined
              ? dto.tax
              : Number(
                  purchaseOrder.tax,
                );

          const shippingCost =
            dto.shipping_cost !==
            undefined
              ? dto.shipping_cost
              : Number(
                  purchaseOrder.shipping_cost,
                );

          purchaseOrder.subtotal =
            itemSubtotal.toString();

          purchaseOrder.discount =
            Number(
              discount,
            ).toString();

          purchaseOrder.tax =
            Number(
              tax,
            ).toString();

          purchaseOrder.shipping_cost =
            Number(
              shippingCost,
            ).toString();

          purchaseOrder.grand_total =
            (
              itemSubtotal -
              Number(discount) +
              Number(tax) +
              Number(shippingCost)
            ).toString();
        }

        /* ===================================================
           SAVE HEADER
        =================================================== */

        const savedPurchaseOrder =
          await purchaseOrderRepo.save(
            purchaseOrder,
          );

        /* ===================================================
           RETURN COMPLETE DATA
        =================================================== */

        const items =
          await purchaseOrderItemRepo.find(
            {
              where: {
                purchase_order_uuid:
                  savedPurchaseOrder.purchase_order_uuid,
              },
              order: {
                created_at:
                  "ASC",
              },
            },
          );

        return {
          ...savedPurchaseOrder,
          items,
        };
      },
    );
  }

  /* =========================================================
     REMOVE
  ========================================================= */

  async remove(
    companyId: string,
    purchaseOrderUuid: string,
  ) {
    return this.dataSource.transaction(
      async (manager) => {
        const purchaseOrderRepo =
          manager.getRepository(
            PurchaseOrderEntity,
          );

        const purchaseOrderItemRepo =
          manager.getRepository(
            PurchaseOrderItemEntity,
          );

        const purchaseOrder =
          await purchaseOrderRepo.findOne({
            where: {
              purchase_order_uuid:
                purchaseOrderUuid,
              company_id: companyId,
            },
          });

        if (!purchaseOrder) {
          throw new NotFoundException(
            "Purchase Order tidak ditemukan",
          );
        }

        if (
          purchaseOrder.status ===
            "approved" ||
          purchaseOrder.status ===
            "completed"
        ) {
          throw new BadRequestException(
            "Purchase Order yang sudah disetujui atau selesai tidak dapat dihapus.",
          );
        }

        await purchaseOrderItemRepo.delete(
          {
            purchase_order_uuid:
              purchaseOrderUuid,
          },
        );

        await purchaseOrderRepo.remove(
          purchaseOrder,
        );

        return {
          success: true,
          message:
            "Purchase Order berhasil dihapus",
          purchase_order_uuid:
            purchaseOrderUuid,
        };
      },
    );
  }

  /* =========================================================
     VALIDATE UNIT
  ========================================================= */

  private async validateUnit(
    companyId: string,
    unitUuid: string,
  ) {
    const result =
      await this.dataSource.query(
        `
          SELECT unit_uuid
          FROM companies.company_units
          WHERE unit_uuid = $1
            AND company_id = $2
            AND is_active = true
          LIMIT 1
        `,
        [
          unitUuid,
          companyId,
        ],
      );

    if (
      !result ||
      result.length === 0
    ) {
      throw new BadRequestException(
        "Unit usaha tidak ditemukan atau tidak aktif.",
      );
    }
  }

  /* =========================================================
     VALIDATE SUPPLIER
  ========================================================= */

  private async validateSupplier(
    companyId: string,
    supplierUuid: string,
  ) {
    const result =
      await this.dataSource.query(
        `
          SELECT supplier_uuid
          FROM companies.suppliers
          WHERE supplier_uuid = $1
            AND company_id = $2
            AND is_active = true
          LIMIT 1
        `,
        [
          supplierUuid,
          companyId,
        ],
      );

    if (
      !result ||
      result.length === 0
    ) {
      throw new BadRequestException(
        "Supplier tidak ditemukan atau tidak aktif.",
      );
    }
  }

  /* =========================================================
     VALIDATE PRODUCTS
  ========================================================= */

  private async validateProducts(
    unitUuid: string,
    items: CreatePurchaseOrderItemDto[],
  ) {
    const productIds =
      [
        ...new Set(
          items.map(
            (item) =>
              item.product_id,
          ),
        ),
      ];

    if (
      productIds.length === 0
    ) {
      throw new BadRequestException(
        "Produk Purchase Order tidak boleh kosong.",
      );
    }

    const products =
      await this.dataSource.query(
        `
          SELECT
            id,
            name,
            unit_uuid,
            is_active,
            deleted_at
          FROM inventory.products
          WHERE id = ANY($1::uuid[])
            AND unit_uuid = $2
            AND is_active = true
            AND deleted_at IS NULL
        `,
        [
          productIds,
          unitUuid,
        ],
      );

    if (
      products.length !==
      productIds.length
    ) {
      throw new BadRequestException(
        "Terdapat produk yang tidak ditemukan, tidak aktif, atau bukan milik unit usaha yang dipilih.",
      );
    }
  }

  /* =========================================================
     CALCULATE ITEM SUBTOTAL
  ========================================================= */

  private calculateItemSubtotal(
    item: CreatePurchaseOrderItemDto,
  ) {
    const quantity =
      Number(item.quantity);

    const unitPrice =
      Number(item.unit_price);

    const discount =
      Number(
        item.discount ?? 0,
      );

    const tax =
      Number(
        item.tax ?? 0,
      );

    const gross =
      quantity *
      unitPrice;

    const afterDiscount =
      Math.max(
        0,
        gross - discount,
      );

    return (
      afterDiscount + tax
    );
  }

  /* =========================================================
     CALCULATE PO TOTALS
  ========================================================= */

  private calculateTotals(
    items: CreatePurchaseOrderItemDto[],
    discount = 0,
    tax = 0,
    shippingCost = 0,
  ) {
    const subtotal =
      items.reduce(
        (total, item) =>
          total +
          this.calculateItemSubtotal(
            item,
          ),
        0,
      );

    const normalizedDiscount =
      Math.max(
        0,
        Number(discount),
      );

    const normalizedTax =
      Math.max(
        0,
        Number(tax),
      );

    const normalizedShipping =
      Math.max(
        0,
        Number(shippingCost),
      );

    const grandTotal =
      Math.max(
        0,
        subtotal -
          normalizedDiscount +
          normalizedTax +
          normalizedShipping,
      );

    return {
      subtotal:
        subtotal.toString(),

      discount:
        normalizedDiscount.toString(),

      tax:
        normalizedTax.toString(),

      shipping_cost:
        normalizedShipping.toString(),

      grand_total:
        grandTotal.toString(),
    };
  }

  /* =========================================================
     GENERATE PO NUMBER
  ========================================================= */

  private generatePoNumber() {
    const now =
      new Date();

    const year =
      now.getFullYear();

    const month =
      String(
        now.getMonth() + 1,
      ).padStart(2, "0");

    const day =
      String(
        now.getDate(),
      ).padStart(2, "0");

    const random =
      Math.floor(
        100000 +
          Math.random() *
            900000,
      );

    return `PO-${year}${month}${day}-${random}`;
  }
}