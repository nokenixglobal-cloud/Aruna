//============================================================
// apps\api\src\core\role-scopes\role-scopes.service.ts
//============================================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  RoleScopeEntity,
} from "./entities/role-scope.entity";

import {
  CreateRoleScopeDto,
} from "./dto/create-role-scope.dto";

import {
  UpdateRoleScopeDto,
} from "./dto/update-role-scope.dto";


@Injectable()
export class RoleScopesService {

  constructor(
    @InjectRepository(RoleScopeEntity)
    private readonly repo:
      Repository<RoleScopeEntity>,
  ) {}


  // =========================================================
  // NORMALIZE CODE
  // =========================================================

  private normalizeCode(
    code: string,
  ): string {
    return code
      .trim()
      .replace(/\s+/g, "_")
      .toUpperCase();
  }


  // =========================================================
  // LIST
  // =========================================================

  async findAll() {
    return this.repo.find({
      order: {
        name: "ASC",
      },
    });
  }


  // =========================================================
  // LIST ACTIVE
  // =========================================================

  async findActive() {
    return this.repo.find({
      where: {
        is_active: true,
      },
      order: {
        name: "ASC",
      },
    });
  }


  // =========================================================
  // FIND ONE
  // =========================================================

  async findOne(
    id: string,
  ) {

    const scope =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!scope) {
      throw new NotFoundException(
        "Role scope tidak ditemukan",
      );
    }

    return scope;
  }


  // =========================================================
  // FIND BY CODE
  //
  // Dipakai system/service lain.
  //
  // Contoh:
  // COMPANY
  // TENANT
  // UNIT
  // =========================================================

  async findByCode(
    code: string,
  ) {

    const normalizedCode =
      this.normalizeCode(code);

    const scope =
      await this.repo.findOne({
        where: {
          code: normalizedCode,
        },
      });

    if (!scope) {
      throw new NotFoundException(
        `Role scope dengan code ${normalizedCode} tidak ditemukan`,
      );
    }

    return scope;
  }


  // =========================================================
  // FIND ACTIVE BY CODE
  // =========================================================

  async findActiveByCode(
    code: string,
  ) {

    const normalizedCode =
      this.normalizeCode(code);

    const scope =
      await this.repo.findOne({
        where: {
          code: normalizedCode,
          is_active: true,
        },
      });

    if (!scope) {
      throw new NotFoundException(
        `Role scope aktif dengan code ${normalizedCode} tidak ditemukan`,
      );
    }

    return scope;
  }


  // =========================================================
  // CREATE
  // =========================================================

  async create(
    dto: CreateRoleScopeDto,
  ) {

    const code =
      this.normalizeCode(
        dto.code,
      );

    const name =
      dto.name.trim();


    // -------------------------------------------------------
    // CEK CODE
    // -------------------------------------------------------

    const codeExists =
      await this.repo.findOne({
        where: {
          code,
        },
      });

    if (codeExists) {
      throw new ConflictException(
        "Role scope dengan code tersebut sudah ada",
      );
    }


    // -------------------------------------------------------
    // CEK NAME
    // -------------------------------------------------------

    const nameExists =
      await this.repo.findOne({
        where: {
          name,
        },
      });

    if (nameExists) {
      throw new ConflictException(
        "Role scope dengan nama tersebut sudah ada",
      );
    }


    // -------------------------------------------------------
    // CREATE
    // -------------------------------------------------------

    const scope =
      this.repo.create({
        code,

        name,

        description:
          dto.description?.trim() ||
          null,

        is_active:
          dto.is_active ??
          true,
      });

    return this.repo.save(
      scope,
    );
  }


  // =========================================================
  // UPDATE
  // =========================================================

  async update(
    id: string,
    dto: UpdateRoleScopeDto,
  ) {

    const scope =
      await this.findOne(id);


    // -------------------------------------------------------
    // UPDATE CODE
    // -------------------------------------------------------

    if (
      dto.code !== undefined
    ) {

      const code =
        this.normalizeCode(
          dto.code,
        );

      const exists =
        await this.repo.findOne({
          where: {
            code,
          },
        });

      if (
        exists &&
        exists.id !== id
      ) {
        throw new ConflictException(
          "Role scope dengan code tersebut sudah ada",
        );
      }

      scope.code =
        code;
    }


    // -------------------------------------------------------
    // UPDATE NAME
    // -------------------------------------------------------

    if (
      dto.name !== undefined
    ) {

      const name =
        dto.name.trim();

      const exists =
        await this.repo.findOne({
          where: {
            name,
          },
        });

      if (
        exists &&
        exists.id !== id
      ) {
        throw new ConflictException(
          "Role scope dengan nama tersebut sudah ada",
        );
      }

      scope.name =
        name;
    }


    // -------------------------------------------------------
    // UPDATE DESCRIPTION
    // -------------------------------------------------------

    if (
      dto.description !== undefined
    ) {

      scope.description =
        dto.description?.trim() ||
        null;
    }


    // -------------------------------------------------------
    // UPDATE STATUS
    // -------------------------------------------------------

    if (
      dto.is_active !== undefined
    ) {

      scope.is_active =
        dto.is_active;
    }


    scope.updated_at =
      new Date();

    return this.repo.save(
      scope,
    );
  }


  // =========================================================
  // DELETE
  // =========================================================

  async remove(
    id: string,
  ) {

    const scope =
      await this.findOne(id);

    await this.repo.remove(
      scope,
    );

    return {
      message:
        "Role scope berhasil dihapus",
    };
  }
}