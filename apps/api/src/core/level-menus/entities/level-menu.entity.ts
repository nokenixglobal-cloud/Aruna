//======================================================
// apps/api/src/core/level-menus/entities/level-menu.entity.ts
//======================================================

import {

  Entity,

  PrimaryGeneratedColumn,

  Column,

  CreateDateColumn,

  UpdateDateColumn,

} from "typeorm";

/* =====================================================
   ENTITY
===================================================== */

@Entity({

  schema: "core",

  name: "menu_levels",

})

export class LevelMenuEntity {

  @PrimaryGeneratedColumn("uuid")

  id: string;

  @Column({

    type: "int",

    unique: true,

  })

  level: number;

  @Column({

    length: 100,

  })

  name: string;

  @Column({

    type: "text",

    nullable: true,

  })

  description?: string;

  @Column({

    type: "int",

    default: 0,

  })

  order_number: number;

  @Column({

    default: true,

  })

  is_active: boolean;

  @CreateDateColumn({

    type: "timestamptz",

  })

  created_at: Date;

  @UpdateDateColumn({

    type: "timestamptz",

  })

  updated_at: Date;

}