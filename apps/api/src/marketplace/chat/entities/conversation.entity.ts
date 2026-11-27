//===========================================================
//apps\api\src\marketplace\chat\entities\conversation.entity.ts
//===========================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Message } from "./message.entity";

@Entity({ schema: "marketplace", name: "conversations" })
export class Conversation {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 20, default: "direct" })
  type: string;

  @Column("uuid", { nullable: true })
  rfq_id: string | null;

  @Column("uuid", { nullable: true })
  rfq_offer_id: string | null;

  @CreateDateColumn({ type: "timestamp without time zone" })
  created_at: Date;

  @Column("uuid")
  buyer_id: string;

  @Column("uuid")
  seller_id: string;

  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];
}
