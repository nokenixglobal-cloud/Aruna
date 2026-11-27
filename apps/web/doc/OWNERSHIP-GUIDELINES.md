# Ownership Guidelines

## 1. Ownership Mode

Setiap module yang mendukung dua scope harus menggunakan:

```ts
type Mode = "TENANT" | "UNIT";
```

Gunakan:

* `TENANT` → data milik tenant/bisnis
* `UNIT` → data milik unit usaha

---

## 2. Database Ownership

Ownership harus **mutually exclusive**.

### TENANT

```text
tenant_id = tenant UUID
unit_uuid = NULL
```

### UNIT

```text
tenant_id = NULL
unit_uuid = unit UUID
```

Tidak boleh:

```text
tenant_id = terisi
unit_uuid = terisi
```

secara bersamaan.

Tidak boleh juga keduanya `NULL`.

---

## 3. Frontend Props

Gunakan pola:

```ts
mode
entityId
```

Contoh:

```tsx
<Component
  mode="TENANT"
  entityId={tenantId}
/>
```

atau:

```tsx
<Component
  mode="UNIT"
  entityId={unitUuid}
/>
```

Jangan gunakan props terpisah seperti:

```ts
tenantId
unitUuid
```

untuk menentukan ownership component.

---

## 4. API Query Parameter

Gunakan nama parameter yang konsisten:

```text
tenant_id
unit_uuid
```

### TENANT

```text
?tenant_id={tenantId}
```

### UNIT

```text
?unit_uuid={unitUuid}
```

Jangan gunakan variasi:

```text
tenantId
unitUuid
```

---

## 5. API Validation

Endpoint yang membutuhkan ownership harus memvalidasi:

```ts
if (
  (!tenant_id && !unit_uuid) ||
  (tenant_id && unit_uuid)
) {
  throw new BadRequestException(
    "tenant_id atau unit_uuid wajib diisi, hanya salah satu",
  );
}
```

---

## 6. Route Context

Untuk route:

```text
/dashboard/[contextUuid]/...
```

tentukan ownership berdasarkan context:

```ts
if (tenant?.id === contextUuid) {
  // TENANT
}

if (activeUnit?.id === contextUuid) {
  // UNIT
}
```

Kemudian kirim:

```tsx
mode="TENANT"
entityId={contextUuid}
```

atau:

```tsx
mode="UNIT"
entityId={contextUuid}
```

---

## 7. Service Frontend

Service menerima:

```ts
{
  mode,
  entityId,
}
```

Kemudian mengubahnya menjadi parameter API:

```ts
if (mode === "TENANT") {
  params.set("tenant_id", entityId);
} else {
  params.set("unit_uuid", entityId);
}
```

---

## 8. Create / Update Payload

Untuk database ownership:

### TENANT

```ts
{
  tenant_id: entityId,
  unit_uuid: null,
}
```

### UNIT

```ts
{
  tenant_id: null,
  unit_uuid: entityId,
}
```

---

## 9. Prinsip Utama

**Satu data hanya boleh memiliki satu owner.**

```text
TENANT
tenant_id = X
unit_uuid = NULL
```

atau:

```text
UNIT
tenant_id = NULL
unit_uuid = X
```

Gunakan pola ini sebagai standar untuk module-module berikutnya.







# Marketplace Product Recommendation — Progress

## Status Saat Ini

Backend recommendation sudah mulai berjalan dan berhasil ditest.

### Recommendation Types

* [x] `SIMILAR`
* [x] `NEWEST`
* [ ] `BEST_SELLING`
* [ ] `POPULAR`
* [ ] `PROMO`
* [ ] `ADMIN_PICK`

---

## 1. Product Sources

Recommendation hanya menggunakan **2 source**:

### PRODUCT

Data dari:

```text
inventory.products
inventory.product_variants
inventory.product_unit_prices
```

Variant **bukan source terpisah**. Variant tetap bagian dari `PRODUCT`.

### ASSEMBLED

Data dari:

```text
inventory.products_assembled
```

---

## 2. Product Views

Table sudah dibuat:

```text
marketplace.product_views
```

Digunakan untuk recommendation type:

```text
POPULAR
```

Source:

```text
PRODUCT
ASSEMBLED
```

Entity:

```text
apps/api/src/marketplace/product-recommendation/entities/product-view.entity.ts
```

Repository:

```text
apps/api/src/marketplace/product-recommendation/repositories/product-view.repository.ts
```

DTO:

```text
apps/api/src/marketplace/dto/create-product-view.dto.ts
```

---

## 3. Recommendation Settings

Table:

```text
marketplace.product_recommendation_settings
```

Field utama:

```text
id
name
code
recommendation_type
item_limit
sort_order
is_active
config
created_at
updated_at
```

Recommendation type yang tersedia:

```text
SIMILAR
BEST_SELLING
POPULAR
NEWEST
PROMO
ADMIN_PICK
```

---

## 4. Recommendation Items

Table:

```text
marketplace.product_recommendation_items
```

Digunakan terutama untuk:

```text
ADMIN_PICK
```

Sudah ditambahkan:

```text
product_source
```

dengan value:

```text
PRODUCT
ASSEMBLED
```

### Catatan penting

Saat ini table masih memiliki FK:

```text
product_id -> inventory.products.id
```

Ini perlu diperhatikan karena `ASSEMBLED` menggunakan:

```text
inventory.products_assembled.id
```

Jadi sebelum implementasi `ADMIN_PICK` untuk assembled product, schema `product_recommendation_items` perlu diperbaiki agar dapat menyimpan kedua source dengan benar.

---

# Backend Structure

```text
apps/api/src/marketplace/
├── product-recommendation/
│   ├── controllers/
│   │   └── product-recommendation.controller.ts
│   ├── services/
│   │   └── product-recommendation.service.ts
│   ├── repositories/
│   │   ├── product-recommendation-settings.repository.ts
│   │   ├── product-recommendation-items.repository.ts
│   │   └── product-view.repository.ts
│   ├── entities/
│   │   ├── product-recommendation-settings.entity.ts
│   │   ├── product-recommendation-items.entity.ts
│   │   └── product-view.entity.ts
│   └── dto/
│       ├── create-product-recommendation.dto.ts
│       ├── update-product-recommendation.dto.ts
│       └── product-recommendation-query.dto.ts
```

---

# Controller Endpoint

Base:

```text
/api/marketplace/product-recommendation
```

### Settings

```http
GET /api/marketplace/product-recommendation
```

### Find by code

```http
GET /api/marketplace/product-recommendation/:code
```

### Get recommendations

```http
GET /api/marketplace/product-recommendation/:code/products
```

Dengan optional:

```text
?productId=...
&productSource=PRODUCT
```

atau:

```text
?productId=...
&productSource=ASSEMBLED
```

### Record product view

```http
POST /api/marketplace/product-recommendation/views
```

### Create setting

```http
POST /api/marketplace/product-recommendation
```

### Update setting

```http
PATCH /api/marketplace/product-recommendation/:id
```

### Delete setting

```http
DELETE /api/marketplace/product-recommendation/:id
```

---

# Global Auth

Public recommendation endpoint sudah dibuka di:

```text
apps/api/src/main.ts
```

Open path:

```ts
"/api/marketplace/product-recommendation",
```

Karena endpoint recommendation digunakan untuk public marketplace.

---

# Testing Yang Sudah Berhasil

## SIMILAR

Endpoint:

```http
GET /api/marketplace/product-recommendation/SIMILAR_PRODUCTS/products?productId=30b878a5-f0aa-46c9-b4c5-44ad34d84b33&productSource=PRODUCT
```

Hasil saat ini:

```json
[]
```

Ini **bukan error**.

Saat test hanya ada satu normal product yang:

```text
is_active = true
is_published = true
```

yaitu:

```text
Isolasi Kabel
```

Karena product tersebut dikecualikan dari recommendation dirinya sendiri, hasil:

```text
[]
```

adalah normal.

---

# NEWEST

Setting test:

```text
name: Produk Terbaru
code: NEWEST_PRODUCTS
type: NEWEST
item_limit: 8
```

Endpoint:

```http
GET /api/marketplace/product-recommendation/NEWEST_PRODUCTS/products
```

### Hasil berhasil

Saat ini menghasilkan 3 product:

```text
1. Kursi Sofa       → ASSEMBLED
2. Neonbox Premium  → ASSEMBLED
3. Isolasi Kabel    → PRODUCT
```

Jadi:

```text
NEWEST
├── PRODUCT      ✅
└── ASSEMBLED    ✅
```

Query menggunakan:

```text
inventory.products
UNION ALL
inventory.products_assembled
```

dan hanya mengambil:

```text
is_active = true
is_published = true
deleted_at IS NULL
```

---

# Bug Yang Sudah Diperbaiki

Pada `getNewestProducts()` sebelumnya terdapat:

```sql
p.category_id
```

Padahal kolom sebenarnya:

```sql
p.product_category_id
```

Sudah diperbaiki menjadi:

```sql
p.product_category_id AS category_id
```

Setelah diperbaiki, endpoint NEWEST berhasil.

---

# Current Service

File utama:

```text
apps/api/src/marketplace/product-recommendation/services/product-recommendation.service.ts
```

Method yang sudah ada:

```text
findAll()
findActive()
findByCode()
create()
update()
remove()

recordProductView()

getRecommendations()

getSimilarProducts()
getSimilarNormalProducts()
getSimilarAssembledProducts()

getBestSellingProducts()
getPopularProducts()
getNewestProducts()
getPromoProducts()
getAdminPickProducts()
```

---

# Next Work

**Belum dikerjakan. Jangan lanjut ke frontend terlebih dahulu.**

Urutan berikutnya:

```text
BEST_SELLING
↓
POPULAR
↓
PROMO
↓
ADMIN_PICK
↓
Frontend integration
↓
Final testing
```

Sebelum mengerjakan `BEST_SELLING`, cek terlebih dahulu struktur dan data:

```text
sales.orders
sales.order_items
```

Karena `order_items` mendukung:

```text
product_id
variant_id
assembled_product_id
```

Logic BEST_SELLING harus mempertimbangkan ketiganya dengan benar.

---

# Important Notes

* `PRODUCT` dan `ASSEMBLED` adalah dua source utama.
* `VARIANT` bukan source ketiga.
* Recommendation public harus bisa diakses guest.
* `is_active` dan `is_published` tetap menjadi filter product public.
* Jangan mengubah `AuthContextGuard` untuk kebutuhan public recommendation.
* Jangan mengubah frontend sampai seluruh logic recommendation backend selesai ditest.
* Saat melanjutkan pekerjaan, mulai dari **BEST_SELLING**.
