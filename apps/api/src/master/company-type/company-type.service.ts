//=====================================================================
// apps/api/src/master/company-type/company-type.service.ts
//=====================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CompanyTypeEntity } from "./entities/company-type.entity";


@Injectable()
export class CompanyTypeService {

  constructor(

    @InjectRepository(
      CompanyTypeEntity,
    )
    private readonly repo:
      Repository<CompanyTypeEntity>,

  ) {}



  /* =====================================================
     LIST
  ===================================================== */

  async findAll() {

    return this.repo.find({

      order: {

        nama: "ASC",

      },

    });

  }



  /* =====================================================
     FIND ONE
  ===================================================== */

  async findOne(
    id: string,
  ) {

    return this.repo.findOne({

      where: {

        id,

      },

    });

  }



  /* =====================================================
     FIND BY KODE
  ===================================================== */

  async findByKode(
    kode: string,
  ) {

    return this.repo.findOne({

      where: {

        kode,

      },

    });

  }



  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    data: Partial<CompanyTypeEntity>,
  ) {


    const entity =
      this.repo.create({

        kode:
          data.kode,

        nama:
          data.nama,

        description:
          data.description,

        is_active:
          data.is_active ?? true,

      });


    return this.repo.save(
      entity,
    );

  }



  /* =====================================================
     UPDATE
  ===================================================== */

  async update(

    id: string,

    data: Partial<CompanyTypeEntity>,

  ) {


    await this.repo.update(

      { id },

      {

        kode:
          data.kode,

        nama:
          data.nama,

        description:
          data.description,

        is_active:
          data.is_active,

      },

    );


    return this.findOne(
      id,
    );

  }



  /* =====================================================
     TOGGLE
  ===================================================== */

  async toggle(

    id: string,

    is_active: boolean,

  ) {


    await this.repo.update(

      { id },

      {

        is_active,

      },

    );


    return this.findOne(
      id,
    );

  }



  /* =====================================================
     DELETE
  ===================================================== */

  async delete(
    id: string,
  ) {

    return this.repo.delete({

      id,

    });

  }

}