//=======================================================================
// D:\aruna\apps\api\src\marketplace\chat\entities\conversation.entity.ts
//=======================================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, OneToMany
} from "typeorm";
import { Message } from "./message.entity";

@Entity({ schema: "marketplace", name: "conversations" })
export class Conversation {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ default: "direct" })
  type: string;

  @Column({ type: "uuid", nullable: true })
  tenant_id: string;

  @Column({ type: "uuid", nullable: true })
  unit_uuid: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Message, (m) => m.conversation)
  messages: Message[];
}
